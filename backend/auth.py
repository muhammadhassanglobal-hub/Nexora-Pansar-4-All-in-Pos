import hashlib
import hmac
import os
import secrets
from datetime import datetime, timedelta
from typing import Dict, Iterable, Optional

from fastapi import Depends, Header, HTTPException, status
from sqlalchemy.orm import Session

from backend.database import get_db
from backend.models import AuditLog, User

ACTIVE_SESSIONS: Dict[str, dict] = {}
SESSION_TTL_HOURS = int(os.getenv("POS_SESSION_TTL_HOURS", "12") or "12")
PBKDF2_ITERATIONS = 100_000


def is_auth_required() -> bool:
    return os.getenv("POS_REQUIRE_AUTH", "false").strip().lower() in ("1", "true", "yes", "on")


def hash_password(password: str) -> str:
    salt = secrets.token_hex(16)
    dk = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt.encode("utf-8"), PBKDF2_ITERATIONS)
    return f"pbkdf2_sha256${PBKDF2_ITERATIONS}${salt}${dk.hex()}"


def verify_password(password: str, password_hash: str) -> bool:
    if not password_hash:
        return False
    if password_hash.startswith("pbkdf2_sha256$"):
        parts = password_hash.split("$")
        if len(parts) != 4:
            return False
        _, iter_str, salt, stored_hex = parts
        try:
            iterations = int(iter_str)
        except ValueError:
            return False
        dk = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt.encode("utf-8"), iterations)
        return hmac.compare_digest(dk.hex(), stored_hex)
    # Backward-compatible verification for legacy unsalted SHA-256 hashes
    legacy_hash = hashlib.sha256(password.encode("utf-8")).hexdigest()
    return hmac.compare_digest(legacy_hash, password_hash)


def _prune_expired_sessions() -> None:
    now = datetime.utcnow()
    expired = [tok for tok, meta in ACTIVE_SESSIONS.items() if meta.get("expires_at") and meta["expires_at"] < now]
    for tok in expired:
        ACTIVE_SESSIONS.pop(tok, None)


def create_session(user_id: int) -> str:
    _prune_expired_sessions()
    token = secrets.token_urlsafe(32)
    now = datetime.utcnow()
    ACTIVE_SESSIONS[token] = {
        "user_id": user_id,
        "created_at": now,
        "expires_at": now + timedelta(hours=SESSION_TTL_HOURS),
    }
    return token


def revoke_session(token: str) -> None:
    ACTIVE_SESSIONS.pop(token, None)


def extract_bearer_token(authorization: Optional[str]) -> Optional[str]:
    if not authorization:
        return None
    parts = authorization.strip().split(" ", 1)
    if len(parts) == 2 and parts[0].lower() == "bearer":
        return parts[1].strip()
    return None


def get_current_user(
    authorization: Optional[str] = Header(default=None),
    db: Session = Depends(get_db),
) -> User:
    _prune_expired_sessions()
    token = extract_bearer_token(authorization)
    if token and token in ACTIVE_SESSIONS:
        session_meta = ACTIVE_SESSIONS[token]
        user = db.query(User).filter(User.id == session_meta["user_id"]).first()
        if user and user.is_active:
            return user
        ACTIVE_SESSIONS.pop(token, None)

    # Strict auth mode for LAN / multi-staff setups (set POS_REQUIRE_AUTH=true in .env)
    if is_auth_required():
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required. Please sign in.",
        )

    # Single-owner desktop fallback when POS_REQUIRE_AUTH=false
    owner = db.query(User).filter(User.role == "admin", User.is_active == True).order_by(User.id.asc()).first()
    if owner:
        return owner
    first_user = db.query(User).filter(User.is_active == True).order_by(User.id.asc()).first()
    if first_user:
        return first_user
    return User(id=1, username="owner", full_name="Store Owner", role="admin", is_active=True)


def require_roles(allowed_roles: Iterable[str]):
    allowed = {r.lower() for r in allowed_roles}

    def _checker(user: User = Depends(get_current_user)) -> User:
        if (user.role or "").lower() not in allowed:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Access denied. Required role: {', '.join(sorted(allowed))}.",
            )
        return user

    return _checker


def log_audit(db: Session, actor: str, action: str, details: str = "") -> None:
    entry = AuditLog(actor=actor, action=action, details=details)
    db.add(entry)
    db.commit()

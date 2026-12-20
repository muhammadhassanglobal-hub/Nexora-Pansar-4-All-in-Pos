import os
import tempfile
import unittest
from datetime import datetime, timedelta
from pathlib import Path

# Point to an isolated temp SQLite database before importing backend modules
_TMP_DIR = tempfile.TemporaryDirectory()
_TEST_DB = Path(_TMP_DIR.name) / "test_pansaarpos.db"
os.environ["DATABASE_URL"] = f"sqlite:///{_TEST_DB}"
os.environ["POS_REQUIRE_AUTH"] = "false"
os.environ["POS_TIMEZONE_OFFSET_HOURS"] = "5"

from fastapi.testclient import TestClient  # noqa: E402
from backend.auth import hash_password, verify_password  # noqa: E402
from backend.database import SessionLocal  # noqa: E402
from backend.main import app, get_local_today_start_utc  # noqa: E402
from backend.models import Branch, BranchStock, Customer, Product, Supplier  # noqa: E402


class TestPansaarPosFixes(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.client_cm = TestClient(app)
        cls.client = cls.client_cm.__enter__()

    @classmethod
    def tearDownClass(cls):
        cls.client_cm.__exit__(None, None, None)
        _TMP_DIR.cleanup()

    def _get_first_branch_and_product(self):
        db = SessionLocal()
        try:
            branch = db.query(Branch).order_by(Branch.id.asc()).first()
            prod = db.query(Product).filter(Product.is_active == True).order_by(Product.id.asc()).first()
            bs = db.query(BranchStock).filter(BranchStock.branch_id == branch.id, BranchStock.product_id == prod.id).first()
            if bs.stock_qty < 20:
                bs.stock_qty = 50.0
                prod.stock_qty = 50.0
                db.commit()
            return branch.id, prod.id, float(prod.sale_price)
        finally:
            db.close()

    def test_1_pbkdf2_password_hashing_and_legacy_compat(self):
        hashed = hash_password("secret123")
        self.assertTrue(hashed.startswith("pbkdf2_sha256$"))
        self.assertTrue(verify_password("secret123", hashed))
        self.assertFalse(verify_password("wrong", hashed))
        # Legacy unsalted SHA-256 hash for "admin123"
        import hashlib
        legacy = hashlib.sha256(b"admin123").hexdigest()
        self.assertTrue(verify_password("admin123", legacy))

    def test_2_khata_preserved_when_include_previous_balance_false(self):
        branch_id, prod_id, price = self._get_first_branch_and_product()
        c_res = self.client.post("/api/customers", json={
            "name": "Haji Akbar Test",
            "phone": "03001112233",
            "credit_limit": 10000.0,
            "khata_balance": 5000.0,
        })
        self.assertEqual(c_res.status_code, 201)
        cust_id = c_res.json()["id"]

        # Buy 1 unit, uncheck include_previous_balance, pay exact cash
        s_res = self.client.post("/api/sales", json={
            "branch_id": branch_id,
            "customer_id": cust_id,
            "payment_method": "Cash",
            "paid_amount": price,
            "include_previous_balance": False,
            "items": [{"product_id": prod_id, "qty": 1.0}],
        })
        self.assertEqual(s_res.status_code, 201)

        db = SessionLocal()
        try:
            cust = db.query(Customer).filter(Customer.id == cust_id).first()
            # Old 5000 khata MUST still be intact!
            self.assertAlmostEqual(float(cust.khata_balance), 5000.0, places=2)
        finally:
            db.close()

    def test_3_credit_limit_enforced(self):
        branch_id, prod_id, price = self._get_first_branch_and_product()
        c_res = self.client.post("/api/customers", json={
            "name": "Credit Cap Customer",
            "credit_limit": 100.0,
            "khata_balance": 90.0,
        })
        cust_id = c_res.json()["id"]

        # Trying to buy on Khata exceeding Rs. 100 limit should fail with 400
        s_res = self.client.post("/api/sales", json={
            "branch_id": branch_id,
            "customer_id": cust_id,
            "payment_method": "Khata",
            "paid_amount": 0.0,
            "include_previous_balance": True,
            "items": [{"product_id": prod_id, "qty": 1.0}],
        })
        if price > 10.0:
            self.assertEqual(s_res.status_code, 400)
            self.assertIn("Credit limit exceeded", s_res.json()["detail"])

    def test_4_sale_return_khata_and_cash_refund_math(self):
        branch_id, prod_id, price = self._get_first_branch_and_product()
        c_res = self.client.post("/api/customers", json={
            "name": "Return Math Customer",
            "credit_limit": 0.0,
            "khata_balance": 500.0,
        })
        cust_id = c_res.json()["id"]

        # Total payable = 500 old khata + price; pay 300 only
        s_res = self.client.post("/api/sales", json={
            "branch_id": branch_id,
            "customer_id": cust_id,
            "payment_method": "Khata",
            "paid_amount": 300.0,
            "include_previous_balance": True,
            "items": [{"product_id": prod_id, "qty": 1.0}],
        })
        self.assertEqual(s_res.status_code, 201)
        sale_id = s_res.json()["id"]
        grand_total = float(s_res.json()["grand_total"])

        ret = self.client.post(f"/api/sales/{sale_id}/return")
        self.assertEqual(ret.status_code, 200)
        data = ret.json()
        # Khata should drop back to 500 - 300 = 200 (assuming grand_total >= 0)
        db = SessionLocal()
        try:
            cust = db.query(Customer).filter(Customer.id == cust_id).first()
            expected_khata = max(0.0, round(500.0 + grand_total - 300.0 - data["khata_adjusted"], 2))
            self.assertAlmostEqual(float(cust.khata_balance), expected_khata, places=2)
            self.assertAlmostEqual(data["khata_adjusted"] + data["cash_refund"], grand_total, places=2)
        finally:
            db.close()

    def test_5_purchase_previous_balance_and_weighted_avg_cost(self):
        branch_id, prod_id, _ = self._get_first_branch_and_product()
        sup_res = self.client.post("/api/suppliers", json={
            "name": "Multan Herbs Wholesale",
            "payable_balance": 2000.0,
        })
        sup_id = sup_res.json()["id"]

        # Set known stock & cost
        db = SessionLocal()
        try:
            p = db.query(Product).filter(Product.id == prod_id).first()
            bs = db.query(BranchStock).filter(BranchStock.branch_id == branch_id, BranchStock.product_id == prod_id).first()
            bs.stock_qty = 10.0
            p.stock_qty = 10.0
            p.cost_price = 100.0
            db.commit()
        finally:
            db.close()

        # Buy 10 more @ Rs. 200 (total 2000), pay Rs. 3500 with include_previous_balance=True
        # Combined payable = 2000 + 2000 = 4000; paid 3500 -> new payable = 500
        # Weighted avg cost = (10*100 + 10*200) / 20 = 150.0
        po_res = self.client.post("/api/purchases", json={
            "supplier_id": sup_id,
            "branch_id": branch_id,
            "paid_amount": 3500.0,
            "include_previous_balance": True,
            "items": [{"product_id": prod_id, "qty": 10.0, "unit_cost": 200.0}],
        })
        self.assertEqual(po_res.status_code, 201)
        self.assertAlmostEqual(po_res.json()["supplier_payable"], 500.0, places=2)

        db = SessionLocal()
        try:
            p = db.query(Product).filter(Product.id == prod_id).first()
            self.assertAlmostEqual(float(p.cost_price), 150.0, places=2)
        finally:
            db.close()

    def test_6_sync_import_updates_branch_stock_and_suppliers(self):
        branch_id, prod_id, _ = self._get_first_branch_and_product()
        db = SessionLocal()
        try:
            sku = db.query(Product).filter(Product.id == prod_id).first().sku
        finally:
            db.close()

        imp = self.client.post("/api/sync/import", json={
            "products": [{"sku": sku, "stock_qty": 77.5}],
            "suppliers": [{"name": "Synced Supplier", "payable_balance": 1234.0}],
            "expenses": [{"category": "Electricity", "amount": 450.0, "note": "Sync test"}],
        })
        self.assertEqual(imp.status_code, 200)
        self.assertEqual(imp.json()["synced_suppliers"], 1)
        self.assertEqual(imp.json()["synced_expenses"], 1)

        db = SessionLocal()
        try:
            bs = db.query(BranchStock).filter(BranchStock.branch_id == branch_id, BranchStock.product_id == prod_id).first()
            self.assertAlmostEqual(float(bs.stock_qty), 77.5, places=2)
            sup = db.query(Supplier).filter(Supplier.name == "Synced Supplier").first()
            self.assertIsNotNone(sup)
            self.assertAlmostEqual(float(sup.payable_balance), 1234.0, places=2)
        finally:
            db.close()

    def test_7_role_enforcement_and_auth_toggle(self):
        # Login as cashier -> must be blocked (403) from admin-only /api/users
        login = self.client.post("/api/auth/login", json={"username": "cashier", "password": "cash123"})
        self.assertEqual(login.status_code, 200)
        token = login.json()["token"]

        forbidden = self.client.get("/api/users", headers={"Authorization": f"Bearer {token}"})
        self.assertEqual(forbidden.status_code, 403)

        # Toggle POS_REQUIRE_AUTH=true -> unauthenticated request must fail with 401
        os.environ["POS_REQUIRE_AUTH"] = "true"
        try:
            unauth = self.client.get("/api/auth/me")
            self.assertEqual(unauth.status_code, 401)
        finally:
            os.environ["POS_REQUIRE_AUTH"] = "false"

    def test_8_sqlite_backup_download_and_timezone_helper(self):
        res = self.client.get("/api/backup/db")
        self.assertEqual(res.status_code, 200)
        self.assertTrue(len(res.content) > 0)
        ts = get_local_today_start_utc()
        self.assertIsInstance(ts, datetime)
        self.assertLessEqual(ts, datetime.utcnow() + timedelta(minutes=1))


if __name__ == "__main__":
    unittest.main(verbosity=2)

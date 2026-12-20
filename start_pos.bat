@echo off
title Nexora Pansaar - Herbal & Dawakhana Edition v3.0
echo ============================================================
echo   Starting Nexora Pansaar - Herbal ^& Dawakhana Edition v3.0
echo ============================================================

if not exist ".venv" (
    echo Creating Python virtual environment...
    python -m venv .venv
)

call .venv\Scripts\activate.bat
pip install -q -r requirements.txt

echo Launching Nexora Pansaar server on http://127.0.0.1:8000 ...
python desktop_launcher.py
pause

@echo off
cd /d %~dp0

if not exist ".venv" (
    python -m venv .venv
)

call .venv\Scripts\activate.bat
pip install -q -r requirements.txt

if not exist ".env" (
    (
        echo DATABASE_URL=sqlite:///./app.db
        echo SECRET_KEY=change-this-secret-key-in-production
        echo ALGORITHM=HS256
        echo ACCESS_TOKEN_EXPIRE_MINUTES=30
        echo FRONTEND_URL=http://localhost:5173
    ) > .env
)

uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

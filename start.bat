@echo off

echo Starting backend...
cd backend
start "Backend" cmd /k "run.bat"

timeout /t 3 /nobreak >nul

echo Starting frontend...
cd ..\frontend
call npm run dev

pause

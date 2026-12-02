@echo off
echo Starting Sheetlawashi Backend (FastAPI on port 8000)...
start "Sheetlawashi Backend" cmd /k "cd /d "%~dp0backend" && .venv\Scripts\python.exe -m uvicorn main:app --host 127.0.0.1 --port 8000 --reload"

echo Starting Sheetlawashi Frontend (Next.js on port 3000)...
start "Sheetlawashi Frontend" cmd /k "cd /d "%~dp0frontend" && npm run dev"

echo.
echo App starting at: http://localhost:3000
echo API Docs at:     http://127.0.0.1:8000/docs

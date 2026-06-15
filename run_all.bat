@echo off
cd /d "%~dp0"
if not exist "backend\venv\Scripts\python.exe" (
  echo First-time setup is required.
  call setup.bat
  if errorlevel 1 exit /b 1
)
if not exist "frontend\node_modules" (
  echo First-time setup is required.
  call setup.bat
  if errorlevel 1 exit /b 1
)
start "Smart Journey AI Backend" cmd /k call "%~dp0run_backend.bat"
timeout /t 3 /nobreak >nul
start "Smart Journey AI Frontend" cmd /k call "%~dp0run_frontend.bat"
timeout /t 5 /nobreak >nul
start "" http://localhost:5173

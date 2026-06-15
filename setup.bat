@echo off
setlocal
cd /d "%~dp0"
echo ========================================
echo Smart Journey AI - First-time setup
echo ========================================

where py >nul 2>nul
if errorlevel 1 (
  echo Python launcher ^(py^) was not found. Install Python 3.11 or newer.
  pause
  exit /b 1
)

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js was not found. Install Node.js 20 or newer.
  pause
  exit /b 1
)

if not exist "backend\venv\Scripts\python.exe" (
  echo Creating Python virtual environment...
  py -m venv backend\venv
)

echo Installing backend packages...
call backend\venv\Scripts\python.exe -m pip install --upgrade pip
call backend\venv\Scripts\python.exe -m pip install -r backend\requirements.txt
if errorlevel 1 goto :error

echo Installing frontend packages...
cd frontend
call npm.cmd install
if errorlevel 1 goto :error
cd ..

echo.
echo Setup completed. Double-click run_all.bat to start the application.
pause
exit /b 0

:error
echo.
echo Setup failed. Review the error above.
pause
exit /b 1

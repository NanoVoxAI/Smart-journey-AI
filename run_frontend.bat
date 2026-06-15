@echo off
cd /d "%~dp0frontend"
if not exist "node_modules" (
  echo Frontend is not installed. Run setup.bat first.
  pause
  exit /b 1
)
call npm.cmd run dev

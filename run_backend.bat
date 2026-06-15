@echo off
cd /d "%~dp0backend"
if not exist "venv\Scripts\python.exe" (
  echo Backend is not installed. Run setup.bat first.
  pause
  exit /b 1
)
call venv\Scripts\python.exe run_backend.py

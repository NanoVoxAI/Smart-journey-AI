@echo off
setlocal
where ollama >nul 2>nul
if errorlevel 1 (
  echo Ollama is not installed. Install Ollama for Windows first.
  echo Then run this file again.
  pause
  exit /b 1
)
echo Pulling the local Qwen model...
ollama pull qwen2.5:1.5b
if errorlevel 1 (
  echo Unable to pull qwen2.5:1.5b. Check your internet connection and Ollama service.
  pause
  exit /b 1
)
echo Qwen is ready.
pause

# Smart Journey AI — Combined Full-Stack Project

This package combines:

- **Frontend:** React + TypeScript + TanStack Start/Vite UI from `speak-my-trip-main`
- **Backend:** FastAPI travel, safety, booking, food, wallet and SOS modules from `smart-journey-ai-NEW`

The planner UI now calls the Python API instead of displaying only hard-coded intercity results.

## Windows: easiest way

1. Extract the ZIP to a normal folder.
2. Install **Python 3.11+** and **Node.js 20+**.
3. Double-click `setup.bat` once.
4. Double-click `run_all.bat` whenever you want to start the project.
5. Open `http://localhost:5173` if it does not open automatically.

The API documentation is available at `http://127.0.0.1:8000/docs`.

## PowerShell note

The included BAT files use `npm.cmd`, so they do not depend on PowerShell script execution. This avoids the common `npm.ps1 cannot be loaded because running scripts is disabled` error.

## Manual start

Backend:

```bat
cd backend
py -m venv venv
venv\Scripts\python.exe -m pip install -r requirements.txt
venv\Scripts\python.exe run_backend.py
```

Frontend in a second Command Prompt:

```bat
cd frontend
npm.cmd install
npm.cmd run dev
```

## Example prompts

- `Plan a trip from Chennai to Bengaluru tomorrow`
- `Plan a cheap trip from Coimbatore to Kochi under 8000`
- `Local transport in Delhi`
- `Book metro in Chennai`

## API connection

The frontend defaults to:

```text
http://127.0.0.1:8000/api
```

To change it, copy `frontend/.env.example` to `frontend/.env` and edit `VITE_API_URL`.

## Current data scope

The backend uses the included JSON datasets. A route must exist in `backend/travel_agent/data/routes.json`. Bengaluru is automatically mapped to the dataset name Bangalore.

## Qwen AI orchestration

The backend now uses `JourneyOrchestrator` as the single entry point for trip planning.
Python modules calculate route, price, wallet eligibility, safety and booking state. Qwen
only interprets the request and explains verified module results.

### Enable Qwen locally

1. Install Ollama for Windows.
2. Double-click `setup_qwen.bat`, or run:

   ```cmd
   ollama pull qwen2.5:1.5b
   ```

3. Keep Ollama running and start the backend/frontend normally.
4. Check model status at `http://127.0.0.1:8000/api/ai/status`.

Default model configuration is in `backend/.env.example`. Environment variables:

- `AI_ENABLED=true`
- `OLLAMA_BASE_URL=http://127.0.0.1:11434`
- `QWEN_MODEL=qwen2.5:1.5b`
- `OLLAMA_TIMEOUT=90`

If Ollama is stopped, the app continues working with a safe deterministic response.
Bookings are not made automatically; the orchestrator returns `AWAITING_CONFIRMATION`.

## Conversational local Qwen UI

The home screen now sends every typed or spoken message to `POST /api/chat`.
The backend uses the locally installed Ollama model `qwen2.5:1.5b` to identify
intent and collect missing journey details across multiple turns. Once source
and destination are known, the orchestrator calls the real travel and safety
modules and returns verified option cards to the UI.

Required local model:

```powershell
ollama pull qwen2.5:1.5b
ollama run qwen2.5:1.5b
```

Then run `run_all.bat` and open `http://localhost:5173`.

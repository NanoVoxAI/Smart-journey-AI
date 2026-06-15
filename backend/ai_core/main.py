from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from ai_core.api.routes import router

app = FastAPI(
    title="Smart Journey AI API",
    version="1.0.0",
    description="Travel, safety, booking and SOS API for the Smart Journey AI frontend.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def root():
    return {"name": "Smart Journey AI API", "status": "running", "docs": "/docs"}

@app.get("/health")
def health():
    return {"status": "healthy"}

app.include_router(router, prefix="/api")

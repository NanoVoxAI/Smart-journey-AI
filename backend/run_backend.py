import uvicorn

if __name__ == "__main__":
    uvicorn.run("ai_core.main:app", host="127.0.0.1", port=8000, reload=True)

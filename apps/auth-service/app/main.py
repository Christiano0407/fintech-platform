from fastapi import FastAPI

app = FastAPI()

@app.get("/health")
def health():
  return { "status": "ok" }

@app.get("/login")
def login():
  return { "message": "login endpoint" }
from fastapi import FastAPI

app = FastAPI()

@app.get("/health")
def health():
  return { "status": "ok" }

@app.get("/plans")
def plans():
  return { "plans": ["basic", "pro"] }
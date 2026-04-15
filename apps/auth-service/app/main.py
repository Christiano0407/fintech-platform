from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .routers import auth_router
from .core import init_db
from .core.config import settings

app = FastAPI(
    title="Auth Service",
    description="Authentication and authorization service for Fintech Platform",
    version=settings.VERSION,
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url="/openapi.json",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router, prefix=settings.API_V1_STR)


@app.on_event("startup")
async def startup_event():
    await init_db()


@app.get("/")
async def root():
    return {"service": "Auth Service", "version": settings.VERSION, "docs": "/docs"}

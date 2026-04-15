from fastapi import FastAPI, Response
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from .routers import auth_router
from .core import init_db
from .core.config import settings


@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_db()
    yield


app = FastAPI(
    title="Auth Service",
    description="Authentication and authorization service for Fintech Platform",
    version=settings.VERSION,
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url="/openapi.json",
    lifespan=lifespan,
)

# CORS deshabilitado - nginx maneja CORS en el API Gateway
# app.add_middleware(
#     CORSMiddleware,
#     allow_origins=settings.ALLOWED_ORIGINS,
#     allow_credentials=True,
#     allow_methods=["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
#     allow_headers=["Authorization", "Content-Type", "X-Requested-With", "X-API-Key"],
#     max_age=86400,
# )

app.include_router(auth_router, prefix=settings.API_V1_STR)


@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "auth-service", "version": settings.VERSION}


@app.get("/")
async def root():
    return {"service": "Auth Service", "version": settings.VERSION, "docs": "/docs"}

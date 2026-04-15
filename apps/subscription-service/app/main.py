from datetime import datetime
from fastapi import FastAPI, Response
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List
from .schemas import (
    PlanResponse,
    SubscriptionResponse,
    CheckoutSessionResponse,
)
from .models import Plan, Subscription
from .services import stripe_service
from .core import get_db, init_db, AsyncSessionLocal, settings


@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_db()

    async with AsyncSessionLocal() as session:
        result = await session.execute(select(Plan).where(Plan.is_active == True))
        existing_plans = result.scalars().all()

        if not existing_plans:
            plans = [
                Plan(
                    name="Basic",
                    description="Perfect for getting started with trading",
                    price=9.99,
                    currency="USD",
                    interval="month",
                    features=[
                        "Access to basic signals",
                        "Daily market updates",
                        "Email support",
                    ],
                    is_active=True,
                    stripe_price_id=settings.STRIPE_PRICE_BASIC,
                ),
                Plan(
                    name="Pro",
                    description="For serious traders who want more",
                    price=29.99,
                    currency="USD",
                    interval="month",
                    features=[
                        "Advanced signals",
                        "Real-time alerts",
                        "Priority support",
                        "Technical analysis",
                    ],
                    is_active=True,
                    stripe_price_id=settings.STRIPE_PRICE_PRO,
                ),
                Plan(
                    name="Enterprise",
                    description="Complete solution for institutions",
                    price=99.99,
                    currency="USD",
                    interval="month",
                    features=[
                        "Everything in Pro",
                        "API access",
                        "Dedicated account manager",
                        "Custom integrations",
                    ],
                    is_active=True,
                    stripe_price_id=settings.STRIPE_PRICE_ENTERPRISE,
                ),
            ]
            session.add_all(plans)
            await session.commit()
            print("Seeded default plans")

    yield


app = FastAPI(
    title="Subscription Service",
    description="Subscription and payment service for Fintech Platform with Stripe",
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
#     allow_headers=[
#         "Authorization",
#         "Content-Type",
#         "X-Requested-With",
#         "Stripe-Signature",
#     ],
#     max_age=86400,
# )


from .routers import subscriptions_router
from .routers import market_router

app.include_router(subscriptions_router, prefix=settings.API_V1_STR)
app.include_router(market_router)


@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "service": "subscription-service",
        "version": settings.VERSION,
    }


@app.get("/")
async def root():
    return {
        "service": "Subscription Service",
        "version": settings.VERSION,
        "docs": "/docs",
    }

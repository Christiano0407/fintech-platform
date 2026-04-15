from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .routers import subscriptions_router
from .core import init_db
from .core.config import settings
from .models import Plan
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

app = FastAPI(
    title="Subscription Service",
    description="Subscription and payment service for Fintech Platform with Stripe",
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

app.include_router(subscriptions_router, prefix=settings.API_V1_STR)


@app.on_event("startup")
async def startup_event():
    await init_db()

    from .core import AsyncSessionLocal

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


@app.get("/")
async def root():
    return {
        "service": "Subscription Service",
        "version": settings.VERSION,
        "docs": "/docs",
    }

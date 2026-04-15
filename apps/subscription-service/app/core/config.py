from typing import List
from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    APP_NAME: str = "Subscription Service"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api/subscriptions"

    DATABASE_URL: str = (
        "postgresql+asyncpg://core:core_dev_password@postgres:5432/core_db"
    )

    STRIPE_SECRET_KEY: str = "sk_test_placeholder"
    STRIPE_PUBLISHABLE_KEY: str = "pk_test_placeholder"
    STRIPE_WEBHOOK_SECRET: str = "whsec_placeholder"
    STRIPE_PRICE_BASIC: str = "price_basic_placeholder"
    STRIPE_PRICE_PRO: str = "price_pro_placeholder"
    STRIPE_PRICE_ENTERPRISE: str = "price_enterprise_placeholder"

    FRONTEND_URL: str = "http://localhost:3000"

    ALLOWED_ORIGINS: List[str] = [
        "http://localhost:3000",
        "http://localhost:8080",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:8080",
    ]

    class Config:
        env_file = ".env"
        case_sensitive = True


@lru_cache()
def get_settings() -> Settings:
    return Settings()


settings = get_settings()

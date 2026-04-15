from datetime import datetime
from typing import Optional, List, Any
from uuid import UUID
from pydantic import BaseModel


class PlanBase(BaseModel):
    name: str
    description: Optional[str] = None
    price: float
    currency: str = "USD"
    interval: str
    features: Optional[List[str]] = None


class PlanCreate(PlanBase):
    stripe_price_id: Optional[str] = None


class PlanResponse(PlanBase):
    id: int
    is_active: bool
    stripe_price_id: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


class SubscriptionBase(BaseModel):
    plan_id: int


class SubscriptionCreate(SubscriptionBase):
    user_id: UUID


class SubscriptionResponse(BaseModel):
    id: UUID
    user_id: UUID
    plan_id: int
    status: str
    stripe_subscription_id: Optional[str] = None
    current_period_start: Optional[datetime] = None
    current_period_end: Optional[datetime] = None
    cancelled_at: Optional[datetime] = None
    created_at: datetime
    plan: Optional[PlanResponse] = None

    class Config:
        from_attributes = True


class CheckoutSessionResponse(BaseModel):
    checkout_url: str
    session_id: str


class WebhookEvent(BaseModel):
    type: str
    data: Any

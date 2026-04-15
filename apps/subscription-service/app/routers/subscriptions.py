from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, status, Request
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List
from uuid import UUID
from ..schemas import (
    PlanResponse,
    SubscriptionResponse,
    CheckoutSessionResponse,
)
from ..models import Plan, Subscription
from ..services import stripe_service
from ..core import get_db, settings

router = APIRouter(prefix="", tags=["subscriptions"])


@router.get("/plans", response_model=List[PlanResponse])
async def get_plans(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Plan).where(Plan.is_active == True))
    plans = result.scalars().all()
    return plans


@router.get("/plans/{plan_id}", response_model=PlanResponse)
async def get_plan(plan_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Plan).where(Plan.id == plan_id))
    plan = result.scalar_one_or_none()

    if not plan:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Plan not found")

    return plan


@router.get("/me", response_model=SubscriptionResponse)
async def get_my_subscription(
    user_id: UUID,
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Subscription)
        .where(Subscription.user_id == user_id)
        .where(Subscription.status == "active")
    )
    subscription = result.scalar_one_or_none()

    if not subscription:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="No active subscription found"
        )

    return subscription


@router.post("/subscribe", response_model=CheckoutSessionResponse)
async def create_checkout_session(
    plan_id: int,
    user_id: UUID,
    user_email: str,
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Plan).where(Plan.id == plan_id))
    plan = result.scalar_one_or_none()

    if not plan or not plan.is_active:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Plan not found")

    if not plan.stripe_price_id or "placeholder" in plan.stripe_price_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Plan not configured for payments. Please update Stripe price ID in database.",
        )

    success_url = f"{settings.FRONTEND_URL}/subscription/success?session_id={{CHECKOUT_SESSION_ID}}"
    cancel_url = f"{settings.FRONTEND_URL}/subscription/cancel"

    try:
        checkout_data = stripe_service.create_checkout_session(
            price_id=plan.stripe_price_id,
            user_id=str(user_id),
            user_email=user_email,
            success_url=success_url,
            cancel_url=cancel_url,
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Stripe error: {str(e)}",
        )

    return CheckoutSessionResponse(**checkout_data)


@router.post("/cancel/{subscription_id}")
async def cancel_subscription(
    subscription_id: str,
    db: AsyncSession = Depends(get_db),
):
    try:
        stripe_subscription = stripe_service.cancel_subscription(subscription_id)

        result = await db.execute(
            select(Subscription).where(Subscription.stripe_subscription_id == subscription_id)
        )
        subscription = result.scalar_one_or_none()

        if subscription:
            subscription.status = "cancelled"
            subscription.cancelled_at = datetime.utcnow()
            await db.commit()

        return {"message": "Subscription cancelled", "status": "cancelled"}

    except Exception as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))


@router.post("/webhook")
async def stripe_webhook(request: Request, db: AsyncSession = Depends(get_db)):
    payload = await request.body()
    signature = request.headers.get("stripe-signature")

    if not signature:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Missing stripe-signature header",
        )

    try:
        event = stripe_service.verify_webhook_signature(payload, signature)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Webhook signature verification failed: {str(e)}",
        )

    if event["type"] == "checkout.session.completed":
        session = event["data"]["object"]
        user_id = session["metadata"]["user_id"]

        subscription = stripe_service.get_subscription(session["subscription"])

        new_subscription = Subscription(
            user_id=UUID(user_id),
            plan_id=1,
            status="active",
            stripe_subscription_id=session["subscription"],
            stripe_customer_id=session["customer"],
            current_period_start=datetime.fromtimestamp(subscription["current_period_start"]),
            current_period_end=datetime.fromtimestamp(subscription["current_period_end"]),
        )

        db.add(new_subscription)
        await db.commit()

    elif event["type"] == "customer.subscription.deleted":
        subscription_data = event["data"]["object"]
        result = await db.execute(
            select(Subscription).where(
                Subscription.stripe_subscription_id == subscription_data["id"]
            )
        )
        subscription = result.scalar_one_or_none()

        if subscription:
            subscription.status = "cancelled"
            subscription.cancelled_at = datetime.utcnow()
            await db.commit()

    return {"status": "success"}

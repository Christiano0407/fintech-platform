import stripe
from typing import Optional
from ..core.config import settings

stripe.api_key = settings.STRIPE_SECRET_KEY


class StripeService:
    @staticmethod
    def create_checkout_session(
        price_id: str,
        user_id: str,
        user_email: str,
        success_url: str,
        cancel_url: str,
    ) -> dict:
        session = stripe.checkout.Session.create(
            payment_method_types=["card"],
            line_items=[
                {
                    "price": price_id,
                    "quantity": 1,
                }
            ],
            mode="subscription",
            customer_email=user_email,
            metadata={
                "user_id": user_id,
            },
            success_url=success_url,
            cancel_url=cancel_url,
        )
        return {
            "session_id": session.id,
            "checkout_url": session.url,
        }

    @staticmethod
    def create_customer(email: str, name: Optional[str] = None) -> str:
        customer = stripe.Customer.create(
            email=email,
            name=name,
        )
        return customer.id

    @staticmethod
    def get_customer(customer_id: str) -> dict:
        return stripe.Customer.retrieve(customer_id)

    @staticmethod
    def cancel_subscription(subscription_id: str) -> dict:
        return stripe.Subscription.delete(subscription_id)

    @staticmethod
    def get_subscription(subscription_id: str) -> dict:
        return stripe.Subscription.retrieve(subscription_id)

    @staticmethod
    def verify_webhook_signature(payload: bytes, signature: str) -> dict:
        return stripe.Webhook.construct_event(
            payload,
            signature,
            settings.STRIPE_WEBHOOK_SECRET,
        )

    @staticmethod
    def get_price_id_for_plan(plan_name: str) -> Optional[str]:
        price_map = {
            "basic": settings.STRIPE_PRICE_BASIC,
            "pro": settings.STRIPE_PRICE_PRO,
            "enterprise": settings.STRIPE_PRICE_ENTERPRISE,
        }
        return price_map.get(plan_name.lower())


stripe_service = StripeService()

from datetime import timedelta
from decimal import Decimal
from django.conf import settings
from django.db import transaction
from django.utils import timezone
from rest_framework.exceptions import ValidationError
from apps.payments.adapters import get_easypaisa_adapter
from apps.payments.models import Payment
from .models import Subscription


PLAN_CATALOG = [
    {
        "code": "starter_800",
        "plan_name": "Starter Monthly",
        "amount": Decimal("800.00"),
        "billing_cycle": "Monthly",
    },
    {
        "code": "standard_1200",
        "plan_name": "Standard Monthly",
        "amount": Decimal("1200.00"),
        "billing_cycle": "Monthly",
    },
    {
        "code": "pro_1500",
        "plan_name": "Plus Monthly",
        "amount": Decimal("1500.00"),
        "billing_cycle": "Monthly",
    },
]


class SubscriptionService:
    @staticmethod
    def get_plan_by_amount(amount: Decimal) -> dict:
        allowed = settings.ARENASLOT_CONFIG["SUBSCRIPTION_PLANS_PKR"]
        if amount not in allowed:
            raise ValidationError(
                "Unsupported subscription amount. Allowed monthly plans: PKR 800, 1,200, or 1,500."
            )
        for item in PLAN_CATALOG:
            if item["amount"] == amount:
                return item
        return {"code": f"plan_{int(amount)}", "plan_name": f"PKR {int(amount)} Monthly", "amount": amount, "billing_cycle": "Monthly"}

    @classmethod
    def create_and_initiate(cls, *, user, plan_amount: Decimal, idempotency_key: str, phone: str = ""):
        plan = cls.get_plan_by_amount(plan_amount)
        existing_payment = Payment.objects.filter(idempotency_key=idempotency_key).select_related(
            "subscription"
        ).first()
        if existing_payment and existing_payment.subscription:
            return existing_payment.subscription, existing_payment, existing_payment.provider_response

        with transaction.atomic():
            sub = Subscription.objects.create(
                user=user,
                plan_name=plan["plan_name"],
                plan_amount=plan["amount"],
                status=Subscription.Status.PENDING,
            )
            adapter = get_easypaisa_adapter()
            payment = Payment.objects.create(
                subscription=sub,
                payer=user,
                payment_type=Payment.PaymentType.SUBSCRIPTION,
                provider=adapter.provider_name,
                idempotency_key=idempotency_key,
                amount=plan["amount"],
                status=Payment.Status.PENDING,
            )
            init_payload = adapter.initiate(
                transaction_id=payment.transaction_id,
                amount=str(payment.amount),
                payer_phone=phone or user.phone,
                description=f"ArenaSlot {plan['plan_name']} Subscription",
            )
            payment.provider_response = init_payload
            payment.save(update_fields=["provider_response", "updated_at"])
            return sub, payment, init_payload

    @staticmethod
    def activate_subscription(subscription: Subscription):
        now = timezone.now()
        Subscription.objects.filter(
            user=subscription.user, status=Subscription.Status.ACTIVE
        ).exclude(id=subscription.id).update(status=Subscription.Status.EXPIRED, updated_at=now)
        subscription.status = Subscription.Status.ACTIVE
        subscription.starts_at = now
        subscription.ends_at = now + timedelta(days=30)
        subscription.save(update_fields=["status", "starts_at", "ends_at", "updated_at"])
        return subscription

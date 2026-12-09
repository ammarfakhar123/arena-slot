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
        "code": "starter_2250",
        "plan_name": "Starter Plan",
        "amount": Decimal("2250.00"),
        "billing_cycle": "Monthly",
        "trial_days": 30,
        "max_grounds": "1 Ground",
        "revenue_limit": "Monthly Revenue < 1 Lakh (PKR 100,000)",
        "features": [
            "1-Month Free Trial included",
            "Up to 1 Ground listed & managed",
            "Monthly revenue under PKR 1 Lakh",
            "Real-time slots, Day/Night pricing & Easypaisa checkout",
        ],
    },
    {
        "code": "growth_5000",
        "plan_name": "Growth Plan",
        "amount": Decimal("5000.00"),
        "billing_cycle": "Monthly",
        "trial_days": 30,
        "max_grounds": "Up to 5 Arenas",
        "revenue_limit": "Monthly Revenue 1 Lakh – 5 Lakh",
        "features": [
            "1-Month Free Trial included",
            "Up to 5 Arenas / Grounds managed",
            "Monthly revenue PKR 1 Lakh to 5 Lakh",
            "Host staff accounts, coupons, analytics & bulk slot pricing",
        ],
    },
    {
        "code": "max_12000",
        "plan_name": "Max Plan",
        "amount": Decimal("12000.00"),
        "billing_cycle": "Monthly",
        "trial_days": 30,
        "max_grounds": "Unlimited Arenas",
        "revenue_limit": "Monthly Revenue 5 Lakh+ (Unlimited)",
        "features": [
            "1-Month Free Trial included",
            "Unlimited Arenas & Grounds",
            "Monthly revenue PKR 5 Lakh+ with zero ground caps",
            "Priority support, full analytics, pricing control & unlimited hosts",
        ],
    },
]


class SubscriptionService:
    @staticmethod
    def get_plan_by_amount(amount: Decimal) -> dict:
        allowed = settings.ARENASLOT_CONFIG["SUBSCRIPTION_PLANS_PKR"]
        if amount not in allowed:
            raise ValidationError(
                "Unsupported subscription amount. Allowed monthly plans: PKR 2,250, 5,000, or 12,000."
            )
        for item in PLAN_CATALOG:
            if item["amount"] == amount:
                return item
        return {
            "code": f"plan_{int(amount)}",
            "plan_name": f"PKR {int(amount)} Monthly",
            "amount": amount,
            "billing_cycle": "Monthly",
        }

    @classmethod
    def start_free_trial(cls, *, user, plan_code: str = "starter_2250"):
        """Activate a single 30-day free trial per owner/host and expire any older active plans."""
        existing_trial = Subscription.objects.filter(
            user=user, plan_name__icontains="Trial"
        ).exists()
        if existing_trial:
            raise ValidationError("You have already used your 1-month free trial.")

        plan = next((p for p in PLAN_CATALOG if p["code"] == plan_code), PLAN_CATALOG[0])
        now = timezone.now()
        Subscription.objects.filter(
            user=user, status=Subscription.Status.ACTIVE
        ).update(status=Subscription.Status.EXPIRED, updated_at=now)
        return Subscription.objects.create(
            user=user,
            plan_name=f"{plan['plan_name']} (1-Month Free Trial)",
            plan_amount=Decimal("0.00"),
            status=Subscription.Status.ACTIVE,
            starts_at=now,
            ends_at=now + timedelta(days=30),
        )

    @classmethod
    def create_and_initiate(cls, *, user, plan_amount: Decimal, idempotency_key: str, phone: str = ""):
        """Create a PENDING subscription + Easypaisa payment atomically (idempotent against retries)."""
        plan = cls.get_plan_by_amount(plan_amount)
        # If the user already submitted this exact request key, return the existing session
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

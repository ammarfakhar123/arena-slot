from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from apps.accounts.permissions import IsOwnerOrHost
from apps.hosts.models import HostAssignment
from apps.payments.serializers import PaymentSerializer
from .models import Subscription
from .serializers import SubscriptionSelectSerializer, SubscriptionSerializer
from .services import PLAN_CATALOG, SubscriptionService


class SubscriptionPlansView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        return Response(
            [
                {
                    "code": p["code"],
                    "plan_name": p["plan_name"],
                    "amount": str(p["amount"]),
                    "currency": "PKR",
                    "billing_cycle": p["billing_cycle"],
                    "trial_days": p.get("trial_days", 30),
                    "max_grounds": p.get("max_grounds", ""),
                    "revenue_limit": p.get("revenue_limit", ""),
                    "features": p.get("features", []),
                }
                for p in PLAN_CATALOG
            ]
        )


class MySubscriptionsView(APIView):
    permission_classes = [IsOwnerOrHost]

    def get(self, request):
        subs = Subscription.objects.filter(user=request.user).prefetch_related("payments")
        active = subs.filter(status=Subscription.Status.ACTIVE).first()
        is_host = request.user.role == "host"
        is_free_under_owner = (
            is_host and HostAssignment.objects.filter(host=request.user, is_active=True).exists()
        )
        return Response(
            {
                "active_subscription": SubscriptionSerializer(active).data if active else None,
                "subscriptions": SubscriptionSerializer(subs, many=True).data,
                "is_free_under_owner": is_free_under_owner,
                "billing_rule": (
                    "free_under_owner"
                    if is_free_under_owner
                    else ("paid_individual_host" if is_host else "paid_ground_owner")
                ),
            }
        )

    def post(self, request):
        serializer = SubscriptionSelectSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        sub, payment, gateway = SubscriptionService.create_and_initiate(
            user=request.user,
            plan_amount=serializer.validated_data["plan_amount"],
            idempotency_key=serializer.validated_data["idempotency_key"],
            phone=serializer.validated_data.get("phone", ""),
        )
        return Response(
            {
                "subscription": SubscriptionSerializer(sub).data,
                "payment": PaymentSerializer(payment).data,
                "gateway": gateway,
            },
            status=status.HTTP_201_CREATED,
        )


class StartFreeTrialView(APIView):
    permission_classes = [IsOwnerOrHost]

    def post(self, request):
        plan_code = request.data.get("plan_code", "starter_2250")
        sub = SubscriptionService.start_free_trial(user=request.user, plan_code=plan_code)
        return Response(SubscriptionSerializer(sub).data, status=status.HTTP_201_CREATED)

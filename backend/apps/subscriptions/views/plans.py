from rest_framework import permissions
from rest_framework.response import Response
from rest_framework.views import APIView

from ..services import PLAN_CATALOG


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

from decimal import Decimal
from django.conf import settings
from django.db.models import Count, Sum
from django.db.models.functions import TruncMonth
from rest_framework import serializers
from rest_framework.response import Response
from rest_framework.views import APIView
from apps.accounts.permissions import IsOwnerOrHost
from .models import Payout, RevenueRecord


class RevenueRecordSerializer(serializers.ModelSerializer):
    ground_name = serializers.CharField(source="ground.name", read_only=True)
    booking_reference = serializers.CharField(source="booking.booking_reference", read_only=True)
    transaction_id = serializers.CharField(source="payment.transaction_id", read_only=True)

    class Meta:
        model = RevenueRecord
        fields = [
            "id",
            "booking",
            "booking_reference",
            "transaction_id",
            "ground",
            "ground_name",
            "gross_amount",
            "platform_commission_rate",
            "platform_share",
            "owner_share",
            "is_seed_data",
            "recorded_at",
        ]


class PayoutSerializer(serializers.ModelSerializer):
    ground_name = serializers.CharField(source="ground.name", read_only=True)

    class Meta:
        model = Payout
        fields = [
            "id",
            "ground",
            "ground_name",
            "period_label",
            "amount",
            "status",
            "reference_note",
            "paid_at",
            "is_seed_data",
            "created_at",
        ]


class RevenueSummaryView(APIView):
    permission_classes = [IsOwnerOrHost]

    def get(self, request):
        user = request.user
        ground_id = request.query_params.get("ground")
        if user.role == "ground_owner":
            records = RevenueRecord.objects.filter(owner=user)
            payouts = Payout.objects.filter(recipient=user)
        else:
            # Hosts see revenue/payouts strictly for assigned grounds (never other owner grounds)
            records = RevenueRecord.objects.filter(
                ground__host_assignments__host=user,
                ground__host_assignments__is_active=True,
            ).distinct()
            payouts = Payout.objects.filter(
                ground__host_assignments__host=user,
                ground__host_assignments__is_active=True,
            ).distinct()

        if ground_id:
            records = records.filter(ground_id=ground_id)
            payouts = payouts.filter(ground_id=ground_id)

        totals = records.aggregate(
            gross=Sum("gross_amount"),
            platform_share=Sum("platform_share"),
            owner_share=Sum("owner_share"),
            count=Count("id"),
        )
        by_ground = list(
            records.values("ground_id", "ground__name")
            .annotate(
                gross_amount=Sum("gross_amount"),
                platform_share=Sum("platform_share"),
                owner_share=Sum("owner_share"),
                bookings_count=Count("id"),
            )
            .order_by("-gross_amount")
        )
        monthly = list(
            records.annotate(month=TruncMonth("booking__slot__slot_date"))
            .values("month")
            .annotate(
                gross_amount=Sum("gross_amount"),
                platform_share=Sum("platform_share"),
                owner_share=Sum("owner_share"),
                bookings_count=Count("id"),
            )
            .order_by("month")
        )
        for row in monthly:
            if row["month"]:
                row["month"] = row["month"].strftime("%Y-%m")

        return Response(
            {
                "currency": settings.ARENASLOT_CONFIG["CURRENCY"],
                "configured_commission_rate": str(
                    settings.ARENASLOT_CONFIG["PLATFORM_COMMISSION_RATE"]
                ),
                "totals": {
                    "gross_revenue": str(totals["gross"] or Decimal("0.00")),
                    "platform_share": str(totals["platform_share"] or Decimal("0.00")),
                    "net_owner_earnings": str(totals["owner_share"] or Decimal("0.00")),
                    "verified_bookings": totals["count"] or 0,
                },
                "by_ground": by_ground,
                "monthly_trends": monthly,
                "recent_records": RevenueRecordSerializer(
                    records.select_related("ground", "booking", "payment")[:25], many=True
                ).data,
                "payouts": PayoutSerializer(payouts.select_related("ground"), many=True).data,
            }
        )

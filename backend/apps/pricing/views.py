from decimal import Decimal, ROUND_HALF_UP
from django.db.models import Count
from django.shortcuts import get_object_or_404
from rest_framework import serializers, status
from rest_framework.exceptions import PermissionDenied
from rest_framework.response import Response
from rest_framework.views import APIView
from apps.accounts.permissions import IsGroundOwner
from apps.bookings.models import Booking
from apps.grounds.models import Ground, GroundSport
from apps.slots.models import TimeSlot
from .models import PriceSuggestion


class PriceSuggestionSerializer(serializers.ModelSerializer):
    ground_name = serializers.CharField(source="ground.name", read_only=True)
    sport_name = serializers.CharField(source="sport.name", read_only=True)

    class Meta:
        model = PriceSuggestion
        fields = [
            "id",
            "ground",
            "ground_name",
            "sport",
            "sport_name",
            "base_price",
            "suggested_price",
            "final_price",
            "reason",
            "admin_decision",
            "decided_at",
            "created_at",
        ]


class OwnerPricingOverviewView(APIView):
    """
    Ground Owners can inspect their base prices, current Admin-approved live prices,
    and AI price suggestions (with read-only Admin approval boundary).
    Owners CANNOT self-approve AI pricing decisions.
    """

    permission_classes = [IsGroundOwner]

    def get(self, request):
        grounds = Ground.objects.filter(owner=request.user).prefetch_related(
            "ground_sports__sport", "price_suggestions__sport"
        )
        items = []
        for g in grounds:
            for gs in g.ground_sports.all():
                latest_suggestion = g.price_suggestions.filter(sport=gs.sport).first()
                items.append(
                    {
                        "ground_id": g.id,
                        "ground_name": g.name,
                        "sport_id": gs.sport_id,
                        "sport_name": gs.sport.name,
                        "base_price": str(gs.base_price),
                        "approved_price": str(gs.approved_price) if gs.approved_price is not None else None,
                        "live_price": str(gs.effective_price),
                        "latest_suggestion": (
                            PriceSuggestionSerializer(latest_suggestion).data
                            if latest_suggestion
                            else None
                        ),
                    }
                )
        return Response(
            {
                "pricing_policy": "Final live price overrides and AI pricing approvals remain strictly under Admin control.",
                "items": items,
            }
        )


class OwnerBasePriceUpdateView(APIView):
    permission_classes = [IsGroundOwner]

    def patch(self, request, ground_id, sport_id):
        ground = get_object_or_404(Ground, id=ground_id, owner=request.user)
        gs = get_object_or_404(GroundSport, ground=ground, sport_id=sport_id)
        base_price = request.data.get("base_price")
        if base_price is None:
            return Response({"detail": "base_price is required."}, status=400)
        try:
            val = Decimal(str(base_price))
        except Exception:
            return Response({"detail": "Invalid base_price value."}, status=400)
        if val < Decimal("100.00"):
            return Response({"detail": "base_price must be at least PKR 100."}, status=400)

        gs.base_price = val
        gs.save(update_fields=["base_price"])
        return Response(
            {
                "ground_id": ground.id,
                "sport_id": gs.sport_id,
                "base_price": str(gs.base_price),
                "approved_price": str(gs.approved_price) if gs.approved_price is not None else None,
                "live_price": str(gs.effective_price),
            }
        )


class OwnerGeneratePriceSuggestionView(APIView):
    """Generates a pending AI price suggestion for future Admin review; never alters live prices."""

    permission_classes = [IsGroundOwner]

    def post(self, request, ground_id, sport_id):
        ground = get_object_or_404(Ground, id=ground_id, owner=request.user)
        gs = get_object_or_404(GroundSport, ground=ground, sport_id=sport_id)

        total_slots = TimeSlot.objects.filter(ground=ground).count()
        confirmed_count = Booking.objects.filter(
            ground=ground,
            sport_id=sport_id,
            status__in=[Booking.Status.CONFIRMED, Booking.Status.COMPLETED],
        ).count()
        utilization = (confirmed_count / total_slots) if total_slots > 0 else 0.0

        if utilization >= 0.60:
            factor = Decimal("1.10")
            reason = (
                f"High slot utilization ({utilization:.0%} across {total_slots} slots) and "
                f"rating {ground.average_rating}/5 suggest +10% adjustment for Admin review."
            )
        elif utilization <= 0.20 and total_slots >= 5:
            factor = Decimal("0.92")
            reason = (
                f"Moderate occupancy ({utilization:.0%} across {total_slots} slots) suggests "
                f"-8% off-peak incentive for Admin review."
            )
        else:
            factor = Decimal("1.00")
            reason = (
                f"Current utilization ({utilization:.0%}) aligns well with existing base price "
                f"PKR {gs.base_price}."
            )

        suggested = (gs.base_price * factor).quantize(Decimal("10"), rounding=ROUND_HALF_UP)
        suggestion = PriceSuggestion.objects.create(
            ground=ground,
            sport=gs.sport,
            base_price=gs.base_price,
            suggested_price=suggested,
            reason=reason,
            admin_decision=PriceSuggestion.AdminDecision.PENDING,
        )
        return Response(PriceSuggestionSerializer(suggestion).data, status=status.HTTP_201_CREATED)

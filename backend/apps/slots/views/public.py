from django.db.models import Q
from django.shortcuts import get_object_or_404
from rest_framework import permissions
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.grounds.models import Ground
from ..models import TimeSlot
from ..serializers import TimeSlotSerializer
from ..services import SlotService


class PublicGroundSlotsView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request, ground_id):
        ground = get_object_or_404(
            Ground,
            id=ground_id,
            approval_status=Ground.ApprovalStatus.APPROVED,
            is_active=True,
        )
        SlotService.release_expired_reservations(ground=ground)
        qs = TimeSlot.objects.filter(ground=ground).select_related("sport", "ground")
        slot_date = request.query_params.get("date")
        sport_id = request.query_params.get("sport_id")
        if slot_date:
            qs = qs.filter(slot_date=slot_date)
        if sport_id:
            qs = qs.filter(Q(sport_id=sport_id) | Q(sport__isnull=True))
        serializer = TimeSlotSerializer(
            qs.order_by("slot_date", "start_time"),
            many=True,
            context={"sport_id": sport_id},
        )
        return Response(serializer.data)

from django.db.models import Q
from django.shortcuts import get_object_or_404
from rest_framework import permissions, status
from rest_framework.exceptions import PermissionDenied
from rest_framework.response import Response
from rest_framework.views import APIView
from apps.accounts.permissions import IsOwnerOrHost, user_can_manage_ground
from apps.grounds.models import Ground
from .models import TimeSlot
from .serializers import BulkSlotGenerateSerializer, SlotManageSerializer, TimeSlotSerializer
from .services import SlotService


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


class ManageSlotListCreateView(APIView):
    """Shared Slot Management API for Ground Owners and Assigned Hosts."""

    permission_classes = [IsOwnerOrHost]

    def get(self, request):
        ground_id = request.query_params.get("ground")
        if not ground_id:
            return Response({"detail": "ground query parameter is required."}, status=400)
        ground = get_object_or_404(Ground, id=ground_id)
        if not user_can_manage_ground(request.user, ground):
            raise PermissionDenied("You do not have permission to manage slots for this ground.")

        SlotService.release_expired_reservations(ground=ground)
        qs = TimeSlot.objects.filter(ground=ground).select_related("sport", "ground")
        slot_date = request.query_params.get("date")
        if slot_date:
            qs = qs.filter(slot_date=slot_date)
        return Response(TimeSlotSerializer(qs.order_by("slot_date", "start_time"), many=True).data)

    def post(self, request):
        serializer = SlotManageSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        ground = get_object_or_404(Ground, id=data["ground"])
        if not user_can_manage_ground(request.user, ground):
            raise PermissionDenied("You do not have permission to create slots for this ground.")

        slot = SlotService.create_slot(
            ground=ground,
            slot_date=data["slot_date"],
            start_time=data["start_time"],
            end_time=data["end_time"],
            sport=data.get("sport"),
            status=data["status"],
            notes=data.get("notes", ""),
        )
        return Response(TimeSlotSerializer(slot).data, status=status.HTTP_201_CREATED)


class ManageSlotDetailView(APIView):
    permission_classes = [IsOwnerOrHost]

    def patch(self, request, pk):
        slot = get_object_or_404(TimeSlot.objects.select_related("ground", "sport"), pk=pk)
        if not user_can_manage_ground(request.user, slot.ground):
            raise PermissionDenied("You do not have permission to modify this slot.")
        SlotService.release_expired_reservations(ground=slot.ground)

        allowed_fields = {}
        for key in ("slot_date", "start_time", "end_time", "status", "notes", "price_override"):
            if key in request.data:
                allowed_fields[key] = request.data[key]
        if "sport" in request.data:
            from apps.grounds.models import Sport
            sport_id = request.data.get("sport")
            allowed_fields["sport"] = get_object_or_404(Sport, id=sport_id) if sport_id else None

        updated = SlotService.update_slot(slot, **allowed_fields)
        return Response(TimeSlotSerializer(updated).data)

    def delete(self, request, pk):
        slot = get_object_or_404(TimeSlot.objects.select_related("ground"), pk=pk)
        if not user_can_manage_ground(request.user, slot.ground):
            raise PermissionDenied("You do not have permission to delete this slot.")
        if SlotService.has_active_booking(slot):
            return Response(
                {"detail": "Cannot delete a slot with an active or confirmed booking."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        slot.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class ManageSlotBulkGenerateView(APIView):
    permission_classes = [IsOwnerOrHost]

    def post(self, request):
        serializer = BulkSlotGenerateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        ground = get_object_or_404(Ground, id=data["ground"])
        if not user_can_manage_ground(request.user, ground):
            raise PermissionDenied("You do not have permission to generate slots for this ground.")

        created, skipped = SlotService.bulk_generate_slots(
            ground=ground,
            start_date=data["start_date"],
            end_date=data["end_date"],
            open_hour=data["open_hour"],
            close_hour=data["close_hour"],
            duration_minutes=data["duration_minutes"],
            sport=data.get("sport"),
        )
        return Response(
            {
                "created_count": len(created),
                "skipped_count": skipped,
                "slots": TimeSlotSerializer(created, many=True).data,
            },
            status=status.HTTP_201_CREATED,
        )


class ManageSlotBulkPriceView(APIView):
    permission_classes = [IsOwnerOrHost]

    def post(self, request):
        from decimal import Decimal, InvalidOperation
        from django.utils import timezone

        ground_id = request.data.get("ground")
        ground = get_object_or_404(Ground, id=ground_id)
        if not user_can_manage_ground(request.user, ground):
            raise PermissionDenied("You do not have permission to update slot prices for this ground.")

        try:
            new_price = Decimal(str(request.data.get("price")))
        except (InvalidOperation, TypeError, ValueError):
            return Response({"detail": "Valid price in PKR is required."}, status=status.HTTP_400_BAD_REQUEST)
        if new_price <= 0:
            return Response({"detail": "Price must be greater than 0."}, status=status.HTTP_400_BAD_REQUEST)

        qs = TimeSlot.objects.filter(ground=ground).exclude(status=TimeSlot.Status.BOOKED)
        slot_ids = request.data.get("slot_ids")
        if isinstance(slot_ids, list) and len(slot_ids) > 0:
            qs = qs.filter(id__in=slot_ids)

        start_date = request.data.get("start_date")
        end_date = request.data.get("end_date")
        if start_date:
            qs = qs.filter(slot_date__gte=start_date)
        if end_date:
            qs = qs.filter(slot_date__lte=end_date)

        from_hour = request.data.get("from_hour")
        to_hour = request.data.get("to_hour")
        matching_ids = []
        if from_hour is not None and to_hour is not None and str(from_hour) != "" and str(to_hour) != "":
            fh = int(from_hour)
            th = int(to_hour)
            for s in qs:
                hr = s.start_time.hour
                if fh < th:
                    if fh <= hr < th:
                        matching_ids.append(s.id)
                else:
                    # Wrap-around night range e.g. 18 to 6
                    if hr >= fh or hr < th:
                        matching_ids.append(s.id)
            updated_count = TimeSlot.objects.filter(id__in=matching_ids).update(
                price_override=new_price, updated_at=timezone.now()
            )
        else:
            updated_count = qs.update(price_override=new_price, updated_at=timezone.now())

        return Response(
            {"updated_count": updated_count, "price": str(new_price)},
            status=status.HTTP_200_OK,
        )

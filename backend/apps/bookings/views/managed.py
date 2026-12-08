from rest_framework import generics
from apps.accounts.permissions import IsOwnerOrHost
from apps.slots.services import SlotService
from ..models import Booking
from ..serializers import BookingSerializer
from ..services import BookingService


class ManagedBookingListView(generics.ListAPIView):
    """Owner or Host bookings scoped strictly to owned or assigned grounds."""

    permission_classes = [IsOwnerOrHost]
    serializer_class = BookingSerializer

    def get_queryset(self):
        SlotService.release_expired_reservations()
        user = self.request.user
        if user.role == "ground_owner":
            qs = Booking.objects.filter(ground__owner=user)
        else:
            qs = Booking.objects.filter(
                ground__host_assignments__host=user,
                ground__host_assignments__is_active=True,
            ).distinct()

        BookingService.sync_completed_bookings(qs)
        qs = qs.select_related("ground", "sport", "slot", "player").prefetch_related("payments")

        ground_id = self.request.query_params.get("ground")
        status_filter = self.request.query_params.get("status")
        slot_date = self.request.query_params.get("date")
        search = self.request.query_params.get("search")

        if ground_id:
            qs = qs.filter(ground_id=ground_id)
        if status_filter:
            qs = qs.filter(status=status_filter)
        if slot_date:
            qs = qs.filter(slot__slot_date=slot_date)
        if search:
            qs = qs.filter(booking_reference__icontains=search) | qs.filter(
                player__name__icontains=search
            )
        return qs.order_by("-created_at")

from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.permissions import IsAdminUserRole
from apps.bookings.models import Booking
from apps.bookings.serializers import BookingSerializer


class AdminBookingListView(APIView):
    permission_classes = [IsAdminUserRole]

    def get(self, request):
        qs = (
            Booking.objects.select_related("player", "ground", "sport", "slot", "ground__owner")
            .prefetch_related("extra_slots")
            .order_by("-created_at")
        )
        status_filter = request.query_params.get("status")
        if status_filter:
            qs = qs.filter(status=status_filter)
        return Response(BookingSerializer(qs[:100], many=True).data)

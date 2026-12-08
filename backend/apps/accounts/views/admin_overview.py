from decimal import Decimal
from django.contrib.auth import get_user_model
from django.db.models import Sum
from django.utils import timezone
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.permissions import IsAdminUserRole
from apps.bookings.models import Booking
from apps.deals.models import FeedPost, FeedStory
from apps.grounds.models import Ground
from apps.support.models import SupportRequest

User = get_user_model()


class AdminOverviewView(APIView):
    permission_classes = [IsAdminUserRole]

    def get(self, request):
        total_revenue = (
            Booking.objects.filter(
                status__in=[Booking.Status.CONFIRMED, Booking.Status.COMPLETED]
            ).aggregate(total=Sum("total_amount"))["total"]
            or Decimal("0.00")
        )
        return Response(
            {
                "total_users": User.objects.exclude(role="admin").count(),
                "total_players": User.objects.filter(role="player").count(),
                "total_owners": User.objects.filter(role="ground_owner").count(),
                "total_hosts": User.objects.filter(role="host").count(),
                "suspended_users": User.objects.filter(is_active=False).count(),
                "total_grounds": Ground.objects.count(),
                "pending_grounds": Ground.objects.filter(approval_status="pending").count(),
                "approved_grounds": Ground.objects.filter(approval_status="approved").count(),
                "total_bookings": Booking.objects.count(),
                "confirmed_bookings": Booking.objects.filter(
                    status__in=[Booking.Status.CONFIRMED, Booking.Status.COMPLETED]
                ).count(),
                "total_booking_volume": str(total_revenue),
                "open_support_queries": SupportRequest.objects.filter(
                    status__in=[SupportRequest.Status.OPEN, SupportRequest.Status.IN_PROGRESS]
                ).count(),
                "total_feed_posts": FeedPost.objects.count(),
                "active_stories": FeedStory.objects.filter(expires_at__gt=timezone.now()).count(),
            }
        )

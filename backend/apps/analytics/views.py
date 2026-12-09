from decimal import Decimal
from django.db.models import Count, Sum
from django.db.models.functions import TruncMonth
from django.utils import timezone
from rest_framework.exceptions import PermissionDenied
from rest_framework.response import Response
from rest_framework.views import APIView
from apps.accounts.permissions import IsOwnerOrHost
from apps.bookings.models import Booking
from apps.bookings.serializers import BookingSerializer
from apps.bookings.services import BookingService
from apps.grounds.models import Ground
from apps.revenue.models import RevenueRecord
from apps.slots.models import TimeSlot
from apps.slots.services import SlotService
from apps.subscriptions.models import Subscription


class DashboardAnalyticsView(APIView):
    permission_classes = [IsOwnerOrHost]

    def get(self, request):
        user = request.user
        ground_id = request.query_params.get("ground")
        # 1. Release expired unpaid holds and mark past confirmed bookings as completed
        SlotService.release_expired_reservations()

        # 2. Scope analytics to Grounds owned by this Owner (or assigned to this Host)
        if user.role == "ground_owner":
            grounds_qs = Ground.objects.filter(owner=user)
        else:
            grounds_qs = Ground.objects.filter(
                host_assignments__host=user,
                host_assignments__is_active=True,
            ).distinct()

        if ground_id:
            grounds_qs = grounds_qs.filter(id=ground_id)
            if not grounds_qs.exists():
                raise PermissionDenied("You do not have permission to view analytics for this ground.")

        bookings_qs = Booking.objects.filter(ground__in=grounds_qs)
        BookingService.sync_completed_bookings(bookings_qs)

        today = timezone.localdate()
        # Only count paid/confirmed or completed bookings in graphs and performance tables
        active_statuses = [Booking.Status.CONFIRMED, Booking.Status.COMPLETED]
        valid_bookings = bookings_qs.filter(status__in=active_statuses)

        today_bookings = valid_bookings.filter(slot__slot_date=today).count()
        upcoming_bookings = bookings_qs.filter(
            status=Booking.Status.CONFIRMED, slot__slot_date__gte=today
        ).count()
        total_bookings = valid_bookings.count()

        # Slot summary
        slots_qs = TimeSlot.objects.filter(ground__in=grounds_qs, slot_date__gte=today)
        available_slots = slots_qs.filter(status=TimeSlot.Status.AVAILABLE).count()
        booked_slots = slots_qs.filter(status=TimeSlot.Status.BOOKED).count()
        blocked_slots = slots_qs.filter(status=TimeSlot.Status.BLOCKED).count()

        # Revenue summary (current month + total)
        month_start = today.replace(day=1)
        rev_qs = RevenueRecord.objects.filter(ground__in=grounds_qs)
        monthly_rev = rev_qs.filter(booking__slot__slot_date__gte=month_start).aggregate(
            gross=Sum("gross_amount"), owner_net=Sum("owner_share")
        )

        # 3. Group valid bookings by month (YYYY-MM) for Recharts BarChart on Owner Analytics page
        trends = list(
            valid_bookings.annotate(month=TruncMonth("slot__slot_date"))
            .values("month")
            .annotate(bookings=Count("id"), gross_revenue=Sum("total_amount"))
            .order_by("month")
        )
        for row in trends:
            row["month"] = row["month"].strftime("%Y-%m") if row["month"] else ""
            row["gross_revenue"] = float(row["gross_revenue"] or 0)

        # Busy vs less busy time slots
        slot_popularity = list(
            valid_bookings.values("slot__start_time")
            .annotate(bookings=Count("id"))
            .order_by("-bookings", "slot__start_time")
        )
        formatted_slots = [
            {
                "time": item["slot__start_time"].strftime("%H:%M"),
                "bookings": item["bookings"],
            }
            for item in slot_popularity
        ]
        busy_slots = formatted_slots[:5]
        less_busy_slots = list(reversed(formatted_slots[-5:])) if formatted_slots else []

        # Ground-wise performance
        ground_perf = list(
            valid_bookings.values("ground_id", "ground__name")
            .annotate(bookings=Count("id"), revenue=Sum("total_amount"))
            .order_by("-bookings")
        )
        for row in ground_perf:
            row["revenue"] = float(row["revenue"] or 0)

        # Sport-wise performance
        sport_perf = list(
            valid_bookings.values("sport__name")
            .annotate(bookings=Count("id"), revenue=Sum("total_amount"))
            .order_by("-bookings")
        )
        for row in sport_perf:
            row["revenue"] = float(row["revenue"] or 0)

        active_sub = Subscription.objects.filter(
            user=user, status=Subscription.Status.ACTIVE
        ).first()

        recent = bookings_qs.select_related("ground", "sport", "slot", "player").prefetch_related(
            "payments"
        )[:8]

        return Response(
            {
                "overview": {
                    "total_grounds": grounds_qs.count(),
                    "approved_grounds": grounds_qs.filter(
                        approval_status=Ground.ApprovalStatus.APPROVED
                    ).count(),
                    "pending_grounds": grounds_qs.filter(
                        approval_status__in=[
                            Ground.ApprovalStatus.SUBMITTED,
                            Ground.ApprovalStatus.PENDING_REVIEW,
                        ]
                    ).count(),
                    "total_bookings": total_bookings,
                    "upcoming_bookings": upcoming_bookings,
                    "today_bookings": today_bookings,
                    "monthly_gross_revenue": str(monthly_rev["gross"] or Decimal("0.00")),
                    "monthly_net_earnings": str(monthly_rev["owner_net"] or Decimal("0.00")),
                    "available_slots": available_slots,
                    "booked_slots": booked_slots,
                    "blocked_slots": blocked_slots,
                    "subscription_status": active_sub.status if active_sub else "none",
                    "subscription_plan": active_sub.plan_name if active_sub else None,
                },
                "booking_trends": trends,
                "busy_slots": busy_slots,
                "less_busy_slots": less_busy_slots,
                "ground_performance": ground_perf,
                "sport_performance": sport_perf,
                "recent_bookings": BookingSerializer(recent, many=True).data,
            }
        )

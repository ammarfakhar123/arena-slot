from decimal import Decimal
from django.contrib.auth import get_user_model
from django.db.models import Q, Sum
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView
from apps.accounts.permissions import IsAdminUserRole
from apps.bookings.models import Booking
from apps.bookings.serializers import BookingSerializer
from apps.deals.models import FeedPost, FeedStory, UserNotification
from apps.grounds.models import Ground
from apps.support.models import SupportRequest
from apps.support.serializers import SupportRequestSerializer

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


class AdminUserListView(APIView):
    permission_classes = [IsAdminUserRole]

    def get(self, request):
        qs = User.objects.exclude(role="admin").order_by("-created_at")
        role = request.query_params.get("role")
        search = (request.query_params.get("search") or "").strip()
        if role:
            qs = qs.filter(role=role)
        if search:
            qs = qs.filter(Q(name__icontains=search) | Q(email__icontains=search) | Q(city__icontains=search))
        data = [
            {
                "id": u.id,
                "name": u.name,
                "email": u.email,
                "phone": u.phone,
                "city": u.city,
                "role": u.role,
                "is_active": u.is_active,
                "created_at": u.created_at,
            }
            for u in qs[:100]
        ]
        return Response(data)


class AdminUserToggleSuspendView(APIView):
    permission_classes = [IsAdminUserRole]

    def post(self, request, pk):
        user = get_object_or_404(User, pk=pk)
        if user.role == "admin" or user.is_superuser:
            return Response({"detail": "Cannot suspend an admin account."}, status=status.HTTP_400_BAD_REQUEST)
        user.is_active = not user.is_active
        user.save(update_fields=["is_active", "updated_at"])
        return Response(
            {
                "id": user.id,
                "is_active": user.is_active,
                "detail": "Account suspended." if not user.is_active else "Account reactivated.",
            }
        )


class AdminUserWarnView(APIView):
    permission_classes = [IsAdminUserRole]

    def post(self, request, pk):
        user = get_object_or_404(User, pk=pk)
        message = (request.data.get("message") or "").strip()
        if not message:
            return Response({"detail": "Warning message is required."}, status=status.HTTP_400_BAD_REQUEST)
        notif = UserNotification.objects.create(
            recipient=user,
            actor=request.user,
            notif_type="warning",
            title="Admin Policy Warning",
            message=message[:300],
            link="/",
        )
        return Response({"id": notif.id, "detail": f"Warning sent to {user.name}."}, status=status.HTTP_201_CREATED)


class AdminGroundListView(APIView):
    permission_classes = [IsAdminUserRole]

    def get(self, request):
        qs = Ground.objects.select_related("owner").order_by("-created_at")
        approval = request.query_params.get("approval_status")
        if approval:
            qs = qs.filter(approval_status=approval)
        data = [
            {
                "id": g.id,
                "name": g.name,
                "owner_id": g.owner_id,
                "owner_name": g.owner.name,
                "owner_email": g.owner.email,
                "city": g.city,
                "area": g.area,
                "venue_type": g.venue_type,
                "approval_status": g.approval_status,
                "rejection_reason": g.rejection_reason,
                "is_active": g.is_active,
                "created_at": g.created_at,
            }
            for g in qs[:100]
        ]
        return Response(data)


class AdminGroundDecisionView(APIView):
    permission_classes = [IsAdminUserRole]

    def post(self, request, pk):
        ground = get_object_or_404(Ground.objects.select_related("owner"), pk=pk)
        decision = request.data.get("approval_status")
        if decision not in ("approved", "rejected", "pending"):
            return Response({"detail": "Invalid approval_status."}, status=status.HTTP_400_BAD_REQUEST)
        ground.approval_status = decision
        ground.rejection_reason = (request.data.get("rejection_reason") or "").strip() if decision == "rejected" else ""
        ground.save(update_fields=["approval_status", "rejection_reason", "updated_at"])

        UserNotification.objects.create(
            recipient=ground.owner,
            actor=request.user,
            notif_type="ground_decision",
            title=f"Ground {decision.title()}: {ground.name}",
            message=(
                f"Your ground {ground.name} has been {decision}."
                + (f" Reason: {ground.rejection_reason}" if ground.rejection_reason else "")
            )[:300],
            link="/owner/grounds",
        )
        return Response({"id": ground.id, "approval_status": ground.approval_status})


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


class AdminSupportListView(APIView):
    permission_classes = [IsAdminUserRole]

    def get(self, request):
        qs = SupportRequest.objects.select_related("owner", "ground").order_by("-created_at")
        return Response(SupportRequestSerializer(qs[:100], many=True).data)


class AdminSupportResolveView(APIView):
    permission_classes = [IsAdminUserRole]

    def patch(self, request, pk):
        ticket = get_object_or_404(SupportRequest.objects.select_related("owner"), pk=pk)
        new_status = request.data.get("status", SupportRequest.Status.RESOLVED)
        admin_reply = (request.data.get("admin_reply") or "").strip()
        if new_status not in ("open", "in_progress", "resolved", "closed"):
            return Response({"detail": "Invalid status."}, status=status.HTTP_400_BAD_REQUEST)
        ticket.status = new_status
        if admin_reply:
            ticket.admin_reply = admin_reply
        if new_status in ("resolved", "closed"):
            ticket.resolved_at = timezone.now()
        ticket.save()

        UserNotification.objects.create(
            recipient=ticket.owner,
            actor=request.user,
            notif_type="support_reply",
            title=f"Support Query {new_status.title()}: {ticket.subject}",
            message=(ticket.admin_reply or f"Your support ticket is now {new_status}.")[:300],
            link="/owner/support",
        )
        return Response(SupportRequestSerializer(ticket).data)


class AdminFeedDeleteView(APIView):
    permission_classes = [IsAdminUserRole]

    def delete(self, request, pk):
        post = get_object_or_404(FeedPost.objects.select_related("author"), pk=pk)
        author = post.author
        post.delete()
        if author.id != request.user.id:
            UserNotification.objects.create(
                recipient=author,
                actor=request.user,
                notif_type="moderation",
                title="Post Removed by Admin",
                message="One of your Community Feed posts was removed by an administrator for policy review.",
                link="/",
            )
        return Response(status=status.HTTP_204_NO_CONTENT)


class AdminStoryDeleteView(APIView):
    permission_classes = [IsAdminUserRole]

    def delete(self, request, pk):
        story = get_object_or_404(FeedStory, pk=pk)
        story.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

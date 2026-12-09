from django.contrib.auth import get_user_model
from django.db.models import Q
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.models import SuspensionAppeal
from apps.accounts.permissions import IsAdminUserRole
from apps.deals.models import UserNotification

User = get_user_model()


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
        data = []
        for u in qs.prefetch_related("suspension_appeals")[:100]:
            pending_appeal = next((a for a in u.suspension_appeals.all() if a.status == SuspensionAppeal.Status.PENDING), None)
            data.append(
                {
                    "id": u.id,
                    "name": u.name,
                    "email": u.email,
                    "phone": u.phone,
                    "city": u.city,
                    "role": u.role,
                    "is_official": u.is_official,
                    "verification_tier": u.verification_tier,
                    "verified_badge": u.get_effective_badge(),
                    "blue_tick_request_status": u.blue_tick_request_status,
                    "followers_count": u.user_followers.count(),
                    "is_active": u.is_active,
                    "is_suspended": u.is_suspended,
                    "suspended_reason": u.suspended_reason,
                    "booking_limit": u.booking_limit,
                    "can_post": u.can_post,
                    "can_chat": u.can_chat,
                    "pending_appeal": (
                        {
                            "id": pending_appeal.id,
                            "reason": pending_appeal.reason,
                            "created_at": pending_appeal.created_at,
                        }
                        if pending_appeal
                        else None
                    ),
                    "created_at": u.created_at,
                }
            )
        return Response(data)


class AdminUserToggleSuspendView(APIView):
    """Suspend/unsuspend a user without blocking login so they can submit appeals and view history."""

    permission_classes = [IsAdminUserRole]

    def post(self, request, pk):
        user = get_object_or_404(User, pk=pk)
        if user.role == "admin" or user.is_superuser:
            return Response({"detail": "Cannot suspend an admin account."}, status=status.HTTP_400_BAD_REQUEST)

        will_suspend = not user.is_suspended
        user.is_active = True  # Suspended users retain portal access (to appeal & browse) with booking/post/chat limits
        user.is_suspended = will_suspend

        if will_suspend:
            reason = (request.data.get("reason") or "").strip() or "Account restricted by Admin moderation."
            user.suspended_reason = reason[:300]
            user.suspended_at = timezone.now()
            if "booking_limit" in request.data:
                try:
                    user.booking_limit = max(0, int(request.data.get("booking_limit")))
                except (TypeError, ValueError):
                    pass
            if "can_post" in request.data:
                user.can_post = bool(request.data.get("can_post"))
            if "can_chat" in request.data:
                user.can_chat = bool(request.data.get("can_chat"))
            UserNotification.objects.create(
                recipient=user,
                actor=request.user,
                notif_type="warning",
                title="Account Suspended (Appeal Available)",
                message=f"Reason: {user.suspended_reason}. Active bookings limited to {user.booking_limit}. Visit Profile to submit an appeal.",
                link="/profile",
            )
        else:
            user.suspended_reason = ""
            user.suspended_at = None
            user.can_post = True
            user.can_chat = True
            SuspensionAppeal.objects.filter(user=user, status=SuspensionAppeal.Status.PENDING).update(
                status=SuspensionAppeal.Status.APPROVED,
                admin_note="Suspension lifted by Admin.",
                reviewed_by=request.user,
            )
            UserNotification.objects.create(
                recipient=user,
                actor=request.user,
                notif_type="verification",
                title="Account Suspension Lifted",
                message="Your account restrictions have been removed by Admin.",
                link="/profile",
            )

        user.save(
            update_fields=[
                "is_active",
                "is_suspended",
                "suspended_reason",
                "suspended_at",
                "booking_limit",
                "can_post",
                "can_chat",
                "updated_at",
            ]
        )
        return Response(
            {
                "id": user.id,
                "is_active": user.is_active,
                "is_suspended": user.is_suspended,
                "booking_limit": user.booking_limit,
                "can_post": user.can_post,
                "can_chat": user.can_chat,
                "detail": "Account suspended with booking limit." if user.is_suspended else "Account suspension lifted.",
            }
        )


class AdminUserRestrictionsView(APIView):
    """Toggle fine-grained post/chat blocks and booking limit for a user."""

    permission_classes = [IsAdminUserRole]

    def post(self, request, pk):
        user = get_object_or_404(User, pk=pk)
        if user.role == "admin" or user.is_superuser:
            return Response({"detail": "Cannot restrict an admin account."}, status=status.HTTP_400_BAD_REQUEST)

        if "can_post" in request.data:
            user.can_post = bool(request.data.get("can_post"))
        if "can_chat" in request.data:
            user.can_chat = bool(request.data.get("can_chat"))
        if "booking_limit" in request.data:
            try:
                user.booking_limit = max(0, int(request.data.get("booking_limit")))
            except (TypeError, ValueError):
                return Response({"detail": "booking_limit must be an integer >= 0."}, status=status.HTTP_400_BAD_REQUEST)
        if "is_suspended" in request.data:
            user.is_suspended = bool(request.data.get("is_suspended"))
            if user.is_suspended and not user.suspended_at:
                user.suspended_at = timezone.now()
            elif not user.is_suspended:
                user.suspended_at = None
                user.suspended_reason = ""
        if "suspended_reason" in request.data:
            user.suspended_reason = str(request.data.get("suspended_reason") or "")[:300]

        user.save(
            update_fields=[
                "is_suspended",
                "suspended_reason",
                "suspended_at",
                "booking_limit",
                "can_post",
                "can_chat",
                "updated_at",
            ]
        )
        return Response(
            {
                "id": user.id,
                "is_suspended": user.is_suspended,
                "booking_limit": user.booking_limit,
                "can_post": user.can_post,
                "can_chat": user.can_chat,
                "detail": f"Updated permissions for {user.name}.",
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

from django.contrib.auth import get_user_model
from django.shortcuts import get_object_or_404
from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.models import SuspensionAppeal
from apps.accounts.permissions import IsAdminUserRole
from apps.deals.models import UserNotification

User = get_user_model()


class MyAppealView(APIView):
    """Allow suspended or restricted users to view their appeal history and submit an appeal."""

    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        appeals = SuspensionAppeal.objects.filter(user=request.user)[:10]
        return Response(
            [
                {
                    "id": a.id,
                    "reason": a.reason,
                    "status": a.status,
                    "admin_note": a.admin_note,
                    "created_at": a.created_at,
                    "updated_at": a.updated_at,
                }
                for a in appeals
            ]
        )

    def post(self, request):
        user = request.user
        is_restricted = user.is_suspended or not user.can_post or not user.can_chat
        if not is_restricted:
            return Response(
                {"detail": "Your account currently has no active suspension or restrictions."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if SuspensionAppeal.objects.filter(user=user, status=SuspensionAppeal.Status.PENDING).exists():
            return Response(
                {"detail": "You already have a pending appeal under Admin review."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        reason = (request.data.get("reason") or "").strip()
        if len(reason) < 5:
            return Response(
                {"detail": "Please explain why your suspension/restriction should be lifted (min 5 chars)."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        appeal = SuspensionAppeal.objects.create(user=user, reason=reason)
        for admin_user in User.objects.filter(role=User.Role.ADMIN, is_active=True)[:5]:
            UserNotification.objects.create(
                recipient=admin_user,
                actor=user,
                notif_type="appeal",
                title=f"Suspension Appeal from {user.name}",
                message=reason[:200],
                link="/admin/users",
            )
        return Response(
            {
                "id": appeal.id,
                "reason": appeal.reason,
                "status": appeal.status,
                "admin_note": appeal.admin_note,
                "created_at": appeal.created_at,
            },
            status=status.HTTP_201_CREATED,
        )


class AdminAppealListView(APIView):
    """List pending and recent suspension appeals for Admin moderation."""

    permission_classes = [IsAdminUserRole]

    def get(self, request):
        status_filter = request.query_params.get("status")
        qs = SuspensionAppeal.objects.select_related("user")
        if status_filter:
            qs = qs.filter(status=status_filter)
        return Response(
            [
                {
                    "id": a.id,
                    "user_id": a.user_id,
                    "user_name": a.user.name,
                    "user_email": a.user.email,
                    "user_role": a.user.role,
                    "is_suspended": a.user.is_suspended,
                    "can_post": a.user.can_post,
                    "can_chat": a.user.can_chat,
                    "booking_limit": a.user.booking_limit,
                    "reason": a.reason,
                    "status": a.status,
                    "admin_note": a.admin_note,
                    "created_at": a.created_at,
                }
                for a in qs[:50]
            ]
        )


class AdminAppealDecideView(APIView):
    """Approve (unsuspend + restore post/chat) or reject a user's suspension appeal."""

    permission_classes = [IsAdminUserRole]

    def post(self, request, pk):
        appeal = get_object_or_404(SuspensionAppeal.objects.select_related("user"), pk=pk)
        decision = request.data.get("decision")  # 'approve' | 'reject'
        admin_note = (request.data.get("admin_note") or "").strip()[:300]

        if decision not in ("approve", "reject"):
            return Response({"detail": "decision must be 'approve' or 'reject'."}, status=status.HTTP_400_BAD_REQUEST)

        target = appeal.user
        appeal.reviewed_by = request.user
        if decision == "approve":
            appeal.status = SuspensionAppeal.Status.APPROVED
            appeal.admin_note = admin_note or "Appeal approved. Full access restored."
            target.is_suspended = False
            target.suspended_reason = ""
            target.suspended_at = None
            target.can_post = True
            target.can_chat = True
            target.save(
                update_fields=["is_suspended", "suspended_reason", "suspended_at", "can_post", "can_chat", "updated_at"]
            )
            title = "Suspension Appeal Approved"
        else:
            appeal.status = SuspensionAppeal.Status.REJECTED
            appeal.admin_note = admin_note or "Appeal reviewed and declined."
            title = "Suspension Appeal Declined"

        appeal.save(update_fields=["status", "admin_note", "reviewed_by", "updated_at"])
        UserNotification.objects.create(
            recipient=target,
            actor=request.user,
            notif_type="appeal_decision",
            title=title,
            message=appeal.admin_note,
            link="/profile",
        )
        return Response(
            {
                "id": appeal.id,
                "status": appeal.status,
                "admin_note": appeal.admin_note,
                "detail": f"Appeal {appeal.status} for {target.name}.",
            }
        )

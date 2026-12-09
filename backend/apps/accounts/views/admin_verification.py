from django.contrib.auth import get_user_model
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.permissions import IsAdminUserRole
from apps.deals.models import UserNotification
from apps.grounds.models import Ground

User = get_user_model()


class AdminVerificationListView(APIView):
    """List pending 1k+ follower permanent Blue Tick requests for users and grounds."""

    permission_classes = [IsAdminUserRole]

    def get(self, request):
        pending_users = [
            {
                "target_type": "user",
                "id": u.id,
                "name": u.name,
                "subtitle": u.email,
                "followers_count": u.user_followers.count(),
                "verification_tier": u.verification_tier,
                "verified_badge": u.get_effective_badge(),
                "blue_tick_request_status": u.blue_tick_request_status,
            }
            for u in User.objects.filter(blue_tick_request_status="pending").order_by("-updated_at")
        ]
        pending_grounds = [
            {
                "target_type": "ground",
                "id": g.id,
                "name": g.name,
                "subtitle": f"{g.city} · Owner: {g.owner.name}",
                "followers_count": g.followers.count(),
                "verification_tier": g.verification_tier,
                "verified_badge": g.get_effective_badge(),
                "blue_tick_request_status": g.blue_tick_request_status,
            }
            for g in Ground.objects.select_related("owner").filter(blue_tick_request_status="pending").order_by("-updated_at")
        ]
        return Response({"pending_users": pending_users, "pending_grounds": pending_grounds})


class AdminVerificationDecideView(APIView):
    """Grant grey/permanent blue tick or reject a Blue Tick application."""

    permission_classes = [IsAdminUserRole]

    def post(self, request):
        target_type = request.data.get("target_type")  # 'user' | 'ground'
        target_id = request.data.get("target_id")
        decision = request.data.get("decision")  # 'blue_permanent' | 'grey' | 'reject' | 'none'

        if decision not in ("blue_permanent", "grey", "reject", "none"):
            return Response({"detail": "Invalid verification decision."}, status=status.HTTP_400_BAD_REQUEST)

        if target_type == "ground":
            ground = get_object_or_404(Ground.objects.select_related("owner"), pk=target_id)
            if decision == "blue_permanent":
                ground.verification_tier = "blue_permanent"
                ground.blue_tick_expires_at = None
                ground.blue_tick_request_status = "approved"
            elif decision == "grey":
                ground.verification_tier = "grey"
                ground.blue_tick_expires_at = None
            elif decision == "reject":
                ground.blue_tick_request_status = "rejected"
            else:
                ground.verification_tier = "none"
                ground.blue_tick_expires_at = None
                ground.blue_tick_request_status = "none"
            ground.save(update_fields=["verification_tier", "blue_tick_expires_at", "blue_tick_request_status", "updated_at"])

            UserNotification.objects.create(
                recipient=ground.owner,
                actor=request.user,
                notif_type="verification",
                title=f"Verification Updated: {ground.name}",
                message=f"Admin updated verification badge for {ground.name} to '{ground.get_effective_badge()}'.",
                link="/owner/grounds",
            )
            return Response(
                {
                    "target_type": "ground",
                    "id": ground.id,
                    "verified_badge": ground.get_effective_badge(),
                    "verification_tier": ground.verification_tier,
                    "detail": f"Updated {ground.name} verification status.",
                }
            )

        user = get_object_or_404(User, pk=target_id)
        if decision == "blue_permanent":
            user.verification_tier = User.VerificationTier.BLUE_PERMANENT
            user.blue_tick_expires_at = None
            user.blue_tick_request_status = User.BlueTickRequestStatus.APPROVED
        elif decision == "grey":
            user.verification_tier = User.VerificationTier.GREY
            user.blue_tick_expires_at = None
        elif decision == "reject":
            user.blue_tick_request_status = User.BlueTickRequestStatus.REJECTED
        else:
            user.verification_tier = User.VerificationTier.NONE
            user.blue_tick_expires_at = None
            user.blue_tick_request_status = User.BlueTickRequestStatus.NONE
        user.save(update_fields=["verification_tier", "blue_tick_expires_at", "blue_tick_request_status", "updated_at"])

        UserNotification.objects.create(
            recipient=user,
            actor=request.user,
            notif_type="verification",
            title="Account Verification Updated",
            message=f"Your verification badge is now '{user.get_effective_badge()}'.",
            link="/profile",
        )
        return Response(
            {
                "target_type": "user",
                "id": user.id,
                "verified_badge": user.get_effective_badge(),
                "verification_tier": user.verification_tier,
                "detail": f"Updated {user.name}'s verification badge.",
            }
        )

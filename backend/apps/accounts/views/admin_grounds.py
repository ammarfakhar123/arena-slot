from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.permissions import IsAdminUserRole
from apps.deals.models import UserNotification
from apps.grounds.models import Ground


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
                "verification_tier": g.verification_tier,
                "verified_badge": g.get_effective_badge(),
                "blue_tick_request_status": g.blue_tick_request_status,
                "followers_count": g.followers.count(),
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
        if decision == "approved" and ground.verification_tier == "none":
            ground.verification_tier = "grey"
        ground.rejection_reason = (request.data.get("rejection_reason") or "").strip() if decision == "rejected" else ""
        ground.save(update_fields=["approval_status", "verification_tier", "rejection_reason", "updated_at"])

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

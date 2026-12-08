from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.permissions import IsAdminUserRole
from apps.deals.models import UserNotification
from apps.support.models import SupportRequest
from apps.support.serializers import SupportRequestSerializer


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

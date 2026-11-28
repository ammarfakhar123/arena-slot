from rest_framework import permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from ..models import UserNotification
from ..serializers import UserNotificationSerializer


class UserNotificationListView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        qs = UserNotification.objects.filter(recipient=request.user).select_related("actor")
        unread_count = qs.filter(is_read=False).count()
        return Response(
            {
                "unread_count": unread_count,
                "results": UserNotificationSerializer(qs[:30], many=True).data,
            }
        )


class UserNotificationMarkReadView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        notif_id = request.data.get("notification_id")
        qs = UserNotification.objects.filter(recipient=request.user, is_read=False)
        if notif_id:
            qs = qs.filter(id=notif_id)
        qs.update(is_read=True)
        unread_count = UserNotification.objects.filter(recipient=request.user, is_read=False).count()
        return Response({"unread_count": unread_count})

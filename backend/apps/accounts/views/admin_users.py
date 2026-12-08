from django.contrib.auth import get_user_model
from django.db.models import Q
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView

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

from django.contrib.auth import get_user_model
from django.db.models import Q
from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from ..models import ChatThread
from ..serializers import ChatThreadSerializer
from ..services import ChatService

User = get_user_model()


class ChatThreadListCreateView(APIView):
    """List user conversations or start a new ground/direct conversation."""

    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user
        qs = (
            ChatThread.objects.filter(Q(player=user) | Q(owner=user))
            .select_related("ground", "player", "owner")
            .prefetch_related("messages__sender")
        )
        return Response(ChatThreadSerializer(qs, many=True).data)

    def post(self, request):
        thread = ChatService.start_or_get_conversation(
            request.user,
            ground_id=request.data.get("ground_id"),
            recipient_id=request.data.get("recipient_id"),
            initial_message=request.data.get("message") or "",
        )
        return Response(ChatThreadSerializer(thread).data, status=status.HTTP_201_CREATED)


class ChatPeopleSearchView(APIView):
    """Search active users to start a direct conversation."""

    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        q = (request.query_params.get("search") or "").strip()
        qs = User.objects.filter(is_active=True).exclude(id=request.user.id)
        if q:
            qs = qs.filter(Q(name__icontains=q) | Q(email__icontains=q) | Q(city__icontains=q))
        results = [
            {
                "id": u.id,
                "name": u.name,
                "role": u.role,
                "city": u.city,
                "avatar_url": request.build_absolute_uri(u.avatar.url) if u.avatar else "",
            }
            for u in qs.order_by("name")[:20]
        ]
        return Response(results)

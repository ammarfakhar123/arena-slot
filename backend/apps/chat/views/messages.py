from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from ..serializers import ChatMessageSerializer
from ..services import ChatService


class ChatMessageListCreateView(APIView):
    """Fetch or post messages inside an authorized conversation thread."""

    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, thread_id):
        thread = ChatService.get_authorized_thread(request.user, thread_id)
        msgs = thread.messages.select_related("sender").all()
        return Response(ChatMessageSerializer(msgs, many=True, context={"request": request}).data)

    def post(self, request, thread_id):
        thread = ChatService.get_authorized_thread(request.user, thread_id)
        msg = ChatService.send_thread_message(
            request.user, thread, request.data.get("message") or ""
        )
        return Response(ChatMessageSerializer(msg, context={"request": request}).data, status=status.HTTP_201_CREATED)

from django.shortcuts import get_object_or_404
from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from ..models import CommunityGroup
from ..serializers import CommunityGroupSerializer, GroupMessageSerializer
from ..services import ChatService, _require_can_chat


class CommunityGroupListCreateView(APIView):
    """List or create community chat groups."""

    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        groups = CommunityGroup.objects.select_related("creator").prefetch_related("members").all()
        return Response(
            CommunityGroupSerializer(groups, many=True, context={"request": request}).data
        )

    def post(self, request):
        _require_can_chat(request.user)
        serializer = CommunityGroupSerializer(data=request.data, context={"request": request})
        serializer.is_valid(raise_exception=True)
        group = serializer.save(creator=request.user)
        group.members.add(request.user)
        return Response(
            CommunityGroupSerializer(group, context={"request": request}).data,
            status=status.HTTP_201_CREATED,
        )


class CommunityGroupJoinToggleView(APIView):
    """Join or leave a community chat group."""

    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        group = ChatService.toggle_group_membership(request.user, pk)
        return Response(CommunityGroupSerializer(group, context={"request": request}).data)


class GroupMessageListCreateView(APIView):
    """List or send messages in a community chat group."""

    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, pk):
        group = get_object_or_404(CommunityGroup, pk=pk)
        msgs = group.messages.select_related("sender").all()[:100]
        return Response(GroupMessageSerializer(msgs, many=True, context={"request": request}).data)

    def post(self, request, pk):
        msg = ChatService.post_group_message(request.user, pk, request.data.get("text") or "")
        return Response(GroupMessageSerializer(msg, context={"request": request}).data, status=status.HTTP_201_CREATED)

from django.contrib.auth import get_user_model
from django.db import transaction
from django.db.models import Q
from django.shortcuts import get_object_or_404
from rest_framework import permissions, status
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.response import Response
from rest_framework.views import APIView
from apps.deals.models import UserNotification
from apps.grounds.models import Ground

User = get_user_model()
from .models import ChatMessage, ChatThread, CommunityGroup, DiscountCoupon, GroupMessage
from .serializers import (
    ChatMessageSerializer,
    ChatThreadSerializer,
    CommunityGroupSerializer,
    DiscountCouponSerializer,
    GroupMessageSerializer,
    IssueCouponSerializer,
)


def _get_authorized_thread(user, thread_id):
    thread = get_object_or_404(
        ChatThread.objects.select_related("ground", "player", "owner"), pk=thread_id
    )
    if user.id not in (thread.player_id, thread.owner_id):
        raise PermissionDenied("You are not a participant in this chat thread.")
    return thread


class ChatThreadListCreateView(APIView):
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
        ground_id = request.data.get("ground_id")
        recipient_id = request.data.get("recipient_id")
        if ground_id:
            ground = get_object_or_404(Ground.objects.select_related("owner"), pk=ground_id)
            if ground.owner_id == request.user.id:
                raise ValidationError("You are the owner of this ground.")
            thread, _ = ChatThread.objects.get_or_create(
                ground=ground,
                player=request.user,
                defaults={"owner": ground.owner},
            )
        elif recipient_id:
            recipient = get_object_or_404(User, pk=recipient_id, is_active=True)
            if recipient.id == request.user.id:
                raise ValidationError("Cannot start a chat with yourself.")
            thread = (
                ChatThread.objects.filter(ground__isnull=True)
                .filter(
                    Q(player=request.user, owner=recipient) | Q(player=recipient, owner=request.user)
                )
                .first()
            )
            if not thread:
                thread = ChatThread.objects.create(
                    ground=None, player=request.user, owner=recipient
                )
        else:
            raise ValidationError("ground_id or recipient_id is required.")

        initial_msg = (request.data.get("message") or "").strip()
        if initial_msg:
            ChatMessage.objects.create(thread=thread, sender=request.user, message=initial_msg)
            thread.save(update_fields=["updated_at"])
        return Response(ChatThreadSerializer(thread).data, status=status.HTTP_201_CREATED)


class ChatMessageListCreateView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, thread_id):
        thread = _get_authorized_thread(request.user, thread_id)
        msgs = thread.messages.select_related("sender").all()
        return Response(ChatMessageSerializer(msgs, many=True).data)

    def post(self, request, thread_id):
        thread = _get_authorized_thread(request.user, thread_id)
        text = (request.data.get("message") or "").strip()
        if not text:
            raise ValidationError("Message cannot be empty.")
        msg = ChatMessage.objects.create(thread=thread, sender=request.user, message=text)
        thread.save(update_fields=["updated_at"])
        recipient_id = thread.owner_id if request.user.id == thread.player_id else thread.player_id
        UserNotification.objects.create(
            recipient_id=recipient_id,
            actor=request.user,
            notif_type="chat",
            title=f"New message from {request.user.name}",
            message=text[:200],
            link="/player/messages" if thread.owner_id == request.user.id else "/owner/messages",
        )
        return Response(ChatMessageSerializer(msg).data, status=status.HTTP_201_CREATED)


class ChatPeopleSearchView(APIView):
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


class IssueCouponView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, thread_id):
        thread = _get_authorized_thread(request.user, thread_id)
        if request.user.id != thread.owner_id:
            raise PermissionDenied("Only the Ground Owner can issue discount coupons.")

        serializer = IssueCouponSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        dtype = serializer.validated_data["discount_type"]
        dval = serializer.validated_data["discount_value"]
        note = serializer.validated_data.get("note", "").strip()

        with transaction.atomic():
            coupon = DiscountCoupon.objects.create(
                ground=thread.ground,
                created_by=request.user,
                player=thread.player,
                discount_type=dtype,
                discount_value=dval,
            )
            label = f"{int(dval)}% OFF" if dtype == DiscountCoupon.DiscountType.PERCENT else f"PKR {int(dval)} OFF"
            body = note or f"I've issued a {label} discount coupon for {thread.ground.name}. Apply code {coupon.code} on checkout!"
            msg = ChatMessage.objects.create(
                thread=thread,
                sender=request.user,
                message=body,
                coupon_code=coupon.code,
            )
            thread.save(update_fields=["updated_at"])

        return Response(
            {
                "coupon": DiscountCouponSerializer(coupon).data,
                "message": ChatMessageSerializer(msg).data,
            },
            status=status.HTTP_201_CREATED,
        )


class CommunityGroupListCreateView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        groups = CommunityGroup.objects.select_related("creator").prefetch_related("members").all()
        return Response(CommunityGroupSerializer(groups, many=True, context={"request": request}).data)

    def post(self, request):
        serializer = CommunityGroupSerializer(data=request.data, context={"request": request})
        serializer.is_valid(raise_exception=True)
        group = serializer.save(creator=request.user)
        group.members.add(request.user)
        return Response(
            CommunityGroupSerializer(group, context={"request": request}).data,
            status=status.HTTP_201_CREATED,
        )


class CommunityGroupJoinToggleView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        group = get_object_or_404(CommunityGroup, pk=pk)
        if group.members.filter(id=request.user.id).exists():
            group.members.remove(request.user)
        else:
            group.members.add(request.user)
        return Response(CommunityGroupSerializer(group, context={"request": request}).data)


class GroupMessageListCreateView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, pk):
        group = get_object_or_404(CommunityGroup, pk=pk)
        msgs = group.messages.select_related("sender").all()[:100]
        return Response(GroupMessageSerializer(msgs, many=True).data)

    def post(self, request, pk):
        group = get_object_or_404(CommunityGroup, pk=pk)
        text = (request.data.get("text") or "").strip()
        if not text:
            return Response({"detail": "Message text is required."}, status=status.HTTP_400_BAD_REQUEST)
        if not group.members.filter(id=request.user.id).exists():
            group.members.add(request.user)
        msg = GroupMessage.objects.create(group=group, sender=request.user, text=text)
        return Response(GroupMessageSerializer(msg).data, status=status.HTTP_201_CREATED)

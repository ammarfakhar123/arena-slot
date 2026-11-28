from django.db import transaction
from django.shortcuts import get_object_or_404
from rest_framework import permissions, status
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.response import Response
from rest_framework.views import APIView
from apps.grounds.models import Ground
from .models import ChatMessage, ChatThread, DiscountCoupon
from .serializers import (
    ChatMessageSerializer,
    ChatThreadSerializer,
    DiscountCouponSerializer,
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
        if user.role == "player":
            qs = ChatThread.objects.filter(player=user)
        elif user.role == "ground_owner":
            qs = ChatThread.objects.filter(owner=user)
        else:
            qs = ChatThread.objects.none()
        qs = qs.select_related("ground", "player", "owner").prefetch_related("messages__sender")
        return Response(ChatThreadSerializer(qs, many=True).data)

    def post(self, request):
        if request.user.role != "player":
            raise PermissionDenied("Only players can initiate negotiation chats with ground owners.")
        ground_id = request.data.get("ground_id")
        if not ground_id:
            raise ValidationError("ground_id is required.")
        ground = get_object_or_404(Ground.objects.select_related("owner"), pk=ground_id)
        thread, _ = ChatThread.objects.get_or_create(
            ground=ground,
            player=request.user,
            defaults={"owner": ground.owner},
        )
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
        return Response(ChatMessageSerializer(msg).data, status=status.HTTP_201_CREATED)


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

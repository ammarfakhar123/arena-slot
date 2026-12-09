from django.contrib.auth import get_user_model
from django.db import transaction
from django.db.models import Q
from django.shortcuts import get_object_or_404
from rest_framework.exceptions import PermissionDenied, ValidationError

from apps.deals.models import UserNotification
from apps.grounds.models import Ground
from .models import ChatMessage, ChatThread, CommunityGroup, DiscountCoupon, GroupMessage

User = get_user_model()


def _require_can_chat(user):
    user.refresh_from_db(fields=["can_chat"])
    if not getattr(user, "can_chat", True):
        raise PermissionDenied(
            "Admin has restricted you from sending chat messages or creating groups. You can submit an appeal from your profile."
        )


class ChatService:
    """Domain operations for conversations, messages, coupons, and community groups."""

    @staticmethod
    def get_authorized_thread(user, thread_id):
        thread = get_object_or_404(
            ChatThread.objects.select_related("ground", "player", "owner"), pk=thread_id
        )
        if user.id not in (thread.player_id, thread.owner_id):
            raise PermissionDenied("You are not a participant in this chat thread.")
        return thread

    @staticmethod
    def _notify_chat_recipient(recipient_id, sender, text, is_sender_owner):
        """Create an in-app bell notification for the other chat participant."""
        UserNotification.objects.create(
            recipient_id=recipient_id,
            actor=sender,
            notif_type="chat",
            title=f"New message from {sender.name}",
            message=text[:200],
            link="/player/messages" if is_sender_owner else "/owner/messages",
        )

    @staticmethod
    def start_or_get_conversation(user, *, ground_id=None, recipient_id=None, initial_message=""):
        """
        Find an existing conversation or create a new one.
        - If ground_id is given: starts a Player <-> Ground Owner negotiation thread.
        - If recipient_id is given: starts a general direct chat between two users.
        """
        if initial_message:
            _require_can_chat(user)
        if ground_id:
            ground = get_object_or_404(Ground.objects.select_related("owner"), pk=ground_id)
            if ground.owner_id == user.id:
                raise ValidationError("You are the owner of this ground.")
            thread, created = ChatThread.objects.get_or_create(
                ground=ground,
                player=user,
                defaults={"owner": ground.owner},
            )
            if created and not getattr(user, "can_chat", True):
                thread.delete()
                _require_can_chat(user)
        elif recipient_id:
            recipient = get_object_or_404(User, pk=recipient_id, is_active=True)
            if recipient.id == user.id:
                raise ValidationError("Cannot start a chat with yourself.")
            # Match existing direct thread regardless of which user initiated it first
            thread = (
                ChatThread.objects.filter(ground__isnull=True)
                .filter(Q(player=user, owner=recipient) | Q(player=recipient, owner=user))
                .first()
            )
            if not thread:
                _require_can_chat(user)
                thread = ChatThread.objects.create(ground=None, player=user, owner=recipient)
        else:
            raise ValidationError("ground_id or recipient_id is required.")

        clean_msg = (initial_message or "").strip()
        if clean_msg:
            ChatMessage.objects.create(thread=thread, sender=user, message=clean_msg)
            thread.save(update_fields=["updated_at"])
        return thread

    @classmethod
    def send_thread_message(cls, user, thread, text):
        _require_can_chat(user)
        clean_text = (text or "").strip()
        if not clean_text:
            raise ValidationError("Message cannot be empty.")
        msg = ChatMessage.objects.create(thread=thread, sender=user, message=clean_text)
        thread.save(update_fields=["updated_at"])

        recipient_id = thread.owner_id if user.id == thread.player_id else thread.player_id
        cls._notify_chat_recipient(recipient_id, user, clean_text, thread.owner_id == user.id)
        return msg

    @staticmethod
    def issue_coupon(user, thread, *, discount_type, discount_value, note=""):
        """Atomically generate a single-use DiscountCoupon and post its code into the chat."""
        if user.id != thread.owner_id:
            raise PermissionDenied("Only the Ground Owner can issue discount coupons.")
        with transaction.atomic():
            coupon = DiscountCoupon.objects.create(
                ground=thread.ground,
                created_by=user,
                player=thread.player,
                discount_type=discount_type,
                discount_value=discount_value,
            )
            label = (
                f"{int(discount_value)}% OFF"
                if discount_type == DiscountCoupon.DiscountType.PERCENT
                else f"PKR {int(discount_value)} OFF"
            )
            body = (
                note.strip()
                or f"I've issued a {label} discount coupon for {thread.ground.name}. Apply code {coupon.code} on checkout!"
            )
            msg = ChatMessage.objects.create(
                thread=thread,
                sender=user,
                message=body,
                coupon_code=coupon.code,
            )
            thread.save(update_fields=["updated_at"])
        return coupon, msg

    @staticmethod
    def toggle_group_membership(user, group_id):
        group = get_object_or_404(CommunityGroup, pk=group_id)
        if group.members.filter(id=user.id).exists():
            group.members.remove(user)
        else:
            group.members.add(user)
        return group

    @staticmethod
    def post_group_message(user, group_id, text):
        _require_can_chat(user)
        group = get_object_or_404(CommunityGroup, pk=group_id)
        clean_text = (text or "").strip()
        if not clean_text:
            raise ValidationError("Message text is required.")
        if not group.members.filter(id=user.id).exists():
            group.members.add(user)
        return GroupMessage.objects.create(group=group, sender=user, text=clean_text)

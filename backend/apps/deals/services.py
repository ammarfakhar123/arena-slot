from django.contrib.auth import get_user_model
from apps.follows.models import Follow
from .models import UserNotification

User = get_user_model()


def notify_followers_or_community(
    actor, title, message, notif_type="feed_post", ground=None, link="/deals"
):
    """Create notifications for ground followers or recent active users (excluding actor)."""
    recipient_ids = set()
    if ground is not None:
        recipient_ids.update(
            Follow.objects.filter(ground=ground).values_list("player_id", flat=True)
        )
    if not recipient_ids:
        recipient_ids.update(
            User.objects.filter(is_active=True)
            .exclude(id=actor.id)
            .values_list("id", flat=True)[:25]
        )
    recipient_ids.discard(actor.id)
    if not recipient_ids:
        return
    UserNotification.objects.bulk_create(
        [
            UserNotification(
                recipient_id=uid,
                actor=actor,
                notif_type=notif_type,
                title=title[:160],
                message=message[:320],
                link=link,
            )
            for uid in recipient_ids
        ]
    )

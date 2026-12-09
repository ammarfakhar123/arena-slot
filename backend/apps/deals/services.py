import re
from django.contrib.auth import get_user_model
from apps.follows.models import Follow
from .models import UserNotification

User = get_user_model()


def _extract_tagged_user_ids(text: str, exclude_id: int) -> set[int]:
    """
    Find active users mentioned via @Name or @handle inside a post or comment.
    Supports both @Hamza (first word / handle) and @"Full Name" or @Full Name prefixes.
    """
    if not text or "@" not in text:
        return set()

    # Extract tokens starting after '@' (up to 2 words so '@Bilal Mahmood' or '@ArenaSlot' matches)
    raw_mentions = re.findall(r"@([A-Za-z0-9_]+(?:\s+[A-Za-z0-9_]+)?)", text)
    if not raw_mentions:
        return set()

    tagged_ids = set()
    active_users = User.objects.filter(is_active=True).exclude(id=exclude_id).only("id", "name", "email")
    mentions_lower = [m.strip().lower() for m in raw_mentions]

    for u in active_users:
        full_name = (u.name or "").strip().lower()
        first_name = full_name.split()[0] if full_name else ""
        email_handle = (u.email or "").split("@")[0].lower()
        for m in mentions_lower:
            m_first = m.split()[0] if m else ""
            if (
                (full_name and (m == full_name or m.startswith(full_name)))
                or (first_name and len(first_name) >= 3 and m_first == first_name)
                or (email_handle and m_first == email_handle)
            ):
                tagged_ids.add(u.id)
                break
    return tagged_ids


def notify_tagged_and_followers(
    actor,
    text,
    notif_type="tag",
    ground=None,
    link="/",
    extra_recipient_ids=None,
):
    """
    Notify ONLY users who are explicitly tagged (@mention or tagged ground) or follow the tagged ground.
    Untagged general feed posts do NOT spam other users' notifications.
    """
    tagged_user_ids = _extract_tagged_user_ids(text, exclude_id=actor.id)
    ground_follower_ids = set()

    if ground is not None:
        # Notify ground owner & ground followers when a ground is tagged on a post
        if ground.owner_id and ground.owner_id != actor.id:
            tagged_user_ids.add(ground.owner_id)
        ground_follower_ids.update(
            Follow.objects.filter(ground=ground).values_list("player_id", flat=True)
        )

    if extra_recipient_ids:
        tagged_user_ids.update(extra_recipient_ids)

    tagged_user_ids.discard(actor.id)
    ground_follower_ids.discard(actor.id)

    notifications = []
    snippet = (text or "").strip()[:200] or "Shared an update on ArenaSlot"

    for uid in tagged_user_ids:
        notifications.append(
            UserNotification(
                recipient_id=uid,
                actor=actor,
                notif_type=notif_type,
                title=f"{actor.name} tagged you",
                message=snippet,
                link=link,
            )
        )

    for uid in ground_follower_ids - tagged_user_ids:
        notifications.append(
            UserNotification(
                recipient_id=uid,
                actor=actor,
                notif_type="feed_post",
                title=f"{actor.name} tagged {ground.name}",
                message=snippet,
                link=f"/grounds/{ground.id}",
            )
        )

    if notifications:
        UserNotification.objects.bulk_create(notifications)


def notify_followers_or_community(
    actor, title, message, notif_type="deal", ground=None, link="/deals"
):
    """Notify followers of a ground when the ground posts an official Deal/Update (never spams unrelated users)."""
    if ground is None:
        return
    recipient_ids = set(Follow.objects.filter(ground=ground).values_list("player_id", flat=True))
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

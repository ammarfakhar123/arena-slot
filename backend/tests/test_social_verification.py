from datetime import date, time, timedelta
from decimal import Decimal
import pytest
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient

from apps.accounts.models import SuspensionAppeal
from apps.chat.models import CommunityGroup
from apps.deals.models import FeedPost, UserNotification
from apps.follows.models import UserFollow
from apps.grounds.models import Ground, GroundSport, Sport
from apps.slots.models import TimeSlot

User = get_user_model()


@pytest.fixture
def api_client():
    return APIClient()


@pytest.fixture
def social_data(db):
    cricket = Sport.objects.create(name="Cricket", slug="cricket")
    official = User.objects.create_user(
        email="official@arenaslot.pk",
        name="ArenaSlot",
        password="Password123!",
        role="admin",
        is_official=True,
        verification_tier="blue_permanent",
        avatar_url_static="/arenaslot-logo.png",
    )
    admin = User.objects.create_user(
        email="admin@arenaslot.pk",
        name="Platform Admin",
        password="Password123!",
        role="admin",
        is_staff=True,
        is_superuser=True,
    )
    player = User.objects.create_user(
        email="p1@arenaslot.pk", name="Player One", password="Password123!", role="player", city="Lahore"
    )
    player2 = User.objects.create_user(
        email="p2@arenaslot.pk", name="Bilal", password="Password123!", role="player", city="Lahore"
    )
    owner = User.objects.create_user(
        email="o1@arenaslot.pk",
        name="Owner One",
        password="Password123!",
        role="ground_owner",
        city="Lahore",
        verification_tier="grey",
    )
    ground = Ground.objects.create(
        owner=owner,
        name="Arena Turf",
        city="Lahore",
        area="DHA",
        address="Plot 1, DHA",
        description="Approved pitch",
        venue_type="outdoor",
        approval_status=Ground.ApprovalStatus.APPROVED,
        verification_tier="grey",
    )
    GroundSport.objects.create(ground=ground, sport=cricket, base_price=Decimal("4000.00"), approved_price=Decimal("4000.00"))
    tomorrow = date.today() + timedelta(days=1)
    slot1 = TimeSlot.objects.create(ground=ground, slot_date=tomorrow, start_time=time(17, 0), end_time=time(18, 0))
    slot2 = TimeSlot.objects.create(ground=ground, slot_date=tomorrow, start_time=time(18, 0), end_time=time(19, 0))
    return {
        "official": official,
        "admin": admin,
        "player": player,
        "player2": player2,
        "owner": owner,
        "ground": ground,
        "cricket": cricket,
        "slot1": slot1,
        "slot2": slot2,
    }


def _auth(client, user):
    client.force_authenticate(user=user)
    return client


@pytest.mark.django_db
def test_registration_auto_follows_official_and_blocks_unfollow(api_client, social_data):
    resp = api_client.post(
        "/api/v1/auth/register/",
        {
            "email": "newplayer@arenaslot.pk",
            "name": "New Player",
            "password": "Password123!",
            "role": "player",
            "city": "Lahore",
        },
        format="json",
    )
    assert resp.status_code == 201
    new_user = User.objects.get(email="newplayer@arenaslot.pk")
    assert UserFollow.objects.filter(
        follower=new_user, following=social_data["official"], is_mandatory=True
    ).exists()

    _auth(api_client, new_user)
    unfollow_resp = api_client.post(
        "/api/v1/follows/users/toggle/",
        {"user_id": social_data["official"].id},
        format="json",
    )
    assert unfollow_resp.status_code == 400


@pytest.mark.django_db
def test_tag_only_notifications_and_whatsapp_emojis_and_connections(api_client, social_data):
    _auth(api_client, social_data["player"])
    # Post without mention should not spam unrelated users
    r1 = api_client.post(
        "/api/v1/deals/feed/",
        {"post_format": "text", "caption": "Great evening match at Lahore turf!"},
        format="json",
    )
    assert r1.status_code == 201
    assert not UserNotification.objects.filter(recipient=social_data["player2"], notif_type="tag").exists()

    # Post mentioning @Bilal notifies Bilal specifically
    r2 = api_client.post(
        "/api/v1/deals/feed/",
        {"post_format": "text", "caption": "Match invite with @Bilal at 6pm"},
        format="json",
    )
    assert r2.status_code == 201
    post_id = r2.data["id"]
    assert UserNotification.objects.filter(recipient=social_data["player2"], notif_type="tag").exists()

    # Extended WhatsApp emoji reaction works cleanly
    react = api_client.post(f"/api/v1/deals/feed/{post_id}/react/", {"reaction_type": "🔥"}, format="json")
    assert react.status_code == 200
    assert react.data["user_reaction"] == "🔥"
    assert react.data["reaction_counts"].get("🔥") == 1

    # Inline user follow reflects on feed + profile connections
    toggle = api_client.post("/api/v1/follows/users/toggle/", {"user_id": social_data["player2"].id}, format="json")
    assert toggle.status_code == 200
    assert toggle.data["followed"] is True

    conn = api_client.get(f"/api/v1/auth/users/{social_data['player'].id}/connections/")
    assert conn.status_code == 200
    assert any(u["id"] == social_data["player2"].id for u in conn.data["following_users"])


@pytest.mark.django_db
def test_blue_tick_1k_eligibility_and_pkr_100_purchase(api_client, social_data):
    _auth(api_client, social_data["player"])
    # Below 1000 followers cannot apply for permanent free Blue Tick
    fail_apply = api_client.post("/api/v1/auth/verification/apply/", {}, format="json")
    assert fail_apply.status_code == 400

    # Purchase monthly Blue Tick (PKR 100) and verify via verification_token
    buy = api_client.post(
        "/api/v1/auth/verification/purchase/",
        {"idempotency_key": "blue-100-test-key", "phone": "03001234567"},
        format="json",
    )
    assert buy.status_code == 201
    assert Decimal(buy.data["payment"]["amount"]) == Decimal("100.00")

    verify = api_client.post(
        "/api/v1/payments/verify/",
        {
            "transaction_id": buy.data["payment"]["transaction_id"],
            "verification_token": buy.data["gateway"]["verification_token"],
            "simulated_outcome": "successful",
        },
        format="json",
    )
    assert verify.status_code == 200
    assert verify.data["status"] == "successful"
    social_data["player"].refresh_from_db()
    assert social_data["player"].get_effective_badge() == "blue"


@pytest.mark.django_db
def test_suspension_booking_limit_post_chat_blocks_and_appeal_flow(api_client, social_data):
    player = social_data["player"]
    admin = social_data["admin"]
    _auth(api_client, admin)

    # Admin suspends user (login remains active, booking limit = 1) + blocks posts and chat
    sus = api_client.post(
        f"/api/v1/admin/users/{player.id}/toggle-suspend/",
        {"reason": "Too many no-shows", "booking_limit": 1},
        format="json",
    )
    assert sus.status_code == 200
    assert sus.data["is_suspended"] is True
    assert sus.data["is_active"] is True

    restr = api_client.post(
        f"/api/v1/admin/users/{player.id}/restrictions/",
        {"can_post": False, "can_chat": False},
        format="json",
    )
    assert restr.status_code == 200
    assert restr.data["can_post"] is False
    assert restr.data["can_chat"] is False

    # User can STILL log in cleanly via /auth/login/
    api_client.force_authenticate(user=None)
    login_resp = api_client.post(
        "/api/v1/auth/login/",
        {"email": player.email, "password": "Password123!"},
        format="json",
    )
    assert login_resp.status_code == 200
    assert login_resp.data["user"]["is_suspended"] is True

    # Suspended player: booking 1 succeeds, booking 2 hits booking_limit=1
    _auth(api_client, player)
    b1 = api_client.post("/api/v1/bookings/", {"slot_id": social_data["slot1"].id}, format="json")
    assert b1.status_code == 201
    b2 = api_client.post("/api/v1/bookings/", {"slot_id": social_data["slot2"].id}, format="json")
    assert b2.status_code == 403

    # Post and chat are blocked while browsing/appealing still work
    post_blocked = api_client.post("/api/v1/deals/feed/", {"post_format": "text", "caption": "Blocked?"}, format="json")
    assert post_blocked.status_code == 403

    chat_blocked = api_client.post(
        "/api/v1/chat/threads/",
        {"recipient_id": social_data["player2"].id, "initial_message": "Hi"},
        format="json",
    )
    assert chat_blocked.status_code == 403

    group = CommunityGroup.objects.create(name="Lahore Strikers", creator=social_data["player2"])
    grp_blocked = api_client.post(f"/api/v1/chat/groups/{group.id}/messages/", {"text": "Hello"}, format="json")
    assert grp_blocked.status_code == 403

    # Submit appeal
    appeal_resp = api_client.post(
        "/api/v1/auth/appeals/",
        {"reason": "I will attend all my slots cleanly going forward."},
        format="json",
    )
    assert appeal_resp.status_code == 201
    appeal_id = appeal_resp.data["id"]

    # Admin approves appeal -> restores full access
    _auth(api_client, admin)
    approve = api_client.post(
        f"/api/v1/admin/appeals/{appeal_id}/decide/",
        {"decision": "approve", "admin_note": "Restored cleanly"},
        format="json",
    )
    assert approve.status_code == 200
    assert approve.data["status"] == SuspensionAppeal.Status.APPROVED

    player.refresh_from_db()
    assert player.is_suspended is False
    assert player.can_post is True
    assert player.can_chat is True
    assert FeedPost.objects.count() == 0

    _auth(api_client, player)
    post_ok = api_client.post("/api/v1/deals/feed/", {"post_format": "text", "caption": "Back online!"}, format="json")
    assert post_ok.status_code == 201

import pytest
from rest_framework.test import APIClient
from django.contrib.auth import get_user_model
from apps.grounds.models import Ground, Sport, GroundSport

User = get_user_model()


@pytest.mark.django_db
def test_chat_conversations_messages_coupons_and_groups():
    client = APIClient()
    player = User.objects.create_user(
        email="chatp@test.pk", name="Chat Player", password="Password123!", role="player", city="Lahore"
    )
    owner = User.objects.create_user(
        email="chato@test.pk", name="Chat Owner", password="Password123!", role="ground_owner", city="Lahore"
    )
    sport = Sport.objects.create(name="Futsal", slug="futsal")
    ground = Ground.objects.create(
        owner=owner,
        name="Modular Arena",
        city="Lahore",
        area="Johar Town",
        address="Plot 12",
        description="Test arena",
        approval_status=Ground.ApprovalStatus.APPROVED,
    )
    GroundSport.objects.create(ground=ground, sport=sport, base_price="4000.00")

    # 1. Start a conversation thread as player
    client.force_authenticate(user=player)
    t_res = client.post(
        "/api/v1/chat/threads/",
        {"ground_id": ground.id, "message": "Hi, any weekend discount?"},
        format="json",
    )
    assert t_res.status_code == 201
    thread_id = t_res.data["id"]

    # 2. Send a message in conversation
    m_res = client.post(
        f"/api/v1/chat/threads/{thread_id}/messages/",
        {"message": "Looking for 2 hours tonight"},
        format="json",
    )
    assert m_res.status_code == 201

    # 3. Owner issues a negotiation coupon inside the conversation
    client.force_authenticate(user=owner)
    c_res = client.post(
        f"/api/v1/chat/threads/{thread_id}/issue-coupon/",
        {"discount_type": "percent", "discount_value": "15", "note": "15% off tonight!"},
        format="json",
    )
    assert c_res.status_code == 201
    assert c_res.data["coupon"]["code"].startswith("AS-")

    # 4. Community groups & group messages
    client.force_authenticate(user=player)
    g_res = client.post(
        "/api/v1/chat/groups/",
        {"name": "Lahore Futsal Squad", "sport": "Futsal", "description": "Night matches"},
        format="json",
    )
    assert g_res.status_code == 201
    group_id = g_res.data["id"]

    gm_res = client.post(
        f"/api/v1/chat/groups/{group_id}/messages/",
        {"text": "Match at 9pm tonight!"},
        format="json",
    )
    assert gm_res.status_code == 201

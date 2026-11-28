from datetime import date, time, timedelta
from decimal import Decimal
import pytest
from django.contrib.auth import get_user_model
from django.utils import timezone
from rest_framework.test import APIClient
from apps.bookings.models import Booking
from apps.grounds.models import Ground, GroundSport, Sport
from apps.hosts.models import HostAssignment
from apps.pricing.models import PriceSuggestion
from apps.revenue.models import RevenueRecord
from apps.slots.models import TimeSlot

User = get_user_model()


@pytest.fixture
def api_client():
    return APIClient()


@pytest.fixture
def base_data(db):
    cricket = Sport.objects.create(name="Cricket", slug="cricket")
    padel = Sport.objects.create(name="Padel", slug="padel")

    player1 = User.objects.create_user(
        email="p1@test.pk", name="Player One", password="Password123!", role="player", city="Lahore"
    )
    player2 = User.objects.create_user(
        email="p2@test.pk", name="Player Two", password="Password123!", role="player", city="Lahore"
    )
    owner1 = User.objects.create_user(
        email="o1@test.pk", name="Owner One", password="Password123!", role="ground_owner", city="Lahore"
    )
    owner2 = User.objects.create_user(
        email="o2@test.pk", name="Owner Two", password="Password123!", role="ground_owner", city="Karachi"
    )
    host1 = User.objects.create_user(
        email="h1@test.pk", name="Host One", password="Password123!", role="host", city="Lahore"
    )
    host2 = User.objects.create_user(
        email="h2@test.pk", name="Host Two", password="Password123!", role="host", city="Karachi"
    )

    approved_ground = Ground.objects.create(
        owner=owner1,
        name="Lahore Padel Turf",
        city="Lahore",
        area="DHA Phase 6",
        address="Plot 10, DHA Phase 6",
        description="Approved turf arena",
        venue_type="outdoor",
        facilities=["Floodlights", "Parking"],
        approval_status=Ground.ApprovalStatus.APPROVED,
    )
    GroundSport.objects.create(
        ground=approved_ground, sport=padel, base_price=Decimal("5000.00"), approved_price=Decimal("5000.00")
    )

    pending_ground = Ground.objects.create(
        owner=owner2,
        name="Karachi Pending Arena",
        city="Karachi",
        area="Clifton",
        address="Plot 5, Clifton",
        description="Pending admin approval",
        venue_type="indoor",
        approval_status=Ground.ApprovalStatus.PENDING_REVIEW,
    )
    GroundSport.objects.create(ground=pending_ground, sport=cricket, base_price=Decimal("4000.00"))

    tomorrow = timezone.localdate() + timedelta(days=2)
    slot1 = TimeSlot.objects.create(
        ground=approved_ground,
        sport=padel,
        slot_date=tomorrow,
        start_time=time(19, 0),
        end_time=time(20, 0),
        status=TimeSlot.Status.AVAILABLE,
    )
    slot2 = TimeSlot.objects.create(
        ground=approved_ground,
        sport=padel,
        slot_date=tomorrow,
        start_time=time(20, 0),
        end_time=time(21, 0),
        status=TimeSlot.Status.AVAILABLE,
    )

    HostAssignment.objects.create(host=host1, ground=approved_ground, assigned_by=owner1, is_active=True)

    return {
        "sports": {"cricket": cricket, "padel": padel},
        "users": {
            "player1": player1,
            "player2": player2,
            "owner1": owner1,
            "owner2": owner2,
            "host1": host1,
            "host2": host2,
        },
        "grounds": {"approved": approved_ground, "pending": pending_ground},
        "slots": {"slot1": slot1, "slot2": slot2, "tomorrow": tomorrow},
    }


@pytest.mark.django_db
def test_auth_registration_blocks_admin_role(api_client):
    res = api_client.post(
        "/api/v1/auth/register/",
        {
            "email": "hack@test.pk",
            "name": "Hacker",
            "password": "Password123!",
            "role": "admin",
        },
        format="json",
    )
    assert res.status_code == 400

    ok = api_client.post(
        "/api/v1/auth/register/",
        {
            "email": "newplayer@test.pk",
            "name": "New Player",
            "password": "Password123!",
            "role": "player",
            "city": "Lahore",
        },
        format="json",
    )
    assert ok.status_code == 201
    assert ok.data["user"]["role"] == "player"
    assert "access" in ok.data


@pytest.mark.django_db
def test_marketplace_hides_unapproved_grounds_and_filters(api_client, base_data):
    res = api_client.get("/api/v1/grounds/")
    assert res.status_code == 200
    names = [g["name"] for g in res.data["results"]]
    assert "Lahore Padel Turf" in names
    assert "Karachi Pending Arena" not in names

    filtered = api_client.get("/api/v1/grounds/?city=Lahore&sport=padel&max_price=6000")
    assert filtered.status_code == 200
    assert filtered.data["count"] == 1


@pytest.mark.django_db
def test_ownership_and_host_assignment_boundaries(api_client, base_data):
    owner2 = base_data["users"]["owner2"]
    host2 = base_data["users"]["host2"]
    approved = base_data["grounds"]["approved"]

    # Owner2 cannot edit Owner1's ground
    api_client.force_authenticate(user=owner2)
    res = api_client.patch(f"/api/v1/grounds/mine/{approved.id}/", {"name": "Hijacked"}, format="json")
    assert res.status_code == 404

    # Owner2 cannot assign host to Owner1's ground
    res2 = api_client.post(
        "/api/v1/hosts/assignments/",
        {"host_id": host2.id, "ground_id": approved.id},
        format="json",
    )
    assert res2.status_code == 400

    # Unassigned host2 cannot manage Owner1's ground slots or bookings
    api_client.force_authenticate(user=host2)
    res3 = api_client.get(f"/api/v1/slots/manage/?ground={approved.id}")
    assert res3.status_code == 403


@pytest.mark.django_db
def test_slot_overlap_and_double_booking_prevention(api_client, base_data):
    owner1 = base_data["users"]["owner1"]
    player1 = base_data["users"]["player1"]
    player2 = base_data["users"]["player2"]
    approved = base_data["grounds"]["approved"]
    slot1 = base_data["slots"]["slot1"]
    tomorrow = base_data["slots"]["tomorrow"]

    # Overlapping slot rejected
    api_client.force_authenticate(user=owner1)
    overlap = api_client.post(
        "/api/v1/slots/manage/",
        {
            "ground": approved.id,
            "slot_date": str(tomorrow),
            "start_time": "19:30",
            "end_time": "20:30",
        },
        format="json",
    )
    assert overlap.status_code == 400

    # Player1 reserves slot1
    api_client.force_authenticate(user=player1)
    b1 = api_client.post(
        "/api/v1/bookings/",
        {"slot_id": slot1.id, "sport_id": base_data["sports"]["padel"].id},
        format="json",
    )
    assert b1.status_code == 201
    booking_id = b1.data["id"]

    # Player2 cannot double-book slot1
    api_client.force_authenticate(user=player2)
    b2 = api_client.post(
        "/api/v1/bookings/",
        {"slot_id": slot1.id, "sport_id": base_data["sports"]["padel"].id},
        format="json",
    )
    assert b2.status_code == 409

    # Owner cannot block reserved/booked slot
    api_client.force_authenticate(user=owner1)
    blk = api_client.patch(f"/api/v1/slots/manage/{slot1.id}/", {"status": "blocked"}, format="json")
    assert blk.status_code == 400


@pytest.mark.django_db
def test_easypaisa_verification_idempotency_revenue_and_cancellation(api_client, base_data):
    player1 = base_data["users"]["player1"]
    owner1 = base_data["users"]["owner1"]
    slot1 = base_data["slots"]["slot1"]
    padel = base_data["sports"]["padel"]

    api_client.force_authenticate(user=player1)
    b_res = api_client.post("/api/v1/bookings/", {"slot_id": slot1.id, "sport_id": padel.id}, format="json")
    booking_id = b_res.data["id"]

    # Initiate payment
    init_res = api_client.post(
        "/api/v1/payments/initiate/",
        {"booking_id": booking_id, "idempotency_key": "idem-key-001", "phone": "03001234567"},
        format="json",
    )
    assert init_res.status_code == 201
    tx_id = init_res.data["payment"]["transaction_id"]
    token = init_res.data["gateway"]["verification_token"]

    # Tampered signature fails
    bad_verify = api_client.post(
        "/api/v1/payments/verify/",
        {"transaction_id": tx_id, "verification_token": "tampered", "simulated_outcome": "successful"},
        format="json",
    )
    assert bad_verify.status_code == 200
    assert bad_verify.data["status"] == "failed"

    # Valid signature confirms booking & records revenue (10% platform, 90% owner)
    good_verify = api_client.post(
        "/api/v1/payments/verify/",
        {"transaction_id": tx_id, "verification_token": token, "simulated_outcome": "successful"},
        format="json",
    )
    assert good_verify.status_code == 200
    assert good_verify.data["status"] == "successful"

    # Duplicate callback is idempotent
    dup_verify = api_client.post(
        "/api/v1/payments/verify/",
        {"transaction_id": tx_id, "verification_token": token, "simulated_outcome": "successful"},
        format="json",
    )
    assert dup_verify.status_code == 200
    assert RevenueRecord.objects.filter(booking_id=booking_id).count() == 1
    rev = RevenueRecord.objects.get(booking_id=booking_id)
    assert rev.gross_amount == Decimal("5000.00")
    assert rev.platform_share == Decimal("500.00")
    assert rev.owner_share == Decimal("4500.00")

    # Cancellation releases slot
    cancel_res = api_client.post(f"/api/v1/bookings/{booking_id}/cancel/", {"reason": "Rain"}, format="json")
    assert cancel_res.status_code == 200
    assert cancel_res.data["status"] == "cancelled"
    slot1.refresh_from_db()
    assert slot1.status == TimeSlot.Status.AVAILABLE

    # Owner revenue summary reachable
    api_client.force_authenticate(user=owner1)
    rev_api = api_client.get("/api/v1/revenue/summary/")
    assert rev_api.status_code == 200


@pytest.mark.django_db
def test_review_eligibility_follow_pricing_subscriptions_and_ai_fallbacks(api_client, base_data):
    player1 = base_data["users"]["player1"]
    owner1 = base_data["users"]["owner1"]
    approved = base_data["grounds"]["approved"]
    padel = base_data["sports"]["padel"]

    # Create a past slot & completed booking vs upcoming confirmed booking
    past_slot = TimeSlot.objects.create(
        ground=approved,
        sport=padel,
        slot_date=timezone.localdate() - timedelta(days=1),
        start_time=time(10, 0),
        end_time=time(11, 0),
        status=TimeSlot.Status.BOOKED,
    )
    completed_booking = Booking.objects.create(
        player=player1,
        ground=approved,
        sport=padel,
        slot=past_slot,
        status=Booking.Status.COMPLETED,
        total_amount=Decimal("5000.00"),
    )
    incomplete_booking = Booking.objects.create(
        player=player1,
        ground=approved,
        sport=padel,
        slot=base_data["slots"]["slot2"],
        status=Booking.Status.CONFIRMED,
        total_amount=Decimal("5000.00"),
    )

    api_client.force_authenticate(user=player1)
    # Ineligible review rejected
    bad_rev = api_client.post(
        "/api/v1/reviews/",
        {"booking_id": incomplete_booking.id, "rating": 5, "comment": "Not played yet"},
        format="json",
    )
    assert bad_rev.status_code == 400

    # Eligible review accepted and updates ground average
    ok_rev = api_client.post(
        "/api/v1/reviews/",
        {"booking_id": completed_booking.id, "rating": 5, "comment": "Great turf and lighting!"},
        format="json",
    )
    assert ok_rev.status_code == 201
    approved.refresh_from_db()
    assert approved.review_count == 1
    assert approved.average_rating == Decimal("5.00")

    # Follow toggle
    f_res = api_client.post("/api/v1/follows/toggle/", {"ground_id": approved.id}, format="json")
    assert f_res.status_code == 200
    assert f_res.data["followed"] is True

    # Recommendations fallback & personalized
    rec_res = api_client.get("/api/v1/recommendations/")
    assert rec_res.status_code == 200
    assert len(rec_res.data["results"]) >= 1

    # Owner subscription (valid PKR 1200 vs invalid PKR 999) + forecasting fallback + pricing suggestion boundary
    api_client.force_authenticate(user=owner1)
    bad_sub = api_client.post(
        "/api/v1/subscriptions/",
        {"plan_amount": "999.00", "idempotency_key": "sub-bad"},
        format="json",
    )
    assert bad_sub.status_code == 400

    ok_sub = api_client.post(
        "/api/v1/subscriptions/",
        {"plan_amount": "1200.00", "idempotency_key": "sub-ok"},
        format="json",
    )
    assert ok_sub.status_code == 201

    fc_res = api_client.get("/api/v1/forecasting/")
    assert fc_res.status_code == 200
    assert "method" in fc_res.data

    sugg_res = api_client.post(f"/api/v1/pricing/{approved.id}/sports/{padel.id}/suggest/")
    assert sugg_res.status_code == 201
    assert sugg_res.data["admin_decision"] == PriceSuggestion.AdminDecision.PENDING

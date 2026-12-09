from datetime import date, datetime, time, timedelta
from decimal import Decimal
from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand
from django.db import transaction
from django.utils import timezone
from apps.bookings.models import Booking
from apps.deals.models import FeedPost, Post
from apps.follows.models import Follow, UserFollow
from apps.grounds.models import Ground, GroundImage, GroundSport, Sport
from apps.hosts.models import HostAssignment
from apps.payments.models import Payment
from apps.pricing.models import PriceSuggestion
from apps.revenue.models import Payout, RevenueRecord
from apps.reviews.models import Review
from apps.slots.models import TimeSlot
from apps.subscriptions.models import Subscription
from apps.support.models import SupportRequest

User = get_user_model()


class Command(BaseCommand):
    help = "Seeds realistic Pakistani development data for ArenaSlot (idempotent)."

    @transaction.atomic
    def handle(self, *args, **options):
        # 1. Sports (always ensure all supported disciplines exist)
        sports_spec = [
            ("Cricket", "cricket", "Outdoor pitches and indoor net cricket arenas", "trophy"),
            ("Football", "football", "Full-size and 7v7/9v9 floodlit grass and turf fields", "circle-dot"),
            ("Futsal", "futsal", "High-tempo 5v5 indoor and outdoor astro-turf courts", "zap"),
            ("Badminton", "badminton", "BWF-standard wooden & synthetic indoor badminton courts", "wind"),
            ("Padel", "padel", "Panoramic glass-walled padel tennis courts", "target"),
            ("Golf", "golf", "Championship courses, driving ranges & putting greens", "flag"),
            ("Swimming Pool", "swimming-pool", "Temperature-controlled lap pools & aquatic centers", "waves"),
            ("Horse Riding", "horse-riding", "Equestrian clubs, riding trails & arena training", "compass"),
            ("Shooting Range", "shooting-range", "Air rifle, skeet & precision target shooting ranges", "crosshair"),
        ]
        sports = {}
        for name, slug, desc, icon in sports_spec:
            s, _ = Sport.objects.get_or_create(
                slug=slug,
                defaults={"name": name, "description": desc, "icon_name": icon},
            )
            sports[slug] = s

        if Ground.objects.filter(is_seed_data=True).exists():
            self.stdout.write(self.style.WARNING("Seed data already exists. Sports verified; skipping duplicate seeding."))
            return

        # 2. Users (Dev accounts documented in README)
        dev_pass = "ArenaSlot@2026"
        player1, _ = User.objects.get_or_create(
            email="player1@arenaslot.pk",
            defaults={
                "name": "Hamza Tariq",
                "phone": "0300-5142890",
                "city": "Lahore",
                "preferred_sport": "Padel",
                "role": User.Role.PLAYER,
            },
        )
        player1.set_password(dev_pass)
        player1.save()

        player2, _ = User.objects.get_or_create(
            email="player2@arenaslot.pk",
            defaults={
                "name": "Zainab Raza",
                "phone": "0321-8841203",
                "city": "Islamabad",
                "preferred_sport": "Badminton",
                "role": User.Role.PLAYER,
            },
        )
        player2.set_password(dev_pass)
        player2.save()

        owner1, _ = User.objects.get_or_create(
            email="owner1@arenaslot.pk",
            defaults={
                "name": "Bilal Mahmood",
                "phone": "0333-4190822",
                "city": "Lahore",
                "role": User.Role.GROUND_OWNER,
                "avatar_url_static": "/assets/images/sport-futsal.jpg",
                "cover_url_static": "/assets/images/hero-stadium-bg.jpg",
                "verification_tier": User.VerificationTier.GREY,
                "bio": "Managing floodlit futsal, cricket, and padel arenas in Lahore.",
            },
        )
        owner1.avatar_url_static = owner1.avatar_url_static or "/assets/images/sport-futsal.jpg"
        owner1.cover_url_static = owner1.cover_url_static or "/assets/images/hero-stadium-bg.jpg"
        owner1.verification_tier = User.VerificationTier.GREY
        owner1.set_password(dev_pass)
        owner1.save()

        owner2, _ = User.objects.get_or_create(
            email="owner2@arenaslot.pk",
            defaults={
                "name": "Usman Qureshi",
                "phone": "0345-9120455",
                "city": "Islamabad",
                "role": User.Role.GROUND_OWNER,
                "avatar_url_static": "/assets/images/sport-padel.jpg",
                "cover_url_static": "/assets/images/complete-bg.jpg",
                "verification_tier": User.VerificationTier.GREY,
                "bio": "Multi-sport venue operator across Islamabad, Karachi & Wah Cantt.",
            },
        )
        owner2.avatar_url_static = owner2.avatar_url_static or "/assets/images/sport-padel.jpg"
        owner2.cover_url_static = owner2.cover_url_static or "/assets/images/complete-bg.jpg"
        owner2.verification_tier = User.VerificationTier.GREY
        owner2.set_password(dev_pass)
        owner2.save()

        # Official ArenaSlot Platform Social Account (Instagram-style default followed & blue tick)
        official_arenaslot, _ = User.objects.get_or_create(
            email="official@arenaslot.pk",
            defaults={
                "name": "ArenaSlot",
                "phone": "0300-0000001",
                "city": "Pakistan",
                "preferred_sport": "All Sports",
                "role": User.Role.GROUND_OWNER,
                "is_official": True,
                "verification_tier": User.VerificationTier.BLUE_PERMANENT,
                "avatar_url_static": "/arenaslot-logo.png",
                "cover_url_static": "/assets/images/hero-stadium-bg.jpg",
                "bio": "Official ArenaSlot Pakistan — Book verified cricket, football, futsal, padel & badminton grounds.",
            },
        )
        official_arenaslot.is_official = True
        official_arenaslot.verification_tier = User.VerificationTier.BLUE_PERMANENT
        official_arenaslot.avatar_url_static = "/arenaslot-logo.png"
        official_arenaslot.cover_url_static = "/assets/images/hero-stadium-bg.jpg"
        official_arenaslot.set_password(dev_pass)
        official_arenaslot.save()

        # Give players & hosts default avatars and link mandatory ArenaSlot follow
        player1.avatar_url_static = player1.avatar_url_static or "/assets/images/sport-cricket.jpg"
        player1.cover_url_static = player1.cover_url_static or "/assets/images/blog-turf.jpg"
        player1.save(update_fields=["avatar_url_static", "cover_url_static"])
        player2.avatar_url_static = player2.avatar_url_static or "/assets/images/sport-badminton.jpg"
        player2.cover_url_static = player2.cover_url_static or "/assets/images/blog-match.jpg"
        player2.save(update_fields=["avatar_url_static", "cover_url_static"])

        for u in (player1, player2, owner1, owner2):
            UserFollow.objects.get_or_create(
                follower=u,
                following=official_arenaslot,
                defaults={"is_mandatory": True},
            )

        host1, _ = User.objects.get_or_create(
            email="host1@arenaslot.pk",
            defaults={
                "name": "Saad Ahmed",
                "phone": "0312-7723410",
                "city": "Lahore",
                "role": User.Role.HOST,
            },
        )
        host1.set_password(dev_pass)
        host1.save()

        host2, _ = User.objects.get_or_create(
            email="host2@arenaslot.pk",
            defaults={
                "name": "Faisal Khan",
                "phone": "0334-6620194",
                "city": "Islamabad",
                "role": User.Role.HOST,
            },
        )
        host2.set_password(dev_pass)
        host2.save()

        # Reserved Admin record (not exposed in UI; preserves DB boundaries)
        admin_user, _ = User.objects.get_or_create(
            email="admin@arenaslot.pk",
            defaults={
                "name": "ArenaSlot Platform Admin",
                "city": "Islamabad",
                "role": User.Role.ADMIN,
                "is_staff": True,
                "is_superuser": True,
            },
        )
        admin_user.set_password(dev_pass)
        admin_user.save()

        # 3. Grounds across Pakistan (Development Seed Data)
        grounds_spec = [
            {
                "owner": owner1,
                "name": "Model Town Turf & Padel Club",
                "city": "Lahore",
                "area": "Model Town",
                "address": "Plot 14-B, Link Road, Model Town, Lahore",
                "description": "Floodlit FIFA-grade synthetic futsal turf paired with panoramic glass padel courts, player lounge, and dedicated parking.",
                "venue_type": Ground.VenueType.HYBRID,
                "facilities": ["Floodlights", "Parking", "Changing Rooms", "Cafeteria", "Drinking Water", "Seating"],
                "approval_status": Ground.ApprovalStatus.APPROVED,
                "sports": [("futsal", Decimal("4500.00")), ("padel", Decimal("6000.00"))],
                "images": [
                    "/assets/images/sport-futsal.jpg",
                    "/assets/images/sport-padel.jpg",
                ],
            },
            {
                "owner": owner1,
                "name": "DHA Phase 6 Cricket & Football Arena",
                "city": "Lahore",
                "area": "DHA Phase 6",
                "address": "Sector C Commercial, Main Boulevard, DHA Phase 6, Lahore",
                "description": "High-roof indoor cricket nets and spacious 7v7 football pitch engineered for evening leagues and corporate tournaments.",
                "venue_type": Ground.VenueType.OUTDOOR,
                "facilities": ["Floodlights", "Parking", "Scoreboard", "Washrooms", "Equipment Rental"],
                "approval_status": Ground.ApprovalStatus.APPROVED,
                "sports": [("cricket", Decimal("5500.00")), ("football", Decimal("6500.00"))],
                "images": [
                    "/assets/images/sport-cricket.jpg",
                    "/assets/images/sport-football.jpg",
                ],
            },
            {
                "owner": owner1,
                "name": "Gulberg Shuttle Indoor Hall",
                "city": "Lahore",
                "area": "Gulberg III",
                "address": "22-E Main Market Road, Gulberg III, Lahore",
                "description": "Air-conditioned 4-court wooden and Yonex-style synthetic badminton hall with anti-glare LED lighting.",
                "venue_type": Ground.VenueType.INDOOR,
                "facilities": ["Air Conditioned", "Wooden Flooring", "Lockers", "Drinking Water", "Parking"],
                "approval_status": Ground.ApprovalStatus.APPROVED,
                "sports": [("badminton", Decimal("2200.00"))],
                "images": [
                    "/assets/images/sport-badminton.jpg",
                ],
            },
            {
                "owner": owner2,
                "name": "Margalla Padel & Futsal Pavilion",
                "city": "Islamabad",
                "area": "F-6 Markaz",
                "address": "Street 7, F-6 Markaz, Islamabad",
                "description": "Premier twin padel courts and 5v5 futsal turf overlooking the Margalla Hills with late-night booking availability.",
                "venue_type": Ground.VenueType.OUTDOOR,
                "facilities": ["Floodlights", "Cafe", "Equipment Rental", "Parking", "Washrooms"],
                "approval_status": Ground.ApprovalStatus.APPROVED,
                "sports": [("padel", Decimal("6500.00")), ("futsal", Decimal("4800.00"))],
                "images": [
                    "/assets/images/sport-padel.jpg",
                    "/assets/images/blog-match.jpg",
                ],
            },
            {
                "owner": owner2,
                "name": "Bahria Enclave Multisport Dome",
                "city": "Islamabad",
                "area": "Bahria Enclave",
                "address": "Sector A Sports Complex, Bahria Enclave, Islamabad",
                "description": "All-weather indoor dome featuring box cricket, futsal, and badminton courts with digital scorekeeping.",
                "venue_type": Ground.VenueType.INDOOR,
                "facilities": ["Indoor Dome", "Floodlights", "Parking", "Changing Rooms", "Cafeteria"],
                "approval_status": Ground.ApprovalStatus.APPROVED,
                "sports": [("cricket", Decimal("4200.00")), ("futsal", Decimal("3800.00")), ("badminton", Decimal("1800.00"))],
                "images": [
                    "/assets/images/complete-bg.jpg",
                ],
            },
            {
                "owner": owner2,
                "name": "Clifton Sea-Breeze Turf Ground",
                "city": "Karachi",
                "area": "Clifton Block 4",
                "address": "Marine Promenade Road, Clifton Block 4, Karachi",
                "description": "Coastal floodlit football and tape-ball cricket arena with shock-absorbent turf and sea-breeze seating.",
                "venue_type": Ground.VenueType.OUTDOOR,
                "facilities": ["Floodlights", "Seating", "Refreshments", "Washrooms", "Parking"],
                "approval_status": Ground.ApprovalStatus.APPROVED,
                "sports": [("football", Decimal("5800.00")), ("cricket", Decimal("5000.00"))],
                "images": [
                    "/assets/images/hero-stadium-bg.jpg",
                ],
            },
            {
                "owner": owner1,
                "name": "DHA Phase 8 Padel Courtyard",
                "city": "Karachi",
                "area": "DHA Phase 8",
                "address": "Khayaban-e-Ittehad Extension, DHA Phase 8, Karachi",
                "description": "Three international-spec blue turf padel courts with racket rentals, floodlights, and espresso bar.",
                "venue_type": Ground.VenueType.OUTDOOR,
                "facilities": ["Floodlights", "Equipment Rental", "Cafeteria", "Parking", "Lockers"],
                "approval_status": Ground.ApprovalStatus.APPROVED,
                "sports": [("padel", Decimal("7000.00"))],
                "images": [
                    "/assets/images/sport-padel.jpg",
                ],
            },
            {
                "owner": owner2,
                "name": "Wah Cantt Heritage Cricket & Futsal Ground",
                "city": "Wah Cantt",
                "area": "The Mall",
                "address": "Sports Avenue near Officers Club, Wah Cantt",
                "description": "Well-maintained grass cricket pitch and floodlit 5v5 futsal turf serving Wah Cantt and Taxila players.",
                "venue_type": Ground.VenueType.OUTDOOR,
                "facilities": ["Floodlights", "Parking", "Drinking Water", "Changing Rooms"],
                "approval_status": Ground.ApprovalStatus.APPROVED,
                "sports": [("cricket", Decimal("3500.00")), ("futsal", Decimal("3000.00"))],
                "images": [
                    "/assets/images/blog-turf.jpg",
                ],
            },
            {
                "owner": owner1,
                "name": "Johar Town Night Box Arena (Pending Approval)",
                "city": "Lahore",
                "area": "Johar Town",
                "address": "Block H-2 Commercial, Johar Town, Lahore",
                "description": "Newly constructed indoor box cricket facility awaiting Admin verification.",
                "venue_type": Ground.VenueType.INDOOR,
                "facilities": ["Floodlights", "Parking"],
                "approval_status": Ground.ApprovalStatus.PENDING_REVIEW,
                "sports": [("cricket", Decimal("4000.00"))],
                "images": [
                    "/assets/images/sport-cricket.jpg",
                ],
            },
        ]

        created_grounds = []
        for g_spec in grounds_spec:
            ground = Ground.objects.create(
                owner=g_spec["owner"],
                name=g_spec["name"],
                city=g_spec["city"],
                area=g_spec["area"],
                address=g_spec["address"],
                description=g_spec["description"],
                venue_type=g_spec["venue_type"],
                facilities=g_spec["facilities"],
                approval_status=g_spec["approval_status"],
                is_seed_data=True,
            )
            for slug, price in g_spec["sports"]:
                GroundSport.objects.create(
                    ground=ground,
                    sport=sports[slug],
                    base_price=price,
                    approved_price=price if ground.approval_status == Ground.ApprovalStatus.APPROVED else None,
                    duration_minutes=60,
                )
            for idx, url in enumerate(g_spec["images"]):
                GroundImage.objects.create(
                    ground=ground,
                    image_url=url,
                    caption=f"{ground.name} view {idx + 1} (Development demonstration asset)",
                    is_primary=(idx == 0),
                    display_order=idx,
                    is_demo_asset=True,
                )
            created_grounds.append(ground)

        approved_grounds = [g for g in created_grounds if g.approval_status == Ground.ApprovalStatus.APPROVED]

        # 4. Host Assignments
        HostAssignment.objects.create(host=host1, ground=created_grounds[0], assigned_by=owner1, is_active=True)
        HostAssignment.objects.create(host=host1, ground=created_grounds[2], assigned_by=owner1, is_active=True)
        HostAssignment.objects.create(host=host2, ground=created_grounds[3], assigned_by=owner2, is_active=True)
        HostAssignment.objects.create(host=host2, ground=created_grounds[7], assigned_by=owner2, is_active=True)

        # 5. Historical Bookings + Revenue + Payments + Reviews (Past 20 days for analytics)
        today = timezone.localdate()
        rate = Decimal("0.10")
        sample_comments = [
            (5, "Top-notch floodlights and clean turf. Smooth check-in with the host."),
            (4, "Great surface quality and punctual slot start. Parking was easy."),
            (5, "Best padel lighting in the area. Worth the PKR rate for evening games."),
            (4, "Well-maintained pitch and cold water dispenser right near the dugout."),
        ]

        for day_offset in range(20, 0, -1):
            b_date = today - timedelta(days=day_offset)
            # Create 1-2 completed bookings per day across top grounds
            for idx, g in enumerate(approved_grounds[:4]):
                if (day_offset + idx) % 2 == 1:
                    continue
                gs = g.ground_sports.first()
                s_hour = 18 + (day_offset % 3)
                slot = TimeSlot.objects.create(
                    ground=g,
                    sport=gs.sport,
                    slot_date=b_date,
                    start_time=time(s_hour, 0),
                    end_time=time(s_hour + 1, 0),
                    status=TimeSlot.Status.BOOKED,
                )
                customer = player1 if (day_offset + idx) % 2 == 0 else player2
                booking = Booking.objects.create(
                    player=customer,
                    ground=g,
                    sport=gs.sport,
                    slot=slot,
                    status=Booking.Status.COMPLETED,
                    total_amount=gs.effective_price,
                    is_seed_data=True,
                )
                pay = Payment.objects.create(
                    booking=booking,
                    payer=customer,
                    payment_type=Payment.PaymentType.BOOKING,
                    provider="easypaisa_sandbox",
                    idempotency_key=f"seed-pay-{booking.id}",
                    amount=gs.effective_price,
                    status=Payment.Status.SUCCESSFUL,
                    verified_at=timezone.now() - timedelta(days=day_offset),
                    is_seed_data=True,
                    provider_response={"is_sandbox": True, "seed": True},
                )
                plat = (gs.effective_price * rate).quantize(Decimal("0.01"))
                own_share = gs.effective_price - plat
                RevenueRecord.objects.create(
                    booking=booking,
                    payment=pay,
                    ground=g,
                    owner=g.owner,
                    gross_amount=gs.effective_price,
                    platform_commission_rate=rate,
                    platform_share=plat,
                    owner_share=own_share,
                    is_seed_data=True,
                )

        # Add verified reviews on completed seed bookings
        for idx, g in enumerate(approved_grounds[:6]):
            completed_b = Booking.objects.filter(
                ground=g, status=Booking.Status.COMPLETED
            ).first()
            if not completed_b:
                gs = g.ground_sports.first()
                past_slot = TimeSlot.objects.create(
                    ground=g,
                    sport=gs.sport,
                    slot_date=today - timedelta(days=3),
                    start_time=time(19, 0),
                    end_time=time(20, 0),
                    status=TimeSlot.Status.BOOKED,
                )
                completed_b = Booking.objects.create(
                    player=player1,
                    ground=g,
                    sport=gs.sport,
                    slot=past_slot,
                    status=Booking.Status.COMPLETED,
                    total_amount=gs.effective_price,
                    is_seed_data=True,
                )
            rating, comment = sample_comments[idx % len(sample_comments)]
            Review.objects.create(
                player=completed_b.player,
                ground=g,
                booking=completed_b,
                rating=rating,
                comment=comment,
                is_seed_data=True,
            )
            g.average_rating = Decimal(str(rating))
            g.review_count = 1
            g.save(update_fields=["average_rating", "review_count"])

        # 6. Upcoming TimeSlots (next 30 days for all approved grounds, usable across any supported sport)
        hours = [8, 10, 16, 17, 18, 19, 20, 21, 22]
        for day_offset in range(0, 30):
            s_date = today + timedelta(days=day_offset)
            for g in approved_grounds:
                gs = g.ground_sports.first()
                for h in hours:
                    # Skip past hours today
                    if day_offset == 0 and h <= timezone.localtime(timezone.now()).hour:
                        continue
                    slot_status = TimeSlot.Status.AVAILABLE
                    if day_offset == 1 and h == 22:
                        slot_status = TimeSlot.Status.BLOCKED
                    slot = TimeSlot.objects.create(
                        ground=g,
                        sport=None,
                        slot_date=s_date,
                        start_time=time(h, 0),
                        end_time=time(h + 1, 0),
                        status=slot_status,
                        notes="Weekly maintenance" if slot_status == TimeSlot.Status.BLOCKED else "",
                    )
                    # Add 1 upcoming confirmed booking tomorrow at 19:00 for ground 0 & 3
                    if day_offset == 1 and h == 19 and g in (created_grounds[0], created_grounds[3]):
                        slot.status = TimeSlot.Status.BOOKED
                        slot.save(update_fields=["status"])
                        up_b = Booking.objects.create(
                            player=player1,
                            ground=g,
                            sport=gs.sport,
                            slot=slot,
                            status=Booking.Status.CONFIRMED,
                            total_amount=gs.effective_price,
                            is_seed_data=True,
                        )
                        up_pay = Payment.objects.create(
                            booking=up_b,
                            payer=player1,
                            payment_type=Payment.PaymentType.BOOKING,
                            provider="easypaisa_sandbox",
                            idempotency_key=f"seed-upcoming-{up_b.id}",
                            amount=gs.effective_price,
                            status=Payment.Status.SUCCESSFUL,
                            verified_at=timezone.now(),
                            is_seed_data=True,
                            provider_response={"is_sandbox": True, "seed": True},
                        )
                        plat = (gs.effective_price * rate).quantize(Decimal("0.01"))
                        RevenueRecord.objects.create(
                            booking=up_b,
                            payment=up_pay,
                            ground=g,
                            owner=g.owner,
                            gross_amount=gs.effective_price,
                            platform_commission_rate=rate,
                            platform_share=plat,
                            owner_share=gs.effective_price - plat,
                            is_seed_data=True,
                        )

        # 7. Follows & Deals / Updates
        Follow.objects.create(player=player1, ground=created_grounds[0])
        Follow.objects.create(player=player1, ground=created_grounds[3])
        Follow.objects.create(player=player2, ground=created_grounds[2])

        Post.objects.create(
            ground=created_grounds[0],
            author=owner1,
            post_type=Post.PostType.DEAL,
            title="Weekend Morning Turf Sessions Open",
            content="8:00 AM and 10:00 AM slots are open all weekend with fresh court brushing and chilled drinking water.",
            promo_badge="Weekend Schedule",
            valid_until=today + timedelta(days=14),
            is_seed_data=True,
        )
        Post.objects.create(
            ground=created_grounds[3],
            author=host2,
            post_type=Post.PostType.UPDATE,
            title="New LED Floodlights Installed on Court 2",
            content="Upgraded 400W anti-glare LED fixtures are now live for all evening padel bookings in F-6 Markaz.",
            promo_badge="Facility Upgrade",
            is_seed_data=True,
        )
        Post.objects.create(
            ground=created_grounds[2],
            author=owner1,
            post_type=Post.PostType.UPDATE,
            title="Corporate Badminton League Registrations",
            content="Evening courts 6 PM to 9 PM have limited slots this Friday due to an amateur knockout fixture.",
            promo_badge="Notice",
            is_seed_data=True,
        )

        # 8. Subscriptions, Payouts, PriceSuggestions, SupportRequests
        Subscription.objects.create(
            user=owner1,
            plan_name="Plus Monthly",
            plan_amount=Decimal("1500.00"),
            status=Subscription.Status.ACTIVE,
            starts_at=timezone.now() - timedelta(days=10),
            ends_at=timezone.now() + timedelta(days=20),
            is_seed_data=True,
        )
        Subscription.objects.create(
            user=host1,
            plan_name="Starter Monthly",
            plan_amount=Decimal("800.00"),
            status=Subscription.Status.ACTIVE,
            starts_at=timezone.now() - timedelta(days=5),
            ends_at=timezone.now() + timedelta(days=25),
            is_seed_data=True,
        )
        Payout.objects.create(
            ground=created_grounds[0],
            recipient=owner1,
            period_label="Previous Cycle",
            amount=Decimal("20250.00"),
            status=Payout.Status.PAID,
            reference_note="Seeded payout ledger entry",
            paid_at=timezone.now() - timedelta(days=7),
            is_seed_data=True,
        )
        PriceSuggestion.objects.create(
            ground=created_grounds[0],
            sport=sports["padel"],
            base_price=Decimal("6000.00"),
            suggested_price=Decimal("6600.00"),
            reason="Consistent evening demand (7-10 PM) suggests +10% peak adjustment pending Admin review.",
            admin_decision=PriceSuggestion.AdminDecision.PENDING,
        )
        SupportRequest.objects.create(
            owner=owner1,
            ground=created_grounds[8],
            subject="Verification timeline for Johar Town Night Box Arena",
            category="Ground Approval",
            description="All photos and commercial address details have been uploaded. Please review for marketplace listing.",
            status=SupportRequest.Status.OPEN,
        )

        # 9. Official ArenaSlot Community Feed Posts (visible to all users on Feed)
        if not FeedPost.objects.filter(author=official_arenaslot).exists():
            FeedPost.objects.create(
                author=official_arenaslot,
                post_format=FeedPost.PostFormat.PHOTO,
                caption="Welcome to ArenaSlot Pakistan! Discover verified cricket, futsal, football, padel, and badminton venues with instant online slot booking.",
                media_url="/assets/images/hero-stadium-bg.jpg",
            )
            FeedPost.objects.create(
                author=official_arenaslot,
                post_format=FeedPost.PostFormat.POLL,
                poll_question="Which sport are you booking this weekend?",
                poll_options=["Box Cricket", "5v5 Futsal", "Padel Tennis", "Badminton"],
            )

        self.stdout.write(self.style.SUCCESS("ArenaSlot development seed data populated successfully!"))

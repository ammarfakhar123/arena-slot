# ArenaSlot Component-Based Architecture

## Backend (`backend/apps/`)
Every business domain is isolated into its own Django app with clear separation of `models`, `serializers`, `services`, `views`, and `urls`:

- `apps/accounts/` — Custom `User`, JWT auth, role permissions (`player`, `ground_owner`, `host`, `admin`), seed command (`seed_arenaslot`).
- `apps/grounds/` — `Ground`, `Sport`, `GroundSport`, `GroundImage`, city/area search filters.
- `apps/slots/` — `TimeSlot` scheduling, overlap prevention, bulk generation, Day/Night timing edits.
- `apps/bookings/` — Multi-hour slot reservations (1–3 hours), hold expiration, coupon discounts, cancellation rules.
- `apps/payments/` — Easypaisa payment initiation, idempotent verification, transaction records.
- `apps/chat/` — Player–Owner negotiation threads, messages, and instant discount coupon issuance.
- `apps/deals/` *(Modular Package Structure)*:
  - `models/` (`post.py`, `feed.py`, `notification.py`) — Venue Deals/Updates, Community Feed (`FeedPost`, `FeedReaction`, `FeedPollVote`), `UserNotification`.
  - `serializers/` (`post.py`, `feed.py`, `notification.py`)
  - `services.py` — Follower & community notification dispatchers.
  - `views/` (`deals.py`, `feed.py`, `notifications.py`)
- `apps/follows/` — Ground following & personalized deals feed.
- `apps/hosts/` — Owner-created Host accounts, ground assignments, and permissions.
- `apps/subscriptions/` — SaaS plans (`free_under_owner` vs paid Ground Owner & unassigned Host plans).
- `apps/analytics/`, `apps/forecasting/`, `apps/pricing/`, `apps/revenue/`, `apps/reviews/`, `apps/support/` — Portal intelligence, dynamic pricing, reviews, and support.

---

## Frontend (`frontend/src/`)
Organized by feature/section components, layouts, pages, and domain API modules:

### `components/`
- `common/` — `Navbar.jsx`, `NotificationBell.jsx`, `Footer.jsx`, `ProtectedRoute.jsx`
- `home/` — `HeroSection.jsx`, `FilterBar.jsx`, `FeaturedGroundsSection.jsx`, `WhatWeOfferSection.jsx`, `SportsCategorySection.jsx`, `CompleteSolutionSection.jsx`, `AboutStatementSection.jsx`, `RecommendedSection.jsx`, `LocationsSection.jsx`, `TestimonialsSection.jsx`, `ReadyToPlaySection.jsx`, `DealsSection.jsx`
- `deals/` — `FeedComposer.jsx`, `FeedPostCard.jsx`, `DealsPromoGrid.jsx`
- `marketplace/` — `GroundCard.jsx`, `ImageGallery.jsx`, `RatingDisplay.jsx`, `SearchBar.jsx`
- `booking/` — `BookingCalendar.jsx`
- `chat/` — `FloatingChatWidget.jsx`, `ChatInboxView.jsx`
- `portal/` — `PortalAnalyticsSection.jsx`, `PortalBookingManager.jsx`, `PortalDealsManager.jsx`, `PortalRevenueView.jsx`, `PortalSlotManager.jsx`, `PortalSubscriptionsView.jsx`
- `ui/` — `SportsPreloader.jsx`, `LoadingSkeleton.jsx`, `Modal.jsx`, `DataTable.jsx`, `StatCard.jsx`, `StatusBadge.jsx`, `Pagination.jsx`, `EmptyState.jsx`, `ErrorState.jsx`, `ConfirmationDialog.jsx`

### `services/`
- `apiClient.js` — Axios instance with JWT interceptor & token refresh
- `api/` — `authApi.js`, `groundsApi.js`, `bookingsApi.js`, `dealsApi.js`, `portalApi.js`
- `arenaApi.js` — Unified barrel export

### `pages/`
- `public/` — `HomePage.jsx`, `GroundsSearchPage.jsx`, `GroundDetailsPage.jsx`, `SportsPage.jsx`, `DealsPage.jsx`
- `auth/` — `LoginPage.jsx`, `RegisterPage.jsx`
- `player/` — `CheckoutPage.jsx`, `PaymentResultPage.jsx`, `MyBookingsPage.jsx`, `FollowedGroundsPage.jsx`, `PlayerMessagesPage.jsx`, `PlayerProfilePage.jsx`
- `owner/` — `OwnerPortalLayout.jsx`, `OwnerDashboardPage.jsx`, `OwnerGroundsPage.jsx`, `OwnerHostsPage.jsx`, `OwnerMessagesPage.jsx`, `OwnerPricingPage.jsx`, `OwnerSupportPage.jsx`, `OwnerSubPages.jsx`
- `host/` — `HostPortalLayout.jsx`, `HostDashboardPage.jsx`, `HostSubPages.jsx`

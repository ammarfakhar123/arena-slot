from django.urls import path
from .views import (
    BookingApplyCouponView,
    BookingCancelView,
    ManagedBookingListView,
    PlayerBookingDetailView,
    PlayerBookingListCreateView,
)

urlpatterns = [
    path("", PlayerBookingListCreateView.as_view(), name="player-booking-list"),
    path("managed/", ManagedBookingListView.as_view(), name="managed-booking-list"),
    path("<int:pk>/", PlayerBookingDetailView.as_view(), name="booking-detail"),
    path("<int:pk>/cancel/", BookingCancelView.as_view(), name="booking-cancel"),
    path("<int:pk>/apply-coupon/", BookingApplyCouponView.as_view(), name="booking-apply-coupon"),
]

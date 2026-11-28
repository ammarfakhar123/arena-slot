from django.urls import path
from .views import (
    OwnerBasePriceUpdateView,
    OwnerGeneratePriceSuggestionView,
    OwnerPricingOverviewView,
)

urlpatterns = [
    path("overview/", OwnerPricingOverviewView.as_view(), name="owner-pricing-overview"),
    path(
        "<int:ground_id>/sports/<int:sport_id>/base-price/",
        OwnerBasePriceUpdateView.as_view(),
        name="owner-base-price-update",
    ),
    path(
        "<int:ground_id>/sports/<int:sport_id>/suggest/",
        OwnerGeneratePriceSuggestionView.as_view(),
        name="owner-price-suggest",
    ),
]

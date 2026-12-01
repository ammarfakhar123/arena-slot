from django.urls import path
from .views import (
    ManageSlotBulkGenerateView,
    ManageSlotBulkPriceView,
    ManageSlotDetailView,
    ManageSlotListCreateView,
    PublicGroundSlotsView,
)

urlpatterns = [
    path("public/<int:ground_id>/", PublicGroundSlotsView.as_view(), name="public-ground-slots"),
    path("manage/", ManageSlotListCreateView.as_view(), name="manage-slot-list"),
    path("manage/bulk-generate/", ManageSlotBulkGenerateView.as_view(), name="manage-slot-bulk"),
    path("manage/bulk-price/", ManageSlotBulkPriceView.as_view(), name="manage-slot-bulk-price"),
    path("manage/<int:pk>/", ManageSlotDetailView.as_view(), name="manage-slot-detail"),
]

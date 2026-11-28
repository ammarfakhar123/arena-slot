from django.urls import path
from .views import MyReviewListView, ReviewListCreateView

urlpatterns = [
    path("", ReviewListCreateView.as_view(), name="review-list-create"),
    path("mine/", MyReviewListView.as_view(), name="my-reviews"),
]

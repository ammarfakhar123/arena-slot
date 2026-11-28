from django.urls import path
from .views import MySubscriptionsView, SubscriptionPlansView

urlpatterns = [
    path("plans/", SubscriptionPlansView.as_view(), name="subscription-plans"),
    path("", MySubscriptionsView.as_view(), name="my-subscriptions"),
]

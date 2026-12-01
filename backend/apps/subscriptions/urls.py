from django.urls import path
from .views import MySubscriptionsView, StartFreeTrialView, SubscriptionPlansView

urlpatterns = [
    path("plans/", SubscriptionPlansView.as_view(), name="subscription-plans"),
    path("start-trial/", StartFreeTrialView.as_view(), name="subscription-start-trial"),
    path("", MySubscriptionsView.as_view(), name="my-subscriptions"),
]

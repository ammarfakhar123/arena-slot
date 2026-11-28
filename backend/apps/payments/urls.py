from django.urls import path
from .views import (
    ManagedPaymentListView,
    MyPaymentListView,
    PaymentInitiateView,
    PaymentVerifyView,
)

urlpatterns = [
    path("", MyPaymentListView.as_view(), name="my-payments"),
    path("managed/", ManagedPaymentListView.as_view(), name="managed-payments"),
    path("initiate/", PaymentInitiateView.as_view(), name="payment-initiate"),
    path("verify/", PaymentVerifyView.as_view(), name="payment-verify"),
]

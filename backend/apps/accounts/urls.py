from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from .views import (
    ApplyBlueTickView,
    LoginView,
    LogoutView,
    MeView,
    MyAppealView,
    OfficialAccountView,
    PublicUserProfileView,
    PurchaseBlueTickView,
    RegisterView,
    UserConnectionsView,
)

urlpatterns = [
    path("register/", RegisterView.as_view(), name="auth-register"),
    path("login/", LoginView.as_view(), name="auth-login"),
    path("logout/", LogoutView.as_view(), name="auth-logout"),
    path("refresh/", TokenRefreshView.as_view(), name="auth-refresh"),
    path("me/", MeView.as_view(), name="auth-me"),
    path("appeals/", MyAppealView.as_view(), name="auth-appeals"),
    path("official/", OfficialAccountView.as_view(), name="auth-official"),
    path("users/<int:pk>/", PublicUserProfileView.as_view(), name="public-user-profile"),
    path("users/<int:pk>/connections/", UserConnectionsView.as_view(), name="public-user-connections"),
    path("verification/apply/", ApplyBlueTickView.as_view(), name="apply-blue-tick"),
    path("verification/purchase/", PurchaseBlueTickView.as_view(), name="purchase-blue-tick"),
]

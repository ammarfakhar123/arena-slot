from django.urls import path
from .views import DemandForecastView

urlpatterns = [
    path("", DemandForecastView.as_view(), name="demand-forecast"),
]

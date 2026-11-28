from django.urls import path
from .views import RevenueSummaryView

urlpatterns = [
    path("summary/", RevenueSummaryView.as_view(), name="revenue-summary"),
]

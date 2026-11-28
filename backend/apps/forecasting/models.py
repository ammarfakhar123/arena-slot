from django.db import models
from apps.grounds.models import Ground


class DemandForecast(models.Model):
    ground = models.ForeignKey(Ground, on_delete=models.CASCADE, related_name="demand_forecasts")
    forecast_date = models.DateField(db_index=True)
    predicted_demand = models.DecimalField(max_digits=8, decimal_places=2)
    method = models.CharField(max_length=50, default="historical_average")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "demand_forecasts"
        ordering = ["forecast_date"]

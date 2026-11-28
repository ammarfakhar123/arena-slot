from datetime import timedelta
import pandas as pd
from django.utils import timezone
from statsmodels.tsa.holtwinters import SimpleExpSmoothing
from apps.bookings.models import Booking
from .models import DemandForecast


class ForecastingService:
    """
    Demand forecasting using stored booking records.
    Uses statsmodels SimpleExpSmoothing when >= 14 daily observations exist;
    otherwise uses historical average fallback or reports insufficient data.
    """

    @classmethod
    def generate_forecast(cls, *, grounds_qs, horizon_days: int = 7) -> dict:
        bookings = list(
            Booking.objects.filter(
                ground__in=grounds_qs,
                status__in=[Booking.Status.CONFIRMED, Booking.Status.COMPLETED],
            ).values("ground_id", "slot__slot_date", "slot__start_time", "sport__name")
        )

        if not bookings:
            return {
                "has_sufficient_data": False,
                "method": "insufficient_data",
                "notice": "No confirmed or completed bookings recorded yet. Forecasts will appear once booking history is available.",
                "historical": [],
                "forecast": [],
                "by_time_bucket": [],
            }

        df = pd.DataFrame(bookings)
        df["slot_date"] = pd.to_datetime(df["slot__slot_date"])
        daily = df.groupby("slot_date").size().sort_index()

        # Reindex continuous daily range for historical chart
        full_idx = pd.date_range(start=daily.index.min(), end=daily.index.max(), freq="D")
        daily_series = daily.reindex(full_idx, fill_value=0).astype(float)

        historical_points = [
            {
                "date": dt.strftime("%Y-%m-%d"),
                "bookings": int(val),
                "kind": "historical",
            }
            for dt, val in daily_series.tail(21).items()
        ]

        today = timezone.localdate()
        forecast_points = []

        if len(daily_series) >= 14 and daily_series.sum() >= 10:
            try:
                model = SimpleExpSmoothing(daily_series, initialization_method="estimated").fit()
                preds = model.forecast(horizon_days)
                method = "statsmodels_exponential_smoothing"
                notice = f"Forecast generated with statsmodels Exponential Smoothing from {len(daily_series)} days of booking history."
                pred_values = [max(0.0, round(float(v), 2)) for v in preds]
            except Exception:
                avg_val = round(float(daily_series.mean()), 2)
                method = "historical_average_fallback"
                notice = "Using historical daily average fallback due to sparse variance."
                pred_values = [avg_val] * horizon_days
        else:
            avg_val = round(float(daily_series.mean()), 2)
            method = "historical_average_fallback"
            notice = (
                f"Using historical daily average ({avg_val} bookings/day) because fewer than 14 days "
                "of continuous booking data are available for time-series modeling."
            )
            pred_values = [avg_val] * horizon_days

        # Persist forecast summary for single-ground requests
        ground_list = list(grounds_qs)
        if len(ground_list) == 1:
            g = ground_list[0]
            DemandForecast.objects.filter(ground=g).delete()
            DemandForecast.objects.bulk_create(
                [
                    DemandForecast(
                        ground=g,
                        forecast_date=today + timedelta(days=i + 1),
                        predicted_demand=pred_values[i],
                        method=method[:50],
                    )
                    for i in range(horizon_days)
                ]
            )

        for i in range(horizon_days):
            f_date = today + timedelta(days=i + 1)
            forecast_points.append(
                {
                    "date": f_date.strftime("%Y-%m-%d"),
                    "predicted_bookings": pred_values[i],
                    "kind": "forecast",
                }
            )

        # Time-of-day demand distribution
        def _bucket(t):
            h = t.hour
            if h < 12:
                return "Morning (06:00-12:00)"
            if h < 17:
                return "Afternoon (12:00-17:00)"
            if h < 21:
                return "Evening Peak (17:00-21:00)"
            return "Night (21:00-00:00)"

        df["bucket"] = df["slot__start_time"].apply(_bucket)
        bucket_counts = df.groupby("bucket").size().to_dict()
        bucket_order = [
            "Morning (06:00-12:00)",
            "Afternoon (12:00-17:00)",
            "Evening Peak (17:00-21:00)",
            "Night (21:00-00:00)",
        ]
        by_time_bucket = [
            {"period": b, "bookings": int(bucket_counts.get(b, 0))} for b in bucket_order
        ]

        return {
            "has_sufficient_data": True,
            "method": method,
            "notice": notice,
            "historical": historical_points,
            "forecast": forecast_points,
            "by_time_bucket": by_time_bucket,
        }

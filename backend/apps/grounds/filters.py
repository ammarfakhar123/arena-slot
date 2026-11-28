from django.db.models import F, Q
from django.db.models.functions import Coalesce
import django_filters
from .models import Ground


class GroundFilter(django_filters.FilterSet):
    city = django_filters.CharFilter(field_name="city", lookup_expr="iexact")
    area = django_filters.CharFilter(field_name="area", lookup_expr="icontains")
    sport = django_filters.CharFilter(field_name="ground_sports__sport__slug", lookup_expr="iexact")
    venue_type = django_filters.CharFilter(field_name="venue_type", lookup_expr="iexact")
    min_rating = django_filters.NumberFilter(field_name="average_rating", lookup_expr="gte")
    min_price = django_filters.NumberFilter(method="filter_min_price")
    max_price = django_filters.NumberFilter(method="filter_max_price")
    search = django_filters.CharFilter(method="filter_search")

    class Meta:
        model = Ground
        fields = ["city", "area", "sport", "venue_type", "min_rating"]

    def filter_min_price(self, queryset, name, value):
        return queryset.filter(
            Q(ground_sports__approved_price__gte=value)
            | Q(ground_sports__approved_price__isnull=True, ground_sports__base_price__gte=value)
        ).distinct()

    def filter_max_price(self, queryset, name, value):
        return queryset.filter(
            Q(ground_sports__approved_price__lte=value)
            | Q(ground_sports__approved_price__isnull=True, ground_sports__base_price__lte=value)
        ).distinct()

    def filter_search(self, queryset, name, value):
        return queryset.filter(
            Q(name__icontains=value)
            | Q(city__icontains=value)
            | Q(area__icontains=value)
            | Q(description__icontains=value)
            | Q(ground_sports__sport__name__icontains=value)
        ).distinct()

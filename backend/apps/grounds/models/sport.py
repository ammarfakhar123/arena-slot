from django.db import models


class Sport(models.Model):
    name = models.CharField(max_length=80, unique=True)
    slug = models.SlugField(max_length=90, unique=True)
    description = models.TextField(blank=True)
    icon_name = models.CharField(max_length=50, default="trophy")

    class Meta:
        db_table = "sports"
        ordering = ["name"]

    def __str__(self):
        return self.name

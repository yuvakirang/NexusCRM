
from django.contrib import admin

from .models import Deal


@admin.register(Deal)
class DealAdmin(admin.ModelAdmin):

    list_display = [
        "id",
        "name",
        "customer",
        "amount",
        "stage",
        "probability",
        "assigned_to",
        "expected_close_date",
        "created_at",
    ]

    list_filter = [
        "stage",
        "probability",
        "expected_close_date",
        "created_at",
    ]

    search_fields = [
        "name",
        "customer__first_name",
        "customer__last_name",
        "customer__email",
    ]

    ordering = [
        "-created_at",
    ]

    readonly_fields = [
        "created_at",
        "updated_at",
    ]
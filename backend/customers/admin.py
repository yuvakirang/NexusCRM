from django.contrib import admin
from .models import Customer

@admin.register(Customer)
class CustomerAdmin(admin.ModelAdmin):

    list_display = (
        "id",
        "first_name",
        "last_name",
        "email",
        "company_name",
        "customer_type",
        "status",
        "owner",
        "created_at",
    )

    list_filter = (
        "status",
        "customer_type",
        "country",
        "created_at",
    )

    search_fields = (
        "first_name",
        "last_name",
        "email",
        "company_name",
        "phone",
    )

    ordering = ("-created_at",)

    readonly_fields = (
        "created_at",
        "updated_at",
    )

    fieldsets = (
        ("Contact Information", {
            "fields": (
                "first_name",
                "last_name",
                "email",
                "phone",
                "job_title",
            )
        }),

        ("Company Information", {
            "fields": (
                "customer_type",
                "company_name",
                "website",
            )
        }),

        ("Address", {
            "fields": (
                "address",
                "city",
                "state",
                "country",
            )
        }),

        ("CRM Information", {
            "fields": (
                "status",
                "source",
                "owner",
                "notes",
            )
        }),

        ("System Information", {
            "fields": (
                "created_at",
                "updated_at",
            )
        }),
    )
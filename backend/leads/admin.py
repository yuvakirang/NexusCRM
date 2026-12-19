
from django.contrib import admin
from .models import Lead


@admin.register(Lead)
class LeadAdmin(admin.ModelAdmin):

    list_display = (
        "id",
        "first_name",
        "last_name",
        "email",
        "company_name",
        "source",
        "status",
        "priority",
        "assigned_to",
        "estimated_value",
        "created_at",
    )

    list_filter = (
        "status",
        "priority",
        "source",
        "created_at",
    )

    search_fields = (
        "first_name",
        "last_name",
        "email",
        "phone",
        "company_name",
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
            )
        }),
        ("Business Information", {
            "fields": (
                "company_name",
                "job_title",
                "website",
            )
        }),
        ("Lead Tracking", {
            "fields": (
                "source",
                "status",
                "priority",
                "estimated_value",
            )
        }),
        ("Assignment", {
            "fields": (
                "assigned_to",
                "created_by",
            )
        }),
        ("Follow-up and Conversion", {
            "fields": (
                "follow_up_date",
                "customer",
                "notes",
            )
        }),
        ("Timestamps", {
            "fields": (
                "created_at",
                "updated_at",
            )
        }),
    )
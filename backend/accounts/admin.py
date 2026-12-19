
from django.contrib import admin
from django.contrib.auth.admin import UserAdmin

from .models import User


@admin.register(User)
class CustomUserAdmin(UserAdmin):

    list_display = (
        "username",
        "email",
        "first_name",
        "last_name",
        "role",
        "department",
        "is_active",
        "is_staff",
    )

    list_filter = (
        "role",
        "department",
        "is_active",
        "is_staff",
    )

    search_fields = (
        "username",
        "email",
        "first_name",
        "last_name",
    )

    fieldsets = UserAdmin.fieldsets + (
        (
            "NexusCRM Employee Information",
            {
                "fields": (
                    "role",
                    "phone",
                    "department",
                    "job_title",
                )
            },
        ),
    )

    add_fieldsets = UserAdmin.add_fieldsets + (
        (
            "NexusCRM Employee Information",
            {
                "fields": (
                    "email",
                    "role",
                    "phone",
                    "department",
                    "job_title",
                )
            },
        ),
    )
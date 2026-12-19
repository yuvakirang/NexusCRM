
from django.contrib import admin
from .models import Ticket, TicketComment


class TicketCommentInline(admin.TabularInline):
    model = TicketComment
    extra = 0
    readonly_fields = ("created_at", "updated_at")


@admin.register(Ticket)
class TicketAdmin(admin.ModelAdmin):
    list_display = (
        "ticket_number",
        "subject",
        "customer",
        "priority",
        "status",
        "assigned_to",
        "sla_due_at",
        "created_at",
    )

    list_filter = (
        "status",
        "priority",
        "category",
        "created_at",
    )

    search_fields = (
        "ticket_number",
        "subject",
        "customer__first_name",
        "customer__last_name",
        "customer__email",
    )

    ordering = ("-created_at",)

    readonly_fields = (
        "ticket_number",
        "created_at",
        "updated_at",
        "resolved_at",
    )

    inlines = [TicketCommentInline]


@admin.register(TicketComment)
class TicketCommentAdmin(admin.ModelAdmin):
    list_display = (
        "ticket",
        "author",
        "is_internal",
        "created_at",
    )

    list_filter = (
        "is_internal",
        "created_at",
    )

    search_fields = (
        "ticket__ticket_number",
        "comment",
        "author__username",
    )

    readonly_fields = (
        "created_at",
        "updated_at",
    )
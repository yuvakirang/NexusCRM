
from rest_framework import serializers
from drf_spectacular.utils import extend_schema_field

from .models import Ticket, TicketComment


class TicketCommentSerializer(serializers.ModelSerializer):
    author_username = serializers.CharField(
        source="author.username",
        read_only=True,
    )

    class Meta:
        model = TicketComment
        fields = [
            "id",
            "ticket",
            "author",
            "author_username",
            "comment",
            "is_internal",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "ticket",
            "author",
            "author_username",
            "created_at",
            "updated_at",
        ]

    def validate_comment(self, value):
        if not value.strip():
            raise serializers.ValidationError(
                "Comment cannot be empty."
            )
        return value


class TicketSerializer(serializers.ModelSerializer):
    customer_name = serializers.SerializerMethodField()

    assigned_to_username = serializers.CharField(
        source="assigned_to.username",
        read_only=True,
    )

    created_by_username = serializers.CharField(
        source="created_by.username",
        read_only=True,
    )

    comments = serializers.SerializerMethodField()

    class Meta:
        model = Ticket
        fields = [
            "id",
            "ticket_number",
            "customer",
            "customer_name",
            "subject",
            "description",
            "category",
            "priority",
            "status",
            "assigned_to",
            "assigned_to_username",
            "created_by",
            "created_by_username",
            "sla_due_at",
            "resolved_at",
            "comments",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "ticket_number",
            "customer_name",
            "created_by",
            "created_by_username",
            "assigned_to_username",
            "resolved_at",
            "comments",
            "created_at",
            "updated_at",
        ]

    @extend_schema_field(serializers.CharField())
    def get_customer_name(self, obj):
        return (
            f"{obj.customer.first_name} "
            f"{obj.customer.last_name}"
        )

    @extend_schema_field(TicketCommentSerializer(many=True))
    def get_comments(self, obj):
        comments = obj.comments.select_related(
            "author"
        ).all()

        request = self.context.get("request")

        if request and request.user.is_authenticated:
            role = getattr(request.user, "role", None)

            if (
                not request.user.is_superuser
                and role not in [
                    "admin",
                    "manager",
                    "support_agent",
                ]
            ):
                comments = comments.filter(
                    is_internal=False
                )

        return TicketCommentSerializer(
            comments,
            many=True,
            context=self.context,
        ).data

    def validate_subject(self, value):
        if not value.strip():
            raise serializers.ValidationError(
                "Ticket subject cannot be empty."
            )
        return value

    def validate_description(self, value):
        if not value.strip():
            raise serializers.ValidationError(
                "Ticket description cannot be empty."
            )
        return value
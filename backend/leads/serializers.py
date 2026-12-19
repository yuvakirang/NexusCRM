
from rest_framework import serializers

from .models import Lead


class LeadSerializer(serializers.ModelSerializer):

    assigned_to_username = serializers.CharField(
        source="assigned_to.username",
        read_only=True,
    )

    created_by_username = serializers.CharField(
        source="created_by.username",
        read_only=True,
    )

    customer_name = serializers.CharField(
        source="customer.first_name",
        read_only=True,
    )

    class Meta:
        model = Lead

        fields = [
            "id",
            "first_name",
            "last_name",
            "email",
            "phone",
            "company_name",
            "job_title",
            "website",
            "source",
            "status",
            "priority",
            "estimated_value",
            "assigned_to",
            "assigned_to_username",
            "created_by",
            "created_by_username",
            "follow_up_date",
            "customer",
            "customer_name",
            "notes",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "created_by",
            "created_by_username",
            "assigned_to_username",
            "customer",
            "customer_name",
            "created_at",
            "updated_at",
        ]

    def validate_email(self, value):
        value = value.strip().lower()

        queryset = Lead.objects.filter(email__iexact=value)

        if self.instance:
            queryset = queryset.exclude(pk=self.instance.pk)

        if queryset.exists():
            raise serializers.ValidationError(
                "A lead with this email already exists."
            )

        return value

    def validate_estimated_value(self, value):
        if value < 0:
            raise serializers.ValidationError(
                "Estimated value cannot be negative."
            )

        return value

    def validate(self, attrs):
        first_name = attrs.get(
            "first_name",
            getattr(self.instance, "first_name", ""),
        )

        last_name = attrs.get(
            "last_name",
            getattr(self.instance, "last_name", ""),
        )

        if not first_name.strip():
            raise serializers.ValidationError({
                "first_name": "First name is required."
            })

        if not last_name.strip():
            raise serializers.ValidationError({
                "last_name": "Last name is required."
            })

        return attrs
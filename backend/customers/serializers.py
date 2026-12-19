from rest_framework import serializers
from .models import Customer

class CustomerSerializer(serializers.ModelSerializer):

    owner_username = serializers.CharField(
        source="owner.username",
        read_only=True,
    )

    class Meta:
        model = Customer

        fields = [
            "id",
            "first_name",
            "last_name",
            "email",
            "phone",
            "customer_type",
            "company_name",
            "job_title",
            "website",
            "address",
            "city",
            "state",
            "country",
            "status",
            "source",
            "notes",
            "owner",
            "owner_username",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "owner",
            "owner_username",
            "created_at",
            "updated_at",
        ]

    def validate_email(self, value):
        value = value.strip().lower()

        queryset = Customer.objects.filter(email__iexact=value)

        if self.instance:
            queryset = queryset.exclude(pk=self.instance.pk)

        if queryset.exists():
            raise serializers.ValidationError(
                "A customer with this email already exists."
            )

        return value

    def validate(self, attrs):
        customer_type = attrs.get(
            "customer_type",
            getattr(
                self.instance,
                "customer_type",
                Customer.CustomerType.INDIVIDUAL,
            ),
        )

        company_name = attrs.get(
            "company_name",
            getattr(self.instance, "company_name", ""),
        )

        if (
            customer_type == Customer.CustomerType.BUSINESS
            and not company_name.strip()
        ):
            raise serializers.ValidationError({
                "company_name": "Company name is required for business customers."
            })

        return attrs
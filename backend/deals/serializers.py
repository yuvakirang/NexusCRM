
from rest_framework import serializers
from drf_spectacular.utils import extend_schema_field

from .models import Deal


class DealSerializer(serializers.ModelSerializer):

    customer_name = serializers.SerializerMethodField()
    lead_name = serializers.SerializerMethodField()

    assigned_to_username = serializers.CharField(
        source="assigned_to.username",
        read_only=True,
    )

    created_by_username = serializers.CharField(
        source="created_by.username",
        read_only=True,
    )

    class Meta:
        model = Deal

        fields = [
            "id",
            "name",
            "customer",
            "customer_name",
            "lead",
            "lead_name",
            "amount",
            "stage",
            "probability",
            "expected_close_date",
            "assigned_to",
            "assigned_to_username",
            "created_by",
            "created_by_username",
            "description",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "created_by",
            "created_by_username",
            "customer_name",
            "lead_name",
            "assigned_to_username",
            "created_at",
            "updated_at",
        ]

    @extend_schema_field(serializers.CharField())
    def get_customer_name(self, obj):
        return (
            f"{obj.customer.first_name} "
            f"{obj.customer.last_name}"
        )

    @extend_schema_field(serializers.CharField(allow_null=True))
    def get_lead_name(self, obj):
        if obj.lead:
            return (
                f"{obj.lead.first_name} "
                f"{obj.lead.last_name}"
            )

        return None

    def validate_amount(self, value):
        if value <= 0:
            raise serializers.ValidationError(
                "Deal amount must be greater than zero."
            )

        return value

    def validate_probability(self, value):
        if not 0 <= value <= 100:
            raise serializers.ValidationError(
                "Probability must be between 0 and 100."
            )

        return value

    def validate(self, attrs):
        customer = attrs.get(
            "customer",
            getattr(self.instance, "customer", None),
        )

        lead = attrs.get(
            "lead",
            getattr(self.instance, "lead", None),
        )

        stage = attrs.get(
            "stage",
            getattr(
                self.instance,
                "stage",
                Deal.Stage.QUALIFICATION,
            ),
        )

        probability = attrs.get(
            "probability",
            getattr(self.instance, "probability", 10),
        )

        # Validate the lead and customer relationship.
        if lead:
            if lead.status != "converted":
                raise serializers.ValidationError({
                    "lead": (
                        "Only converted leads can be linked to a deal."
                    )
                })

            if lead.customer_id != customer.id:
                raise serializers.ValidationError({
                    "lead": (
                        "The selected lead does not belong "
                        "to the selected customer."
                    )
                })

        # Won deals must have 100% probability.
        if stage == Deal.Stage.WON and probability != 100:
            raise serializers.ValidationError({
                "probability": (
                    "A won deal must have 100% probability."
                )
            })

        # Lost deals must have 0% probability.
        if stage == Deal.Stage.LOST and probability != 0:
            raise serializers.ValidationError({
                "probability": (
                    "A lost deal must have 0% probability."
                )
            })

        return attrs
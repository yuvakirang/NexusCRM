
from django.contrib.auth import get_user_model
from rest_framework import serializers

User = get_user_model()


class EmployeeSerializer(serializers.ModelSerializer):
    password = serializers.CharField(
        write_only=True,
        required=False,
        min_length=8,
        style={"input_type": "password"},
    )

    class Meta:
        model = User
        fields = [
            "id",
            "username",
            "email",
            "password",
            "first_name",
            "last_name",
            "role",
            "phone",
            "department",
            "job_title",
            "is_active",
            "date_joined",
        ]

        read_only_fields = [
            "id",
            "date_joined",
        ]

    def create(self, validated_data):
        password = validated_data.pop("password", None)

        if not password:
            raise serializers.ValidationError({
                "password": "Password is required when creating an employee."
            })

        employee = User(**validated_data)
        employee.set_password(password)
        employee.save()

        return employee

    def update(self, instance, validated_data):
        password = validated_data.pop("password", None)

        for attribute, value in validated_data.items():
            setattr(instance, attribute, value)

        if password:
            instance.set_password(password)

        instance.save()
        return instance
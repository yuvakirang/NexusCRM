
from django.db import models

from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated

from .models import Customer
from .serializers import CustomerSerializer
from .permissions import CustomerPermission


class CustomerViewSet(viewsets.ModelViewSet):

    queryset = Customer.objects.none()
    serializer_class = CustomerSerializer
    permission_classes = [IsAuthenticated, CustomerPermission]

    filterset_fields = [
        "status",
        "customer_type",
        "country",
        "city",
        "owner",
    ]

    search_fields = [
        "first_name",
        "last_name",
        "email",
        "phone",
        "company_name",
    ]

    ordering_fields = [
        "created_at",
        "updated_at",
        "first_name",
        "last_name",
        "company_name",
    ]

    ordering = ["-created_at"]

    def get_queryset(self):

        if getattr(self, "swagger_fake_view", False):
            return Customer.objects.none()

        user = self.request.user

        if user.is_superuser or user.role in [
            "admin",
            "manager",
            "support_agent",
        ]:
            return Customer.objects.select_related("owner").all()

        if user.role == "sales_agent":
            return Customer.objects.select_related("owner").filter(
                models.Q(owner=user)
                | models.Q(support_tickets__created_by=user)
            ).distinct()

        return Customer.objects.none()

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)
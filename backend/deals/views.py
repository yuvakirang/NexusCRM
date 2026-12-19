
from django.db.models import Q

from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated

from .models import Deal
from .serializers import DealSerializer
from .permissions import DealPermission


class DealViewSet(viewsets.ModelViewSet):

    queryset = Deal.objects.none()
    serializer_class = DealSerializer

    permission_classes = [
        IsAuthenticated,
        DealPermission,
    ]

    filterset_fields = [
        "stage",
        "assigned_to",
        "customer",
        "lead",
    ]

    search_fields = [
        "name",
        "customer__first_name",
        "customer__last_name",
        "customer__email",
        "lead__first_name",
        "lead__last_name",
    ]

    ordering_fields = [
        "created_at",
        "updated_at",
        "name",
        "amount",
        "probability",
        "expected_close_date",
    ]

    ordering = ["-created_at"]

    def get_queryset(self):

        if getattr(self, "swagger_fake_view", False):
            return Deal.objects.none()

        user = self.request.user

        queryset = Deal.objects.select_related(
            "customer",
            "lead",
            "assigned_to",
            "created_by",
        )

        if user.is_superuser or user.role in [
            "admin",
            "manager",
            "support_agent",
        ]:
            return queryset.all()

        if user.role == "sales_agent":
            return queryset.filter(
                Q(assigned_to=user) | Q(created_by=user)
            ).distinct()

        return queryset.none()

    def perform_create(self, serializer):

        user = self.request.user

        if user.role == "sales_agent":
            serializer.save(
                created_by=user,
                assigned_to=user,
            )
        else:
            serializer.save(created_by=user)
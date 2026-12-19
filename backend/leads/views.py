
from django.db import transaction
from django.db.models import Q

from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from .models import Lead
from .serializers import LeadSerializer
from .permissions import LeadPermission

from customers.models import Customer


class LeadViewSet(viewsets.ModelViewSet):

    queryset = Lead.objects.none()
    serializer_class = LeadSerializer

    permission_classes = [
        IsAuthenticated,
        LeadPermission,
    ]

    filterset_fields = [
        "status",
        "priority",
        "source",
        "assigned_to",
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
        "estimated_value",
        "follow_up_date",
    ]

    ordering = ["-created_at"]

    def get_queryset(self):

        if getattr(self, "swagger_fake_view", False):
            return Lead.objects.none()

        user = self.request.user

        queryset = Lead.objects.select_related(
            "assigned_to",
            "created_by",
            "customer",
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

    @action(
        detail=True,
        methods=["post"],
        url_path="convert",
    )
    def convert(self, request, pk=None):

        lead = self.get_object()

        if lead.status == Lead.Status.CONVERTED:
            return Response(
                {
                    "detail": "This lead has already been converted."
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        if lead.status == Lead.Status.LOST:
            return Response(
                {
                    "detail": "A lost lead cannot be converted."
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        if Customer.objects.filter(
            email__iexact=lead.email
        ).exists():
            return Response(
                {
                    "detail": (
                        "A customer with this email already exists."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            with transaction.atomic():

                customer = Customer.objects.create(
                    first_name=lead.first_name,
                    last_name=lead.last_name,
                    email=lead.email,
                    phone=lead.phone,
                    customer_type=(
                        Customer.CustomerType.BUSINESS
                        if lead.company_name
                        else Customer.CustomerType.INDIVIDUAL
                    ),
                    company_name=lead.company_name,
                    job_title=lead.job_title,
                    website=lead.website,
                    status=Customer.Status.ACTIVE,
                    source=lead.get_source_display(),
                    notes=lead.notes,
                    owner=lead.assigned_to or request.user,
                )

                lead.customer = customer
                lead.status = Lead.Status.CONVERTED

                lead.save(
                    update_fields=[
                        "customer",
                        "status",
                        "updated_at",
                    ]
                )

            return Response(
                {
                    "detail": "Lead converted successfully.",
                    "lead_id": lead.id,
                    "customer_id": customer.id,
                    "customer_name": (
                        f"{customer.first_name} "
                        f"{customer.last_name}"
                    ),
                    "customer_email": customer.email,
                    "lead_status": lead.status,
                },
                status=status.HTTP_201_CREATED,
            )

        except Exception:
            return Response(
                {
                    "detail": (
                        "Lead conversion failed. "
                        "No changes were saved."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST,
            )
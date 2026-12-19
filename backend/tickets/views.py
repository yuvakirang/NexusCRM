
from django.db.models import Q
from django.utils import timezone

from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import PermissionDenied
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from drf_spectacular.utils import extend_schema

from .models import Ticket, TicketComment
from .serializers import (
    TicketSerializer,
    TicketCommentSerializer,
)
from .permissions import (
    TicketPermission,
    TicketCommentPermission,
)


class TicketViewSet(viewsets.ModelViewSet):

    queryset = Ticket.objects.none()
    serializer_class = TicketSerializer
    permission_classes = [IsAuthenticated, TicketPermission]

    filterset_fields = [
        "status",
        "priority",
        "category",
        "assigned_to",
        "customer",
    ]

    search_fields = [
        "ticket_number",
        "subject",
        "description",
        "customer__first_name",
        "customer__last_name",
        "customer__email",
    ]

    ordering_fields = [
        "created_at",
        "updated_at",
        "priority",
        "status",
        "sla_due_at",
    ]

    ordering = ["-created_at"]

    def get_queryset(self):

        if getattr(self, "swagger_fake_view", False):
            return Ticket.objects.none()

        user = self.request.user

        queryset = Ticket.objects.select_related(
            "customer",
            "assigned_to",
            "created_by",
        ).prefetch_related("comments__author")

        if user.is_superuser or user.role in [
            "admin",
            "manager",
        ]:
            return queryset

        if user.role == "support_agent":
            return queryset.filter(
                Q(assigned_to=user) | Q(created_by=user)
            ).distinct()

        if user.role == "sales_agent":
            return queryset.filter(created_by=user)

        return queryset.none()

    def perform_create(self, serializer):

        user = self.request.user

        assigned_to = serializer.validated_data.get("assigned_to")

        if assigned_to and assigned_to.role != "support_agent":
            raise PermissionDenied(
                "Tickets can only be assigned to Support Agents."
            )

        if user.role == "support_agent":
            assigned_to = user

        serializer.save(
            created_by=user,
            assigned_to=assigned_to,
        )

    def perform_update(self, serializer):

        assigned_to = serializer.validated_data.get(
            "assigned_to",
            getattr(self.get_object(), "assigned_to", None),
        )

        if assigned_to and assigned_to.role != "support_agent":
            raise PermissionDenied(
                "Tickets can only be assigned to Support Agents."
            )

        old_status = self.get_object().status

        new_status = serializer.validated_data.get(
            "status",
            old_status,
        )

        if new_status == Ticket.Status.RESOLVED:
            serializer.save(resolved_at=timezone.now())

        elif old_status == Ticket.Status.RESOLVED:
            serializer.save(resolved_at=None)

        else:
            serializer.save()

    @action(
        detail=True,
        methods=["post"],
        url_path="add-comment",
    )
    def add_comment(self, request, pk=None):

        ticket = self.get_object()

        serializer = TicketCommentSerializer(
            data=request.data,
            context={"request": request},
        )

        serializer.is_valid(raise_exception=True)

        is_internal = serializer.validated_data.get(
            "is_internal",
            False,
        )

        if is_internal and request.user.role not in [
            "admin",
            "manager",
            "support_agent",
        ]:
            raise PermissionDenied(
                "Only support staff and management can add internal comments."
            )

        serializer.save(
            ticket=ticket,
            author=request.user,
        )

        return Response(
            serializer.data,
            status=201,
        )

    @extend_schema(operation_id="ticket_comments_for_ticket")
    @action(
        detail=True,
        methods=["get"],
        url_path="comments",
    )
    def comments(self, request, pk=None):

        ticket = self.get_object()

        comments = ticket.comments.select_related(
            "author"
        ).all()

        if request.user.role not in [
            "admin",
            "manager",
            "support_agent",
        ]:
            comments = comments.filter(is_internal=False)

        serializer = TicketCommentSerializer(
            comments,
            many=True,
        )

        return Response(serializer.data)


class TicketCommentViewSet(viewsets.ReadOnlyModelViewSet):

    queryset = TicketComment.objects.none()
    serializer_class = TicketCommentSerializer

    permission_classes = [
        IsAuthenticated,
        TicketCommentPermission,
    ]

    def get_queryset(self):

        if getattr(self, "swagger_fake_view", False):
            return TicketComment.objects.none()

        user = self.request.user

        queryset = TicketComment.objects.select_related(
            "ticket",
            "author",
        )

        if user.is_superuser or user.role in [
            "admin",
            "manager",
        ]:
            return queryset

        if user.role == "support_agent":
            return queryset.filter(
                Q(ticket__assigned_to=user)
                | Q(ticket__created_by=user)
            ).distinct()

        return queryset.filter(
            ticket__created_by=user,
            is_internal=False,
        )

from rest_framework.permissions import BasePermission, SAFE_METHODS


class TicketPermission(BasePermission):
    message = "You do not have permission to access this ticket."

    def has_permission(self, request, view):
        user = request.user

        if not user or not user.is_authenticated:
            return False

        if user.is_superuser or user.role in ["admin", "manager"]:
            return True

        if user.role == "support_agent":
            return True

        if user.role == "sales_agent":
            return (
                request.method in SAFE_METHODS
                or view.action in ["create", "add_comment", "comments"]
            )

        return False

    def has_object_permission(self, request, view, obj):
        user = request.user

        if user.is_superuser or user.role in ["admin", "manager"]:
            return True

        if user.role == "support_agent":
            return (
                obj.assigned_to_id == user.id
                or obj.created_by_id == user.id
            )

        if user.role == "sales_agent":
            return obj.created_by_id == user.id

        return False


class TicketCommentPermission(BasePermission):
    message = "You do not have permission to access this comment."

    def has_permission(self, request, view):
        user = request.user

        return bool(
            user
            and user.is_authenticated
            and user.role in [
                "admin",
                "manager",
                "sales_agent",
                "support_agent",
            ]
        )
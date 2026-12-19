
from rest_framework.permissions import BasePermission, SAFE_METHODS


class LeadPermission(BasePermission):
    """
    Admin:
        Full access to all leads.

    Manager:
        Full access to all leads.

    Sales Agent:
        Access only to leads assigned to them
        or created by them.

    Support Agent:
        Read-only access to all leads.
    """

    message = "You do not have permission to access this lead."

    def has_permission(self, request, view):
        user = request.user

        if not user or not user.is_authenticated:
            return False

        if user.is_superuser or user.role in ["admin", "manager"]:
            return True

        if user.role == "sales_agent":
            return True

        if user.role == "support_agent":
            return request.method in SAFE_METHODS

        return False

    def has_object_permission(self, request, view, obj):
        user = request.user

        if user.is_superuser or user.role in ["admin", "manager"]:
            return True

        if user.role == "sales_agent":
            return (
                obj.assigned_to_id == user.id
                or obj.created_by_id == user.id
            )

        if user.role == "support_agent":
            return request.method in SAFE_METHODS

        return False
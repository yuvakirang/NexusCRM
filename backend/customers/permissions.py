from rest_framework.permissions import BasePermission, SAFE_METHODS

class CustomerPermission(BasePermission):
    """
    Admin and Manager:
        Full access to all customers.

    Sales Agent:
        Can access and manage their own customers.

    Support Agent:
        Read-only access to all customers.
    """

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
                obj.owner_id == user.id
                or obj.support_tickets.filter(created_by=user).exists()
            )

        if user.role == "support_agent":
            return request.method in SAFE_METHODS

        return False
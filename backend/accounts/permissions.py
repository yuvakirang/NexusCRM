from rest_framework.permissions import BasePermission


class IsAdmin(BasePermission):
    """Allow only administrators."""

    message = "Administrator access is required."

    def has_permission(self, request, view):
        user = request.user

        return bool(
            user
            and user.is_authenticated
            and (user.is_superuser or user.role == "admin")
        )


class IsManager(BasePermission):
    """Allow administrators and managers."""

    message = "Manager or administrator access is required."

    def has_permission(self, request, view):
        user = request.user

        return bool(
            user
            and user.is_authenticated
            and (
                user.is_superuser
                or user.role in ["admin", "manager"]
            )
        )


class IsSalesAgent(BasePermission):
    """Allow sales agents and administrators."""

    message = "Sales agent access is required."

    def has_permission(self, request, view):
        user = request.user

        return bool(
            user
            and user.is_authenticated
            and (
                user.is_superuser
                or user.role in ["admin", "sales_agent"]
            )
        )


class IsSupportAgent(BasePermission):
    """Allow support agents and administrators."""

    message = "Support agent access is required."

    def has_permission(self, request, view):
        user = request.user

        return bool(
            user
            and user.is_authenticated
            and (
                user.is_superuser
                or user.role in ["admin", "support_agent"]
            )
        )


class IsAdminOrManager(BasePermission):
    """Allow administrators and managers."""

    message = "Administrator or manager access is required."

    def has_permission(self, request, view):
        user = request.user

        return bool(
            user
            and user.is_authenticated
            and (
                user.is_superuser
                or user.role in ["admin", "manager"]
            )
        )
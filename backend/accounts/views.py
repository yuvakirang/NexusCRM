
from django.contrib.auth import get_user_model
from django.contrib.auth import update_session_auth_hash
from django.contrib.auth.password_validation import validate_password
from django.db import connection
from django.utils import timezone

from drf_spectacular.utils import extend_schema, inline_serializer

from rest_framework import generics, permissions, serializers, status, viewsets
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response
from rest_framework.views import APIView

from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenObtainPairView

from .employee_serializers import EmployeeSerializer
from .permissions import IsAdmin, IsAdminOrManager
from .serializers import RegisterSerializer, ProfileUpdateSerializer


User = get_user_model()


# ============================================================
# REGISTRATION
# ============================================================

class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]


# ============================================================
# LOGIN
# ============================================================

class LoginView(TokenObtainPairView):
    permission_classes = [permissions.AllowAny]


# ============================================================
# CURRENT USER
# ============================================================

class CurrentUserView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    @extend_schema(
        responses=inline_serializer(
            name="CurrentUserResponse",
            fields={
                "id": serializers.IntegerField(),
                "username": serializers.CharField(),
                "email": serializers.EmailField(),
                "first_name": serializers.CharField(),
                "last_name": serializers.CharField(),
                "role": serializers.CharField(),
                "phone": serializers.CharField(),
                "department": serializers.CharField(),
                "job_title": serializers.CharField(),
            },
        )
    )
    def get(self, request):
        user = request.user

        return Response({
            "id": user.id,
            "username": user.username,
            "email": user.email,
            "first_name": user.first_name,
            "last_name": user.last_name,
            "role": user.role,
            "phone": user.phone,
            "department": user.department,
            "job_title": user.job_title,
        })


# ============================================================
# LOGOUT
# ============================================================

class LogoutView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    @extend_schema(
        request=inline_serializer(
            name="LogoutRequest",
            fields={
                "refresh": serializers.CharField(),
            },
        ),
        responses={
            200: inline_serializer(
                name="LogoutResponse",
                fields={
                    "message": serializers.CharField(),
                },
            ),
            400: inline_serializer(
                name="LogoutErrorResponse",
                fields={
                    "error": serializers.CharField(),
                },
            ),
        },
    )
    def post(self, request):
        refresh_token = request.data.get("refresh")

        if not refresh_token:
            return Response(
                {"error": "Refresh token is required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            token = RefreshToken(refresh_token)
            token.blacklist()

            return Response(
                {"message": "Successfully logged out."},
                status=status.HTTP_200_OK,
            )

        except Exception:
            return Response(
                {"error": "Invalid or expired refresh token."},
                status=status.HTTP_400_BAD_REQUEST,
            )


# ============================================================
# EMPLOYEE MANAGEMENT
# ============================================================

class EmployeeViewSet(viewsets.ModelViewSet):
    serializer_class = EmployeeSerializer

    queryset = User.objects.all().order_by("-date_joined")

    http_method_names = [
        "get",
        "post",
        "put",
        "patch",
        "delete",
        "head",
        "options",
    ]

    search_fields = [
        "username",
        "first_name",
        "last_name",
        "email",
        "department",
        "job_title",
    ]

    filterset_fields = [
        "role",
    ]

    ordering_fields = [
        "username",
        "first_name",
        "date_joined",
        "role",
    ]

    ordering = [
        "-date_joined",
    ]

    def get_permissions(self):
        if self.action in ["list", "retrieve"]:
            return [IsAdminOrManager()]

        return [IsAdmin()]

    def perform_create(self, serializer):
        serializer.save(
            is_staff=False,
            is_superuser=False,
        )

    def perform_update(self, serializer):
        employee = self.get_object()

        # Prevent an administrator from deactivating their own account.
        if (
            employee.pk == self.request.user.pk
            and serializer.validated_data.get("is_active") is False
        ):
            raise ValidationError({
                "is_active": "You cannot deactivate your own account."
            })

        serializer.save()

    def perform_destroy(self, instance):
        # Prevent an administrator from deleting their own account.
        if instance.pk == self.request.user.pk:
            raise ValidationError({
                "detail": "You cannot delete your own administrator account."
            })

        instance.delete()


# ============================================================
# PROFILE MANAGEMENT
# ============================================================

class ProfileView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    @extend_schema(
        responses=inline_serializer(
            name="ProfileGetResponse",
            fields={
                "id": serializers.IntegerField(),
                "username": serializers.CharField(),
                "role": serializers.CharField(),
                "first_name": serializers.CharField(),
                "last_name": serializers.CharField(),
                "email": serializers.EmailField(),
                "phone": serializers.CharField(),
                "department": serializers.CharField(),
                "job_title": serializers.CharField(),
            },
        )
    )
    def get(self, request):
        user = request.user

        data = ProfileUpdateSerializer(user).data

        data.update({
            "id": user.id,
            "username": user.username,
            "role": user.role,
        })

        return Response(data)

    @extend_schema(
        request=ProfileUpdateSerializer,
        responses={
            200: inline_serializer(
                name="ProfileUpdateResponse",
                fields={
                    "message": serializers.CharField(),
                    "user": inline_serializer(
                        name="UpdatedProfileUser",
                        fields={
                            "id": serializers.IntegerField(),
                            "username": serializers.CharField(),
                            "first_name": serializers.CharField(),
                            "last_name": serializers.CharField(),
                            "email": serializers.EmailField(),
                            "role": serializers.CharField(),
                            "phone": serializers.CharField(),
                            "department": serializers.CharField(),
                            "job_title": serializers.CharField(),
                        },
                    ),
                },
            )
        },
    )
    def patch(self, request):
        serializer = ProfileUpdateSerializer(
            request.user,
            data=request.data,
            partial=True,
        )

        serializer.is_valid(raise_exception=True)
        serializer.save()

        return Response({
            "message": "Profile updated successfully.",
            "user": {
                "id": request.user.id,
                "username": request.user.username,
                "first_name": request.user.first_name,
                "last_name": request.user.last_name,
                "email": request.user.email,
                "role": request.user.role,
                "phone": request.user.phone,
                "department": request.user.department,
                "job_title": request.user.job_title,
            },
        })


# ============================================================
# CHANGE PASSWORD
# ============================================================

class ChangePasswordView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    @extend_schema(
        request=inline_serializer(
            name="ChangePasswordRequest",
            fields={
                "current_password": serializers.CharField(),
                "new_password": serializers.CharField(),
                "confirm_password": serializers.CharField(),
            },
        ),
        responses={
            200: inline_serializer(
                name="ChangePasswordResponse",
                fields={
                    "message": serializers.CharField(),
                },
            ),
            400: inline_serializer(
                name="ChangePasswordErrorResponse",
                fields={
                    "error": serializers.CharField(required=False),
                    "current_password": serializers.CharField(required=False),
                    "new_password": serializers.ListField(
                        child=serializers.CharField(),
                        required=False,
                    ),
                    "confirm_password": serializers.CharField(required=False),
                },
            ),
        },
    )
    def post(self, request):
        current_password = request.data.get("current_password")
        new_password = request.data.get("new_password")
        confirm_password = request.data.get("confirm_password")

        if not all([
            current_password,
            new_password,
            confirm_password,
        ]):
            return Response(
                {"error": "All password fields are required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user = request.user

        if not user.check_password(current_password):
            return Response(
                {"current_password": "Current password is incorrect."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if new_password != confirm_password:
            return Response(
                {"confirm_password": "Passwords do not match."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            validate_password(new_password, user)

        except Exception as error:
            return Response(
                {"new_password": list(error.messages)},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user.set_password(new_password)
        user.save(update_fields=["password"])

        update_session_auth_hash(request, user)

        return Response({
            "message": "Password changed successfully."
        })


# ============================================================
# SYSTEM HEALTH CHECK
# ============================================================

class HealthCheckView(APIView):
    permission_classes = [permissions.AllowAny]
    authentication_classes = []

    @extend_schema(
        responses={
            200: inline_serializer(
                name="HealthCheckResponse",
                fields={
                    "status": serializers.CharField(),
                    "application": serializers.CharField(),
                    "database": serializers.CharField(),
                    "timestamp": serializers.DateTimeField(),
                },
            ),
            503: inline_serializer(
                name="HealthCheckFailureResponse",
                fields={
                    "status": serializers.CharField(),
                    "application": serializers.CharField(),
                    "database": serializers.CharField(),
                    "timestamp": serializers.DateTimeField(),
                },
            ),
        }
    )
    def get(self, request):
        database_status = "connected"

        try:
            with connection.cursor() as cursor:
                cursor.execute("SELECT 1")
                cursor.fetchone()

        except Exception:
            database_status = "disconnected"

        healthy = database_status == "connected"

        return Response(
            {
                "status": "healthy" if healthy else "unhealthy",
                "application": "NexusCRM",
                "database": database_status,
                "timestamp": timezone.now(),
            },
            status=(
                status.HTTP_200_OK
                if healthy
                else status.HTTP_503_SERVICE_UNAVAILABLE
            ),
        )
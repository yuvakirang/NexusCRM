from accounts.views import HealthCheckView
from django.contrib import admin
from django.urls import include, path

from drf_spectacular.views import (
    SpectacularAPIView,
    SpectacularSwaggerView,
)


urlpatterns = [
    path("admin/", admin.site.urls),

    path("api/auth/", include("accounts.urls")),
    path("api/customers/", include("customers.urls")),
    path("api/leads/", include("leads.urls")),
    path("api/deals/", include("deals.urls")),
    path("api/tickets/", include("tickets.urls")),

    path(
        "api/schema/",
        SpectacularAPIView.as_view(),
        name="schema",
    ),

    path(
        "api/docs/",
        SpectacularSwaggerView.as_view(url_name="schema"),
        name="swagger-ui",
    ),

    path("api/health/", HealthCheckView.as_view(), name="health"),
]
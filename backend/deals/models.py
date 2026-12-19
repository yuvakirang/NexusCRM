
from django.conf import settings
from django.db import models


class Deal(models.Model):

    class Stage(models.TextChoices):
        QUALIFICATION = "qualification", "Qualification"
        NEEDS_ANALYSIS = "needs_analysis", "Needs Analysis"
        PROPOSAL = "proposal", "Proposal"
        NEGOTIATION = "negotiation", "Negotiation"
        WON = "won", "Won"
        LOST = "lost", "Lost"

    name = models.CharField(max_length=200)

    customer = models.ForeignKey(
        "customers.Customer",
        on_delete=models.PROTECT,
        related_name="deals",
    )

    lead = models.OneToOneField(
        "leads.Lead",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="deal",
    )

    amount = models.DecimalField(
        max_digits=12,
        decimal_places=2,
    )

    stage = models.CharField(
        max_length=30,
        choices=Stage.choices,
        default=Stage.QUALIFICATION,
    )

    probability = models.PositiveSmallIntegerField(
        default=10,
    )

    expected_close_date = models.DateField(
        null=True,
        blank=True,
    )

    assigned_to = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="assigned_deals",
    )

    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="created_deals",
    )

    description = models.TextField(
        blank=True,
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
    )

    updated_at = models.DateTimeField(
        auto_now=True,
    )

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Deal"
        verbose_name_plural = "Deals"

    def __str__(self):
        return f"{self.name} - {self.get_stage_display()}"
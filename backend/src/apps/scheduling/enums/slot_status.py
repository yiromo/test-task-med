from django.db import models


class SlotStatus(models.TextChoices):
    FREE = "free", "Free"
    BUSY = "busy", "Busy"

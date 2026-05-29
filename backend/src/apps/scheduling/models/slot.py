from django.db import models
from apps.scheduling.enums import SlotStatus


class Slot(models.Model):
    doctor = models.ForeignKey(
        "scheduling.Doctor", on_delete=models.CASCADE, related_name="slots"
    )
    start_time = models.DateTimeField()
    duration_minutes = models.PositiveIntegerField()
    status = models.CharField(
        max_length=10, choices=SlotStatus.choices, default=SlotStatus.FREE
    )

    class Meta:
        db_table = "slots"
        indexes = [
            models.Index(fields=["doctor", "start_time"]),
        ]

    def __str__(self) -> str:
        return f"Slot {self.id}: {self.doctor} @ {self.start_time}"

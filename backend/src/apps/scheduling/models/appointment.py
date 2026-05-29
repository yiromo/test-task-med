from django.db import models


class Appointment(models.Model):
    slot = models.OneToOneField(
        "scheduling.Slot", on_delete=models.CASCADE, related_name="appointment"
    )
    patient_name = models.CharField(max_length=255)
    patient_phone = models.CharField(max_length=20)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "appointments"

    def __str__(self) -> str:
        return f"Appointment {self.id}: {self.patient_name}"

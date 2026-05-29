from django.db import models


class Doctor(models.Model):
    clinic = models.ForeignKey(
        "scheduling.Clinic", on_delete=models.CASCADE, related_name="doctors"
    )
    name = models.CharField(max_length=255)
    specialization = models.CharField(max_length=255)

    class Meta:
        db_table = "doctors"

    def __str__(self) -> str:
        return f"{self.name} ({self.specialization})"

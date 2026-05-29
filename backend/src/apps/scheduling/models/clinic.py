from django.db import models


class Clinic(models.Model):
    name = models.CharField(max_length=255)

    class Meta:
        db_table = "clinics"

    def __str__(self) -> str:
        return self.name

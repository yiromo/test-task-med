import re

from rest_framework import serializers

PHONE_RE = re.compile(r"^\+?[1-9]\d{6,14}$")


class DoctorSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    name = serializers.CharField()
    specialization = serializers.CharField()


class SlotSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    start_time = serializers.DateTimeField()
    duration_minutes = serializers.IntegerField()
    status = serializers.CharField()


class AppointmentCreateSerializer(serializers.Serializer):
    slot_id = serializers.IntegerField()
    patient_name = serializers.CharField(min_length=2, max_length=255)
    patient_phone = serializers.CharField(max_length=20)

    def validate_patient_phone(self, value: str) -> str:
        if not PHONE_RE.match(value):
            raise serializers.ValidationError(
                "Enter a valid phone number (e.g. +79001234567)."
            )
        return value


class AppointmentResponseSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    slot_id = serializers.IntegerField()
    patient_name = serializers.CharField()
    patient_phone = serializers.CharField()
    created_at = serializers.DateTimeField()

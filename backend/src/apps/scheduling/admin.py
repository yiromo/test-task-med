from django.contrib import admin

from apps.scheduling.models import Appointment, Clinic, Doctor, Slot


@admin.register(Clinic)
class ClinicAdmin(admin.ModelAdmin):
    list_display = ["id", "name"]


@admin.register(Doctor)
class DoctorAdmin(admin.ModelAdmin):
    list_display = ["id", "name", "specialization", "clinic"]
    list_filter = ["clinic", "specialization"]
    search_fields = ["name"]


@admin.register(Slot)
class SlotAdmin(admin.ModelAdmin):
    list_display = ["id", "doctor", "start_time", "duration_minutes", "status"]
    list_filter = ["status", "doctor__clinic"]


@admin.register(Appointment)
class AppointmentAdmin(admin.ModelAdmin):
    list_display = ["id", "slot", "patient_name", "patient_phone", "created_at"]
    search_fields = ["patient_name", "patient_phone"]

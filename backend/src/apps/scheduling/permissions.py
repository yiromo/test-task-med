from rest_framework.permissions import BasePermission


class ClinicRequired(BasePermission):
    message = "Clinic-Id header is required."

    def has_permission(self, request, view) -> bool:
        return request.clinic_id is not None

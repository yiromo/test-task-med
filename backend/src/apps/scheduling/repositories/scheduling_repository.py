from datetime import date
from typing import Optional

from apps.scheduling.models import Slot, Appointment, Doctor
from apps.scheduling.dto import SlotDTO, AppointmentDTO, DoctorDTO
from .interfaces import IDoctorRepository, ISlotRepository, IAppointmentRepository


class DoctorRepository(IDoctorRepository):
    def get_by_clinic(self, clinic_id: int) -> list[DoctorDTO]:
        return [
            DoctorDTO(id=d.id, name=d.name, specialization=d.specialization)
            for d in Doctor.objects.filter(clinic_id=clinic_id).order_by("name")
        ]


class SlotRepository(ISlotRepository):
    def get_slots_by_doctor_and_date(self, doctor_id: int, clinic_id: int, query_date: date) -> list[SlotDTO]:
        slots = (
            Slot.objects.filter(
                doctor_id=doctor_id,
                doctor__clinic_id=clinic_id,
                start_time__date=query_date,
            ).order_by("start_time")
        )
        return [
            SlotDTO(
                id=s.id,
                start_time=s.start_time,
                duration_minutes=s.duration_minutes,
                status=s.status,
            )
            for s in slots
        ]

    def get_slot_for_update(self, slot_id: int, clinic_id: int) -> Optional[Slot]:
        return (
            Slot.objects.select_for_update(nowait=True)
            .filter(id=slot_id, doctor__clinic_id=clinic_id)
            .first()
        )


class AppointmentRepository(IAppointmentRepository):
    def create(self, slot_id: int, patient_name: str, patient_phone: str) -> AppointmentDTO:
        appointment = Appointment.objects.create(
            slot_id=slot_id,
            patient_name=patient_name,
            patient_phone=patient_phone,
        )
        return AppointmentDTO(
            id=appointment.id,
            slot_id=appointment.slot_id,
            patient_name=appointment.patient_name,
            patient_phone=appointment.patient_phone,
            created_at=appointment.created_at,
        )

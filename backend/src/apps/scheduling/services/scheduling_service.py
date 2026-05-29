from datetime import date

from django.db import transaction
from django.db.utils import OperationalError

from apps.scheduling.dto import SlotDTO, AppointmentDTO, DoctorDTO
from apps.scheduling.enums import SlotStatus
from apps.scheduling.exceptions import (
    SlotAlreadyBookedError,
    SlotLockError,
    SlotNotFoundError,
)
from apps.scheduling.repositories.interfaces import (
    IDoctorRepository,
    IAppointmentRepository,
    ISlotRepository,
)


class SchedulingService:
    def __init__(
        self,
        doctor_repo: IDoctorRepository,
        slot_repo: ISlotRepository,
        appointment_repo: IAppointmentRepository,
    ) -> None:
        self._doctor_repo = doctor_repo
        self._slot_repo = slot_repo
        self._appointment_repo = appointment_repo

    def get_doctors(self, clinic_id: int) -> list[DoctorDTO]:
        return self._doctor_repo.get_by_clinic(clinic_id)

    def get_slots(
        self, doctor_id: int, clinic_id: int, query_date: date
    ) -> list[SlotDTO]:
        return self._slot_repo.get_slots_by_doctor_and_date(
            doctor_id, clinic_id, query_date
        )

    @transaction.atomic
    def book_slot(
        self,
        slot_id: int,
        clinic_id: int,
        patient_name: str,
        patient_phone: str,
    ) -> AppointmentDTO:
        # SELECT FOR UPDATE NOWAIT — fails immediately if another transaction holds the row lock.
        # The OneToOneField on Appointment provides a DB-level uniqueness backstop.
        try:
            slot = self._slot_repo.get_slot_for_update(slot_id, clinic_id)
        except OperationalError:
            raise SlotLockError("Slot is being booked concurrently. Please try again.")

        if slot is None:
            raise SlotNotFoundError("Slot not found.")

        if slot.status == SlotStatus.BUSY:
            raise SlotAlreadyBookedError("This slot is already booked.")

        slot.status = SlotStatus.BUSY
        slot.save(update_fields=["status"])

        return self._appointment_repo.create(slot_id, patient_name, patient_phone)

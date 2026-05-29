from abc import ABC, abstractmethod
from datetime import date
from typing import Optional

from apps.scheduling.dto import SlotDTO, AppointmentDTO, DoctorDTO


class IDoctorRepository(ABC):
    @abstractmethod
    def get_by_clinic(self, clinic_id: int) -> list[DoctorDTO]: ...


class ISlotRepository(ABC):
    @abstractmethod
    def get_slots_by_doctor_and_date(
        self, doctor_id: int, clinic_id: int, query_date: date
    ) -> list[SlotDTO]: ...

    @abstractmethod
    def get_slot_for_update(self, slot_id: int, clinic_id: int) -> Optional[object]:
        """Lock and return the Slot row; returns None if not found."""
        ...


class IAppointmentRepository(ABC):
    @abstractmethod
    def create(
        self, slot_id: int, patient_name: str, patient_phone: str
    ) -> AppointmentDTO: ...

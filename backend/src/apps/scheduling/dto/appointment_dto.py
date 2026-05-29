from dataclasses import dataclass
from datetime import datetime


@dataclass(frozen=True)
class AppointmentDTO:
    id: int
    slot_id: int
    patient_name: str
    patient_phone: str
    created_at: datetime

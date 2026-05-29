from dataclasses import dataclass


@dataclass(frozen=True)
class DoctorDTO:
    id: int
    name: str
    specialization: str

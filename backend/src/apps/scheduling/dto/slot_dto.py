from dataclasses import dataclass
from datetime import datetime


@dataclass(frozen=True)
class SlotDTO:
    id: int
    start_time: datetime
    duration_minutes: int
    status: str

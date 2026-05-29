from dependency_injector import containers, providers

from apps.scheduling.repositories.scheduling_repository import (
    AppointmentRepository,
    DoctorRepository,
    SlotRepository,
)
from apps.scheduling.services.scheduling_service import SchedulingService


class SchedulingContainer(containers.DeclarativeContainer):
    doctor_repository = providers.Singleton(DoctorRepository)
    slot_repository = providers.Singleton(SlotRepository)
    appointment_repository = providers.Singleton(AppointmentRepository)
    scheduling_service = providers.Singleton(
        SchedulingService,
        doctor_repo=doctor_repository,
        slot_repo=slot_repository,
        appointment_repo=appointment_repository,
    )

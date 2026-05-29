import random
from datetime import datetime, time, timedelta

from django.core.management.base import BaseCommand
from django.utils import timezone

from apps.scheduling.enums import SlotStatus
from apps.scheduling.models import Appointment, Clinic, Doctor, Slot

DOCTORS = [
    {"name": "Dr. Sarah Johnson", "specialization": "Cardiology"},
    {"name": "Dr. Michael Chen", "specialization": "General Practice"},
    {"name": "Dr. Emily Rodriguez", "specialization": "Neurology"},
]

PATIENTS = [
    ("Alice Walker", "+79001234567"),
    ("Bob Martinez", "+79007654321"),
    ("Carol White", "+79009876543"),
    ("David Brown", "+79001112233"),
    ("Emma Davis", "+79002223344"),
    ("Frank Wilson", "+79003334455"),
    ("Grace Lee", "+79004445566"),
    ("Henry Taylor", "+79005556677"),
    ("Isabella Moore", "+79006667788"),
    ("James Anderson", "+79007778899"),
    ("Karen Thomas", "+79008889900"),
    ("Liam Jackson", "+79009990011"),
]

SLOT_TIMES = [
    time(9, 0),
    time(9, 30),
    time(10, 0),
    time(10, 30),
    time(11, 0),
    time(11, 30),
    time(14, 0),
    time(14, 30),
    time(15, 0),
    time(15, 30),
    time(16, 0),
    time(16, 30),
]

BOOKED_RATIO = 0.4
DAYS_AHEAD = 3


class Command(BaseCommand):
    help = "Seed a clinic with 3 doctors, slots for the next few days, and sample appointments."

    def handle(self, *args, **options) -> None:
        if Doctor.objects.exists():
            self.stdout.write(
                self.style.WARNING("[seed_data] Data already exists — skipping.")
            )
            return

        clinic = Clinic.objects.create(name="City Medical Center")
        self.stdout.write(f"[seed_data] Clinic: {clinic.name} (id={clinic.id})")

        today = timezone.now().date()
        patients = PATIENTS[:]
        random.shuffle(patients)
        patient_iter = iter(patients * 10)  # repeat pool to never exhaust it

        for doctor_data in DOCTORS:
            doctor = Doctor.objects.create(clinic=clinic, **doctor_data)
            self.stdout.write(
                f"[seed_data]   Doctor: {doctor.name} — {doctor.specialization}"
            )

            booked = free = 0
            for offset in range(DAYS_AHEAD):
                date = today + timedelta(days=offset)
                for slot_time in SLOT_TIMES:
                    aware_dt = timezone.make_aware(datetime.combine(date, slot_time))
                    slot = Slot.objects.create(
                        doctor=doctor,
                        start_time=aware_dt,
                        duration_minutes=30,
                        status=SlotStatus.FREE,
                    )
                    if random.random() < BOOKED_RATIO:
                        name, phone = next(patient_iter)
                        slot.status = SlotStatus.BUSY
                        slot.save(update_fields=["status"])
                        Appointment.objects.create(
                            slot=slot, patient_name=name, patient_phone=phone
                        )
                        booked += 1
                    else:
                        free += 1

            self.stdout.write(
                f"             {booked} booked, {free} free slots created"
            )

        self.stdout.write(self.style.SUCCESS("[seed_data] Done."))

import json

from django.test import Client, TestCase
from django.utils import timezone

from apps.scheduling.enums import SlotStatus
from apps.scheduling.models import Appointment, Clinic, Doctor, Slot

APPOINTMENT_URL = "/api/v1/appointments/"


def make_booking_payload(
    slot_id: int, name: str = "John Doe", phone: str = "+79001234567"
) -> str:
    return json.dumps(
        {"slot_id": slot_id, "patient_name": name, "patient_phone": phone}
    )


class BookSlotTests(TestCase):
    def setUp(self) -> None:
        self.client = Client()
        self.clinic = Clinic.objects.create(name="Test Clinic")
        doctor = Doctor.objects.create(
            clinic=self.clinic, name="Dr. Smith", specialization="General"
        )
        self.slot = Slot.objects.create(
            doctor=doctor,
            start_time=timezone.now() + timezone.timedelta(days=1),
            duration_minutes=30,
            status=SlotStatus.FREE,
        )

    def _post(self, slot_id: int, clinic_id: int | None = None) -> object:
        headers = {"HTTP_CLINIC_ID": str(clinic_id or self.clinic.id)}
        return self.client.post(
            APPOINTMENT_URL,
            data=make_booking_payload(slot_id),
            content_type="application/json",
            **headers,
        )

    def test_book_free_slot_returns_201(self) -> None:
        response = self._post(self.slot.id)
        self.assertEqual(response.status_code, 201)

        self.slot.refresh_from_db()
        self.assertEqual(self.slot.status, SlotStatus.BUSY)
        self.assertTrue(Appointment.objects.filter(slot=self.slot).exists())

    def test_double_booking_returns_409(self) -> None:
        self._post(self.slot.id)
        response = self._post(self.slot.id)
        self.assertEqual(response.status_code, 409)

    def test_clinic_isolation_rejects_cross_clinic_booking(self) -> None:
        other_clinic = Clinic.objects.create(name="Other Clinic")
        response = self._post(self.slot.id, clinic_id=other_clinic.id)
        # Slot belongs to self.clinic; other_clinic cannot see it
        self.assertEqual(response.status_code, 404)

    def test_missing_clinic_header_returns_403(self) -> None:
        response = self.client.post(
            APPOINTMENT_URL,
            data=make_booking_payload(self.slot.id),
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 403)

    def test_invalid_phone_returns_400(self) -> None:
        response = self.client.post(
            APPOINTMENT_URL,
            data=json.dumps(
                {
                    "slot_id": self.slot.id,
                    "patient_name": "Jane",
                    "patient_phone": "bad-phone",
                }
            ),
            content_type="application/json",
            HTTP_CLINIC_ID=str(self.clinic.id),
        )
        self.assertEqual(response.status_code, 400)

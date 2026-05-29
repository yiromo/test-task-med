from django.urls import path

from .views import AppointmentCreateView, DoctorListView, SlotListView

urlpatterns = [
    path("doctors/", DoctorListView.as_view(), name="doctor-list"),
    path("doctors/<int:doctor_id>/slots/", SlotListView.as_view(), name="slot-list"),
    path("appointments/", AppointmentCreateView.as_view(), name="appointment-create"),
]

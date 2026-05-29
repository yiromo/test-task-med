from datetime import datetime

from drf_spectacular.utils import OpenApiParameter, extend_schema
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.scheduling.container import SchedulingContainer
from apps.scheduling.exceptions import (
    SlotAlreadyBookedError,
    SlotLockError,
    SlotNotFoundError,
)
from apps.scheduling.permissions import ClinicRequired

from .serializers import (
    AppointmentCreateSerializer,
    AppointmentResponseSerializer,
    DoctorSerializer,
    SlotSerializer,
)


class DoctorListView(APIView):
    permission_classes = [ClinicRequired]

    @extend_schema(responses={200: DoctorSerializer(many=True)})
    def get(self, request) -> Response:
        service = SchedulingContainer.scheduling_service()
        doctors = service.get_doctors(request.clinic_id)
        return Response(DoctorSerializer(doctors, many=True).data)


class SlotListView(APIView):
    permission_classes = [ClinicRequired]

    @extend_schema(
        parameters=[
            OpenApiParameter(
                "date", str, description="Date in YYYY-MM-DD format", required=True
            )
        ],
        responses={200: SlotSerializer(many=True)},
    )
    def get(self, request, doctor_id: int) -> Response:
        date_str = request.query_params.get("date")
        if not date_str:
            return Response(
                {"detail": "`date` query param is required (YYYY-MM-DD)."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            query_date = datetime.strptime(date_str, "%Y-%m-%d").date()
        except ValueError:
            return Response(
                {"detail": "Invalid date format. Use YYYY-MM-DD."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        service = SchedulingContainer.scheduling_service()
        slots = service.get_slots(doctor_id, request.clinic_id, query_date)
        return Response(SlotSerializer(slots, many=True).data)


class AppointmentCreateView(APIView):
    permission_classes = [ClinicRequired]

    @extend_schema(
        request=AppointmentCreateSerializer,
        responses={201: AppointmentResponseSerializer, 404: None, 409: None},
    )
    def post(self, request) -> Response:
        serializer = AppointmentCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        service = SchedulingContainer.scheduling_service()
        try:
            appointment = service.book_slot(
                slot_id=serializer.validated_data["slot_id"],
                clinic_id=request.clinic_id,
                patient_name=serializer.validated_data["patient_name"],
                patient_phone=serializer.validated_data["patient_phone"],
            )
        except SlotNotFoundError as exc:
            return Response({"detail": str(exc)}, status=status.HTTP_404_NOT_FOUND)
        except (SlotAlreadyBookedError, SlotLockError) as exc:
            return Response({"detail": str(exc)}, status=status.HTTP_409_CONFLICT)

        return Response(
            AppointmentResponseSerializer(appointment).data,
            status=status.HTTP_201_CREATED,
        )

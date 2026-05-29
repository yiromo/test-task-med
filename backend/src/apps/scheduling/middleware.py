from django.http import JsonResponse


class ClinicMiddleware:
    def __init__(self, get_response):
        self._get_response = get_response

    def __call__(self, request):
        raw = request.META.get("HTTP_CLINIC_ID")
        if raw is not None:
            try:
                request.clinic_id = int(raw)
            except ValueError:
                return JsonResponse(
                    {"detail": "Clinic-Id header must be an integer."}, status=400
                )
        else:
            request.clinic_id = None
        return self._get_response(request)

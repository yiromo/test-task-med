# Med Schedule

A clinic appointment booking system. Patients can see a doctor's available slots and book one. Built as a full-stack test task.

**Stack:** Django 6 + DRF · Next.js 16 · PostgreSQL · Redis · Docker

---

## Quick Start (Docker)

Everything runs in a single command. The stack auto-migrates, creates a superuser, and seeds sample data on first boot.

**Step 1 — Clone and enter the repo**

```bash
git clone <repo-url>
cd test-task-med
```

**Step 2 — Copy environment files**

```bash
cp infrastructure/env-examples/backend.env.example backend/.env
cp infrastructure/env-examples/database.env.example infrastructure/envs/database.env
cp frontend/.env.local.example frontend/.env.local
```

The defaults work out of the box for local Docker. Edit the files if you need to change passwords or ports.

**Step 3 — Start all services**

```bash
docker compose -f infrastructure/docker-compose.local.yml up --build -d
```

On first run this will automatically:
- Build backend and frontend images
- Wait for PostgreSQL and Redis to become healthy
- Run the `migrate` container which: creates migrations → applies them → creates a superuser → seeds sample data
- Start the backend (only after `migrate` exits successfully)
- Start the frontend (only after the backend passes its health check)

**Step 4 — Open the app**

| Service | URL |
|---|---|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:8000/api/v1/ |
| Swagger UI | http://localhost:8000/api/docs/ |
| Django Admin | http://localhost:8000/admin/ |

Admin credentials (configured in `backend/.env`):
- **Username:** `admin`
- **Password:** `admin123`

---

## Seed Data

On first boot the database is seeded with one clinic and three doctors. Each doctor gets 12 slots per day for 3 days, with ~40% pre-booked so the UI shows a realistic mix of free and busy slots.

| Doctor | Specialization |
|---|---|
| Dr. Sarah Johnson | Cardiology |
| Dr. Michael Chen | General Practice |
| Dr. Emily Rodriguez | Neurology |

The seeded **Clinic-Id is `1`** — the frontend is pre-configured with this value via `NEXT_PUBLIC_CLINIC_ID=1`.

---

## Running Without Docker

**Prerequisites:** Python 3.12, `uv`, PostgreSQL, Redis running locally.

```bash
# 1. Install backend dependencies
cd backend
uv sync

# 2. Edit backend/.env if your DB/Redis credentials differ from the defaults

# 3. Create and apply migrations
uv run python src/manage.py makemigrations scheduling
uv run python src/manage.py migrate

# 4. Create a superuser
uv run python src/manage.py createsuperuser

# 5. Seed sample data
uv run python src/manage.py seed_data

# 6. Start the server
uv run python src/manage.py runserver
```

---

## Running Tests

```bash
cd backend
uv run python src/manage.py test apps.scheduling
```

Five test cases are covered:

| Test | What it verifies |
|---|---|
| `test_book_free_slot_returns_201` | Successfully books a free slot, status changes to busy |
| `test_double_booking_returns_409` | Second booking on the same slot is rejected |
| `test_clinic_isolation_rejects_cross_clinic_booking` | A slot from clinic A returns 404 when requested by clinic B |
| `test_missing_clinic_header_returns_403` | Request without `Clinic-Id` header is rejected |
| `test_invalid_phone_returns_400` | Malformed phone number fails validation |

---

## API Reference

All scheduling endpoints require the `Clinic-Id: <integer>` header.

```
GET  /api/v1/doctors/
GET  /api/v1/doctors/{id}/slots/?date=YYYY-MM-DD
POST /api/v1/appointments/
GET  /api/health/
GET  /api/docs/      ← interactive Swagger UI
```

### GET /api/v1/doctors/

Returns all doctors that belong to the clinic identified by the header.

```json
[
  { "id": 1, "name": "Dr. Sarah Johnson", "specialization": "Cardiology" }
]
```

### GET /api/v1/doctors/{id}/slots/?date=YYYY-MM-DD

Returns slots for that doctor on the given date. `status` is `"free"` or `"busy"`.

```json
[
  { "id": 5, "start_time": "2026-05-30T09:00:00Z", "duration_minutes": 30, "status": "free" }
]
```

### POST /api/v1/appointments/

Books a slot. Returns `201` on success, `409` if the slot is already taken or is being booked concurrently.

```json
// Request body
{ "slot_id": 5, "patient_name": "John Doe", "patient_phone": "+79001234567" }

// Response 201
{ "id": 42, "slot_id": 5, "patient_name": "John Doe", "patient_phone": "+79001234567", "created_at": "..." }
```

---

## Design Decisions

### Model Extension — `Clinic`

The task spec defines three entities: `Doctor`, `Slot`, `Appointment`. A fourth entity — `Clinic` — was added to support data isolation.

Without a `Clinic` model, isolation could only be enforced in middleware (checking the header and filtering in views). That approach is fragile: any new view that forgets the filter would leak data. By making `Doctor` a foreign key of `Clinic`, the database schema itself encodes the ownership — a query that forgets to filter by clinic will still only return doctors that exist, but it cannot return doctors from the wrong clinic if the filter is applied at the repository layer, which is the only place ORM queries are written.

---

### Concurrent Booking

**The problem:** two requests arrive simultaneously for the same free slot. Both read `status = "free"` and both proceed to create an `Appointment` — a double booking.

**The solution: `SELECT FOR UPDATE NOWAIT` inside an atomic transaction**

```python
@transaction.atomic
def book_slot(self, slot_id, clinic_id, patient_name, patient_phone):
    try:
        slot = Slot.objects.select_for_update(nowait=True).filter(
            id=slot_id, doctor__clinic_id=clinic_id
        ).first()
    except OperationalError:
        raise SlotLockError("Slot is being booked concurrently. Please try again.")

    if slot is None:
        raise SlotNotFoundError("Slot not found.")

    if slot.status == SlotStatus.BUSY:
        raise SlotAlreadyBookedError("This slot is already booked.")

    slot.status = SlotStatus.BUSY
    slot.save(update_fields=["status"])
    return self._appointment_repo.create(slot_id, patient_name, patient_phone)
```

**Step by step:**

1. Two requests T1 and T2 both target slot #5.
2. PostgreSQL receives both `SELECT ... FOR UPDATE NOWAIT` statements nearly simultaneously.
3. One of them (say T1) wins the row-level lock first.
4. T2 gets `LockNotAvailable` immediately — `NOWAIT` means PostgreSQL does not queue T2 to wait; it fails at once.
5. T2's `OperationalError` is caught in the service, re-raised as `SlotLockError`, and the view returns **HTTP 409** to the client.
6. T1 checks `status == FREE`, updates it to `BUSY`, writes the `Appointment`, and commits. The lock is released.

**Why `NOWAIT` and not a plain lock?** A plain `SELECT FOR UPDATE` would suspend T2 until T1 commits. For a booking endpoint this means unpredictable latency and request pile-ups under load. `NOWAIT` gives T2 an immediate, clean failure — the user sees a "slot already taken" message in milliseconds.

**Second layer of defence:** `Appointment.slot` is a `OneToOneField`, which translates to a `UNIQUE` constraint on `slot_id` in PostgreSQL. Even if the application logic somehow failed (a bug, a race introduced by a future refactor), the database would reject the second `INSERT` with an integrity error. The invariant holds under any failure mode because it is enforced at two independent layers.

---

### Clinic Isolation

**How a request is scoped to a clinic:**

1. `ClinicMiddleware` runs on every request. It reads `Clinic-Id` from the HTTP header and sets `request.clinic_id = int(value)`. If the header is missing, `request.clinic_id` is `None`.
2. `ClinicRequired` (a DRF `BasePermission` subclass) checks `request.clinic_id is not None` and returns **403** if not set.
3. Every repository method receives `clinic_id` as an explicit parameter and enforces it in the ORM query:

```python
# Doctors — direct FK
Doctor.objects.filter(clinic_id=clinic_id)

# Slots — via doctor's FK
Slot.objects.filter(doctor__clinic_id=clinic_id)

# Booking — same filter applied to the lock query
Slot.objects.select_for_update(nowait=True).filter(id=slot_id, doctor__clinic_id=clinic_id)
```

The consequence: a slot from clinic A queried with `Clinic-Id: 2` returns **404 Slot not found** — the slot is invisible to that clinic, not just forbidden. This is intentional: revealing that a slot ID exists (even with a 403) leaks information across clinic boundaries.

---

## Incomplete / Future Work

- **Authentication** — the current API uses only `Clinic-Id` for scoping. A production system would add JWT-authenticated staff roles (receptionists, doctors). `djangorestframework-simplejwt` is already installed and configured.
- **Slot generation** — slots are seeded manually. A real system would auto-generate recurring slots from a doctor's weekly schedule template.
- **Cancellation** — `DELETE /api/v1/appointments/{id}/` to free a slot back to `status = "free"`.
- **Pagination** — slot lists are currently unpaginated. `LimitOffsetPagination` is already configured globally in DRF and can be enabled per-view with one line.
- **Production server** — the container uses Django's dev server. Switch to `gunicorn` (already installed) for production: `gunicorn config.wsgi:application --bind 0.0.0.0:8000 --workers 4`.
- **Timezone handling** — slots are stored in UTC. A real system would need per-clinic timezone support so local times display correctly.

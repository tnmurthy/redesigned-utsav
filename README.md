# Redesigned Utsav – Temple Event Participation Platform

A scalable, multi-tenant "BookMyShow for temples" that digitises temple events, sevas, and festival schedules so devotees can discover and book them online.

## Architecture

Modular **Django monolith** (Phase 1 MVP) structured as independent service apps that can be extracted into standalone microservices later:

| App | Responsibility |
|-----|---------------|
| `identity` | Users, profiles, family members, auth |
| `temples` | Temple master data, settings, deities |
| `catalog` | Events, sevas, event–seva links |
| `inventory` | Time slots, capacity holds |
| `bookings` | End-to-end booking lifecycle |
| `payments` | Payments, donations, campaigns |
| `notifications` | Templates, SMS/email/WhatsApp/push |
| `checkin` | QR scan check-in, attendance |
| `ingestion` | Poster/board OCR ingestion pipeline |

## Quick start

```bash
# 1. Clone & install dependencies
pip install -r requirements.txt

# 2. Configure environment (optional – defaults to SQLite)
export DATABASE_URL=postgres://user:pass@host:5432/utsav   # Supabase Postgres
export DJANGO_SECRET_KEY=your-secret-key-here
export DJANGO_DEBUG=False

# 3. Run migrations
python manage.py migrate

# 4. Create a superuser
python manage.py createsuperuser

# 5. Start the development server
python manage.py runserver
```

## Running tests

```bash
python manage.py test
```

## API overview

All endpoints are prefixed with `/api/`.

### Identity
- `GET/PATCH /api/me/` – current user
- `GET/PATCH /api/me/profile/` – extended profile
- `GET/POST /api/family-members/` – family members

### Temples
- `GET /api/temples/` – list (filter by `?city=`, `?deity=`, `?search=`)
- `POST /api/temples/` – create (authenticated)
- `GET/PATCH /api/temples/{id}/settings/` – booking policies

### Catalog
- `GET /api/events/` – list events (`?date=YYYY-MM-DD`, `?status=PUBLISHED`)
- `GET /api/sevas/` – list sevas

### Inventory
- `GET /api/slots/` – availability (`?from=`, `?to=`, `?seva_id=`)
- `POST /api/slots/{id}/holds/` – create a short-term slot hold

### Bookings
- `GET/POST /api/bookings/` – list or create bookings
- `POST /api/bookings/{id}/cancel/` – cancel a booking

### Payments & Donations
- `GET /api/campaigns/` – donation campaigns
- `POST /api/donations/` – create donation
- `GET /api/donations/{id}/receipt/` – download receipt
- `POST /api/payments/webhook/{gateway}/` – payment gateway callback

### Notifications
- `GET /api/notifications/` – user notifications
- `GET/POST /api/notifications/templates/` – notification templates

### Check-in
- `POST /api/checkin/scan/` – validate QR and mark attendance

### Ingestion
- `GET/POST /api/ingestion/` – upload poster/board images
- `POST /api/ingestion/{id}/apply/` – convert suggestions to catalog entries

### Admin
- `/admin/` – Django admin console

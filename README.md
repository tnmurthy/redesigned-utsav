# Redesigned Utsav HUB

TempleUtsav is a multi-tenant platform for discovering temples, booking sevas, managing temple operations, and tracking live performance through a product-owner/admin dashboard.

It combines a mobile-first devotee experience with a temple operations workspace for bookings, events, staff, OCR-based board ingestion, notifications, and analytics.

## What this project includes

### Devotee experience
- Discover nearby temples and trending sevas
- View temple profiles, events, and seva catalogs
- Book ritual slots and view booking passes
- Manage profile, favourites, family members, and notification preferences

### Temple operations and product-owner tooling
- Temple admin dashboard with live analytics
- Booking and revenue visibility
- Event and seva management
- Staff management
- OCR ingestion workflow for temple boards and posters
- Notifications and engagement flows

### Platform foundations
- Multi-tenant data model for temples, sevas, events, bookings, donations, and staff
- Supabase-backed auth, storage, and Postgres data layer
- Django API layer for business logic
- Next.js App Router frontend for devotee and admin journeys

## Product scope

The MVP is designed to digitize temple participation end to end:

- Temple listings and profiles
- Event and seva catalogs
- Slot-based bookings
- Donations
- QR-based confirmations and attendance workflows
- Temple admin console
- Volunteer and check-in support
- OCR-assisted content ingestion

Primary user groups:
- Devotees
- Temple admins / trust members
- Volunteers / gate staff
- Platform operators

## Architecture

The repository follows a serverless-first shape:

- **Frontend:** Next.js 16 + React 19 in `app/`
- **Backend API:** Django 6 apps exposed through Vercel Python routes
- **Data layer:** Supabase / Postgres with migrations in `supabase/migrations/`
- **Deployment:** Vercel routes Next.js pages and `/api/*` traffic

High-level flow:

1. Next.js renders the devotee and admin experiences.
2. Supabase powers authentication and read-heavy queries.
3. Django handles complex write flows and domain logic.
4. Supabase/Postgres stores operational and analytics data.

## Repository map

```text
app/            Next.js app router UI for devotee, admin, booking, profile, and discovery flows
identity/       Django identity and auth domain
temples/        Temple domain models and APIs
catalog/        Seva and event catalog domain
inventory/      Capacity and inventory logic
bookings/       Booking flows, QR, and confirmation domain
payments/       Payment and donation flows
notifications/  Notification templates and delivery domain
checkin/        Volunteer / check-in domain
ingestion/      OCR ingestion review pipeline
supabase/       SQL migrations, views, and procedures
agents/         Agent scaffolding and Notion update helpers
docs + *.md     Product, architecture, roadmap, and UI reference docs
```

## Key product documents

Use these files for deeper context:

- `/home/runner/work/redesigned-utsav/redesigned-utsav/01-product-vision-and-scope.md`
- `/home/runner/work/redesigned-utsav/redesigned-utsav/02-user-personas-and-journeys.md`
- `/home/runner/work/redesigned-utsav/redesigned-utsav/03-system-architecture-hld.md`
- `/home/runner/work/redesigned-utsav/redesigned-utsav/04-domain-model-and-db-schema.md`
- `/home/runner/work/redesigned-utsav/redesigned-utsav/05-api-design.md`
- `/home/runner/work/redesigned-utsav/redesigned-utsav/09-roadmap-and-team-structure.md`
- `/home/runner/work/redesigned-utsav/redesigned-utsav/10-temple-utsav-ui-screens.md`
- `./01-product-vision-and-scope.md`
- `./02-user-personas-and-journeys.md`
- `./03-system-architecture-hld.md`
- `./04-domain-model-and-db-schema.md`
- `./05-api-design.md`
- `./09-roadmap-and-team-structure.md`
- `./10-temple-utsav-ui-screens.md`

## Getting started

### Frontend prerequisites
- Node.js 20+
- npm

### Backend prerequisites
- Python 3.12+
- pip / virtualenv

### Environment variables

Frontend:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

Backend:
- `DATABASE_URL`
- `SUPABASE_JWT_SECRET`
- `DJANGO_SECRET_KEY`
- `DJANGO_DEBUG`
- `ALLOWED_HOSTS`

### Install dependencies

```bash
npm install
python -m venv .venv
. .venv/bin/activate
pip install -r requirements.txt
```

### Run the frontend

```bash
npm run dev
```

### Run the Django backend locally

```bash
. .venv/bin/activate
python manage.py migrate
python manage.py runserver
```

### Useful commands

```bash
npm run lint
npm run build
python manage.py check
```

## Data and analytics

The Supabase SQL layer includes:
- CRM-style tables for devotees and temple admins
- dashboard views such as booking details and temple stats
- helper procedures for booking trends, status breakdowns, top sevas, and event availability

## Roadmap snapshot

- **Phase 1:** MVP for a small number of temples in one city
- **Phase 2:** Pilot scale with OCR, volunteer tooling, donations, and analytics
- **Phase 3:** City-scale growth with service decomposition and partner integrations

## Notes

- The current UI is mobile-first and heavily focused on the devotee and temple-admin journeys.
- The repository also contains agent scaffolding used for structured execution and Notion-ready updates.

# Redesigned Utsav — The Modern Spiritual OS

Welcome to **Redesigned Utsav** — a modern, mobile-first platform that respectfully digitizes temple experiences and devotional participation. This README documents project goals, architecture, developer setup, and contribution guidelines so you can get the app running locally and contribute safely.

---

## 🕉️ Project Overview

Redesigned Utsav aims to provide devotees and temple administrators with a serene, performant, and accessible digital experience for discovering temples, booking sevas, tracking donations, and running temple operations. The project blends a Next.js front-end (App Router + Server Components) with a Django-backed domain layer and Supabase/Postgres for relational data and authentication.

Key objectives:
- Preserve the sanctity and context of temple experiences while making operations easier to manage
- Deliver a fast, SEO-friendly, mobile-first front-end
- Provide a multi-tenant-ready backend for temples and admins
- Support rich media, OCR-assisted content ingest, and analytics dashboards

---

## 🛠️ Tech Stack

- Frontend: Next.js (App Router, Server Components), React 19, TypeScript, Tailwind CSS
- Backend: Django (Python 3.12+) for domain logic and APIs
- Database: Supabase / PostgreSQL (SQL + PL/pgSQL stored procedures and views)
- Deployment: Vercel for frontend, Supabase for DB; backend may be hosted via serverless / container options
- Tools: GitHub Actions (CI), Playwright / Vitest for frontend testing, Pytest for backend testing

---

## ✨ Features

- Temple discovery and Sthala Puran (temple history) content
- Seva & event catalog with booking/slot management and QR passes
- Admin dashboard for staff, inventory, scheduling, and analytics
- OCR-assisted intake for posters and notice boards
- Karma tracking & user activity timeline
- Multi-tenant data model and RLS-ready policies

---

## 🚀 Quick Start (Development)

Prerequisites:
- Node.js 20+ and npm
- Python 3.12+ and pip
- PostgreSQL (or Supabase project) for local development
- Git

1) Clone the repo

```bash
git clone https://github.com/tnmurthy/redesigned-utsav.git
cd redesigned-utsav
```

2) Configure environment variables

Copy the example envs and fill in keys (replace placeholders with your credentials):

```bash
# Frontend
cp .env.example .env.local

# Backend
cp backend/.env.example backend/.env
```

Important environment variables (examples):

Frontend (.env.local)
```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=public-anon-key
```

Backend (backend/.env)
```
DATABASE_URL=postgres://user:pass@localhost:5432/redesigned_utsav
SUPABASE_JWT_SECRET=your_jwt_secret
DJANGO_SECRET_KEY=your_django_secret
DJANGO_DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1
```

3) Install & run frontend

```bash
# from project root
cd app || cd frontend
npm install
npm run dev
```

The frontend will be available at http://localhost:3000 (or as logged in terminal).

4) Install & run backend

```bash
# from project root
cd backend
python -m venv .venv
source .venv/bin/activate      # on Windows: .venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

Visit http://localhost:8000 for the Django admin / API endpoints.

---

## 📁 Project Layout (high-level)

```
app/                 # Next.js App (frontend) — App Router, Server Components
backend/             # Django project, apps and domain logic
  ├── identity/      # Authentication & user profiles
  ├── temples/       # Temple models, APIs
  ├── catalog/       # Seva & event catalog
  ├── bookings/      # Booking flows and QR generation
  └── inventory/     # Inventory/capacity logic
supabase/            # SQL migrations, views, stored procedures (PLpgSQL)
agents/               # Automation/agents stubs (notifications, payments, docs)
docs/                # Project docs and integration specs
tests/               # Unit and integration tests
README.md
```

---

## 🧪 Testing

Frontend tests (Playwright / Vitest):

```bash
cd app
npm run test
npm run test:watch
```

Backend tests (Pytest):

```bash
cd backend
source .venv/bin/activate
pytest -q
```

---

## 🔐 Security & Secrets

- Do not commit secrets or service account keys into the repository. Use `.env` files (which should be in .gitignore) or a secrets manager.
- Supabase service role keys must only be used server-side. Frontend should use anon/public keys.
- When deploying, configure environment variables in the hosting platform (Vercel, Supabase, etc.).

---

## ♻️ Development Notes & Known Issues

- The project is undergoing active architecture modernization (App Router, Server Components). Some pages/components may be work-in-progress.
- Database migrations and stored procedures live in `supabase/` and may require Supabase CLI or the dashboard to apply during development.
- If you encounter build or runtime errors, check Node and Python versions and ensure environment variables are set correctly.

---

## 🤝 Contributing

Contributions are welcome. Suggested workflow:
1. Fork the repo
2. Create a feature branch: `git checkout -b feat/your-feature`
3. Commit your changes with clear messages
4. Push your branch and open a Pull Request

Please include tests for new features and follow existing code style conventions. If you're adding DB changes, include migration SQL or a PR to `supabase/` migrations.

---

## 📜 License

This project is released under the MIT License. See the LICENSE file for details.

---

## 🙋 Contact

For questions or partnership inquiries, reach out to the repository owner: https://github.com/tnmurthy

---

*Last updated: June 2026*

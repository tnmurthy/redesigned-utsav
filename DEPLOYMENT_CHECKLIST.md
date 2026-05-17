# Utsav Platform – Deployment Checklist

> **How to use:** Work through each section top-to-bottom for every deployment. Check off items as you go. Items marked ⚠️ are blocking — do not proceed past them without resolution. Items marked 🔁 apply to every environment (local → dev → staging → prod).

---

## 0. Pre-Flight: Who & When

| Item | Done |
|------|------|
| Deployer identified and has access to all target environments | ☐ |
| Deployment window confirmed (avoid festival/high-traffic periods in prod) | ☐ |
| Rollback plan documented and tested | ☐ |
| On-call contact is available during the deployment window | ☐ |
| Relevant stakeholders notified (temple ops, support team) | ☐ |

---

## 1. Code Quality Gates

> Run these before merging to any deployment branch.

| Item | Done |
|------|------|
| All CI checks pass (lint, unit tests, integration tests) | ☐ |
| ⚠️ No open CRITICAL or HIGH severity security issues in `pip audit` / `npm audit` | ☐ |
| Django `manage.py check --deploy` passes with no errors | ☐ |
| No hardcoded secrets, API keys, or credentials in code (`git grep -i "secret\|password\|key"`) | ☐ |
| All new migrations have a corresponding reverse migration | ☐ |
| PR reviewed and approved by at least one other developer | ☐ |
| Branch is up to date with `main` / target branch | ☐ |

---

## 2. Environment Variables & Secrets

> 🔁 Verify per environment. Never copy prod secrets to staging/dev.

### Django Backend

| Variable | Local | Dev | Staging | Prod |
|----------|-------|-----|---------|------|
| `SECRET_KEY` | ☐ | ☐ | ☐ | ☐ |
| `DEBUG` (must be `False` in prod) | ☐ | ☐ | ☐ | ☐ |
| `ALLOWED_HOSTS` | ☐ | ☐ | ☐ | ☐ |
| `DATABASE_URL` (Supabase Postgres) | ☐ | ☐ | ☐ | ☐ |
| `SUPABASE_URL` | ☐ | ☐ | ☐ | ☐ |
| `SUPABASE_KEY` (service role key) | ☐ | ☐ | ☐ | ☐ |
| `SUPABASE_JWT_SECRET` | ☐ | ☐ | ☐ | ☐ |
| `REDIS_URL` (Upstash or managed Redis) | ☐ | ☐ | ☐ | ☐ |
| `CELERY_BROKER_URL` (RabbitMQ/NATS) | ☐ | ☐ | ☐ | ☐ |
| `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` | ☐ | ☐ | ☐ | ☐ |
| `PAYMENT_WEBHOOK_SECRET` | ☐ | ☐ | ☐ | ☐ |
| `SMS_PROVIDER_API_KEY` | ☐ | ☐ | ☐ | ☐ |
| `WHATSAPP_API_KEY` / `WHATSAPP_PHONE_ID` | ☐ | ☐ | ☐ | ☐ |
| `EMAIL_HOST` / `EMAIL_HOST_PASSWORD` | ☐ | ☐ | ☐ | ☐ |
| `OCR_SERVICE_KEY` (if external) | ☐ | ☐ | ☐ | ☐ |
| `CORS_ALLOWED_ORIGINS` | ☐ | ☐ | ☐ | ☐ |
| `SENTRY_DSN` (backend) | ☐ | ☐ | ☐ | ☐ |

### Next.js Frontend

| Variable | Local | Dev | Staging | Prod |
|----------|-------|-----|---------|------|
| `NEXT_PUBLIC_SUPABASE_URL` | ☐ | ☐ | ☐ | ☐ |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | ☐ | ☐ | ☐ | ☐ |
| `NEXT_PUBLIC_API_BASE_URL` | ☐ | ☐ | ☐ | ☐ |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` | ☐ | ☐ | ☐ | ☐ |
| `NEXT_PUBLIC_MAPS_PROVIDER` | ☐ | ☐ | ☐ | ☐ |
| `SENTRY_DSN` (frontend) | ☐ | ☐ | ☐ | ☐ |

---

## 3. Database – Migrations & Schema

> ⚠️ Always run migrations on staging first and verify before prod.

| Item | Done |
|------|------|
| `python manage.py showmigrations` reviewed — no unapplied migrations exist from a previous partial deploy | ☐ |
| ⚠️ Migration dry-run on staging completed without errors | ☐ |
| New migrations are backward-compatible (no destructive `DROP COLUMN` without a multi-phase plan) | ☐ |
| RLS policies in Supabase reviewed for new tables (every new table needs a policy) | ☐ |
| New indexes added for foreign keys and common filter columns (`temple_id`, `user_id`, `event_slot_id`) | ☐ |
| `slot_holds` expiry background job still scheduled and functional | ☐ |
| Supabase storage buckets exist for new asset types (posters, QR codes, receipts) | ☐ |
| Database backup taken immediately before production migration | ☐ |
| `python manage.py migrate --run-syncdb` run on target environment | ☐ |

---

## 4. Backend Deployment (Django on Railway/Render)

| Item | Done |
|------|------|
| Docker image builds cleanly locally (`docker build .`) | ☐ |
| `requirements.txt` / `pyproject.toml` is up to date and pinned | ☐ |
| `python manage.py collectstatic --noinput` runs without errors | ☐ |
| Static files are served via CDN/whitenoise — not Django dev server | ☐ |
| Gunicorn/uvicorn workers configured appropriately for expected load | ☐ |
| Health check endpoint (`/health/` or `/api/health/`) returns 200 | ☐ |
| ⚠️ `DEBUG=False` confirmed in prod environment | ☐ |
| `ALLOWED_HOSTS` includes all production domains and Railway/Render hostnames | ☐ |
| HTTPS/TLS certificate valid and auto-renewal configured | ☐ |
| CORS headers correct for frontend domain(s) | ☐ |
| Payment webhook URL registered with gateway (Razorpay dashboard) | ☐ |
| Webhook signature verification is active (not commented out) | ☐ |

---

## 5. Celery Workers & Background Jobs

| Item | Done |
|------|------|
| Celery worker process starts and connects to broker without errors | ☐ |
| Celery beat (scheduler) is running for periodic tasks | ☐ |
| `slot_holds` expiry job is scheduled (e.g., every 60 seconds) | ☐ |
| Notification retry queue is active with a dead-letter queue configured | ☐ |
| OCR ingestion worker is running and processes `UPLOADED` assets | ☐ |
| Reminder notification job is scheduled correctly (24h before events) | ☐ |
| Worker logs are flowing to centralized logging | ☐ |
| Flower (Celery monitoring) or equivalent is accessible | ☐ |

---

## 6. Message Broker (RabbitMQ / NATS)

| Item | Done |
|------|------|
| Broker is reachable from both backend and workers | ☐ |
| Queues/exchanges exist for all domain events: `BookingConfirmed`, `PaymentSucceeded`, `DonationReceived`, `CheckinRecorded`, `AssetUploaded` | ☐ |
| Dead-letter queues (DLQ) configured for payment and notification queues | ☐ |
| Message TTL and retry policies set | ☐ |
| Broker management dashboard accessible and showing healthy queues | ☐ |

---

## 7. Frontend Deployment (Next.js on Vercel)

| Item | Done |
|------|------|
| `npm run build` completes with no errors locally | ☐ |
| All `NEXT_PUBLIC_*` environment variables set in Vercel project settings | ☐ |
| Vercel preview deployment tested (staging URL) before promoting to production | ☐ |
| Vercel production domain aliases updated if domain changed | ☐ |
| `next.config.js` image domains include Supabase storage host | ☐ |
| API base URL in frontend points to correct backend environment | ☐ |
| Supabase anon key is the correct key for this environment (not prod key in staging) | ☐ |
| Lighthouse / Core Web Vitals baseline acceptable (LCP < 2.5s, CLS < 0.1) | ☐ |

---

## 8. Auth & Security

| Item | Done |
|------|------|
| Supabase Auth providers enabled (phone OTP, Google, Apple) are correct for this env | ☐ |
| JWT token expiry configured (access token short-lived, refresh token longer) | ☐ |
| RLS enabled on all Supabase tables — confirm with `SELECT schemaname, tablename, rowsecurity FROM pg_tables WHERE schemaname = 'public';` | ☐ |
| Temple admin role checks enforced at service level (not only RLS) | ☐ |
| OTP rate limiting active on `/auth/otp/request` endpoint | ☐ |
| Payment gateway credentials are test-mode in non-prod environments | ☐ |
| ⚠️ Payment gateway credentials are LIVE-mode only in production | ☐ |
| CSRF protection active for session-based auth flows | ☐ |
| Audit log table (`booking_audit_logs`) is write-only for app user (no UPDATE/DELETE) | ☐ |

---

## 9. Observability

| Item | Done |
|------|------|
| Centralized logging (e.g., Datadog, Logtail, Papertrail) receiving logs with correlation IDs | ☐ |
| Sentry error tracking active for both Django backend and Next.js frontend | ☐ |
| Key metrics dashboards exist: API latency, error rate, booking conversion, payment success rate, notification delivery rate | ☐ |
| Alert rules configured for: error rate spike (>1%), latency spike (p95 > 2s), payment failure spike, failed notification rate | ☐ |
| Supabase database metrics (connections, query time) visible | ☐ |
| Redis memory usage alert configured | ☐ |
| On-call runbook linked from alert notifications | ☐ |

---

## 10. Smoke Tests (Post-Deploy)

> Run these manually or via automated smoke test suite after every deployment.

### Core Flows

| Flow | Staging | Prod |
|------|---------|------|
| User registers via phone OTP | ☐ | ☐ |
| User searches for a temple by city | ☐ | ☐ |
| Temple event calendar loads correctly | ☐ | ☐ |
| Slot availability is returned for an event | ☐ | ☐ |
| Slot hold created successfully (expires in 15 min) | ☐ | ☐ |
| Booking created and moved to CONFIRMED after payment | ☐ | ☐ |
| Booking confirmation notification sent (SMS / WhatsApp / email) | ☐ | ☐ |
| QR code generated and scannable | ☐ | ☐ |
| Check-in scan validates booking correctly | ☐ | ☐ |
| Donation campaign page loads and payment completes | ☐ | ☐ |
| Donation receipt downloadable | ☐ | ☐ |
| Temple admin can log in and access admin console | ☐ | ☐ |
| Poster/board upload triggers OCR and shows review UI | ☐ | ☐ |
| Counter booking flow works (staff on behalf of devotee) | ☐ | ☐ |

### API Health

| Check | Done |
|-------|------|
| `GET /api/health/` → 200 | ☐ |
| `GET /api/temples/` → 200 with data | ☐ |
| `POST /auth/otp/request` → 200 (test number) | ☐ |
| Payment webhook endpoint reachable by gateway | ☐ |

---

## 11. Rollback Plan

| Item | Done |
|------|------|
| Previous Docker image tag recorded before deploying | ☐ |
| Previous Vercel deployment URL noted (instant rollback available) | ☐ |
| Migration rollback command tested (`manage.py migrate <app> <previous_migration>`) | ☐ |
| Database backup from step 3 confirmed restorable | ☐ |
| Rollback decision threshold defined (e.g., error rate > 5% for 5 minutes → rollback) | ☐ |
| All team members know how to trigger rollback | ☐ |

---

## 12. Post-Deployment Sign-Off

| Item | Done |
|------|------|
| All smoke tests passed | ☐ |
| Observability dashboards showing healthy metrics (15 min post-deploy) | ☐ |
| No spike in error logs or Sentry alerts | ☐ |
| Payment sandbox/live mode verified correct for this environment | ☐ |
| Deployment documented (date, version/commit SHA, deployer, changes summary) | ☐ |
| Stakeholders notified of successful deployment | ☐ |

---

## Environment-Specific Notes

### Local
- Use `docker compose up` to bring up all services.
- Payment gateway should use **test/sandbox** credentials.
- OTP verification can use mock OTP (`000000` in dev mode).
- Redis and RabbitMQ run as Docker containers.

### Dev
- Shared environment — coordinate before running destructive migrations.
- Use dev Supabase project (separate from staging and prod).
- Notification sends should be suppressed or routed to a test inbox.

### Staging
- Mirror of production config — use staging Supabase project and staging payment gateway.
- UAT sign-off required before prod deployment.
- Load test slot-hold flows with concurrent users before high-traffic festival releases.

### Production
- ⚠️ **Never run `manage.py migrate` without a prior staging run and backup.**
- Festival/event spikes: scale Celery workers and confirm Redis has sufficient memory headroom.
- Razorpay must be in **live mode** — double-check before enabling payments.
- Notify temple operations team before any prod deploy that touches booking or payment flows.

---

*Last updated: 2026-05-16 | Maintainer: Sree*

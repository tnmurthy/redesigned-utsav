# Temple Event Participation Platform – Solution Architecture
## 1. Context & goals
Indian temples currently communicate sevas, homas, and festival events via physical boards and posters, which limits reach, makes updates hard, and offers no structured way to book or track participation.[^1][^2][^3][^4] Existing temple management products show that online pooja and seva booking, digital receipts, reminders, and dashboards materially improve operations and devotee convenience.[^5][^6][^7][^8] The goal of this platform is to create a scalable, multi-tenant "BookMyShow for temples" that increases footfall and participation while simplifying temple operations.

Objectives:
- Digitize temple events, sevas, and schedules into structured, searchable inventory.
- Let devotees discover nearby and followed temples, view calendars, and book sevas/slots with digital confirmation and reminders.
- Support online and counter bookings, donations, and receipts with configurable pricing and quotas.
- Enable temple admins to manage events, staff, and reports in a unified system.
- Use an event-driven microservices architecture so the system can scale to many temples and festival spikes.[^9][^10][^11]

The rest of this document describes a solution architecture built around Django-based services and Supabase Postgres/Storage, with a clear HLD, microservice boundaries, core data model, and API surface, tailored to your Python/Supabase background.

***
## 2. High-level architecture overview (HLD)
### 2.1 Logical components
At a high level, the system consists of:

- **Client apps**
  - Devotee web & mobile app: event discovery, seva booking, donations, reminders.
  - Temple admin console: calendar management, poster digitization, capacity and pricing, reports.
  - Volunteer/check-in app: QR scanning and attendance at gates.
- **API Gateway / BFF**
  - Single entry point for clients, routing to backend services, doing auth and request shaping.
- **Core domain services**
  - Identity Service.
  - Temple Service.
  - Event & Seva Catalog Service.
  - Inventory & Slot Service.
  - Booking Service.
  - Payment & Donation Service.
  - Notification Service.
  - Content Ingestion/OCR Service.
  - Check-in & Attendance Service.
  - Analytics & Reporting Service.
- **Shared infrastructure**
  - Supabase Postgres (primary OLTP DB) with row-level security and multi-tenant design.[^7][^8]
  - Supabase Storage for posters, images, PDFs, QR codes.
  - Redis for caching, rate limiting, and seat/slot holds.
  - Message broker (Kafka/RabbitMQ/NATS) for domain events (e.g., `BookingCreated`, `PaymentSucceeded`, `EventPublished`).[^9][^10][^11]
  - Background workers (Celery/RQ) for async jobs such as reminder sends and OCR processing.
  - Observability stack (logs, metrics, traces).
### 2.2 Deployment view
- **Services** run as containerized Django/FastAPI apps behind an API gateway, deployed to Kubernetes or a managed container platform.
- **Supabase** hosts Postgres and storage; services connect via standard Postgres connections and signed storage URLs.
- **Message broker** is a managed Kafka or RabbitMQ cluster for event-driven communication between services.[^9][^12][^11]
- **Clients** communicate with the gateway over HTTPS; admin and volunteer apps can be separate SPAs sharing the same backend.

For an MVP, you can implement these as a modular Django monolith (separate Django apps per service namespace) and later split them into independent microservices when scale demands it.[^13][^7]

***
## 3. Microservices and responsibilities
### 3.1 API Gateway / BFF
**Responsibilities**
- Terminates TLS, authenticates requests, and routes to underlying services.
- Performs coarse-grained authorization (e.g., devotee vs temple_admin vs platform_admin).
- Optionally aggregates multiple backend calls into single responses for mobile efficiency.

**Key technologies**
- Kong / NGINX / Envoy + custom BFF layer in Django/FastAPI.

***
### 3.2 Identity Service
**Responsibilities**
- Phone/email OTP login, social login (Google/Apple) integration.
- Manages `User`, `Profile`, `FamilyMember`, and `TempleAdmin` roles.
- Issues JWT access and refresh tokens for other services.

**Database tables**
- `users` – core user identity (id, phone, email, password_hash or external provider id, is_active).
- `user_profiles` – name, gender, dob, preferred_language, city.
- `family_members` – user_id, name, relationship, gothra, nakshatra, rashi (optional).
- `temple_admins` – user_id, temple_id, role (OWNER, MANAGER, COUNTER, VOLUNTEER_ADMIN).

Supabase Auth can be used for phone/email login, while the Identity Service enriches profiles and roles in Postgres.[^5][^14][^15]

***
### 3.3 Temple Service
**Responsibilities**
- Stores temple master data and settings.
- Manages temple branches, deities, and facilities.

**Database tables**
- `temples` – id, name, legal_trust_name, description, address, city, state, country, geo_location, timezone, primary_deity, main_language, contact_phone, contact_email.
- `temple_settings` – temple_id, booking_lead_days, max_future_days, offline_quota_percent, temple_url, social_links, whatsapp_number.
- `deities` – id, temple_id, name, description.
- `temple_images` – id, temple_id, image_path, type (COVER, GALLERY, FLOORPLAN).

These fields reflect what existing temple systems store (e.g., address, timings, facilities, and booking policies).[^6][^7][^8]

***
### 3.4 Event & Seva Catalog Service
**Responsibilities**
- Models events (festivals, homas, pravachanas) and sevas/offerings.
- Generates recurring events from templates (e.g., weekly puja, monthly homa). [^5][^13]

**Database tables**
- `events` – id, temple_id, title, type (FESTIVAL, DAILY_SEVA, HOMAM, ANNADANAM, LECTURE, ECLIPSE_SPECIAL, OTHER), description, deity_id, venue_area, is_recurring, recurrence_rule (RRULE string), start_datetime, end_datetime, booking_open_at, booking_close_at, max_capacity_default, status (DRAFT, PUBLISHED, ARCHIVED).
- `sevas` – id, temple_id, name, description, default_price, currency, requires_gotra, requires_nakshatra, prasad_included, max_attendees_per_booking, is_online_available, is_counter_available.
- `event_sevas` – event_id, seva_id, price_override, capacity_override, booking_required (bool).

The service exposes APIs for admins to CRUD events and sevas, and for devotee apps to fetch listings and details.

***
### 3.5 Inventory & Slot Service
**Responsibilities**
- Manages date/time slots, capacities, and waitlists for each event-seva combination.
- Handles short-term locking of slots during checkout, inspired by TTD and ticketing systems where a slot is frozen for 1–2 minutes while a user completes details.[^16][^14][^15]

**Database tables**
- `event_slots` – id, event_id, seva_id, date, start_time, end_time, capacity_total, capacity_reserved, capacity_held, waitlist_capacity, status (OPEN, CLOSED, COMPLETED).
- `slot_holds` – id, event_slot_id, user_id, hold_token, quantity, expires_at, status (ACTIVE, EXPIRED, CONSUMED).

**Logic**
- When a user selects a slot, `slot_holds` entry created and `capacity_held` incremented; held quantity is excluded from other availability calculations.
- If payment succeeds, Booking Service consumes the hold and converts it to a confirmed booking; otherwise, a background job releases expired holds back to `capacity_total`.[^15][^12]

Redis can cache live availability and hold state for fast reads while Postgres stays the source of truth.

***
### 3.6 Booking Service
**Responsibilities**
- Orchestrates end-to-end booking lifecycle for sevas, darshan slots, annadanam, and other events.
- Supports online, counter, kiosk, and bulk/group bookings.[^5][^7][^8]

**Database tables**
- `bookings` – id, user_id, temple_id, event_slot_id, seva_id, source_channel (APP, WEB, COUNTER, KIOSK, WHATSAPP), status (INITIATED, PENDING_PAYMENT, CONFIRMED, CANCELLED, EXPIRED, FAILED), total_amount, currency, created_at, updated_at.
- `booking_attendees` – id, booking_id, name, family_member_id (nullable), gothra, nakshatra, rashi, age, gender, extra_notes.
- `booking_audit_logs` – id, booking_id, action (STATUS_CHANGE, DETAILS_UPDATE), performed_by (user id or system), metadata (JSON), created_at.

**Workflow**
- Receives `CreateBooking` request from BFF.
- Validates slot availability via Inventory Service.
- Creates `bookings` record with `INITIATED` status and links `slot_holds`.
- Invokes Payment Service to generate payment order.
- After payment success, marks booking as `CONFIRMED`, emits `BookingConfirmed` event, and triggers Notification and Check-in services.[^12][^13]

***
### 3.7 Payment & Donation Service
**Responsibilities**
- Integrates with UPI/card gateways (Razorpay/Paytm/etc.) for bookings and donations.[^13][^8]
- Handles payment order creation, webhook callbacks, refunds, and reconciliation.
- Manages donation campaigns, receipts, and tax-related metadata.

**Database tables**
- `payments` – id, booking_id (nullable), donation_id (nullable), user_id, temple_id, gateway, gateway_order_id, gateway_payment_id, amount, currency, status (CREATED, PENDING, SUCCESS, FAILED, REFUNDED), error_code, error_message, paid_at, refunded_at.
- `donation_campaigns` – id, temple_id, name, description, category (HUNDI, ANNADANAM, RENOVATION, GO_SHALA, OTHER), min_amount, suggested_amounts (JSON), is_recurring_allowed.
- `donations` – id, user_id, temple_id, campaign_id, amount, currency, mode (ONLINE, COUNTER), receipt_number, status, created_at.

**Events**
- Emits `PaymentSucceeded`, `PaymentFailed`, `DonationReceived` events consumed by Booking, Notification, and Analytics services.[^9][^10][^11]

***
### 3.8 Notification Service
**Responsibilities**
- Abstracts sending of SMS, WhatsApp, email, and push notifications.
- Manages templates and schedules for reminders and post-event thank-you messages.

**Database tables**
- `notification_templates` – id, temple_id (nullable for global), channel (SMS, WHATSAPP, EMAIL, PUSH), key (BOOKING_CONFIRMATION, REMINDER_24H, THANK_YOU, DONATION_RECEIPT), language, subject, body.
- `notifications` – id, user_id, channel, template_id, payload (merged variables), status (QUEUED, SENT, FAILED), error_message, sent_at.

It subscribes to domain events like `BookingConfirmed`, `EventStartingSoon`, and `DonationReceived` and sends the appropriate messages.[^6][^13]

***
### 3.9 Content Ingestion & OCR Service
**Responsibilities**
- Accepts uploads of photos of temple boards, posters, and handwritten schedules (like your images) from admins.[^1][^2][^3][^4]
- Runs OCR and language detection/translation to extract structured information.
- Suggests event and seva records to be reviewed and approved before publication.

**Database tables**
- `ingested_assets` – id, temple_id, uploaded_by, image_path, source_type (BOARD, POSTER, PDF), status (UPLOADED, PROCESSING, REVIEW_PENDING, APPROVED, REJECTED), created_at, processed_at.
- `ingested_events` – id, ingested_asset_id, raw_text, suggested_title, suggested_type, suggested_dates (JSON), suggested_price, confidence_score.
- `ingested_sevas` – similar fields for sevas/offerings.

The review UI lets admins map suggestions to actual `events` and `sevas`. This directly bridges offline boards to digital inventory.

***
### 3.10 Check-in & Attendance Service
**Responsibilities**
- Generates QR/shortcodes for bookings.
- Provides volunteer-facing APIs to validate tickets and mark attendance.
- Tracks gate-level footfall.

**Database tables**
- `checkin_points` – id, temple_id, name (MAIN_GATE, HOMA_MANTAPA, ANNADANAM_HALL), description.
- `checkins` – id, booking_id, checkin_point_id, scanned_by (volunteer user id), scanned_at, device_id.

Volunteer app scans QR -> Check-in Service validates status & slot, returns instructions (e.g., "show queue 3"). Event data can be used for future recommendations and capacity planning.[^17][^13]

***
### 3.11 Analytics & Reporting Service
**Responsibilities**
- Aggregates data for temples and the platform: bookings, attendance, donations, repeat engagement, campaign performance.[^13][^7]
- Exposes dashboards and exports (CSV/PDF).

**Storage**
- Starts by reading directly from OLTP Postgres views.
- Later, can stream events into a warehouse (e.g., BigQuery/ClickHouse) for heavy analytics using Debezium/Kafka or Supabase logical replication.[^12][^18]

***
## 4. Event-driven communication
A central event bus (
Kafka/RabbitMQ/NATS) decouples services, following event-driven microservices patterns.[^9][^12][^11]
### 4.1 Example events
- `UserRegistered`
- `TempleOnboarded`
- `EventPublished`
- `SlotHoldCreated`
- `BookingCreated`
- `PaymentSucceeded`
- `BookingConfirmed`
- `BookingCancelled`
- `DonationReceived`
- `CheckinRecorded`
### 4.2 Sample flows
**Booking flow**
1. Devotee selects temple, event, seva, and slot in the client.
2. BFF calls Inventory Service to create a `slot_holds` record; `SlotHoldCreated` event emitted.
3. BFF calls Booking Service to create `bookings` row with status `PENDING_PAYMENT`.
4. Booking Service calls Payment Service to create gateway order; returns payment URL/intent to client.
5. Payment gateway callback hits Payment Service; status updated, `PaymentSucceeded` event emitted.[^13][^8]
6. Booking Service consumes `PaymentSucceeded`, marks booking as `CONFIRMED`, reduces `capacity_held` and increases `capacity_reserved`, emits `BookingConfirmed`.
7. Notification Service consumes `BookingConfirmed` and sends confirmation + calendar link.
8. Check-in Service generates QR code and stores it in storage.

**Donation-only flow**
1. User selects donation campaign and amount.
2. Payment Service handles payment without involving booking.
3. On success, it creates `donations` row and emits `DonationReceived`.
4. Notification Service sends digital receipt and temple gets donation dashboards.[^13][^7]

**Poster ingestion flow**
1. Temple admin uploads photo of monthly schedule board.[^1][^2][^3][^4]
2. Ingestion Service stores asset, emits `AssetUploaded` event.
3. Worker runs OCR + LLM extraction, populates `ingested_events` and `ingested_sevas`, marks status as `REVIEW_PENDING`.
4. Admin console UI shows suggestions side-by-side with original image.
5. On approval, Catalog Service creates official `events` and `sevas` records.

***
## 5. Database schema (core tables)
Below is a concise schema overview; field types assume Postgres.
### 5.1 Identity & multi-tenancy
```text
users (
  id uuid PK,
  phone varchar,
  email varchar,
  password_hash varchar NULL,
  auth_provider varchar,   -- supabase, google, apple
  is_active boolean,
  created_at timestamptz,
  updated_at timestamptz
)

user_profiles (
  id uuid PK,
  user_id uuid FK -> users.id,
  full_name varchar,
  gender varchar,
  date_of_birth date NULL,
  preferred_language varchar,
  city varchar,
  state varchar,
  country varchar,
  created_at timestamptz,
  updated_at timestamptz
)

family_members (
  id uuid PK,
  user_id uuid FK -> users.id,
  full_name varchar,
  relationship varchar,
  gothra varchar NULL,
  nakshatra varchar NULL,
  rashi varchar NULL,
  created_at timestamptz
)

temples (
  id uuid PK,
  name varchar,
  legal_trust_name varchar,
  description text,
  address_line1 varchar,
  city varchar,
  state varchar,
  country varchar,
  pincode varchar,
  latitude numeric,
  longitude numeric,
  primary_deity varchar,
  main_language varchar,
  contact_phone varchar,
  contact_email varchar,
  timezone varchar,
  created_at timestamptz,
  updated_at timestamptz
)

temple_admins (
  id uuid PK,
  user_id uuid FK -> users.id,
  temple_id uuid FK -> temples.id,
  role varchar,      -- OWNER, MANAGER, COUNTER, VOLUNTEER_ADMIN
  created_at timestamptz
)
```

Row-level security policies in Supabase are defined primarily on `temple_id` to scope access for temple admins and on `user_id` for devotees.[^7][^8]
### 5.2 Catalog & inventory
```text
events (
  id uuid PK,
  temple_id uuid FK -> temples.id,
  title varchar,
  type varchar,
  description text,
  deity varchar,
  venue_area varchar,
  is_recurring boolean,
  recurrence_rule varchar NULL,
  start_datetime timestamptz,
  end_datetime timestamptz,
  booking_open_at timestamptz,
  booking_close_at timestamptz,
  max_capacity_default integer NULL,
  status varchar,    -- DRAFT, PUBLISHED, ARCHIVED
  created_at timestamptz,
  updated_at timestamptz
)

sevas (
  id uuid PK,
  temple_id uuid FK -> temples.id,
  name varchar,
  description text,
  default_price numeric(10,2) NULL,
  currency varchar,
  requires_gotra boolean,
  requires_nakshatra boolean,
  prasad_included boolean,
  max_attendees_per_booking integer,
  is_online_available boolean,
  is_counter_available boolean,
  created_at timestamptz,
  updated_at timestamptz
)

event_sevas (
  id uuid PK,
  event_id uuid FK -> events.id,
  seva_id uuid FK -> sevas.id,
  price_override numeric(10,2) NULL,
  capacity_override integer NULL,
  booking_required boolean
)

event_slots (
  id uuid PK,
  event_id uuid FK -> events.id,
  seva_id uuid FK -> sevas.id,
  date date,
  start_time time,
  end_time time,
  capacity_total integer,
  capacity_reserved integer,
  capacity_held integer,
  waitlist_capacity integer,
  status varchar,
  created_at timestamptz,
  updated_at timestamptz
)

slot_holds (
  id uuid PK,
  event_slot_id uuid FK -> event_slots.id,
  user_id uuid FK -> users.id,
  quantity integer,
  hold_token varchar,
  status varchar,        -- ACTIVE, EXPIRED, CONSUMED
  expires_at timestamptz,
  created_at timestamptz
)
```

This schema mirrors how darshan/seva slots are offered online by large temples such as TTD, with quotas per day/time and advance booking windows.[^16][^14][^19]
### 5.3 Booking & payments
```text
bookings (
  id uuid PK,
  user_id uuid FK -> users.id,
  temple_id uuid FK -> temples.id,
  event_slot_id uuid FK -> event_slots.id,
  seva_id uuid FK -> sevas.id,
  source_channel varchar,
  status varchar,
  total_amount numeric(10,2),
  currency varchar,
  created_at timestamptz,
  updated_at timestamptz
)

booking_attendees (
  id uuid PK,
  booking_id uuid FK -> bookings.id,
  family_member_id uuid NULL,
  full_name varchar,
  gothra varchar NULL,
  nakshatra varchar NULL,
  rashi varchar NULL,
  age integer NULL,
  gender varchar NULL
)

payments (
  id uuid PK,
  booking_id uuid NULL FK -> bookings.id,
  donation_id uuid NULL,
  user_id uuid FK -> users.id,
  temple_id uuid FK -> temples.id,
  gateway varchar,
  gateway_order_id varchar,
  gateway_payment_id varchar,
  amount numeric(10,2),
  currency varchar,
  status varchar,
  error_code varchar NULL,
  error_message text NULL,
  paid_at timestamptz NULL,
  refunded_at timestamptz NULL,
  created_at timestamptz
)

donation_campaigns (
  id uuid PK,
  temple_id uuid FK -> temples.id,
  name varchar,
  description text,
  category varchar,
  min_amount numeric(10,2) NULL,
  suggested_amounts jsonb,
  is_recurring_allowed boolean,
  created_at timestamptz
)

donations (
  id uuid PK,
  user_id uuid FK -> users.id,
  temple_id uuid FK -> temples.id,
  campaign_id uuid FK -> donation_campaigns.id,
  amount numeric(10,2),
  currency varchar,
  mode varchar,
  receipt_number varchar,
  status varchar,
  created_at timestamptz
)
```

Payment integration and donation flows match capabilities typical of existing temple booking/donation tools (UPI/cards, receipts, refunds).[^13][^7][^8]
### 5.4 Notifications & check-ins
```text
notification_templates (
  id uuid PK,
  temple_id uuid NULL FK -> temples.id,
  channel varchar,
  key varchar,
  language varchar,
  subject varchar NULL,
  body text,
  created_at timestamptz
)

notifications (
  id uuid PK,
  user_id uuid FK -> users.id,
  channel varchar,
  template_id uuid FK -> notification_templates.id,
  payload jsonb,
  status varchar,
  error_message text NULL,
  sent_at timestamptz NULL,
  created_at timestamptz
)

checkin_points (
  id uuid PK,
  temple_id uuid FK -> temples.id,
  name varchar,
  description text,
  created_at timestamptz
)

checkins (
  id uuid PK,
  booking_id uuid FK -> bookings.id,
  checkin_point_id uuid FK -> checkin_points.id,
  scanned_by uuid FK -> users.id,
  scanned_at timestamptz,
  device_id varchar
)
```
### 5.5 Content ingestion
```text
ingested_assets (
  id uuid PK,
  temple_id uuid FK -> temples.id,
  uploaded_by uuid FK -> users.id,
  image_path varchar,
  source_type varchar,
  status varchar,
  created_at timestamptz,
  processed_at timestamptz NULL
)

ingested_events (
  id uuid PK,
  ingested_asset_id uuid FK -> ingested_assets.id,
  raw_text text,
  suggested_title varchar,
  suggested_type varchar,
  suggested_dates jsonb,
  suggested_price numeric(10,2) NULL,
  confidence_score numeric(3,2),
  created_at timestamptz
)
```

This flexible ingestion schema lets you add new extraction fields as needed (e.g., prasadam type, upavas day) without impacting core event tables.

***
## 6. API design (representative endpoints)
Below is a non-exhaustive list of REST endpoints; GraphQL or gRPC can be added later if needed.
### 6.1 Identity & temples
- `POST /auth/otp/request` – request OTP for phone/email.
- `POST /auth/otp/verify` – verify OTP, return tokens.
- `GET /me` – current user profile and temple admin roles.
- `GET /temples` – list temples with filters by city, deity.
- `GET /temples/{id}` – temple details and hero events.
### 6.2 Catalog & discovery
- `GET /temples/{id}/events?date=YYYY-MM-DD` – daily calendar.
- `GET /events/{id}` – event details, sevas, slots.
- `GET /events/search?q=...&city=...` – full-text search.
- `GET /temples/{id}/sevas` – seva catalog with pricing.
### 6.3 Slots & bookings
- `GET /events/{id}/slots?seva_id=...&from=...&to=...` – availability.
- `POST /slots/{slot_id}/holds` – create hold; returns hold_token.
- `POST /bookings` – create booking (slot_id, seva_id, attendees, hold_token).
- `GET /bookings/{id}` – details, QR link.
- `POST /bookings/{id}/cancel` – cancellation; triggers refund as per policy.
### 6.4 Payments & donations
- `POST /bookings/{id}/payments` – initiate payment; returns payment intent/order.
- `POST /payments/webhook/{gateway}` – handle gateway callbacks.
- `POST /temples/{id}/donations` – create donation for a campaign.
- `GET /donations/{id}/receipt` – download receipt.
### 6.5 Notifications & check-ins
- `POST /notifications/test` – send test notification for template.
- `POST /checkin/scan` – validate QR/booking code and mark attendance.
### 6.6 Admin & ingestion
- `POST /admin/temples/{id}/events` – create/modify events.
- `POST /admin/temples/{id}/posters` – upload board/poster image.
- `GET /admin/ingestions/{asset_id}` – view suggested events.
- `POST /admin/ingestions/{asset_id}/apply` – convert suggestions to live events.

These APIs mirror what modern event booking and temple management platforms expose, adapted to your devotional use case.[^5][^13][^7][^8]

***
## 7. Non-functional design
### 7.1 Scalability & performance
- API gateway and services are stateless, scaled horizontally behind load balancers.
- Redis caching for frequently accessed catalogs and availability.
- Rate limiting especially for slot search and OTP endpoints.
- Event-driven architecture ensures spikes (e.g., eclipse rituals, major festivals) are handled asynchronously where possible.[^9][^10][^11][^19]
### 7.2 Reliability & consistency
- Slot holds and confirmations use database transactions and idempotent APIs.
- Outbox pattern for publishing domain events reliably to Kafka/RabbitMQ, as in modern ticketing microservices.[^12][^11]
- Dead-letter queues for failed notifications and payment events.
### 7.3 Security & compliance
- JWT-based auth; temple admin roles enforced via RLS and service-level checks.
- PCI-DSS responsibility offloaded to payment gateways; platform stores only tokens and references.[^13][^8]
- Audit logging of admin actions, bookings, and financial operations.
### 7.4 Observability
- Centralized structured logging with correlation IDs per request.
- Metrics: API latency, success/failure counts, booking conversion, no-show rate, donation volume.
- Tracing across services using OpenTelemetry.

***
## 8. Phased implementation roadmap
**Phase 1 – MVP (1–2 cities, limited temples)**
- Implement as a modular Django monolith with apps: identity, temples, catalog, inventory, booking, payment, notifications, admin UI.
- Use Supabase Postgres and Storage from day one.
- Integrate one payment gateway (e.g., Razorpay) and one SMS/WhatsApp provider.[^13][^8]
- Build basic devotee web app and admin console.

**Phase 2 – Scale-up**
- Introduce message broker and refactor long-running tasks (notifications, reports, poster OCR) into workers.[^9][^10]
- Add volunteer/check-in app and richer analytics dashboards.
- Onboard 50–100 temples and optimize RLS and indexes.

**Phase 3 – Multi-region & ecosystem**
- Split monolith into independently deployable services along the boundaries described above.
- Add advanced features: electronic DIP/lottery for high-demand sevas, templated festival campaigns, external APIs for travel agents and devotional apps ("mini apps" model similar to Paytm for festivals).[^20][^16][^21]

This architecture balances your need for a practical, buildable MVP with a clear path to a robust, event-driven, multi-temple platform capable of handling large festival spikes and complex temple operations.

---

## References

1. [1000466106.jpg](https://ppl-ai-file-upload.s3.amazonaws.com/web/direct-files/attachments/images/24815409/3290d631-1acb-4cd6-a33d-9a940c9442ce/1000466106.jpg?AWSAccessKeyId=ASIA2F3EMEYEY32GIWUB&Signature=R2%2FdObhbAv5UYFbdQT9EXK2DVIk%3D&x-amz-security-token=IQoJb3JpZ2luX2VjEAYaCXVzLWVhc3QtMSJIMEYCIQD6EJGYy%2Bf%2BV%2Fg6EobXF0XJHr56dcGSNPiQXiQab3%2BEvQIhAOsM1yfpQebpbNMZmKua%2BoI%2FRGHTs8JOxQf4MJJ6rDQmKvwECM%2F%2F%2F%2F%2F%2F%2F%2F%2F%2F%2FwEQARoMNjk5NzUzMzA5NzA1IgztgHWhpzJz%2FmZ1tM8q0ATk3tbc%2FvzaG3Ijmi8U48At8sEnafmMzaTpgRe7VYgootTlgVeFTWqVKxFfCz%2FAkpGcIJ2VcsPFSMFTK94fVZPkesxYgjREjiCPLd5%2FmmpetzL0%2FXxnAF%2BgRyM%2F%2BjEw1gagg6iL6%2FKX0ru%2BEnomGhbwPVD97zEhhTDoGL6E5qLbLhgc%2FeyL1gNt3FFXZGPXmeXn3Y5SObQnWAnKMNhlcLiSa%2FxNWbgZFyFLM%2B1WxoRgUneNJv1UXiLxzROJl0yBc438o7807bpDjGdNDi2bHXk6TTiC344iarrbfsmclJiJ7hAJAVOd%2BXop06Dgsf4TJcYm%2B6EFBBL8LEa1cAkwJ3FHdwB6ThWze%2BkL3UFRVa6BdXG%2BkgJ5QSQHEAJ%2F3HXDDRt76xo5%2FaUmTyHES%2By%2FGQWr4DGxho7UIawW7vXJw90em8Qriq4ndcVATMClBFmzHLG%2BDtBvC3K%2FpAPeC%2BZ3445EYVP3HM%2FooUQBI3eFwrUzqO%2BVJ6H9KSUxUtVkyyFzSHDhzpXWCrTZRaECTTYujuVb0tTNemN4kVpv8CvwG0nEB%2FqUYQF3ge4QNkzH0cRF93LIh4b47XodjxSvL7m5a%2BZs1%2FtqX%2Bqs2aGOL6vo6QiBJmD2CEyv0a4AkO9QEDuO6JWx7VaBMYKpSqiTL%2FNFtNqu1LWZMM8xSZbf1KJ8YqDdL%2F%2BHpTKuE5rVQpvBy8A48SP0wx2NTUQcJ8kRSyvL5oYeOuBdZnl61N0E5JxqEnttVR%2B8%2BTNQvxOBGnYKxOJpIi4M2ZoN2gdz3QTffeClOjA0MMDozs4GOpcBI%2BJ5I%2FJFi%2BiyWDGmaxMKMwAhQv2WMZoY3XgMZ%2FX6vPcXn37fP7oP8av2EZAvgaXhM8YLgCaN4jcKhtNHUm7LbcVXG%2BnoeChWtsmzZEcbiiT9YQ03aI5eMWlmL9O7NanwvwvklixEgyarHwn%2B8QW%2FEprM%2B9aNUeNvshQfZdfJz5RCUHg7Vm2gmcplJSkJvmfUeNgeV5HdBw%3D%3D&Expires=1775485459)

2. [1000463299.jpg](https://ppl-ai-file-upload.s3.amazonaws.com/web/direct-files/attachments/images/24815409/863cf4ed-24ed-4c28-8363-0464fb992eba/1000463299.jpg?AWSAccessKeyId=ASIA2F3EMEYEY32GIWUB&Signature=3Gzd7%2F48mMKRiSdGi2e1FlxaVZ4%3D&x-amz-security-token=IQoJb3JpZ2luX2VjEAYaCXVzLWVhc3QtMSJIMEYCIQD6EJGYy%2Bf%2BV%2Fg6EobXF0XJHr56dcGSNPiQXiQab3%2BEvQIhAOsM1yfpQebpbNMZmKua%2BoI%2FRGHTs8JOxQf4MJJ6rDQmKvwECM%2F%2F%2F%2F%2F%2F%2F%2F%2F%2F%2FwEQARoMNjk5NzUzMzA5NzA1IgztgHWhpzJz%2FmZ1tM8q0ATk3tbc%2FvzaG3Ijmi8U48At8sEnafmMzaTpgRe7VYgootTlgVeFTWqVKxFfCz%2FAkpGcIJ2VcsPFSMFTK94fVZPkesxYgjREjiCPLd5%2FmmpetzL0%2FXxnAF%2BgRyM%2F%2BjEw1gagg6iL6%2FKX0ru%2BEnomGhbwPVD97zEhhTDoGL6E5qLbLhgc%2FeyL1gNt3FFXZGPXmeXn3Y5SObQnWAnKMNhlcLiSa%2FxNWbgZFyFLM%2B1WxoRgUneNJv1UXiLxzROJl0yBc438o7807bpDjGdNDi2bHXk6TTiC344iarrbfsmclJiJ7hAJAVOd%2BXop06Dgsf4TJcYm%2B6EFBBL8LEa1cAkwJ3FHdwB6ThWze%2BkL3UFRVa6BdXG%2BkgJ5QSQHEAJ%2F3HXDDRt76xo5%2FaUmTyHES%2By%2FGQWr4DGxho7UIawW7vXJw90em8Qriq4ndcVATMClBFmzHLG%2BDtBvC3K%2FpAPeC%2BZ3445EYVP3HM%2FooUQBI3eFwrUzqO%2BVJ6H9KSUxUtVkyyFzSHDhzpXWCrTZRaECTTYujuVb0tTNemN4kVpv8CvwG0nEB%2FqUYQF3ge4QNkzH0cRF93LIh4b47XodjxSvL7m5a%2BZs1%2FtqX%2Bqs2aGOL6vo6QiBJmD2CEyv0a4AkO9QEDuO6JWx7VaBMYKpSqiTL%2FNFtNqu1LWZMM8xSZbf1KJ8YqDdL%2F%2BHpTKuE5rVQpvBy8A48SP0wx2NTUQcJ8kRSyvL5oYeOuBdZnl61N0E5JxqEnttVR%2B8%2BTNQvxOBGnYKxOJpIi4M2ZoN2gdz3QTffeClOjA0MMDozs4GOpcBI%2BJ5I%2FJFi%2BiyWDGmaxMKMwAhQv2WMZoY3XgMZ%2FX6vPcXn37fP7oP8av2EZAvgaXhM8YLgCaN4jcKhtNHUm7LbcVXG%2BnoeChWtsmzZEcbiiT9YQ03aI5eMWlmL9O7NanwvwvklixEgyarHwn%2B8QW%2FEprM%2B9aNUeNvshQfZdfJz5RCUHg7Vm2gmcplJSkJvmfUeNgeV5HdBw%3D%3D&Expires=1775485459)

3. [1000441194.jpg](https://ppl-ai-file-upload.s3.amazonaws.com/web/direct-files/attachments/images/24815409/edeaea77-160a-4527-95d5-1ea9a74578e6/1000441194.jpg?AWSAccessKeyId=ASIA2F3EMEYEY32GIWUB&Signature=HqbYRAFsgdUXGRq5wWO8rLyLSf4%3D&x-amz-security-token=IQoJb3JpZ2luX2VjEAYaCXVzLWVhc3QtMSJIMEYCIQD6EJGYy%2Bf%2BV%2Fg6EobXF0XJHr56dcGSNPiQXiQab3%2BEvQIhAOsM1yfpQebpbNMZmKua%2BoI%2FRGHTs8JOxQf4MJJ6rDQmKvwECM%2F%2F%2F%2F%2F%2F%2F%2F%2F%2F%2FwEQARoMNjk5NzUzMzA5NzA1IgztgHWhpzJz%2FmZ1tM8q0ATk3tbc%2FvzaG3Ijmi8U48At8sEnafmMzaTpgRe7VYgootTlgVeFTWqVKxFfCz%2FAkpGcIJ2VcsPFSMFTK94fVZPkesxYgjREjiCPLd5%2FmmpetzL0%2FXxnAF%2BgRyM%2F%2BjEw1gagg6iL6%2FKX0ru%2BEnomGhbwPVD97zEhhTDoGL6E5qLbLhgc%2FeyL1gNt3FFXZGPXmeXn3Y5SObQnWAnKMNhlcLiSa%2FxNWbgZFyFLM%2B1WxoRgUneNJv1UXiLxzROJl0yBc438o7807bpDjGdNDi2bHXk6TTiC344iarrbfsmclJiJ7hAJAVOd%2BXop06Dgsf4TJcYm%2B6EFBBL8LEa1cAkwJ3FHdwB6ThWze%2BkL3UFRVa6BdXG%2BkgJ5QSQHEAJ%2F3HXDDRt76xo5%2FaUmTyHES%2By%2FGQWr4DGxho7UIawW7vXJw90em8Qriq4ndcVATMClBFmzHLG%2BDtBvC3K%2FpAPeC%2BZ3445EYVP3HM%2FooUQBI3eFwrUzqO%2BVJ6H9KSUxUtVkyyFzSHDhzpXWCrTZRaECTTYujuVb0tTNemN4kVpv8CvwG0nEB%2FqUYQF3ge4QNkzH0cRF93LIh4b47XodjxSvL7m5a%2BZs1%2FtqX%2Bqs2aGOL6vo6QiBJmD2CEyv0a4AkO9QEDuO6JWx7VaBMYKpSqiTL%2FNFtNqu1LWZMM8xSZbf1KJ8YqDdL%2F%2BHpTKuE5rVQpvBy8A48SP0wx2NTUQcJ8kRSyvL5oYeOuBdZnl61N0E5JxqEnttVR%2B8%2BTNQvxOBGnYKxOJpIi4M2ZoN2gdz3QTffeClOjA0MMDozs4GOpcBI%2BJ5I%2FJFi%2BiyWDGmaxMKMwAhQv2WMZoY3XgMZ%2FX6vPcXn37fP7oP8av2EZAvgaXhM8YLgCaN4jcKhtNHUm7LbcVXG%2BnoeChWtsmzZEcbiiT9YQ03aI5eMWlmL9O7NanwvwvklixEgyarHwn%2B8QW%2FEprM%2B9aNUeNvshQfZdfJz5RCUHg7Vm2gmcplJSkJvmfUeNgeV5HdBw%3D%3D&Expires=1775485459)

4. [1000466105.jpg](https://ppl-ai-file-upload.s3.amazonaws.com/web/direct-files/attachments/images/24815409/6da3e6b6-1511-4f55-984b-369a083449db/1000466105.jpg?AWSAccessKeyId=ASIA2F3EMEYEY32GIWUB&Signature=nWEIc%2F1uE6z1XNZgUEH1Xtrrwzw%3D&x-amz-security-token=IQoJb3JpZ2luX2VjEAYaCXVzLWVhc3QtMSJIMEYCIQD6EJGYy%2Bf%2BV%2Fg6EobXF0XJHr56dcGSNPiQXiQab3%2BEvQIhAOsM1yfpQebpbNMZmKua%2BoI%2FRGHTs8JOxQf4MJJ6rDQmKvwECM%2F%2F%2F%2F%2F%2F%2F%2F%2F%2F%2FwEQARoMNjk5NzUzMzA5NzA1IgztgHWhpzJz%2FmZ1tM8q0ATk3tbc%2FvzaG3Ijmi8U48At8sEnafmMzaTpgRe7VYgootTlgVeFTWqVKxFfCz%2FAkpGcIJ2VcsPFSMFTK94fVZPkesxYgjREjiCPLd5%2FmmpetzL0%2FXxnAF%2BgRyM%2F%2BjEw1gagg6iL6%2FKX0ru%2BEnomGhbwPVD97zEhhTDoGL6E5qLbLhgc%2FeyL1gNt3FFXZGPXmeXn3Y5SObQnWAnKMNhlcLiSa%2FxNWbgZFyFLM%2B1WxoRgUneNJv1UXiLxzROJl0yBc438o7807bpDjGdNDi2bHXk6TTiC344iarrbfsmclJiJ7hAJAVOd%2BXop06Dgsf4TJcYm%2B6EFBBL8LEa1cAkwJ3FHdwB6ThWze%2BkL3UFRVa6BdXG%2BkgJ5QSQHEAJ%2F3HXDDRt76xo5%2FaUmTyHES%2By%2FGQWr4DGxho7UIawW7vXJw90em8Qriq4ndcVATMClBFmzHLG%2BDtBvC3K%2FpAPeC%2BZ3445EYVP3HM%2FooUQBI3eFwrUzqO%2BVJ6H9KSUxUtVkyyFzSHDhzpXWCrTZRaECTTYujuVb0tTNemN4kVpv8CvwG0nEB%2FqUYQF3ge4QNkzH0cRF93LIh4b47XodjxSvL7m5a%2BZs1%2FtqX%2Bqs2aGOL6vo6QiBJmD2CEyv0a4AkO9QEDuO6JWx7VaBMYKpSqiTL%2FNFtNqu1LWZMM8xSZbf1KJ8YqDdL%2F%2BHpTKuE5rVQpvBy8A48SP0wx2NTUQcJ8kRSyvL5oYeOuBdZnl61N0E5JxqEnttVR%2B8%2BTNQvxOBGnYKxOJpIi4M2ZoN2gdz3QTffeClOjA0MMDozs4GOpcBI%2BJ5I%2FJFi%2BiyWDGmaxMKMwAhQv2WMZoY3XgMZ%2FX6vPcXn37fP7oP8av2EZAvgaXhM8YLgCaN4jcKhtNHUm7LbcVXG%2BnoeChWtsmzZEcbiiT9YQ03aI5eMWlmL9O7NanwvwvklixEgyarHwn%2B8QW%2FEprM%2B9aNUeNvshQfZdfJz5RCUHg7Vm2gmcplJSkJvmfUeNgeV5HdBw%3D%3D&Expires=1775485459)

5. [Online Pooja Booking — Temple Rituals, Simplified](https://kshethrasuvidham.com/pooja-booking.html) - Real-time pooja and seva bookings through an intuitive portal · Instant confirmation and digital rec...

6. [Temple Management Software & Temple POS System](https://queuebuster.co/temple-pos) - Streamline temple operations with QueueBuster POS. Manage donations, Pooja bookings, inventory, and ...

7. [Temple Management Software Features | Digital Solutions](https://www.templemanagementsoftware.com/features) - Simplify Archanai and pooja services with a complete digital system. Devotees can book via counter, ...

8. [Mandir (Temple) Management Software](https://www.indiamart.com/proddetail/mandir-temple-management-software-2857659854988.html) - Pooja & Seva Booking. Online and counter booking for pooja/seva. Schedule management (pandit availab...

9. [Event-Driven APIs in Microservice Architectures](https://www.geeksforgeeks.org/system-design/event-driven-apis-in-microservice-architectures/) - Event-Driven APIs in Microservice Architectures enable microservices to communicate through events r...

10. [How to Design Event-Driven Architecture for Microservices](https://oneuptime.com/blog/post/2026-02-20-event-driven-architecture-guide/view) - A guide to designing event-driven architecture for microservices including CQRS, event sourcing, and...

11. [Pattern: Event-driven architecture](https://microservices.io/patterns/data/event-driven-architecture.html) - Use the Eventuate.io platform to tackle distributed data management challenges in your microservices...

12. [Event Management and Ticket Sales Microservices](https://github.com/gestanestle/ticket-sales-microservices) - This ticket sales system is based on event-driven paradigm, utilizing Apache Kafka as the message br...

13. [Online Booking & Donation Tools for Temples](https://www.gullysales.com/industries/temple-branding-marketing/online-booking-donation-tools) - Enable devotees to book poojas and donate online with ease. GullySales offers secure, user-friendly ...

14. [Advance Booking](https://www.tirumala.org/Advancebooking.aspx) - Registration with TTD Website is mandatory for booking Srivari Arjitha sevas / Accommodation, wherei...

15. [Tirupati Online Booking (TTD) – Apps on Google Play](https://play.google.com/store/apps/details?id=com.sreesaiprakash.hservices.ttdinfo&hl=en_IN) - The main goal of this app is to provide good/rich & friendly interface to user to book/Information a...

16. [TTD Seva Online Booking Ultimate Guide for Devotees in ...](https://tirupatibalajitourstravels.com/ttd-seva-online-booking-guide-2025/) - Through this platform, pilgrims can now reserve their preferred darshan slots, special sevas, and ac...

17. [Your Guide to 10 Free and Paid Event Check-In Apps - Eventify](https://eventify.io/blog/event-check-in-app) - Enhance your event management with these efficient solutions for smooth attendee check-in and seamle...

18. [Building event-driven microservice architectures using data ...](https://aws.amazon.com/marketplace/build-learn/data-analytics/event-based-architecture) - Learn how a data driven and event based architecture removes the complexity of traditional microserv...

19. [Tirumala Tirupati Devasthanams (Official Website)](https://www.tirumala.org) - The CA Firm would be required to register on the e procurement market place www.apeprocurement.gov.i...

20. [Hanuman Jayanti: Events, Tickets & Offerings via Mini A - Paytm](https://paytm.com/blog/payments/hanuman-jayanti-celebrations-find-event-tickets-offerings-on-paytm-mini-apps/) - Hanuman Jayanti is a significant festival where devotees honour Lord Hanuman, yet finding event info...

21. [How to Book Tirumala Tirupati Darshan, Accommodation & ...](https://www.youtube.com/watch?v=fT6Kt4ikOwI) - In this video we will create your permanent ultimate booking guide to the TTD booking system. We'll ...


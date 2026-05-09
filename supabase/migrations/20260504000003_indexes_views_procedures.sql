-- ═══════════════════════════════════════════════════════════════
-- Temple CRM — Indexes, Views, Procedures
-- Run AFTER 20260504000002_temple_admin_crm.sql
-- ═══════════════════════════════════════════════════════════════

CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- ─── INDEXES ──────────────────────────────────────────────────

-- temple_admins: fast role lookup by user and temple
CREATE INDEX IF NOT EXISTS idx_temple_admins_user ON public.temple_admins(user_id);
CREATE INDEX IF NOT EXISTS idx_temple_admins_temple ON public.temple_admins(temple_id);
CREATE UNIQUE INDEX IF NOT EXISTS idx_temple_admins_user_temple ON public.temple_admins(user_id, temple_id);

-- sevas: filter by temple, sort by name
CREATE INDEX IF NOT EXISTS idx_sevas_temple ON public.sevas(temple_id);

-- events: filter by temple, status, date range
CREATE INDEX IF NOT EXISTS idx_events_temple ON public.events(temple_id);
CREATE INDEX IF NOT EXISTS idx_events_status ON public.events(status);
CREATE INDEX IF NOT EXISTS idx_events_temple_status ON public.events(temple_id, status);
CREATE INDEX IF NOT EXISTS idx_events_start ON public.events(start_datetime DESC);

-- event_slots: filter by event, date, status
CREATE INDEX IF NOT EXISTS idx_event_slots_event ON public.event_slots(event_id);
CREATE INDEX IF NOT EXISTS idx_event_slots_date ON public.event_slots(date);
CREATE INDEX IF NOT EXISTS idx_event_slots_seva ON public.event_slots(seva_id);

-- bookings: filter by temple, user, status, date
CREATE INDEX IF NOT EXISTS idx_bookings_temple ON public.bookings(temple_id);
CREATE INDEX IF NOT EXISTS idx_bookings_user ON public.bookings(user_id);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON public.bookings(status);
CREATE INDEX IF NOT EXISTS idx_bookings_temple_status ON public.bookings(temple_id, status);
CREATE INDEX IF NOT EXISTS idx_bookings_created ON public.bookings(created_at DESC);

-- booking_attendees: join to bookings
CREATE INDEX IF NOT EXISTS idx_booking_attendees_booking ON public.booking_attendees(booking_id);

-- payments: filter by temple, status, date
CREATE INDEX IF NOT EXISTS idx_payments_temple ON public.payments(temple_id);
CREATE INDEX IF NOT EXISTS idx_payments_booking ON public.payments(booking_id);
CREATE INDEX IF NOT EXISTS idx_payments_status ON public.payments(status);
CREATE INDEX IF NOT EXISTS idx_payments_paid_at ON public.payments(paid_at DESC);

-- donations: filter by temple, user, campaign
CREATE INDEX IF NOT EXISTS idx_donations_temple ON public.donations(temple_id);
CREATE INDEX IF NOT EXISTS idx_donations_user ON public.donations(user_id);
CREATE INDEX IF NOT EXISTS idx_donations_campaign ON public.donations(campaign_id);

-- devotee_favourites: filter by user, temple
CREATE INDEX IF NOT EXISTS idx_favourites_user ON public.devotee_favourites(user_id);
CREATE INDEX IF NOT EXISTS idx_favourites_temple ON public.devotee_favourites(temple_id);

-- user_profiles: lookup by user_id (should already be PK)
CREATE INDEX IF NOT EXISTS idx_user_profiles_user ON public.user_profiles(user_id);

-- family_members: lookup by user
CREATE INDEX IF NOT EXISTS idx_family_members_user ON public.family_members(user_id);

-- notification_preferences: lookup by user
CREATE INDEX IF NOT EXISTS idx_notification_prefs_user ON public.notification_preferences(user_id);

-- notification_templates: filter by temple, channel
CREATE INDEX IF NOT EXISTS idx_notif_templates_temple ON public.notification_templates(temple_id);
CREATE INDEX IF NOT EXISTS idx_notif_templates_channel ON public.notification_templates(channel);

-- ingested_assets: filter by temple, status
CREATE INDEX IF NOT EXISTS idx_ingested_assets_temple ON public.ingested_assets(temple_id);
CREATE INDEX IF NOT EXISTS idx_ingested_assets_status ON public.ingested_assets(status);

-- ingested_events: join to asset
CREATE INDEX IF NOT EXISTS idx_ingested_events_asset ON public.ingested_events(ingested_asset_id);

-- temples: geo queries, city filter, name search
CREATE INDEX IF NOT EXISTS idx_temples_city ON public.temples(city);
CREATE INDEX IF NOT EXISTS idx_temples_state ON public.temples(state);
CREATE INDEX IF NOT EXISTS idx_temples_name_trgm ON public.temples USING gin (name gin_trgm_ops);


-- ─── VIEWS (admin dashboard joins) ───────────────────────────

-- Booking details with devotee + seva + payment joined
CREATE OR REPLACE VIEW public.v_booking_details AS
SELECT
  b.id AS booking_id, b.temple_id, b.status AS booking_status,
  b.source_channel, b.total_amount, b.created_at AS booked_at,
  up.full_name AS devotee_name, u.phone AS devotee_phone, u.email AS devotee_email,
  s.name AS seva_name, s.default_price AS seva_price,
  e.title AS event_title, e.event_type,
  es.date AS slot_date, es.start_time, es.end_time,
  p.status AS payment_status, p.gateway, p.paid_at
FROM public.bookings b
LEFT JOIN public.user_profiles up ON up.user_id = b.user_id
LEFT JOIN public.users u ON u.id = b.user_id
LEFT JOIN public.sevas s ON s.id = b.seva_id
LEFT JOIN public.event_slots es ON es.id = b.event_slot_id
LEFT JOIN public.events e ON e.id = es.event_id
LEFT JOIN public.payments p ON p.booking_id = b.id;

-- Temple dashboard stats (materialized-style, call per-temple)
CREATE OR REPLACE VIEW public.v_temple_stats AS
SELECT
  t.id AS temple_id, t.name AS temple_name,
  (SELECT count(*) FROM public.sevas s WHERE s.temple_id = t.id) AS total_sevas,
  (SELECT count(*) FROM public.events e WHERE e.temple_id = t.id AND e.status = 'PUBLISHED') AS active_events,
  (SELECT count(*) FROM public.bookings b WHERE b.temple_id = t.id AND b.status = 'CONFIRMED') AS confirmed_bookings,
  (SELECT coalesce(sum(p.amount), 0) FROM public.payments p WHERE p.temple_id = t.id AND p.status = 'SUCCESS') AS total_revenue,
  (SELECT count(*) FROM public.temple_admins ta WHERE ta.temple_id = t.id) AS staff_count,
  (SELECT count(*) FROM public.devotee_favourites f WHERE f.temple_id = t.id) AS favourites_count,
  (SELECT count(*) FROM public.ingested_assets ia WHERE ia.temple_id = t.id AND ia.status IN ('UPLOADED', 'REVIEW_PENDING')) AS pending_ingestions
FROM public.temples t;

-- Event with slot capacity summary
CREATE OR REPLACE VIEW public.v_event_capacity AS
SELECT
  e.id AS event_id, e.temple_id, e.title, e.event_type, e.status,
  e.start_datetime, e.end_datetime, e.max_capacity_default,
  coalesce(sum(es.capacity_total), 0) AS total_slots_capacity,
  coalesce(sum(es.capacity_reserved), 0) AS total_reserved,
  coalesce(sum(es.capacity_total) - sum(es.capacity_reserved), 0) AS available
FROM public.events e
LEFT JOIN public.event_slots es ON es.event_id = e.id
GROUP BY e.id;

-- Staff roster with user details
CREATE OR REPLACE VIEW public.v_temple_staff AS
SELECT
  ta.id, ta.temple_id, ta.role, ta.created_at,
  ta.user_id, up.full_name, u.phone, u.email
FROM public.temple_admins ta
LEFT JOIN public.user_profiles up ON up.user_id = ta.user_id
LEFT JOIN public.users u ON u.id = ta.user_id;


-- ─── PROCEDURES / FUNCTIONS ──────────────────────────────────

-- Get daily booking count for a temple (for dashboard chart)
CREATE OR REPLACE FUNCTION public.get_daily_bookings(
  p_temple_id uuid, p_days int DEFAULT 30
)
RETURNS TABLE(day date, booking_count bigint, revenue numeric) AS $$
  SELECT
    b.created_at::date AS day,
    count(*) AS booking_count,
    coalesce(sum(b.total_amount), 0) AS revenue
  FROM public.bookings b
  WHERE b.temple_id = p_temple_id
    AND b.created_at >= now() - (p_days || ' days')::interval
    AND b.status = 'CONFIRMED'
  GROUP BY day
  ORDER BY day;
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Get slot availability for a specific event
CREATE OR REPLACE FUNCTION public.get_event_availability(p_event_id uuid)
RETURNS TABLE(slot_id uuid, slot_date date, start_time time, end_time time, total int, reserved int, available int, status text) AS $$
  SELECT
    es.id, es.date, es.start_time, es.end_time,
    es.capacity_total, es.capacity_reserved,
    (es.capacity_total - es.capacity_reserved - coalesce(es.capacity_held, 0))::int AS available,
    es.status
  FROM public.event_slots es
  WHERE es.event_id = p_event_id
  ORDER BY es.date, es.start_time;
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Count bookings by status for a temple (pie chart data)
CREATE OR REPLACE FUNCTION public.get_booking_status_breakdown(p_temple_id uuid)
RETURNS TABLE(status text, count bigint) AS $$
  SELECT b.status, count(*)
  FROM public.bookings b
  WHERE b.temple_id = p_temple_id
  GROUP BY b.status
  ORDER BY count DESC;
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Top sevas by booking count
CREATE OR REPLACE FUNCTION public.get_top_sevas(p_temple_id uuid, p_limit int DEFAULT 5)
RETURNS TABLE(seva_id uuid, seva_name text, booking_count bigint, total_revenue numeric) AS $$
  SELECT
    s.id, s.name,
    count(b.id) AS booking_count,
    coalesce(sum(b.total_amount), 0) AS total_revenue
  FROM public.sevas s
  LEFT JOIN public.bookings b ON b.seva_id = s.id AND b.status = 'CONFIRMED'
  WHERE s.temple_id = p_temple_id
  GROUP BY s.id, s.name
  ORDER BY booking_count DESC
  LIMIT p_limit;
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- ═══════════════════════════════════════════════════════════════
-- Temple Management CRM — RLS, Content Ingestion, Seed Data
-- ═══════════════════════════════════════════════════════════════

-- ─── Helper function: check if current user is admin for a temple ──────────
CREATE OR REPLACE FUNCTION public.is_temple_admin(p_temple_id uuid)
RETURNS boolean AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.temple_admins
    WHERE user_id = auth.uid() AND temple_id = p_temple_id
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

CREATE OR REPLACE FUNCTION public.is_temple_owner_or_manager(p_temple_id uuid)
RETURNS boolean AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.temple_admins
    WHERE user_id = auth.uid() AND temple_id = p_temple_id
      AND role IN ('OWNER', 'MANAGER')
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- ─── RLS on temple_admins ──────────────────────────────────────
ALTER TABLE public.temple_admins ENABLE ROW LEVEL SECURITY;

CREATE POLICY "admins_read_own_roles" ON public.temple_admins
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "owner_manager_manage_staff" ON public.temple_admins
  FOR ALL USING (
    public.is_temple_owner_or_manager(temple_id)
  );

-- ─── RLS on sevas ─────────────────────────────────────────────
ALTER TABLE public.sevas ENABLE ROW LEVEL SECURITY;

CREATE POLICY "anyone_read_sevas" ON public.sevas
  FOR SELECT USING (true);

CREATE POLICY "admins_manage_sevas" ON public.sevas
  FOR ALL USING (public.is_temple_admin(temple_id));

-- ─── RLS on events ────────────────────────────────────────────
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "anyone_read_published_events" ON public.events
  FOR SELECT USING (status = 'PUBLISHED' OR public.is_temple_admin(temple_id));

CREATE POLICY "admins_manage_events" ON public.events
  FOR ALL USING (public.is_temple_admin(temple_id));

-- ─── RLS on event_slots ───────────────────────────────────────
ALTER TABLE public.event_slots ENABLE ROW LEVEL SECURITY;

CREATE POLICY "anyone_read_slots" ON public.event_slots
  FOR SELECT USING (true);

CREATE POLICY "admins_manage_slots" ON public.event_slots
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.events e
      WHERE e.id = event_id AND public.is_temple_admin(e.temple_id)
    )
  );

-- ─── RLS on bookings (admin read) ────────────────────────────
-- devotee policies already exist from previous migration
CREATE POLICY "admins_read_temple_bookings" ON public.bookings
  FOR SELECT USING (public.is_temple_admin(temple_id));

-- ─── RLS on temple_settings ──────────────────────────────────
ALTER TABLE public.temple_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "anyone_read_settings" ON public.temple_settings
  FOR SELECT USING (true);

CREATE POLICY "admins_manage_settings" ON public.temple_settings
  FOR ALL USING (public.is_temple_admin(temple_id));

-- ─── RLS on notification_templates ───────────────────────────
ALTER TABLE public.notification_templates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "admins_read_templates" ON public.notification_templates
  FOR SELECT USING (
    temple_id IS NULL OR public.is_temple_admin(temple_id)
  );

CREATE POLICY "admins_manage_templates" ON public.notification_templates
  FOR ALL USING (
    temple_id IS NOT NULL AND public.is_temple_admin(temple_id)
  );

-- ═══════════════════════════════════════════════════════════════
-- Content Ingestion Tables (Poster/Schedule Upload & OCR)
-- Aligned with ingestion/models.py
-- ═══════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS public.ingested_assets (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  temple_id uuid REFERENCES public.temples(id) ON DELETE CASCADE NOT NULL,
  uploaded_by_id uuid REFERENCES auth.users(id),
  image text NOT NULL,
  source_type text DEFAULT 'POSTER',
  status text DEFAULT 'UPLOADED',
  created_at timestamptz DEFAULT now(),
  processed_at timestamptz
);

CREATE TABLE IF NOT EXISTS public.ingested_events (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  ingested_asset_id uuid REFERENCES public.ingested_assets(id) ON DELETE CASCADE NOT NULL,
  raw_text text DEFAULT '',
  suggested_title text DEFAULT '',
  suggested_type text DEFAULT '',
  suggested_dates jsonb DEFAULT '[]',
  suggested_price numeric(10,2),
  confidence_score numeric(3,2) DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.ingested_sevas (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  ingested_asset_id uuid REFERENCES public.ingested_assets(id) ON DELETE CASCADE NOT NULL,
  raw_text text DEFAULT '',
  suggested_name text DEFAULT '',
  suggested_price numeric(10,2),
  suggested_description text DEFAULT '',
  confidence_score numeric(3,2) DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE public.ingested_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ingested_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ingested_sevas ENABLE ROW LEVEL SECURITY;

CREATE POLICY "admins_manage_ingested_assets" ON public.ingested_assets
  FOR ALL USING (public.is_temple_admin(temple_id));

CREATE POLICY "devotees_upload_assets" ON public.ingested_assets
  FOR INSERT WITH CHECK (uploaded_by_id = auth.uid());

CREATE POLICY "users_read_own_uploads" ON public.ingested_assets
  FOR SELECT USING (uploaded_by_id = auth.uid() OR public.is_temple_admin(temple_id));

CREATE POLICY "admins_manage_ingested_events" ON public.ingested_events
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.ingested_assets a
      WHERE a.id = ingested_asset_id AND public.is_temple_admin(a.temple_id)
    )
  );

CREATE POLICY "admins_manage_ingested_sevas" ON public.ingested_sevas
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.ingested_assets a
      WHERE a.id = ingested_asset_id AND public.is_temple_admin(a.temple_id)
    )
  );

-- ═══════════════════════════════════════════════════════════════
-- Seed Data: Events, Slots, Demo Bookings
-- ═══════════════════════════════════════════════════════════════

-- Seed events for top 10 temples
-- Only using columns verified in catalog/migrations/0001_initial.py
INSERT INTO public.events (
  id, temple_id, title, event_type, description, status, 
  start_datetime, end_datetime, max_capacity_default,
  venue_area, is_recurring, recurrence_rule,
  created_at, updated_at
)
SELECT 
  gen_random_uuid(), t.id, ev.title, ev.event_type, ev.descr, 'PUBLISHED',
  (now() + (ev.days_offset || ' days')::interval)::timestamptz,
  (now() + (ev.days_offset || ' days')::interval + '3 hours'::interval)::timestamptz,
  ev.capacity,
  '', false, '',
  now(), now()
FROM (SELECT id FROM public.temples ORDER BY name LIMIT 10) t
CROSS JOIN (VALUES
  ('Maha Shivaratri Celebrations', 'FESTIVAL', 'Grand celebration with abhishekam and cultural programs', 7, 500),
  ('Weekly Satyanarayana Vratam', 'DAILY_SEVA', 'Every Friday evening vratam for prosperity', 3, 100),
  ('Ganapati Homam', 'HOMAM', 'Sacred fire ritual for Lord Ganesha', 5, 50),
  ('Annadanam — Free Meals', 'ANNADANAM', 'Community meal service for all devotees', 1, 300),
  ('Navagraha Shanti Homam', 'HOMAM', 'Planetary peace fire ritual', 10, 40),
  ('Ugadi Festival', 'FESTIVAL', 'Telugu New Year celebration with cultural events', 14, 400),
  ('Rudrabhishekam', 'DAILY_SEVA', 'Sacred abhishekam on Mondays', 2, 80),
  ('Sri Rama Navami', 'FESTIVAL', 'Birth celebration of Lord Rama', 21, 600),
  ('Lakshmi Puja — Dhanteras', 'HOMAM', 'Special Lakshmi worship for wealth', 28, 150),
  ('Pravachanam — Bhagavad Gita', 'LECTURE', 'Weekly discourse on Bhagavad Gita', 4, 200)
) AS ev(title, event_type, descr, days_offset, capacity)
ON CONFLICT DO NOTHING;

-- Seed event slots for the first 50 events
INSERT INTO public.event_slots (
  id, event_id, seva_id, date, start_time, end_time, 
  capacity_total, capacity_reserved, capacity_held, waitlist_capacity, status,
  created_at, updated_at
)
SELECT 
  gen_random_uuid(), e.id,
  (SELECT s.id FROM public.sevas s WHERE s.temple_id = e.temple_id LIMIT 1),
  (e.start_datetime::date),
  '06:00:00'::time,
  '09:00:00'::time,
  e.max_capacity_default,
  FLOOR(RANDOM() * e.max_capacity_default * 0.6)::int,
  0, 0, 'OPEN',
  now(), now()
FROM public.events e
LIMIT 50
ON CONFLICT DO NOTHING;

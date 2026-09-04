-- =============================================================================
-- Devotee CRM — Supabase Migration
-- Tables: user_profiles, family_members, devotee_favourites,
--         notification_preferences, devotee_activity_log, bookings (mock seed)
-- =============================================================================

-- ─── 1. User Profiles (Supabase Auth native) ────────────────────────────────
CREATE TABLE IF NOT EXISTS public.user_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
  full_name varchar(255) NOT NULL DEFAULT '',
  gender varchar(1) CHECK (gender IN ('M', 'F', 'O')),
  date_of_birth date,
  preferred_language varchar(10) DEFAULT 'en',
  city varchar(100) DEFAULT '',
  state varchar(100) DEFAULT '',
  country varchar(100) DEFAULT 'India',
  gothra varchar(100) DEFAULT '',
  nakshatra varchar(100) DEFAULT '',
  rashi varchar(100) DEFAULT '',
  interests jsonb DEFAULT '[]'::jsonb,
  avatar_url text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own profile" ON public.user_profiles
  FOR ALL USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Grant access to authenticated users
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_profiles TO authenticated;

-- ─── 2. Family Members ──────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.family_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  first_name varchar(100) DEFAULT '',
  middle_name varchar(100) DEFAULT '',
  last_name varchar(100) DEFAULT '',
  full_name varchar(255) NOT NULL,
  relationship varchar(20) NOT NULL CHECK (relationship IN ('spouse', 'child', 'parent', 'sibling', 'other')),
  date_of_birth date,
  thithi varchar(100) DEFAULT '',
  gothra varchar(100) DEFAULT '',
  nakshatra varchar(100) DEFAULT '',
  rashi varchar(100) DEFAULT '',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE public.family_members ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own family" ON public.family_members
  FOR ALL USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.family_members TO authenticated;

-- ─── 3. Devotee Favourites ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.devotee_favourites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  temple_id uuid NOT NULL REFERENCES public.temples(id) ON DELETE CASCADE,
  note text DEFAULT '',
  photo_url text,
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, temple_id)
);

ALTER TABLE public.devotee_favourites ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own favourites" ON public.devotee_favourites
  FOR ALL USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.devotee_favourites TO authenticated;

-- ─── 4. Notification Preferences ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.notification_preferences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
  sms_enabled boolean DEFAULT true,
  whatsapp_enabled boolean DEFAULT true,
  email_enabled boolean DEFAULT false,
  push_enabled boolean DEFAULT true,
  booking_reminders boolean DEFAULT true,
  festival_alerts boolean DEFAULT true,
  donation_receipts boolean DEFAULT true,
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE public.notification_preferences ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own notification prefs" ON public.notification_preferences
  FOR ALL USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.notification_preferences TO authenticated;

-- ─── 5. Devotee Activity Log ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.devotee_activity_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  activity_type varchar(50) NOT NULL,  -- 'booking', 'donation', 'checkin', 'favourite', 'profile_update'
  entity_id uuid,
  entity_type varchar(50),             -- 'booking', 'temple', 'donation_campaign'
  title varchar(255) DEFAULT '',
  description text DEFAULT '',
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE public.devotee_activity_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users see own activity" ON public.devotee_activity_log
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "System inserts activity" ON public.devotee_activity_log
  FOR INSERT WITH CHECK (auth.uid() = user_id);

GRANT SELECT, INSERT ON public.devotee_activity_log TO authenticated;

-- ─── 6. Sevas table (for booking flow) ──────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.sevas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  temple_id uuid NOT NULL REFERENCES public.temples(id) ON DELETE CASCADE,
  name varchar(255) NOT NULL,
  description text DEFAULT '',
  default_price numeric(10,2),
  currency varchar(3) DEFAULT 'INR',
  requires_gotra boolean DEFAULT false,
  requires_nakshatra boolean DEFAULT false,
  prasad_included boolean DEFAULT false,
  max_attendees_per_booking integer DEFAULT 10,
  is_online_available boolean DEFAULT true,
  is_counter_available boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE public.sevas ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read sevas" ON public.sevas
  FOR SELECT USING (true);

GRANT SELECT ON public.sevas TO anon, authenticated;

-- ─── 7. Bookings table ─────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  temple_id uuid NOT NULL REFERENCES public.temples(id) ON DELETE CASCADE,
  seva_id uuid REFERENCES public.sevas(id) ON DELETE SET NULL,
  seva_name varchar(255) NOT NULL DEFAULT '',
  booking_date date NOT NULL,
  time_slot varchar(50) DEFAULT '',
  num_attendees integer DEFAULT 1,
  total_amount numeric(10,2) DEFAULT 0,
  currency varchar(3) DEFAULT 'INR',
  status varchar(20) NOT NULL DEFAULT 'CONFIRMED' CHECK (status IN ('INITIATED', 'PENDING', 'CONFIRMED', 'CANCELLED', 'EXPIRED', 'COMPLETED')),
  source_channel varchar(20) DEFAULT 'APP',
  qr_code text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own bookings" ON public.bookings
  FOR ALL USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

GRANT SELECT, INSERT, UPDATE ON public.bookings TO authenticated;

-- ─── 8. Donations table ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.donations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  temple_id uuid NOT NULL REFERENCES public.temples(id) ON DELETE CASCADE,
  campaign_name varchar(255) DEFAULT 'General Donation',
  amount numeric(10,2) NOT NULL,
  currency varchar(3) DEFAULT 'INR',
  mode varchar(20) DEFAULT 'ONLINE',
  receipt_number varchar(50),
  status varchar(20) DEFAULT 'SUCCESS',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE public.donations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users see own donations" ON public.donations
  FOR ALL USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

GRANT SELECT, INSERT ON public.donations TO authenticated;

-- ─── 9. Updated_at trigger function ─────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply trigger to tables with updated_at
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'set_updated_at_user_profiles') THEN
    CREATE TRIGGER set_updated_at_user_profiles
      BEFORE UPDATE ON public.user_profiles
      FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'set_updated_at_notification_preferences') THEN
    CREATE TRIGGER set_updated_at_notification_preferences
      BEFORE UPDATE ON public.notification_preferences
      FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'set_updated_at_bookings') THEN
    CREATE TRIGGER set_updated_at_bookings
      BEFORE UPDATE ON public.bookings
      FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
  END IF;
END
$$;

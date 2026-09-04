import psycopg2

db_url = "postgresql://postgres:4ylcagCYKwI3GURf@db.vwoouypmttyiaaqdcpbz.supabase.co:5432/postgres"

sql = """
ALTER TABLE public.sevas ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE public.sevas ALTER COLUMN currency SET DEFAULT 'INR';
ALTER TABLE public.sevas ALTER COLUMN requires_gotra SET DEFAULT false;
ALTER TABLE public.sevas ALTER COLUMN requires_nakshatra SET DEFAULT false;
ALTER TABLE public.sevas ALTER COLUMN prasad_included SET DEFAULT false;
ALTER TABLE public.sevas ALTER COLUMN max_attendees_per_booking SET DEFAULT 1;
ALTER TABLE public.sevas ALTER COLUMN is_online_available SET DEFAULT true;
ALTER TABLE public.sevas ALTER COLUMN is_counter_available SET DEFAULT true;
ALTER TABLE public.sevas ALTER COLUMN created_at SET DEFAULT now();
ALTER TABLE public.sevas ALTER COLUMN updated_at SET DEFAULT now();
ALTER TABLE public.sevas ALTER COLUMN description SET DEFAULT '';

ALTER TABLE public.bookings ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE public.bookings ALTER COLUMN status SET DEFAULT 'INITIATED';
ALTER TABLE public.bookings ALTER COLUMN created_at SET DEFAULT now();
ALTER TABLE public.bookings ALTER COLUMN updated_at SET DEFAULT now();
ALTER TABLE public.bookings ALTER COLUMN currency SET DEFAULT 'INR';

ALTER TABLE public.events ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE public.events ALTER COLUMN status SET DEFAULT 'DRAFT';
ALTER TABLE public.events ALTER COLUMN created_at SET DEFAULT now();
ALTER TABLE public.events ALTER COLUMN updated_at SET DEFAULT now();
ALTER TABLE public.events ALTER COLUMN is_recurring SET DEFAULT false;
ALTER TABLE public.events ALTER COLUMN benefit_tags SET DEFAULT '[]'::jsonb;
ALTER TABLE public.events ALTER COLUMN venue_area SET DEFAULT '';
"""

try:
    conn = psycopg2.connect(db_url)
    cur = conn.cursor()
    cur.execute(sql)
    conn.commit()
    cur.close()
    conn.close()
    print("Schema defaults fixed successfully.")
except Exception as e:
    print(f"Error: {e}")

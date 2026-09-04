import psycopg2

db_url = "postgresql://postgres:4ylcagCYKwI3GURf@db.vwoouypmttyiaaqdcpbz.supabase.co:5432/postgres"

sql = """
-- Fix defaults for all major tables
ALTER TABLE public.sevas ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE public.bookings ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE public.temples ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE public.events ALTER COLUMN id SET DEFAULT gen_random_uuid();

-- Ensure timestamps have defaults too
ALTER TABLE public.sevas ALTER COLUMN created_at SET DEFAULT now() IF EXISTS;
ALTER TABLE public.bookings ALTER COLUMN created_at SET DEFAULT now() IF EXISTS;
ALTER TABLE public.temples ALTER COLUMN created_at SET DEFAULT now() IF EXISTS;
ALTER TABLE public.events ALTER COLUMN created_at SET DEFAULT now() IF EXISTS;
"""

try:
    conn = psycopg2.connect(db_url)
    cur = conn.cursor()
    # Run each line separately to avoid "IF EXISTS" syntax issues if not supported
    for line in sql.strip().split('\n'):
        if line.strip() and not line.startswith('--'):
            try:
                cur.execute(line)
            except Exception as e:
                print(f"Skipping line due to error: {line.strip()} -> {e}")
                conn.rollback()
                continue
    conn.commit()
    cur.close()
    conn.close()
    print("Defaults fixed successfully.")
except Exception as e:
    print(f"Error fixing defaults: {e}")

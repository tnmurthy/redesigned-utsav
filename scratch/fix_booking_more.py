import psycopg2

db_url = "postgresql://postgres:4ylcagCYKwI3GURf@db.vwoouypmttyiaaqdcpbz.supabase.co:5432/postgres"

sql = """
ALTER TABLE public.bookings ALTER COLUMN source_channel SET DEFAULT 'MOBILE_APP';
ALTER TABLE public.bookings ALTER COLUMN payment_status SET DEFAULT 'PENDING';
"""

try:
    conn = psycopg2.connect(db_url)
    cur = conn.cursor()
    cur.execute(sql)
    conn.commit()
    cur.close()
    conn.close()
    print("Additional booking defaults fixed.")
except Exception as e:
    print(f"Error: {e}")

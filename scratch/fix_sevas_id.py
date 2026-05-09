import psycopg2

db_url = "postgresql://postgres:4ylcagCYKwI3GURf@db.vwoouypmttyiaaqdcpbz.supabase.co:5432/postgres"

sql = """
CREATE EXTENSION IF NOT EXISTS pgcrypto;
ALTER TABLE public.sevas ALTER COLUMN id SET DEFAULT gen_random_uuid();
"""

try:
    conn = psycopg2.connect(db_url)
    cur = conn.cursor()
    cur.execute(sql)
    conn.commit()
    cur.close()
    conn.close()
    print("Sevas ID default fixed.")
except Exception as e:
    print(f"Error fixing sevas ID: {e}")

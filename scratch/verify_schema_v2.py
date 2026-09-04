import psycopg2

db_url = "postgresql://postgres:4ylcagCYKwI3GURf@db.vwoouypmttyiaaqdcpbz.supabase.co:5432/postgres"

try:
    conn = psycopg2.connect(db_url)
    cur = conn.cursor()
    cur.execute("SELECT column_name FROM information_schema.columns WHERE table_name = 'family_members' AND table_schema = 'public'")
    columns = [c[0] for c in cur.fetchall()]
    print("Columns in public.family_members:", sorted(columns))
    conn.close()
except Exception as e:
    print(f"Error: {e}")

import psycopg2

db_url = "postgresql://postgres:4ylcagCYKwI3GURf@db.vwoouypmttyiaaqdcpbz.supabase.co:5432/postgres"

def inspect_sevas():
    try:
        conn = psycopg2.connect(db_url)
        cur = conn.cursor()
        cur.execute("SELECT column_name, is_nullable, column_default FROM information_schema.columns WHERE table_name = 'sevas'")
        cols = cur.fetchall()
        for col in cols:
            print(col)
        cur.close()
        conn.close()
    except Exception as e:
        print(f"Error: {e}")

inspect_sevas()

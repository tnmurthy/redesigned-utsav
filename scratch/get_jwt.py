import psycopg2
conn = psycopg2.connect('postgresql://postgres:4ylcagCYKwI3GURf@db.vwoouypmttyiaaqdcpbz.supabase.co:5432/postgres')
cur = conn.cursor()
cur.execute("SELECT current_setting('app.settings.jwt_secret', true);")
secret = cur.fetchone()[0]
print(f"JWT Secret: {secret}")

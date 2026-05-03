import psycopg2

passw = "4ylcagCYKwI3GURf"
ref = "vwouypmttyiaaqdcpbz"
host = f"db.{ref}.supabase.co"

try:
    conn = psycopg2.connect(
        dbname="postgres",
        user="postgres",
        password=passw,
        host=host,
        port="5432"
    )
    print(f"Direct connection to {ref} successful!")
except Exception as e:
    print(f"Direct connection to {ref} failed: {e}")

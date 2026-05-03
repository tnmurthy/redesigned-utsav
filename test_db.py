import psycopg2
import sys

passw = "4ylcagCYKwI3GURf"
ref = "dbkknspgjrvvduksqtnq"
host = f"db.{ref}.supabase.co"

try:
    conn = psycopg2.connect(
        dbname="postgres",
        user="postgres",
        password=passw,
        host=host,
        port="5432"
    )
    print("Direct connection successful!")
except Exception as e:
    print(f"Direct connection failed: {e}")

try:
    conn = psycopg2.connect(
        dbname="postgres",
        user=f"postgres.{ref}",
        password=passw,
        host="aws-0-ap-southeast-2.pooler.supabase.com",
        port="6543"
    )
    print("Pooler connection successful!")
except Exception as e:
    print(f"Pooler connection failed: {e}")

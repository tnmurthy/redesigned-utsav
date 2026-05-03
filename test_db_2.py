import psycopg2

passw = "4ylcagCYKwI3GURf"
try:
    conn = psycopg2.connect(
        dbname="postgres",
        user="postgres",
        password=passw,
        host="aws-0-ap-southeast-2.pooler.supabase.com",
        port="6543"
    )
    print("Pooler connection with user 'postgres' successful!")
except Exception as e:
    print(f"Pooler connection failed: {e}")

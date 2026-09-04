import os
import psycopg2
import urllib.parse

pwd_raw = "[QIZhOtAZmA8YwH1C]"
pwd_enc = urllib.parse.quote_plus(pwd_raw)

db_url3 = f"postgresql://postgres:{pwd_enc}@db.dbkknspgjrvvduksqtnq.supabase.co:5432/postgres"
db_url4 = f"postgresql://postgres.dbkknspgjrvvduksqtnq:{pwd_enc}@aws-0-ap-south-1.pooler.supabase.com:6543/postgres"
db_url5 = f"postgresql://postgres.dbkknspgjrvvduksqtnq:QIZhOtAZmA8YwH1C@aws-0-ap-south-1.pooler.supabase.com:6543/postgres"
db_url6 = f"postgresql://postgres:QIZhOtAZmA8YwH1C@db.dbkknspgjrvvduksqtnq.supabase.co:5432/postgres"

for url in [db_url3, db_url4, db_url5, db_url6]:
    try:
        print(f"Trying: {url}")
        conn = psycopg2.connect(url, connect_timeout=5)
        print(f"Success with: {url}")
        conn.close()
        break
    except Exception as e:
        print(f"Failed with {url}: {e}")

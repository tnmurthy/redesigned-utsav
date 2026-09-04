import psycopg2
import urllib.parse

pwd_raw = "[QIZhOtAZmA8YwH1C]"
pwd_enc = urllib.parse.quote_plus(pwd_raw)

regions = [
    "us-east-1", "us-west-1", "us-west-2", "eu-west-1", "eu-central-1", "eu-west-2",
    "ap-southeast-1", "ap-northeast-1", "ap-northeast-2", "ap-south-1", "sa-east-1", "ca-central-1"
]

success = False
for region in regions:
    url = f"postgresql://postgres.dbkknspgjrvvduksqtnq:{pwd_enc}@aws-0-{region}.pooler.supabase.com:6543/postgres"
    print(f"Trying region: {region}...")
    try:
        conn = psycopg2.connect(url, connect_timeout=3)
        print(f"!!! SUCCESS with region: {region} !!!")
        conn.close()
        success = True
        break
    except Exception as e:
        msg = str(e).strip()
        if "ENOTFOUND" not in msg and "tenant/user" not in msg:
            print(f"Different error for {region}: {msg}")

if not success:
    print("Failed to find valid region with pooler.")

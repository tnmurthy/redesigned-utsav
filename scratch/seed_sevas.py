import psycopg2
from decimal import Decimal

db_url = "postgresql://postgres:4ylcagCYKwI3GURf@db.vwoouypmttyiaaqdcpbz.supabase.co:5432/postgres"

def seed_sevas():
    try:
        conn = psycopg2.connect(db_url)
        cur = conn.cursor()
        
        # Get first few temples
        cur.execute("SELECT id FROM temples LIMIT 5")
        temples = cur.fetchall()
        
        sevas_data = [
            ("Special Archana", "A sacred ritual of offering flowers with chanting of names.", 50),
            ("Maha Abhishekam", "A ceremonial bathing of the deity with sacred elements.", 501),
            ("Sahasranama Pooja", "Chanting of 1000 names for universal peace.", 250),
            ("Annadanam Contribution", "Sponsoring sacred food for devotees.", 1000)
        ]
        
        for t in temples:
            temple_id = t[0]
            for name, desc, price in sevas_data:
                cur.execute("""
                    INSERT INTO sevas (temple_id, name, description, default_price)
                    VALUES (%s, %s, %s, %s)
                    ON CONFLICT DO NOTHING
                """, (temple_id, name, desc, price))
        
        conn.commit()
        cur.close()
        conn.close()
        print("Sevas seeded successfully.")
    except Exception as e:
        print(f"Error seeding sevas: {e}")

seed_sevas()

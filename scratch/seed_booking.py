import psycopg2
import uuid

db_url = "postgresql://postgres:4ylcagCYKwI3GURf@db.vwoouypmttyiaaqdcpbz.supabase.co:5432/postgres"

def seed_test_booking():
    try:
        conn = psycopg2.connect(db_url)
        cur = conn.cursor()
        
        # Get a temple and a seva
        cur.execute("SELECT id FROM temples LIMIT 1")
        temple_id = cur.fetchone()[0]
        
        cur.execute("SELECT id FROM sevas WHERE temple_id = %s LIMIT 1", (temple_id,))
        seva_id = cur.fetchone()[0]
        
        # Get a user (or use a mock one if profiles exist)
        cur.execute("SELECT id FROM user_profiles LIMIT 1")
        user_id_row = cur.fetchone()
        user_id = user_id_row[0] if user_id_row else str(uuid.uuid4())
        
        booking_id = str(uuid.uuid4())
        
        cur.execute("""
            INSERT INTO bookings (id, user_id, temple_id, seva_id, status, total_amount, created_at)
            VALUES (%s, %s, %s, %s, 'CONFIRMED', 1500, now())
        """, (booking_id, user_id, temple_id, seva_id))
        
        conn.commit()
        cur.close()
        conn.close()
        print(f"Mock booking created: {booking_id}")
        return booking_id
    except Exception as e:
        print(f"Error seeding booking: {e}")
        return None

seed_test_booking()

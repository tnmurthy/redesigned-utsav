import psycopg2
import os

db_url = "postgresql://postgres:4ylcagCYKwI3GURf@db.vwoouypmttyiaaqdcpbz.supabase.co:5432/postgres"

sql = """
-- Add missing columns to events table if they don't exist
DO $$ 
BEGIN 
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='events' AND column_name='benefit_tags') THEN
    ALTER TABLE public.events ADD COLUMN benefit_tags JSONB DEFAULT '[]'::jsonb;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='events' AND column_name='editorial_description') THEN
    ALTER TABLE public.events ADD COLUMN editorial_description TEXT;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='events' AND column_name='is_recurring') THEN
    ALTER TABLE public.events ADD COLUMN is_recurring BOOLEAN DEFAULT false;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='events' AND column_name='recurrence_rule') THEN
    ALTER TABLE public.events ADD COLUMN recurrence_rule TEXT;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='events' AND column_name='venue_area') THEN
    ALTER TABLE public.events ADD COLUMN venue_area TEXT DEFAULT '';
  END IF;
END $$;
"""

try:
    conn = psycopg2.connect(db_url)
    cur = conn.cursor()
    cur.execute(sql)
    conn.commit()
    cur.close()
    conn.close()
    print("Schema fixed successfully via psycopg2.")
except Exception as e:
    print(f"Error fixing schema: {e}")

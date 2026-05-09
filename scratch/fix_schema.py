import os
import requests
import json

url = "https://vwoouypmttyiaaqdcpbz.supabase.co/rest/v1/rpc/exec_sql"
key = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ3b291eXBtdHR5aWFhcWRjcGJ6Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3Njg3Mzc5MSwiZXhwIjoyMDkyNDQ5NzkxfQ.BDNTG0O7G7jxxyE_vXMIHCE5ggyyeLmR5oIbD6wnLHI"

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

headers = {
    "apikey": key,
    "Authorization": f"Bearer {key}",
    "Content-Type": "application/json"
}

payload = {"sql_query": sql}

response = requests.post(url, headers=headers, data=json.dumps(payload))

if response.status_code == 200:
    print("Schema fixed successfully.")
else:
    print(f"Error fixing schema: {response.status_code} - {response.text}")

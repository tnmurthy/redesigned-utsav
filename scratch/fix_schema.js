const { createClient } = require('@supabase/supabase-js');
const dotenv = require('dotenv');
dotenv.config({ path: '.env.local' });

async function fixSchema() {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
  );

  const sql = `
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
  `;

  const { error } = await supabase.rpc('exec_sql', { sql_query: sql });
  if (error) {
    console.error('Error fixing schema via RPC:', error);
    // If RPC is not available, we might need another way, but usually it is in these projects
  } else {
    console.log('Schema fixed successfully.');
  }
}

fixSchema();

import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { createClient } from '@/utils/supabase/server';

export async function GET(request: Request) {
  // Verify cron secret if needed in production
  const authHeader = request.headers.get('authorization');
  if (process.env.CRON_SECRET && authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    console.log('Running daily cron job for Utsav data updates...');
    const supabase = createClient(await cookies());
    
    // 1. Fetch upcoming festivals in the next 7 days
    const today = new Date().toISOString();
    const nextWeek = new Date();
    nextWeek.setDate(nextWeek.getDate() + 7);
    
    const { data: festivals, error: fetchError } = await supabase
      .from('festivals')
      .select('*')
      .gte('date', today)
      .lte('date', nextWeek.toISOString());

    if (fetchError) {
      console.error('Error fetching festivals:', fetchError);
      throw fetchError;
    }

    // 2. Automatically sync them to temple_events schedules if they don't exist
    if (festivals && festivals.length > 0) {
      const eventsToCreate = festivals.map(festival => ({
        title: `Special Darshan: ${festival.name}`,
        date: festival.date,
        type: 'festival_darshan',
        status: 'scheduled',
      }));

      const { error: insertError } = await supabase
        .from('temple_events')
        .upsert(eventsToCreate, { onConflict: 'title,date' });

      if (insertError) {
        console.error('Error syncing temple events:', insertError);
      } else {
        console.log(`Synced ${eventsToCreate.length} upcoming temple events.`);
      }
    }
    
    return NextResponse.json({ success: true, timestamp: new Date().toISOString() });
  } catch (error) {
    console.error('Error running daily cron:', error);
    return NextResponse.json({ success: false }, { status: 500 });
  }
}

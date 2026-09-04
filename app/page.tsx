import { cookies } from 'next/headers';
import { createClient } from '@/utils/supabase/server';
import HomeClient from './components/HomeClient';

export default async function Page() {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const userPromise = supabase.auth.getUser();
  const templesPromise = supabase
    .from('temples')
    .select('*, images:temple_images(*)')
    .limit(6);

  const [{ data: { user } }, { data: templesData }] = await Promise.all([userPromise, templesPromise]);
  const userName = user?.email?.split('@')[0] || 'Devotee';
  
  const initialTemples = templesData || [];

  // Fetch active booking on the server
  let activeBooking = null;
  if (user) {
    const { data: bookingData } = await supabase
      .from('bookings')
      .select('*, event_slot:event_slots(*, event:events(*))')
      .eq('user_id', user.id)
      .eq('status', 'CONFIRMED')
      .gte('event_slot(start_time)', new Date().toISOString())
      .order('event_slot(start_time)', { ascending: true })
      .limit(1)
      .single();
    
    activeBooking = bookingData;
  }

  return (
    <HomeClient
      initialTemples={initialTemples}
      activeBooking={activeBooking}
      userName={userName}
    />
  );
}

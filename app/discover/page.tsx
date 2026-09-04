import { cookies } from 'next/headers';
import { createClient } from '@/utils/supabase/server';
import DiscoverClient from '@/app/components/DiscoverClient';

export default async function DiscoveryPage() {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const templesPromise = supabase
    .from('temples')
    .select('*, images:temple_images(*)')
    .limit(4);

  const sevasPromise = supabase
    .from('sevas')
    .select('*, temple:temples(*)')
    .limit(5);

  const [{ data: templesData }, { data: sevasData }] = await Promise.all([templesPromise, sevasPromise]);
  
  const initialTemples = templesData || [];
  const initialSevas = sevasData || [];

  return (
    <DiscoverClient
      initialTemples={initialTemples}
      initialSevas={initialSevas}
    />
  );
}

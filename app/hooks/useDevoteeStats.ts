'use client';

import { useState, useEffect, useCallback } from 'react';
import { createClient } from '@/utils/supabase/client';

export interface DevoteeStats {
  totalBookings: number;
  totalDonated: number;
  favouriteTemples: number;
  completedSevas: number;
}

export function useDevoteeStats() {
  const [stats, setStats] = useState<DevoteeStats>({
    totalBookings: 0,
    totalDonated: 0,
    favouriteTemples: 0,
    completedSevas: 0,
  });
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  const fetchStats = useCallback(async () => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { setLoading(false); return; }

      // Fetch all stats in parallel
      const [bookingsRes, donationsRes, favouritesRes, completedRes] = await Promise.all([
        supabase
          .from('bookings')
          .select('id', { count: 'exact', head: true })
          .eq('user_id', user.id),
        supabase
          .from('donations')
          .select('amount')
          .eq('user_id', user.id),
        supabase
          .from('devotee_favourites')
          .select('id', { count: 'exact', head: true })
          .eq('user_id', user.id),
        supabase
          .from('bookings')
          .select('id', { count: 'exact', head: true })
          .eq('user_id', user.id)
          .eq('status', 'COMPLETED'),
      ]);

      const totalDonated = (donationsRes.data || []).reduce((sum, d) => sum + (Number(d.amount) || 0), 0);

      setStats({
        totalBookings: bookingsRes.count || 0,
        totalDonated,
        favouriteTemples: favouritesRes.count || 0,
        completedSevas: completedRes.count || 0,
      });
    } catch (err) {
      console.error('Error fetching stats:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  return { stats, loading, refetch: fetchStats };
}

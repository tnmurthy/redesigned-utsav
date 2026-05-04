'use client';

import { useState, useEffect, useCallback } from 'react';
import { createClient } from '@/utils/supabase/client';

export interface AdminStats {
  todayBookings: number;
  monthRevenue: number;
  activeSevas: number;
  upcomingEvents: number;
  pendingIngestions: number;
  totalStaff: number;
}

export function useAdminStats(templeId: string | null) {
  const [stats, setStats] = useState<AdminStats>({
    todayBookings: 0, monthRevenue: 0, activeSevas: 0,
    upcomingEvents: 0, pendingIngestions: 0, totalStaff: 0,
  });
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  const fetchStats = useCallback(async () => {
    if (!templeId) { setLoading(false); return; }
    setLoading(true);
    try {
      const today = new Date().toISOString().split('T')[0];
      const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString();

      const [bookingsRes, revenueRes, sevasRes, eventsRes, ingestRes, staffRes] = await Promise.all([
        supabase.from('bookings').select('id', { count: 'exact', head: true })
          .eq('temple_id', templeId).gte('created_at', today),
        supabase.from('payments').select('amount')
          .eq('temple_id', templeId).eq('status', 'SUCCESS').gte('paid_at', monthStart),
        supabase.from('sevas').select('id', { count: 'exact', head: true })
          .eq('temple_id', templeId),
        supabase.from('events').select('id', { count: 'exact', head: true })
          .eq('temple_id', templeId).eq('status', 'PUBLISHED').gte('start_datetime', new Date().toISOString()),
        supabase.from('ingested_assets').select('id', { count: 'exact', head: true })
          .eq('temple_id', templeId).in('status', ['UPLOADED', 'REVIEW_PENDING']),
        supabase.from('temple_admins').select('id', { count: 'exact', head: true })
          .eq('temple_id', templeId),
      ]);

      const revenue = (revenueRes.data || []).reduce((s, p) => s + (Number(p.amount) || 0), 0);

      setStats({
        todayBookings: bookingsRes.count || 0,
        monthRevenue: revenue,
        activeSevas: sevasRes.count || 0,
        upcomingEvents: eventsRes.count || 0,
        pendingIngestions: ingestRes.count || 0,
        totalStaff: staffRes.count || 0,
      });
    } catch (err) {
      console.error('Error fetching admin stats:', err);
    } finally {
      setLoading(false);
    }
  }, [templeId]);

  useEffect(() => { fetchStats(); }, [fetchStats]);

  return { stats, loading, refetch: fetchStats };
}

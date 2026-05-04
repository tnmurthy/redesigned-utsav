'use client';

import React from 'react';
import Link from 'next/link';
import { CalendarCheck, IndianRupee, BookOpen, CalendarDays, Camera, Users, Plus, ArrowRight } from 'lucide-react';
import { useTempleAdmin } from '@/app/hooks/useTempleAdmin';
import { useAdminStats } from '@/app/hooks/useAdminStats';
import StatCard from './components/StatCard';

export default function AdminDashboard() {
  const { activeTempleId, activeTemple } = useTempleAdmin();
  const { stats, loading } = useAdminStats(activeTempleId);

  return (
    <div className="p-6 lg:p-10 max-w-5xl">
      {/* Welcome */}
      <div className="mb-8">
        <h1 className="text-2xl lg:text-3xl font-black text-gray-900 font-outfit">
          Namaskaram 🙏
        </h1>
        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-1">
          {activeTemple?.name || 'Select a temple'} — Today&apos;s Overview
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-10">
        <StatCard icon={<CalendarCheck />} value={loading ? '—' : stats.todayBookings} label="Today's Bookings" accent="maroon" />
        <StatCard icon={<IndianRupee />} value={loading ? '—' : `₹${formatAmount(stats.monthRevenue)}`} label="This Month" accent="green" />
        <StatCard icon={<BookOpen />} value={loading ? '—' : stats.activeSevas} label="Active Sevas" accent="saffron" />
        <StatCard icon={<CalendarDays />} value={loading ? '—' : stats.upcomingEvents} label="Upcoming Events" accent="blue" />
        <StatCard icon={<Camera />} value={loading ? '—' : stats.pendingIngestions} label="Pending Review" accent="purple" />
        <StatCard icon={<Users />} value={loading ? '—' : stats.totalStaff} label="Staff Members" accent="red" />
      </div>

      {/* Quick Actions */}
      <div className="mb-10">
        <h3 className="text-[10px] font-black text-gray-300 uppercase tracking-[0.3em] mb-4 ml-1">Quick Actions</h3>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <QuickAction href="/admin/sevas" icon={<Plus />} label="Add Seva" color="saffron" />
          <QuickAction href="/admin/events/new" icon={<CalendarDays />} label="New Event" color="blue" />
          <QuickAction href="/admin/ingest" icon={<Camera />} label="Upload Schedule" color="purple" />
          <QuickAction href="/admin/bookings" icon={<CalendarCheck />} label="View Bookings" color="maroon" />
        </div>
      </div>

      {/* Recent Activity Placeholder */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-[10px] font-black text-gray-300 uppercase tracking-[0.3em] ml-1">Recent Bookings</h3>
          <Link href="/admin/bookings" className="text-[10px] font-black text-brand-maroon uppercase tracking-wider flex items-center gap-1">
            View All <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
        <RecentBookings templeId={activeTempleId} />
      </div>
    </div>
  );
}

function QuickAction({ href, icon, label, color }: { href: string; icon: React.ReactElement; label: string; color: string }) {
  const colorMap: Record<string, string> = {
    saffron: 'bg-brand-saffron/10 text-brand-saffron hover:bg-brand-saffron/20',
    blue: 'bg-blue-50 text-blue-600 hover:bg-blue-100',
    purple: 'bg-purple-50 text-purple-600 hover:bg-purple-100',
    maroon: 'bg-brand-maroon/5 text-brand-maroon hover:bg-brand-maroon/10',
  };

  return (
    <Link href={href} className={`flex items-center gap-3 p-4 rounded-2xl transition-all active:scale-95 ${colorMap[color] || colorMap.maroon}`}>
      {React.cloneElement(icon as React.ReactElement<any>, { className: 'w-5 h-5' })}
      <span className="text-[10px] font-black uppercase tracking-widest">{label}</span>
    </Link>
  );
}

function RecentBookings({ templeId }: { templeId: string | null }) {
  const [bookings, setBookings] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    if (!templeId) return;
    const { createClient } = require('@/utils/supabase/client');
    const supabase = createClient();
    supabase
      .from('bookings')
      .select('id, status, total_amount, created_at, source_channel, user:user_profiles!bookings_user_id_fkey(full_name), seva:sevas(name)')
      .eq('temple_id', templeId)
      .order('created_at', { ascending: false })
      .limit(5)
      .then(({ data }: any) => { setBookings(data || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, [templeId]);

  if (loading) return <div className="p-8 text-center"><div className="animate-spin rounded-full h-6 w-6 border-b-2 border-brand-maroon mx-auto"></div></div>;
  if (!bookings.length) return <div className="p-8 text-center text-xs font-bold text-gray-300 uppercase tracking-widest">No bookings yet</div>;

  const statusColors: Record<string, string> = {
    CONFIRMED: 'bg-green-100 text-green-700',
    PENDING_PAYMENT: 'bg-yellow-100 text-yellow-700',
    CANCELLED: 'bg-red-100 text-red-600',
    INITIATED: 'bg-blue-100 text-blue-600',
  };

  return (
    <div className="space-y-2">
      {bookings.map((b: any) => (
        <div key={b.id} className="flex items-center justify-between p-4 bg-white rounded-2xl border border-gray-50 shadow-sm">
          <div className="flex-1 min-w-0">
            <p className="text-xs font-black text-gray-800 truncate">{b.user?.full_name || 'Devotee'}</p>
            <p className="text-[10px] font-bold text-gray-400">{b.seva?.name || 'Seva'}</p>
          </div>
          <div className="text-right ml-4">
            <span className={`inline-block px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-wider ${statusColors[b.status] || 'bg-gray-100 text-gray-500'}`}>
              {b.status?.replace('_', ' ')}
            </span>
            <p className="text-[10px] font-black text-gray-600 mt-1">₹{b.total_amount || 0}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

function formatAmount(n: number): string {
  if (n >= 100000) return `${(n / 100000).toFixed(1)}L`;
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return n.toString();
}

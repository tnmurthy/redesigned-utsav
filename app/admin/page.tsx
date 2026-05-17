'use client';

import React from 'react';
import Link from 'next/link';
import { 
  IndianRupee, 
  CalendarDays, 
  Camera, 
  Users, 
  ArrowRight,
  TrendingUp,
  Activity,
  Sparkles,
  Ticket
} from 'lucide-react';
import { useTempleAdmin } from '@/app/hooks/useTempleAdmin';
import { useAdminStats } from '@/app/hooks/useAdminStats';
import { createClient } from '@/utils/supabase/client';

interface RecentBooking {
  id: string;
  status: string;
  total_amount: number | null;
  user?: { full_name?: string | null } | null;
  seva?: { name?: string | null } | null;
}

export default function AdminDashboard() {
  const { activeTempleId, activeTemple } = useTempleAdmin();
  const { stats, loading } = useAdminStats(activeTempleId);

  return (
    <div className="flex flex-col h-full bg-surface-bright overflow-hidden font-sans pb-24">
      
      {/* Top Bar */}
      <header className="px-6 pt-12 pb-6">
        <div className="space-y-1">
          <p className="text-[10px] font-black text-primary uppercase tracking-[0.3em] opacity-60">Suprabhatam, Admin 🕉️</p>
          <h1 className="text-3xl font-serif font-bold text-secondary leading-tight">
            {activeTemple?.name || 'Temple Dashboard'}
          </h1>
          <p className="text-[11px] font-bold text-on-surface-variant/40 flex items-center gap-1.5 uppercase tracking-widest mt-1">
            <Activity className="w-3.5 h-3.5 text-secondary" />
            Live Analytics — {new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
          </p>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto px-6 space-y-10">
        
        {/* Analytics Bento Grid */}
        <section className="grid grid-cols-2 grid-rows-2 gap-4 h-[320px]">
          {/* Revenue (Large) */}
          <div className="col-span-1 row-span-2 p-6 spiritual-gradient rounded-[2.5rem] text-white flex flex-col justify-between shadow-level-2 relative overflow-hidden">
            <div className="relative z-10">
              <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/20 mb-4">
                <IndianRupee className="w-5 h-5" />
              </div>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-60">This Month</p>
              <h2 className="text-3xl font-serif font-bold mt-1">₹{loading ? '—' : formatAmount(stats.monthRevenue)}</h2>
            </div>
            <div className="relative z-10 flex items-center gap-2 text-[10px] font-bold bg-white/10 w-fit px-3 py-1.5 rounded-full border border-white/10">
               <TrendingUp className="w-3.5 h-3.5" />
               +12.4%
            </div>
            <div className="absolute -right-8 -bottom-8 w-32 h-32 bg-white/5 rounded-full blur-2xl"></div>
          </div>

          {/* Today's Bookings */}
          <div className="p-5 bg-white rounded-[2rem] border border-outline/5 shadow-level-1 flex flex-col justify-between group hover:shadow-level-2 transition-all">
             <div className="flex justify-between items-start">
               <div className="w-9 h-9 rounded-xl bg-primary/5 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                 <Ticket className="w-4.5 h-4.5" />
               </div>
               <span className="text-[9px] font-black text-on-surface-variant/20 uppercase tracking-widest">Today</span>
             </div>
             <div>
                <h3 className="text-2xl font-serif font-bold text-secondary">{loading ? '—' : stats.todayBookings}</h3>
                <p className="text-[9px] font-black text-on-surface-variant/40 uppercase tracking-widest">Active Sevas</p>
             </div>
          </div>

          {/* Pending Reviews */}
          <div className="p-5 bg-white rounded-[2rem] border border-outline/5 shadow-level-1 flex flex-col justify-between group hover:shadow-level-2 transition-all">
             <div className="flex justify-between items-start">
               <div className="w-9 h-9 rounded-xl bg-secondary/5 flex items-center justify-center text-secondary group-hover:bg-secondary group-hover:text-white transition-colors">
                 <Camera className="w-4.5 h-4.5" />
               </div>
               <span className="text-[9px] font-black text-on-surface-variant/20 uppercase tracking-widest">Queue</span>
             </div>
             <div>
                <h3 className="text-2xl font-serif font-bold text-secondary">{loading ? '—' : stats.pendingIngestions}</h3>
                <p className="text-[9px] font-black text-on-surface-variant/40 uppercase tracking-widest">OCR Verifications</p>
             </div>
          </div>
        </section>

        {/* Quick Actions Tiles */}
        <section className="space-y-4">
           <h3 className="text-[10px] font-black text-on-surface-variant/30 uppercase tracking-[0.3em] ml-1">Quick Management</h3>
           <div className="grid grid-cols-2 gap-3">
              {[
                { href: '/admin/sevas', icon: Sparkles, label: 'Add Seva', bg: 'bg-primary/5', text: 'text-primary' },
                { href: '/admin/events/new', icon: CalendarDays, label: 'New Event', bg: 'bg-secondary/5', text: 'text-secondary' },
                { href: '/admin/ingest', icon: Camera, label: 'Upload Board', bg: 'bg-primary/5', text: 'text-primary' },
                { href: '/admin/staff', icon: Users, label: 'Staff Hub', bg: 'bg-secondary/5', text: 'text-secondary' },
              ].map((action) => (
                <Link key={action.label} href={action.href} className="flex items-center gap-3 p-4 bg-white rounded-2xl border border-outline/5 hover:shadow-level-1 transition-all active:scale-95 group">
                  <div className={`w-10 h-10 rounded-xl ${action.bg} ${action.text} flex items-center justify-center group-hover:bg-on-surface-variant group-hover:text-white transition-colors`}>
                    <action.icon className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant/80">{action.label}</span>
                </Link>
              ))}
           </div>
        </section>

        {/* Recent Bookings Hub */}
        <section className="space-y-4 pb-12">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-[10px] font-black text-on-surface-variant/30 uppercase tracking-[0.3em]">Recent Bookings</h3>
            <Link href="/admin/bookings" className="text-[10px] font-black text-primary uppercase tracking-widest flex items-center gap-1">
              Hub <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <RecentBookings templeId={activeTempleId} />
        </section>

      </main>
    </div>
  );
}

function RecentBookings({ templeId }: { templeId: string | null }) {
  const [bookings, setBookings] = React.useState<RecentBooking[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    if (!templeId) return;
    const fetchBookings = async () => {
      const supabase = createClient();
      const { data } = await supabase
        .from('bookings')
        .select('id, status, total_amount, created_at, user:user_profiles!bookings_user_id_fkey(full_name), seva:sevas(name)')
        .eq('temple_id', templeId)
        .order('created_at', { ascending: false })
        .limit(5);
      setBookings((data as RecentBooking[]) || []);
      setLoading(false);
    };

    fetchBookings().catch(() => setLoading(false));
  }, [templeId]);

  if (loading) return <div className="p-8 flex justify-center"><div className="w-6 h-6 border-2 border-primary/20 border-t-primary rounded-full animate-spin"></div></div>;
  if (!bookings.length) return (
    <div className="p-12 text-center bg-white rounded-[2rem] border border-dashed border-outline/10">
      <p className="text-[10px] font-black text-on-surface-variant/30 uppercase tracking-widest">No recent applications</p>
    </div>
  );

  const statusColors: Record<string, string> = {
    CONFIRMED: 'bg-green-100 text-green-700',
    PENDING_PAYMENT: 'bg-yellow-100 text-yellow-700',
    CANCELLED: 'bg-red-100 text-red-600',
    INITIATED: 'bg-blue-100 text-blue-600',
  };

  return (
    <div className="space-y-2">
      {bookings.map((b) => (
        <div key={b.id} className="flex items-center justify-between p-4 bg-white rounded-2xl border border-outline/5 shadow-sm active:scale-[0.99] transition-all">
          <div className="flex-1 min-w-0">
            <h5 className="font-serif font-bold text-secondary text-sm truncate">{b.user?.full_name || 'Anonymous Devotee'}</h5>
            <p className="text-[10px] font-bold text-on-surface-variant/40 uppercase tracking-wider">{b.seva?.name || 'Sacred Ritual'}</p>
          </div>
          <div className="text-right ml-4">
            <span className={`inline-block px-2 py-0.5 rounded-lg text-[8px] font-black uppercase tracking-wider ${statusColors[b.status] || 'bg-surface-dim text-on-surface-variant/40'}`}>
              {b.status?.replace('_', ' ')}
            </span>
            <p className="text-[11px] font-black text-primary mt-1">₹{Math.round(b.total_amount || 0)}</p>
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

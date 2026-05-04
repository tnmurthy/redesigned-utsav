'use client';

import React, { useState, useEffect } from 'react';
import { Filter, Search, Download } from 'lucide-react';
import { useTempleAdmin } from '@/app/hooks/useTempleAdmin';
import { createClient } from '@/utils/supabase/client';

interface Booking { id: string; status: string; total_amount: number; source_channel: string; created_at: string; user?: { full_name: string }; seva?: { name: string }; }

const STATUS_COLORS: Record<string, string> = {
  CONFIRMED: 'bg-green-100 text-green-700', PENDING_PAYMENT: 'bg-yellow-100 text-yellow-700',
  CANCELLED: 'bg-red-100 text-red-600', INITIATED: 'bg-blue-100 text-blue-600',
  EXPIRED: 'bg-gray-100 text-gray-500', FAILED: 'bg-red-50 text-red-400',
};
const SOURCE_EMOJI: Record<string, string> = { APP: '📱', WEB: '🌐', COUNTER: '🏪', KIOSK: '🖥️', WHATSAPP: '💬' };

export default function BookingsPage() {
  const { activeTempleId } = useTempleAdmin();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const supabase = createClient();

  useEffect(() => {
    if (!activeTempleId) return;
    setLoading(true);
    let q = supabase.from('bookings')
      .select('id, status, total_amount, source_channel, created_at, user:user_profiles!bookings_user_id_fkey(full_name), seva:sevas(name)')
      .eq('temple_id', activeTempleId)
      .order('created_at', { ascending: false })
      .limit(50);

    if (statusFilter !== 'ALL') q = q.eq('status', statusFilter);
    q.then(({ data }) => { setBookings((data as any) || []); setLoading(false); });
  }, [activeTempleId, statusFilter]);

  const filtered = search ? bookings.filter(b =>
    b.user?.full_name?.toLowerCase().includes(search.toLowerCase()) ||
    b.seva?.name?.toLowerCase().includes(search.toLowerCase())
  ) : bookings;

  return (
    <div className="p-6 lg:p-10 max-w-5xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-black text-gray-900 font-outfit">Bookings</h1>
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">{filtered.length} bookings</p>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col lg:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-300" />
          <input placeholder="Search devotee or seva..." value={search} onChange={e => setSearch(e.target.value)}
            className="w-full pl-11 pr-4 py-3 bg-white rounded-2xl border border-gray-100 shadow-sm text-xs font-bold text-gray-700 placeholder:text-gray-300 outline-none" />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {['ALL', 'CONFIRMED', 'PENDING_PAYMENT', 'CANCELLED', 'INITIATED'].map(s => (
            <button key={s} onClick={() => setStatusFilter(s)}
              className={`px-3 py-2 rounded-xl text-[9px] font-black uppercase tracking-wider whitespace-nowrap transition-all ${
                statusFilter === s ? 'bg-brand-maroon text-white' : 'bg-white text-gray-400 border border-gray-100'}`}>
              {s === 'ALL' ? 'All' : s.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="p-12 text-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-maroon mx-auto"></div></div>
      ) : filtered.length === 0 ? (
        <div className="p-16 text-center"><p className="text-xs font-bold text-gray-300 uppercase tracking-widest">No bookings match your filters</p></div>
      ) : (
        <div className="space-y-2">
          {filtered.map(b => (
            <div key={b.id} className="bg-white rounded-2xl p-4 border border-gray-50 shadow-sm flex items-center gap-4">
              <div className="w-10 h-10 rounded-2xl bg-brand-saffron/10 flex items-center justify-center text-lg flex-shrink-0">
                {SOURCE_EMOJI[b.source_channel] || '📱'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-black text-gray-800 truncate">{b.user?.full_name || 'Devotee'}</p>
                <p className="text-[10px] text-gray-400 font-medium">{b.seva?.name || 'Seva'} · {new Date(b.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</p>
              </div>
              <div className="text-right">
                <span className={`inline-block px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-wider ${STATUS_COLORS[b.status] || 'bg-gray-100 text-gray-500'}`}>
                  {b.status?.replace('_', ' ')}
                </span>
                <p className="text-xs font-black text-gray-700 mt-1">₹{b.total_amount || 0}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

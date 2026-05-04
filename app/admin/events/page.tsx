'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Plus, CalendarDays, Eye, Archive, Filter } from 'lucide-react';
import { useTempleAdmin } from '@/app/hooks/useTempleAdmin';
import { createClient } from '@/utils/supabase/client';

interface Event { id: string; title: string; type: string; description: string; status: string; start_datetime: string; end_datetime: string; max_capacity_default: number; }

const TYPE_EMOJI: Record<string, string> = { FESTIVAL: '🎆', DAILY_SEVA: '🪔', HOMAM: '🔥', ANNADANAM: '🍚', LECTURE: '📖', ECLIPSE_SPECIAL: '🌑', OTHER: '📋' };
const STATUS_COLORS: Record<string, string> = { DRAFT: 'bg-yellow-100 text-yellow-700', PUBLISHED: 'bg-green-100 text-green-700', ARCHIVED: 'bg-gray-100 text-gray-500' };

export default function EventsPage() {
  const { activeTempleId } = useTempleAdmin();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');
  const supabase = createClient();

  useEffect(() => {
    if (!activeTempleId) return;
    supabase.from('events').select('*').eq('temple_id', activeTempleId).order('start_datetime', { ascending: false })
      .then(({ data }) => { setEvents(data || []); setLoading(false); });
  }, [activeTempleId]);

  const toggleStatus = async (event: Event, newStatus: string) => {
    await supabase.from('events').update({ status: newStatus }).eq('id', event.id);
    setEvents(events.map(e => e.id === event.id ? { ...e, status: newStatus } : e));
  };

  const filtered = filter === 'ALL' ? events : events.filter(e => e.type === filter);

  return (
    <div className="p-6 lg:p-10 max-w-5xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-black text-gray-900 font-outfit">Events & Festivals</h1>
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">{events.length} events</p>
        </div>
        <Link href="/admin/events/new"
          className="flex items-center gap-2 px-5 py-3 bg-brand-maroon text-white rounded-2xl font-black text-[10px] uppercase tracking-wider shadow-lg shadow-brand-maroon/20 active:scale-95 transition-all">
          <Plus className="w-4 h-4" /> New Event
        </Link>
      </div>

      {/* Filters */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
        {['ALL', 'FESTIVAL', 'DAILY_SEVA', 'HOMAM', 'ANNADANAM', 'LECTURE'].map(t => (
          <button key={t} onClick={() => setFilter(t)}
            className={`px-4 py-2 rounded-full text-[9px] font-black uppercase tracking-wider whitespace-nowrap transition-all ${
              filter === t ? 'bg-brand-maroon text-white' : 'bg-white text-gray-400 border border-gray-100'}`}>
            {t === 'ALL' ? '📋 All' : `${TYPE_EMOJI[t] || '📋'} ${t.replace('_', ' ')}`}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="p-12 text-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-maroon mx-auto"></div></div>
      ) : filtered.length === 0 ? (
        <div className="p-16 text-center"><p className="text-xs font-bold text-gray-300 uppercase tracking-widest">No events found</p></div>
      ) : (
        <div className="space-y-3">
          {filtered.map(event => (
            <div key={event.id} className="bg-white rounded-2xl p-5 border border-gray-50 shadow-sm">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center text-xl flex-shrink-0">
                  {TYPE_EMOJI[event.type] || '📋'}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="text-sm font-black text-gray-900 font-outfit truncate">{event.title}</h3>
                    <span className={`px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-wider ${STATUS_COLORS[event.status] || ''}`}>{event.status}</span>
                  </div>
                  <p className="text-[10px] text-gray-400 font-medium truncate">{event.description}</p>
                  <div className="flex items-center gap-4 mt-2">
                    <span className="text-[10px] font-bold text-gray-500">
                      📅 {new Date(event.start_datetime).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </span>
                    <span className="text-[10px] font-bold text-gray-500">
                      👥 {event.max_capacity_default} capacity
                    </span>
                    <span className="text-[10px] font-bold text-gray-400 uppercase">{event.type.replace('_', ' ')}</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  {event.status === 'DRAFT' && (
                    <button onClick={() => toggleStatus(event, 'PUBLISHED')} className="p-2.5 rounded-xl bg-green-50 text-green-500 hover:text-green-700 transition-colors" title="Publish">
                      <Eye className="w-4 h-4" />
                    </button>
                  )}
                  {event.status === 'PUBLISHED' && (
                    <button onClick={() => toggleStatus(event, 'ARCHIVED')} className="p-2.5 rounded-xl bg-gray-50 text-gray-400 hover:text-gray-600 transition-colors" title="Archive">
                      <Archive className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

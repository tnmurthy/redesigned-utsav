'use client';

import React, { useState } from 'react';
import { ChevronLeft, Save } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTempleAdmin } from '@/app/hooks/useTempleAdmin';
import { createClient } from '@/utils/supabase/client';

const EVENT_TYPES = [
  { value: 'FESTIVAL', label: '🎆 Festival', },
  { value: 'DAILY_SEVA', label: '🪔 Daily Seva' },
  { value: 'HOMAM', label: '🔥 Homam' },
  { value: 'ANNADANAM', label: '🍚 Annadanam' },
  { value: 'LECTURE', label: '📖 Pravachanam' },
  { value: 'ECLIPSE_SPECIAL', label: '🌑 Eclipse Special' },
  { value: 'OTHER', label: '📋 Other' },
];

export default function NewEventPage() {
  const { activeTempleId } = useTempleAdmin();
  const router = useRouter();
  const supabase = createClient();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    title: '', event_type: 'FESTIVAL', description: '',
    start_datetime: '', end_datetime: '',
    max_capacity_default: 100, status: 'DRAFT',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTempleId) return;
    setLoading(true);
    try {
      const { error } = await supabase.from('events').insert({ ...form, temple_id: activeTempleId });
      if (error) throw error;
      router.push('/admin/events');
    } catch (err: any) {
      alert('Error: ' + err.message);
    } finally { setLoading(false); }
  };

  return (
    <div className="p-6 lg:p-10 max-w-2xl">
      <div className="flex items-center gap-4 mb-8">
        <Link href="/admin/events" className="p-2 rounded-xl bg-gray-50 text-gray-400"><ChevronLeft className="w-5 h-5" /></Link>
        <div>
          <h1 className="text-2xl font-black text-gray-900 font-outfit">New Event</h1>
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">Create a festival, seva, or special event</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        <section>
          <SectionLabel label="Event Details" />
          <div className="space-y-4">
            <input placeholder="Event Title" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required
              className="w-full p-5 bg-white rounded-3xl border border-gray-100 shadow-sm text-sm font-bold text-gray-700 placeholder:text-gray-300 outline-none focus:border-brand-saffron" />
            <textarea placeholder="Description" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows={3}
              className="w-full p-5 bg-white rounded-3xl border border-gray-100 shadow-sm text-sm font-bold text-gray-700 placeholder:text-gray-300 outline-none focus:border-brand-saffron resize-none" />
          </div>
        </section>

        <section>
          <SectionLabel label="Event Type" />
          <div className="flex flex-wrap gap-2">
            {EVENT_TYPES.map(t => (
              <button key={t.value} type="button" onClick={() => setForm({ ...form, event_type: t.value })}
                className={`px-4 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-wider transition-all ${
                  form.event_type === t.value ? 'bg-brand-maroon text-white shadow-lg' : 'bg-white text-gray-400 border border-gray-100'}`}>
                {t.label}
              </button>
            ))}
          </div>
        </section>

        <section>
          <SectionLabel label="Schedule" />
          <div className="grid grid-cols-2 gap-4">
            <div><label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-4">Start</label>
              <input type="datetime-local" value={form.start_datetime} onChange={e => setForm({ ...form, start_datetime: e.target.value })} required
                className="w-full p-4 bg-white rounded-2xl border border-gray-100 shadow-sm text-sm font-bold text-gray-700 outline-none mt-1" /></div>
            <div><label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-4">End</label>
              <input type="datetime-local" value={form.end_datetime} onChange={e => setForm({ ...form, end_datetime: e.target.value })} required
                className="w-full p-4 bg-white rounded-2xl border border-gray-100 shadow-sm text-sm font-bold text-gray-700 outline-none mt-1" /></div>
          </div>
        </section>

        <section>
          <SectionLabel label="Capacity & Status" />
          <div className="grid grid-cols-2 gap-4">
            <div><label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-4">Max Capacity</label>
              <input type="number" value={form.max_capacity_default} onChange={e => setForm({ ...form, max_capacity_default: Number(e.target.value) })}
                className="w-full p-4 bg-white rounded-2xl border border-gray-100 shadow-sm text-sm font-bold text-gray-700 outline-none mt-1" /></div>
            <div><label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-4">Status</label>
              <div className="flex gap-2 mt-1">
                {['DRAFT', 'PUBLISHED'].map(s => (
                  <button key={s} type="button" onClick={() => setForm({ ...form, status: s })}
                    className={`flex-1 py-3 rounded-2xl text-[10px] font-black uppercase tracking-wider ${
                      form.status === s ? (s === 'PUBLISHED' ? 'bg-green-500 text-white' : 'bg-yellow-400 text-white') : 'bg-gray-50 text-gray-400 border border-gray-100'}`}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        <button type="submit" disabled={loading}
          className="w-full py-5 bg-brand-maroon text-white rounded-3xl font-black text-sm uppercase tracking-[0.2em] shadow-xl shadow-brand-maroon/20 active:scale-[0.98] transition-all disabled:opacity-50 flex items-center justify-center gap-3">
          {loading ? <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div> : <><Save className="w-5 h-5" /> Create Event</>}
        </button>
      </form>
    </div>
  );
}

function SectionLabel({ label }: { label: string }) {
  return <div className="flex items-center gap-2 mb-4 ml-2"><div className="w-1.5 h-1.5 rounded-full bg-brand-saffron"></div><h4 className="text-[10px] font-black text-gray-300 uppercase tracking-[0.3em]">{label}</h4></div>;
}

'use client';

import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, IndianRupee, Check, X } from 'lucide-react';
import { useTempleAdmin } from '@/app/hooks/useTempleAdmin';
import { createClient } from '@/utils/supabase/client';

interface Seva { id: string; name: string; description: string; default_price: number; requires_gotra: boolean; requires_nakshatra: boolean; prasad_included: boolean; is_online_available: boolean; is_counter_available: boolean; max_attendees_per_booking: number; }

export default function SevasPage() {
  const { activeTempleId } = useTempleAdmin();
  const [sevas, setSevas] = useState<Seva[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Seva | null>(null);
  const [showForm, setShowForm] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    if (!activeTempleId) return;
    supabase.from('sevas').select('*').eq('temple_id', activeTempleId).order('name')
      .then(({ data }) => { setSevas(data || []); setLoading(false); });
  }, [activeTempleId]);

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this seva?')) return;
    await supabase.from('sevas').delete().eq('id', id);
    setSevas(sevas.filter(s => s.id !== id));
  };

  const handleSave = async (seva: Partial<Seva>) => {
    if (editing) {
      const { data } = await supabase.from('sevas').update(seva).eq('id', editing.id).select().single();
      if (data) setSevas(sevas.map(s => s.id === data.id ? data : s));
    } else {
      const { data } = await supabase.from('sevas').insert({ ...seva, temple_id: activeTempleId }).select().single();
      if (data) setSevas([...sevas, data]);
    }
    setEditing(null); setShowForm(false);
  };

  return (
    <div className="p-6 lg:p-10 max-w-5xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-black text-gray-900 font-outfit">Seva Catalog</h1>
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">{sevas.length} sevas configured</p>
        </div>
        <button onClick={() => { setEditing(null); setShowForm(true); }}
          className="flex items-center gap-2 px-5 py-3 bg-brand-maroon text-white rounded-2xl font-black text-[10px] uppercase tracking-wider shadow-lg shadow-brand-maroon/20 active:scale-95 transition-all">
          <Plus className="w-4 h-4" /> Add Seva
        </button>
      </div>

      {(showForm || editing) && (
        <SevaForm seva={editing} onSave={handleSave} onCancel={() => { setEditing(null); setShowForm(false); }} />
      )}

      {loading ? (
        <div className="p-12 text-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-maroon mx-auto"></div></div>
      ) : sevas.length === 0 ? (
        <div className="p-16 text-center"><p className="text-xs font-bold text-gray-300 uppercase tracking-widest">No sevas yet. Add your first seva above.</p></div>
      ) : (
        <div className="space-y-3">
          {sevas.map(seva => (
            <div key={seva.id} className="bg-white rounded-2xl p-5 border border-gray-50 shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-brand-saffron/10 flex items-center justify-center text-xl flex-shrink-0">🙏</div>
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-black text-gray-900 font-outfit">{seva.name}</h3>
                <p className="text-[10px] text-gray-400 font-medium truncate">{seva.description || 'No description'}</p>
                <div className="flex gap-2 mt-2">
                  <Badge label={`₹${seva.default_price}`} active />
                  {seva.prasad_included && <Badge label="Prasad" />}
                  {seva.requires_gotra && <Badge label="Gotra" />}
                  {seva.is_online_available && <Badge label="Online" />}
                </div>
              </div>
              <div className="flex gap-2">
                <button onClick={() => { setEditing(seva); setShowForm(true); }} className="p-2.5 rounded-xl bg-gray-50 text-gray-400 hover:text-brand-maroon transition-colors"><Edit2 className="w-4 h-4" /></button>
                <button onClick={() => handleDelete(seva.id)} className="p-2.5 rounded-xl bg-red-50 text-red-400 hover:text-red-600 transition-colors"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Badge({ label, active }: { label: string; active?: boolean }) {
  return <span className={`px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-wider ${active ? 'bg-brand-maroon/10 text-brand-maroon' : 'bg-gray-100 text-gray-500'}`}>{label}</span>;
}

function SevaForm({ seva, onSave, onCancel }: { seva: Seva | null; onSave: (s: Partial<Seva>) => void; onCancel: () => void }) {
  const [form, setForm] = useState({
    name: seva?.name || '', description: seva?.description || '', default_price: seva?.default_price || 0,
    requires_gotra: seva?.requires_gotra || false, requires_nakshatra: seva?.requires_nakshatra || false,
    prasad_included: seva?.prasad_included || false, is_online_available: seva?.is_online_available ?? true,
    is_counter_available: seva?.is_counter_available ?? true, max_attendees_per_booking: seva?.max_attendees_per_booking || 10,
  });

  return (
    <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-lg mb-8">
      <h3 className="text-sm font-black text-gray-900 font-outfit mb-6">{seva ? 'Edit Seva' : 'New Seva'}</h3>
      <div className="space-y-4">
        <input placeholder="Seva Name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
          className="w-full p-4 bg-gray-50 rounded-2xl border-none text-sm font-bold text-gray-700 placeholder:text-gray-300 outline-none focus:ring-2 focus:ring-brand-saffron/30" />
        <textarea placeholder="Description" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows={2}
          className="w-full p-4 bg-gray-50 rounded-2xl border-none text-sm font-bold text-gray-700 placeholder:text-gray-300 outline-none focus:ring-2 focus:ring-brand-saffron/30 resize-none" />
        <div className="grid grid-cols-2 gap-4">
          <div><label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-2">Price (₹)</label>
            <input type="number" value={form.default_price} onChange={e => setForm({ ...form, default_price: Number(e.target.value) })}
              className="w-full p-4 bg-gray-50 rounded-2xl border-none text-sm font-bold text-gray-700 outline-none mt-1" /></div>
          <div><label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-2">Max Attendees</label>
            <input type="number" value={form.max_attendees_per_booking} onChange={e => setForm({ ...form, max_attendees_per_booking: Number(e.target.value) })}
              className="w-full p-4 bg-gray-50 rounded-2xl border-none text-sm font-bold text-gray-700 outline-none mt-1" /></div>
        </div>
        <div className="flex flex-wrap gap-3">
          {[
            { key: 'prasad_included', label: '🥥 Prasad' }, { key: 'requires_gotra', label: '🙏 Requires Gotra' },
            { key: 'is_online_available', label: '🌐 Online' }, { key: 'is_counter_available', label: '🏪 Counter' },
          ].map(t => (
            <button key={t.key} type="button" onClick={() => setForm({ ...form, [t.key]: !(form as any)[t.key] })}
              className={`px-4 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-wider transition-all ${(form as any)[t.key] ? 'bg-brand-maroon text-white' : 'bg-gray-50 text-gray-400 border border-gray-100'}`}>
              {t.label}
            </button>
          ))}
        </div>
        <div className="flex gap-3 pt-2">
          <button onClick={() => onSave(form)} className="flex-1 py-4 bg-brand-maroon text-white rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-lg active:scale-95 transition-all flex items-center justify-center gap-2">
            <Check className="w-4 h-4" /> Save
          </button>
          <button onClick={onCancel} className="px-6 py-4 bg-gray-100 text-gray-500 rounded-2xl font-black text-[10px] uppercase tracking-widest active:scale-95 transition-all">
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

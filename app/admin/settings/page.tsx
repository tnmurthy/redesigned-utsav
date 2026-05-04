'use client';

import React, { useState, useEffect } from 'react';
import { Save, Globe, Phone, MessageCircle, Calendar, Percent } from 'lucide-react';
import { useTempleAdmin } from '@/app/hooks/useTempleAdmin';
import { createClient } from '@/utils/supabase/client';

export default function SettingsPage() {
  const { activeTempleId, activeTemple, isOwner, isManager } = useTempleAdmin();
  const [settings, setSettings] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const supabase = createClient();

  useEffect(() => {
    if (!activeTempleId) return;
    supabase.from('temple_settings').select('*').eq('temple_id', activeTempleId).single()
      .then(({ data }) => { setSettings(data || { temple_id: activeTempleId }); setLoading(false); });
  }, [activeTempleId]);

  const handleSave = async () => {
    setSaving(true); setMsg('');
    try {
      const { booking_lead_days, max_future_days, offline_quota_percent, temple_url, social_links, whatsapp_number } = settings;
      const payload = { booking_lead_days, max_future_days, offline_quota_percent, temple_url, social_links, whatsapp_number };
      
      if (settings.id) {
        await supabase.from('temple_settings').update(payload).eq('id', settings.id);
      } else {
        await supabase.from('temple_settings').insert({ ...payload, temple_id: activeTempleId });
      }
      setMsg('Settings saved! ✅');
    } catch (err: any) { setMsg('Error: ' + err.message); }
    finally { setSaving(false); setTimeout(() => setMsg(''), 3000); }
  };

  if (loading) return <div className="p-12 text-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-maroon mx-auto"></div></div>;

  return (
    <div className="p-6 lg:p-10 max-w-2xl">
      <div className="mb-8">
        <h1 className="text-2xl font-black text-gray-900 font-outfit">Temple Settings</h1>
        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">{activeTemple?.name}</p>
      </div>

      {/* Temple Info (read-only) */}
      <Section label="Temple Info">
        <div className="bg-brand-maroon/5 rounded-2xl p-5 mb-6">
          <p className="text-sm font-black text-gray-900 font-outfit">{activeTemple?.name}</p>
          <p className="text-xs text-gray-500 font-medium mt-1">📍 {activeTemple?.city}</p>
          <p className="text-xs text-gray-500 font-medium">🙏 {activeTemple?.primary_deity}</p>
          <p className="text-[9px] text-gray-400 font-bold mt-2">Contact platform admin to update temple details.</p>
        </div>
      </Section>

      {/* Booking Settings */}
      <Section label="Booking Configuration">
        <div className="space-y-4">
          <SettingRow icon={<Calendar />} label="Booking Lead Days" sub="Days before slot that booking opens">
            <input type="number" value={settings?.booking_lead_days || 1} onChange={e => setSettings({ ...settings, booking_lead_days: Number(e.target.value) })}
              className="w-20 p-3 bg-gray-50 rounded-xl text-sm font-bold text-gray-700 text-center outline-none" />
          </SettingRow>
          <SettingRow icon={<Calendar />} label="Max Future Days" sub="How far ahead devotees can book">
            <input type="number" value={settings?.max_future_days || 90} onChange={e => setSettings({ ...settings, max_future_days: Number(e.target.value) })}
              className="w-20 p-3 bg-gray-50 rounded-xl text-sm font-bold text-gray-700 text-center outline-none" />
          </SettingRow>
          <SettingRow icon={<Percent />} label="Offline Quota" sub="% of slots reserved for counter booking">
            <input type="number" value={settings?.offline_quota_percent || 20} onChange={e => setSettings({ ...settings, offline_quota_percent: Number(e.target.value) })}
              className="w-20 p-3 bg-gray-50 rounded-xl text-sm font-bold text-gray-700 text-center outline-none" />
          </SettingRow>
        </div>
      </Section>

      {/* Contact */}
      <Section label="Contact & Social">
        <div className="space-y-4">
          <div><label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-4">WhatsApp Number</label>
            <div className="flex items-center gap-2 mt-1"><MessageCircle className="w-4 h-4 text-green-500 ml-4" />
              <input value={settings?.whatsapp_number || ''} onChange={e => setSettings({ ...settings, whatsapp_number: e.target.value })} placeholder="+91..."
                className="flex-1 p-3 bg-gray-50 rounded-xl text-sm font-bold text-gray-700 placeholder:text-gray-300 outline-none" /></div></div>
          <div><label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-4">Temple Website</label>
            <div className="flex items-center gap-2 mt-1"><Globe className="w-4 h-4 text-blue-500 ml-4" />
              <input value={settings?.temple_url || ''} onChange={e => setSettings({ ...settings, temple_url: e.target.value })} placeholder="https://..."
                className="flex-1 p-3 bg-gray-50 rounded-xl text-sm font-bold text-gray-700 placeholder:text-gray-300 outline-none" /></div></div>
        </div>
      </Section>

      {msg && <div className="text-center text-xs font-black text-green-600 mb-4 uppercase tracking-wider">{msg}</div>}

      <button onClick={handleSave} disabled={saving}
        className="w-full py-5 bg-brand-maroon text-white rounded-3xl font-black text-sm uppercase tracking-[0.2em] shadow-xl shadow-brand-maroon/20 active:scale-[0.98] transition-all disabled:opacity-50 flex items-center justify-center gap-3 mb-16">
        {saving ? <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div> : <><Save className="w-5 h-5" /> Save Settings</>}
      </button>
    </div>
  );
}

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return <section className="mb-8"><div className="flex items-center gap-2 mb-4 ml-2"><div className="w-1.5 h-1.5 rounded-full bg-brand-saffron"></div>
    <h4 className="text-[10px] font-black text-gray-300 uppercase tracking-[0.3em]">{label}</h4></div>{children}</section>;
}

function SettingRow({ icon, label, sub, children }: { icon: React.ReactElement; label: string; sub: string; children: React.ReactNode }) {
  return <div className="flex items-center justify-between p-4 bg-white rounded-2xl border border-gray-50 shadow-sm">
    <div className="flex items-center gap-3"><div className="p-2 rounded-xl bg-gray-50 text-gray-400">{React.cloneElement(icon as React.ReactElement<any>, { className: 'w-4 h-4' })}</div>
      <div><p className="text-xs font-black text-gray-700">{label}</p><p className="text-[10px] text-gray-400 font-medium">{sub}</p></div></div>
    {children}</div>;
}

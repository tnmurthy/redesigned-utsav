'use client';

import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, MessageCircle, Mail, Smartphone, Bell, Save, X } from 'lucide-react';
import { useTempleAdmin } from '@/app/hooks/useTempleAdmin';
import { createClient } from '@/utils/supabase/client';

interface Template { id: string; channel: string; key: string; language: string; subject: string; body: string; }

const CHANNEL_EMOJI: Record<string, string> = { WHATSAPP: '💬', SMS: '📱', EMAIL: '📧', PUSH: '🔔' };
const KEY_OPTIONS = ['BOOKING_CONFIRMATION', 'REMINDER_24H', 'REMINDER_1H', 'THANK_YOU', 'DONATION_RECEIPT', 'EVENT_REMINDER', 'WELCOME'];

export default function NotificationTemplatesPage() {
  const { activeTempleId } = useTempleAdmin();
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Template | null>(null);
  const [showForm, setShowForm] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    if (!activeTempleId) return;
    supabase.from('notification_templates').select('*')
      .or(`temple_id.eq.${activeTempleId},temple_id.is.null`)
      .order('channel').order('key')
      .then(({ data }) => { setTemplates(data || []); setLoading(false); });
  }, [activeTempleId]);

  const handleSave = async (t: Partial<Template>) => {
    if (editing) {
      const { data } = await supabase.from('notification_templates').update(t).eq('id', editing.id).select().single();
      if (data) setTemplates(templates.map(x => x.id === data.id ? data : x));
    } else {
      const { data } = await supabase.from('notification_templates').insert({ ...t, temple_id: activeTempleId }).select().single();
      if (data) setTemplates([...templates, data]);
    }
    setEditing(null); setShowForm(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this template?')) return;
    await supabase.from('notification_templates').delete().eq('id', id);
    setTemplates(templates.filter(t => t.id !== id));
  };

  return (
    <div className="p-6 lg:p-10 max-w-4xl">
      <div className="flex items-center justify-between mb-8">
        <div><h1 className="text-2xl font-black text-gray-900 font-outfit">Notification Templates</h1>
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">{templates.length} templates</p></div>
        <button onClick={() => { setEditing(null); setShowForm(true); }}
          className="flex items-center gap-2 px-5 py-3 bg-brand-maroon text-white rounded-2xl font-black text-[10px] uppercase tracking-wider shadow-lg">
          <Plus className="w-4 h-4" /> New Template
        </button>
      </div>

      {(showForm || editing) && (
        <TemplateForm template={editing} onSave={handleSave} onCancel={() => { setEditing(null); setShowForm(false); }} />
      )}

      {loading ? <div className="p-12 text-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-maroon mx-auto"></div></div> :
        templates.length === 0 ? <div className="p-16 text-center"><p className="text-xs font-bold text-gray-300 uppercase tracking-widest">No templates yet</p></div> :
        <div className="space-y-3">
          {templates.map(t => (
            <div key={t.id} className="bg-white rounded-2xl p-5 border border-gray-50 shadow-sm">
              <div className="flex items-start gap-4">
                <div className="text-2xl">{CHANNEL_EMOJI[t.channel] || '📋'}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[9px] font-black text-brand-maroon uppercase tracking-wider bg-brand-maroon/10 px-2 py-0.5 rounded-full">{t.channel}</span>
                    <span className="text-[9px] font-black text-gray-400 uppercase tracking-wider">{t.key?.replace(/_/g, ' ')}</span>
                    <span className="text-[9px] font-bold text-gray-300 uppercase">{t.language}</span>
                  </div>
                  {t.subject && <p className="text-xs font-black text-gray-800 mb-1">{t.subject}</p>}
                  <p className="text-[10px] text-gray-500 font-medium leading-relaxed line-clamp-2">{t.body}</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => { setEditing(t); setShowForm(true); }} className="p-2 rounded-xl bg-gray-50 text-gray-400"><Edit2 className="w-4 h-4" /></button>
                  <button onClick={() => handleDelete(t.id)} className="p-2 rounded-xl bg-red-50 text-red-400"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      }
    </div>
  );
}

function TemplateForm({ template, onSave, onCancel }: { template: Template | null; onSave: (t: Partial<Template>) => void; onCancel: () => void }) {
  const [form, setForm] = useState({
    channel: template?.channel || 'WHATSAPP', key: template?.key || 'BOOKING_CONFIRMATION',
    language: template?.language || 'en', subject: template?.subject || '', body: template?.body || '',
  });

  return (
    <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-lg mb-8">
      <h3 className="text-sm font-black text-gray-900 font-outfit mb-4">{template ? 'Edit Template' : 'New Template'}</h3>
      <div className="space-y-4">
        <div className="flex gap-2">
          {['WHATSAPP', 'SMS', 'EMAIL', 'PUSH'].map(c => (
            <button key={c} onClick={() => setForm({ ...form, channel: c })}
              className={`flex-1 py-3 rounded-2xl text-[10px] font-black uppercase tracking-wider ${form.channel === c ? 'bg-brand-maroon text-white' : 'bg-gray-50 text-gray-400'}`}>
              {CHANNEL_EMOJI[c]} {c}
            </button>
          ))}
        </div>
        <select value={form.key} onChange={e => setForm({ ...form, key: e.target.value })}
          className="w-full p-4 bg-gray-50 rounded-2xl text-sm font-bold text-gray-700 outline-none">
          {KEY_OPTIONS.map(k => <option key={k} value={k}>{k.replace(/_/g, ' ')}</option>)}
        </select>
        <div className="grid grid-cols-2 gap-4">
          <input placeholder="Language (en, te, hi)" value={form.language} onChange={e => setForm({ ...form, language: e.target.value })}
            className="p-4 bg-gray-50 rounded-2xl text-sm font-bold text-gray-700 placeholder:text-gray-300 outline-none" />
          <input placeholder="Subject" value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })}
            className="p-4 bg-gray-50 rounded-2xl text-sm font-bold text-gray-700 placeholder:text-gray-300 outline-none" />
        </div>
        <div>
          <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-2 mb-1 block">Message Body</label>
          <p className="text-[9px] text-gray-300 font-bold ml-2 mb-2">Use {'{{name}}'}, {'{{seva}}'}, {'{{date}}'}, {'{{amount}}'} as placeholders</p>
          <textarea value={form.body} onChange={e => setForm({ ...form, body: e.target.value })} rows={4} placeholder="Namaskaram {{name}}! Your {{seva}} booking is confirmed for {{date}}."
            className="w-full p-4 bg-gray-50 rounded-2xl text-sm font-bold text-gray-700 placeholder:text-gray-300 outline-none resize-none" />
        </div>
        <div className="flex gap-3">
          <button onClick={() => onSave(form)} className="flex-1 py-4 bg-brand-maroon text-white rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-2">
            <Save className="w-4 h-4" /> Save
          </button>
          <button onClick={onCancel} className="px-6 py-4 bg-gray-100 text-gray-500 rounded-2xl font-black text-[10px] uppercase tracking-widest">Cancel</button>
        </div>
      </div>
    </div>
  );
}

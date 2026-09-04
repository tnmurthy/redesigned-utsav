'use client';

import React from 'react';
import { ChevronLeft, MessageCircle, Mail, Bell, Smartphone, CalendarClock, Sparkles, Receipt } from 'lucide-react';
import Link from 'next/link';
import { useNotificationPrefs } from '@/app/hooks/useNotificationPrefs';

export default function NotificationsPage() {
  const { prefs, loading, updatePref } = useNotificationPrefs();

  if (loading) {
    return (
      <div className="flex flex-col h-full bg-[#FDFCFB] items-center justify-center">
        <div className="w-10 h-10 rounded-full border-4 border-brand-maroon/20 border-t-brand-maroon animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-surface relative overflow-hidden font-sans">
      
      <header className="px-6 pt-12 pb-6 flex items-center justify-between bg-surface/80 backdrop-blur-md sticky top-0 z-20">
        <Link href="/profile" className="p-2 rounded-xl bg-surface-dim text-on-surface-variant/40">
           <ChevronLeft className="w-5 h-5" />
        </Link>
        <h2 className="font-serif font-bold text-on-surface text-lg">Notifications</h2>
        <div className="w-10"></div>
      </header>

      <main className="flex-1 overflow-y-auto px-6 pt-4 pb-28">
        
        {/* Channels */}
        <section className="mb-10">
          <div className="flex items-center gap-2 mb-6 ml-2">
            <div className="w-1.5 h-1.5 rounded-full bg-primary"></div>
            <h4 className="text-[10px] font-bold text-on-surface-variant/40 uppercase tracking-[0.25em]">Channels</h4>
          </div>
          <p className="text-[11px] text-on-surface-variant font-semibold mb-6 ml-2 leading-relaxed">
            Choose how you receive updates from TempleUtsav and your favourite temples.
          </p>
          
          <div className="space-y-3">
            <ToggleItem
              icon={<MessageCircle className="w-5 h-5" />}
              label="WhatsApp"
              sublabel="Booking confirmations & reminders"
              enabled={prefs?.whatsapp_enabled ?? true}
              onChange={(val) => updatePref('whatsapp_enabled', val)}
              accent="green"
            />
            <ToggleItem
              icon={<Smartphone className="w-5 h-5" />}
              label="SMS"
              sublabel="OTP and critical alerts"
              enabled={prefs?.sms_enabled ?? true}
              onChange={(val) => updatePref('sms_enabled', val)}
              accent="blue"
            />
            <ToggleItem
              icon={<Mail className="w-5 h-5" />}
              label="Email"
              sublabel="Receipts and monthly summaries"
              enabled={prefs?.email_enabled ?? false}
              onChange={(val) => updatePref('email_enabled', val)}
              accent="purple"
            />
            <ToggleItem
              icon={<Bell className="w-5 h-5" />}
              label="Push Notifications"
              sublabel="Real-time alerts on your device"
              enabled={prefs?.push_enabled ?? true}
              onChange={(val) => updatePref('push_enabled', val)}
              accent="orange"
            />
          </div>
        </section>

        {/* Categories */}
        <section>
          <div className="flex items-center gap-2 mb-6 ml-2">
            <div className="w-1.5 h-1.5 rounded-full bg-secondary"></div>
            <h4 className="text-[10px] font-bold text-on-surface-variant/40 uppercase tracking-[0.25em]">Categories</h4>
          </div>
          <p className="text-[11px] text-on-surface-variant font-semibold mb-6 ml-2 leading-relaxed">
            Select what kind of notifications you want to receive.
          </p>
          
          <div className="space-y-3">
            <ToggleItem
              icon={<CalendarClock className="w-5 h-5" />}
              label="Booking Reminders"
              sublabel="24-hour & 1-hour reminders before your seva"
              enabled={prefs?.booking_reminders ?? true}
              onChange={(val) => updatePref('booking_reminders', val)}
              accent="saffron"
            />
            <ToggleItem
              icon={<Sparkles className="w-5 h-5" />}
              label="Festival Alerts"
              sublabel="Upcoming utsavs and special events at your temples"
              enabled={prefs?.festival_alerts ?? true}
              onChange={(val) => updatePref('festival_alerts', val)}
              accent="maroon"
            />
            <ToggleItem
              icon={<Receipt className="w-5 h-5" />}
              label="Donation Receipts"
              sublabel="Digital receipts for your contributions"
              enabled={prefs?.donation_receipts ?? true}
              onChange={(val) => updatePref('donation_receipts', val)}
              accent="gold"
            />
          </div>
        </section>

      </main>
    </div>
  );
}

function ToggleItem({ 
  icon, label, sublabel, enabled, onChange, accent 
}: { 
  icon: React.ReactElement; 
  label: string; 
  sublabel: string; 
  enabled: boolean; 
  onChange: (val: boolean) => void;
  accent: string;
}) {
  const accentColors: Record<string, { bg: string; icon: string; emoji: string }> = {
    green:   { bg: 'bg-green-50',          icon: 'text-green-500',      emoji: '🥥' },
    blue:    { bg: 'bg-blue-50',           icon: 'text-blue-500',       emoji: '🪷' },
    purple:  { bg: 'bg-purple-50',         icon: 'text-purple-500',     emoji: '🪔' },
    orange:  { bg: 'bg-orange-50',         icon: 'text-orange-500',     emoji: '🔔' },
    saffron: { bg: 'bg-brand-saffron/10',  icon: 'text-brand-saffron',  emoji: '🕉️' },
    maroon:  { bg: 'bg-brand-maroon/10',   icon: 'text-brand-maroon',   emoji: '🙏' },
    gold:    { bg: 'bg-yellow-50',         icon: 'text-yellow-600',     emoji: '🌼' },
  };

  const colors = accentColors[accent] || accentColors.orange;

  return (
    <div className="flex items-center justify-between p-4 bg-white rounded-3xl shadow-sm border border-gray-50">
      <div className="flex items-center gap-4">
        <div className={`p-2.5 rounded-2xl ${colors.bg} ${colors.icon}`}>
          {icon}
        </div>
        <div>
          <span className="block font-black text-gray-700 text-xs uppercase tracking-widest">{label}</span>
          <span className="block text-[10px] text-gray-400 font-medium mt-0.5">{sublabel}</span>
        </div>
      </div>
      
      <button
        onClick={() => onChange(!enabled)}
        className={`relative w-14 h-8 rounded-full transition-all duration-300 ${
          enabled ? colors.bg : 'bg-gray-100'
        }`}
      >
        <div className={`
          absolute top-0.5 w-7 h-7 rounded-full flex items-center justify-center
          transition-all duration-300 ease-out
          ${enabled 
            ? 'right-0.5 scale-110' 
            : 'left-0.5 scale-90 grayscale opacity-40'
          }
        `}>
          <span className="text-base leading-none select-none">{colors.emoji}</span>
        </div>
      </button>
    </div>
  );
}

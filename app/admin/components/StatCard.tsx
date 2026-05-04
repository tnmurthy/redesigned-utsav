'use client';

import React from 'react';

interface StatCardProps {
  icon: React.ReactElement;
  value: string | number;
  label: string;
  trend?: string;
  accent?: 'maroon' | 'saffron' | 'green' | 'blue' | 'red' | 'purple';
}

const ACCENT_MAP: Record<string, { bg: string; text: string; iconBg: string }> = {
  maroon:  { bg: 'bg-brand-maroon/5', text: 'text-brand-maroon', iconBg: 'bg-brand-maroon/10' },
  saffron: { bg: 'bg-brand-saffron/5', text: 'text-brand-saffron', iconBg: 'bg-brand-saffron/10' },
  green:   { bg: 'bg-green-50', text: 'text-green-600', iconBg: 'bg-green-100' },
  blue:    { bg: 'bg-blue-50', text: 'text-blue-600', iconBg: 'bg-blue-100' },
  red:     { bg: 'bg-red-50', text: 'text-red-600', iconBg: 'bg-red-100' },
  purple:  { bg: 'bg-purple-50', text: 'text-purple-600', iconBg: 'bg-purple-100' },
};

export default function StatCard({ icon, value, label, trend, accent = 'maroon' }: StatCardProps) {
  const colors = ACCENT_MAP[accent] || ACCENT_MAP.maroon;

  return (
    <div className={`${colors.bg} rounded-3xl p-5 transition-all hover:shadow-sm`}>
      <div className="flex items-start justify-between mb-4">
        <div className={`p-2.5 rounded-2xl ${colors.iconBg} ${colors.text}`}>
          {React.cloneElement(icon as React.ReactElement<any>, { className: 'w-5 h-5' })}
        </div>
        {trend && (
          <span className={`text-[9px] font-black uppercase tracking-wider ${
            trend.startsWith('+') ? 'text-green-500' : trend.startsWith('-') ? 'text-red-500' : 'text-gray-400'
          }`}>
            {trend}
          </span>
        )}
      </div>
      <p className={`text-2xl font-black ${colors.text} font-outfit`}>{value}</p>
      <p className="text-[9px] font-black text-gray-400 uppercase tracking-[0.2em] mt-1">{label}</p>
    </div>
  );
}

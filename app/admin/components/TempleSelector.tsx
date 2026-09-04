'use client';

import React from 'react';
import { ChevronDown, Building2 } from 'lucide-react';
import type { TempleAdminRole } from '@/app/hooks/useTempleAdmin';

interface TempleSelectorProps {
  roles: TempleAdminRole[];
  activeTempleId: string | null;
  onSwitch: (id: string) => void;
}

export default function TempleSelector({ roles, activeTempleId, onSwitch }: TempleSelectorProps) {
  const active = roles.find(r => r.temple_id === activeTempleId);
  const [open, setOpen] = React.useState(false);

  if (roles.length <= 1) {
    return (
      <div className="flex items-center gap-3 px-4 py-3 bg-brand-maroon/5 rounded-2xl">
        <Building2 className="w-5 h-5 text-brand-maroon" />
        <div>
          <p className="text-xs font-black text-gray-900 uppercase tracking-wider">{active?.temple?.name || 'No Temple'}</p>
          <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">{active?.role || ''}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-3 px-4 py-3 bg-brand-maroon/5 rounded-2xl w-full hover:bg-brand-maroon/10 transition-colors"
      >
        <Building2 className="w-5 h-5 text-brand-maroon" />
        <div className="flex-1 text-left">
          <p className="text-xs font-black text-gray-900 uppercase tracking-wider">{active?.temple?.name || 'Select'}</p>
          <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">{active?.role || ''}</p>
        </div>
        <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden z-50">
          {roles.map((r) => (
            <button
              key={r.temple_id}
              onClick={() => { onSwitch(r.temple_id); setOpen(false); }}
              className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors ${
                r.temple_id === activeTempleId ? 'bg-brand-maroon/5' : 'hover:bg-gray-50'
              }`}
            >
              <div className={`w-2 h-2 rounded-full ${r.temple_id === activeTempleId ? 'bg-brand-maroon' : 'bg-gray-200'}`}></div>
              <div>
                <p className="text-xs font-black text-gray-800 uppercase tracking-wider">{r.temple?.name}</p>
                <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">{r.temple?.city} · {r.role}</p>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, BookOpen, CalendarDays, ClipboardList, 
  Settings, Users, Bell, Camera, ChevronRight
} from 'lucide-react';

const NAV_ITEMS = [
  { href: '/admin', icon: LayoutDashboard, label: 'Dashboard', exact: true },
  { href: '/admin/sevas', icon: BookOpen, label: 'Sevas' },
  { href: '/admin/events', icon: CalendarDays, label: 'Events' },
  { href: '/admin/bookings', icon: ClipboardList, label: 'Bookings' },
  { href: '/admin/ingest', icon: Camera, label: 'Ingest' },
  { href: '/admin/notifications', icon: Bell, label: 'Templates' },
  { href: '/admin/staff', icon: Users, label: 'Staff' },
  { href: '/admin/settings', icon: Settings, label: 'Settings' },
];

export default function AdminSidebar({ onClose }: { onClose?: () => void }) {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col gap-1 p-3">
      {NAV_ITEMS.map(({ href, icon: Icon, label, exact }) => {
        const isActive = exact ? pathname === href : pathname?.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            onClick={onClose}
            className={`
              flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-200
              ${isActive
                ? 'bg-brand-maroon text-white shadow-lg shadow-brand-maroon/20'
                : 'text-gray-500 hover:bg-gray-50 hover:text-gray-700'
              }
            `}
          >
            <Icon className="w-5 h-5 flex-shrink-0" strokeWidth={isActive ? 2.5 : 1.5} />
            <span className="text-xs font-black uppercase tracking-widest flex-1">{label}</span>
            {isActive && <ChevronRight className="w-4 h-4 opacity-50" />}
          </Link>
        );
      })}
    </nav>
  );
}

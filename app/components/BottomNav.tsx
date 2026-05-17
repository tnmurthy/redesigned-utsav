'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { CalendarDays, Home, Map, Sparkles, LayoutDashboard } from 'lucide-react';
import { useTempleAdmin } from '@/app/hooks/useTempleAdmin';

export default function BottomNav() {
  const pathname = usePathname();
  const { isAdmin } = useTempleAdmin();

  // Hide on login/onboarding
  if (pathname === '/login' || pathname?.startsWith('/onboarding')) return null;

  const NAV_ITEMS = [
    { href: '/', icon: Home, label: 'Home' },
    { href: '/discover', icon: Map, label: 'Discovery' },
    { href: '/panchang', icon: CalendarDays, label: 'Panchang' },
    { href: '/bookings', icon: Sparkles, label: 'My Sevas' },
  ];

  if (isAdmin) {
    NAV_ITEMS.push({ href: '/admin', icon: LayoutDashboard, label: 'Admin' });
  }

  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-surface/90 backdrop-blur-xl border-t border-outline/5 z-50 pb-safe shadow-level-2 rounded-t-[2rem]">
      <div className="flex items-center justify-around px-4 py-3 h-20">
        {NAV_ITEMS.map(({ href, icon: Icon, label }) => {
          const isActive = pathname === href || (href !== '/' && pathname?.startsWith(href));
          const isAdminTab = href === '/admin';
          
          return (
            <Link
              key={href}
              href={href}
              className={`
                flex flex-col items-center gap-1 transition-all duration-300 px-3 py-1.5 rounded-2xl
                ${isActive
                  ? (isAdminTab ? 'bg-secondary/10 text-secondary' : 'bg-primary/10 text-primary')
                  : 'text-on-surface-variant/40 hover:text-on-surface-variant'
                }
              `}
            >
              <Icon className={`w-5 h-5 transition-all ${isActive ? 'scale-110' : 'scale-100'}`} />
              <span className={`
                text-[9px] font-bold uppercase tracking-[0.1em] transition-all font-serif
                ${isActive ? '' : 'opacity-0'}
              `}>
                {label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

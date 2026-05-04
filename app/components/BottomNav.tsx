'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Map, CalendarCheck, User } from 'lucide-react';

const NAV_ITEMS = [
  { href: '/', icon: Home, label: 'Home' },
  { href: '/map', icon: Map, label: 'Discover' },
  { href: '/bookings', icon: CalendarCheck, label: 'Bookings' },
  { href: '/profile', icon: User, label: 'Profile' },
];

export default function BottomNav() {
  const pathname = usePathname();

  // Hide on login/onboarding
  if (pathname === '/login' || pathname?.startsWith('/onboarding')) return null;

  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-surface/95 backdrop-blur-xl border-t border-outline/10 z-50 pb-safe shadow-level-2">
      <div className="flex items-center justify-around px-4 py-3">
        {NAV_ITEMS.map(({ href, icon: Icon, label }) => {
          const isActive = pathname === href || (href !== '/' && pathname?.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              className={`
                flex flex-col items-center gap-1.5 transition-all duration-300
                ${isActive
                  ? 'text-primary'
                  : 'text-on-surface-variant/40 hover:text-on-surface-variant'
                }
              `}
            >
              <div className={`
                p-2 rounded-full transition-all duration-300
                ${isActive
                  ? 'bg-primary/10 shadow-level-1'
                  : 'hover:bg-on-surface-variant/5'
                }
              `}>
                <Icon className={`w-5 h-5 transition-all ${isActive ? 'stroke-[2.5px]' : 'stroke-[2px]'}`} />
              </div>
              <span className={`
                text-[10px] font-semibold uppercase tracking-[0.05em] transition-all font-sans
                ${isActive ? 'text-primary' : 'text-on-surface-variant/40'}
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

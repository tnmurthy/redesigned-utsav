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
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-white/90 backdrop-blur-xl border-t border-gray-100 z-50 pb-safe">
      <div className="flex items-center justify-around px-2 py-2">
        {NAV_ITEMS.map(({ href, icon: Icon, label }) => {
          const isActive = pathname === href || (href !== '/' && pathname?.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              className={`
                flex flex-col items-center gap-1 px-4 py-2 rounded-2xl transition-all duration-300
                ${isActive
                  ? 'text-brand-maroon'
                  : 'text-gray-300 hover:text-gray-500'
                }
              `}
            >
              <div className={`
                p-2 rounded-2xl transition-all duration-300
                ${isActive
                  ? 'bg-brand-maroon/10 shadow-sm'
                  : ''
                }
              `}>
                <Icon className={`w-5 h-5 transition-all ${isActive ? 'stroke-[2.5px]' : 'stroke-[1.5px]'}`} />
              </div>
              <span className={`
                text-[9px] font-black uppercase tracking-[0.15em] transition-all
                ${isActive ? 'text-brand-maroon' : 'text-gray-300'}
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

'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { CalendarDays, Home, Map, Sparkles, LayoutDashboard, User } from 'lucide-react';
import { useTempleAdmin } from '@/app/hooks/useTempleAdmin';

export default function BottomNav() {
  const pathname = usePathname();
  const { isAdmin } = useTempleAdmin();

  // Hide on login/onboarding
  if (pathname === '/login' || pathname?.startsWith('/onboarding')) return null;

  const NAV_ITEMS = [
    { href: '/',          icon: Home,          label: 'Home'      },
    { href: '/discover',  icon: Map,           label: 'Discover'  },
    { href: '/panchang',  icon: CalendarDays,  label: 'Panchang'  },
    { href: '/bookings',  icon: Sparkles,      label: 'My Sevas'  },
    { href: '/profile',   icon: User,          label: 'Profile'   },
  ];

  if (isAdmin) {
    NAV_ITEMS.push({ href: '/admin', icon: LayoutDashboard, label: 'Admin' });
  }

  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-surface/92 backdrop-blur-xl border-t border-outline/8 z-50 pb-safe shadow-level-3 rounded-t-[2rem]">
      <div className="flex items-center justify-around px-2 py-2 h-[68px]">
        {NAV_ITEMS.map(({ href, icon: Icon, label }) => {
          const isActive =
            pathname === href || (href !== '/' && pathname?.startsWith(href));
          const isAdminTab = href === '/admin';

          return (
            <Link
              key={href}
              href={href}
              className={`
                relative flex flex-col items-center gap-1 transition-all duration-300 px-3 py-1.5 rounded-2xl
                ${isActive
                  ? isAdminTab
                    ? 'text-secondary'
                    : 'text-primary'
                  : 'text-on-surface-variant/35 hover:text-on-surface-variant/60'
                }
              `}
            >
              {/* Active pill background */}
              {isActive && (
                <span
                  className={`absolute inset-0 rounded-2xl opacity-100 transition-all duration-300 ${
                    isAdminTab ? 'bg-secondary/10' : 'bg-primary/10'
                  }`}
                />
              )}

              <Icon
                className={`relative w-[1.15rem] h-[1.15rem] transition-all duration-200 ${
                  isActive ? 'scale-115' : 'scale-100'
                }`}
              />

              <span
                className={`
                  relative text-[8.5px] font-black uppercase tracking-[0.1em] font-serif
                  transition-all duration-200
                  ${isActive ? 'opacity-100' : 'opacity-0 h-0 overflow-hidden'}
                `}
              >
                {label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

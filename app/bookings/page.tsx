'use client';

import React, { useState } from 'react';
import { ChevronLeft, CheckCircle2, Clock, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { createClient } from '@/utils/supabase/client';
import EmptyState from '@/app/components/EmptyState';
import { BookingCardSkeleton } from '@/app/components/LoadingSkeleton';

export default function MyBookingsPage() {
  const [activeTab, setActiveTab] = useState('Upcoming');
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();
  const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

  React.useEffect(() => {
    const fetchBookings = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) { setLoading(false); return; }

        const res = await fetch(`${API_BASE}/api/bookings/`, { headers: {} });
        const data = await res.json();
        setBookings(Array.isArray(data) ? data : (data.results || []));
      } catch (err) {
        console.error('Error fetching bookings:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchBookings();
  }, [supabase]);

  const tabs = [
    { label: 'Upcoming', emoji: '🥥' },
    { label: 'Past',     emoji: '🌺' },
    { label: 'Canceled', emoji: '🔴' },
  ];

  const filteredBookings = bookings.filter((b) => {
    if (activeTab === 'Upcoming') return b.status === 'CONFIRMED' || b.status === 'PENDING_PAYMENT';
    if (activeTab === 'Past')     return b.status === 'COMPLETED';
    if (activeTab === 'Canceled') return b.status === 'CANCELLED';
    return true;
  });

  return (
    <div className="flex flex-col h-full bg-surface relative overflow-hidden font-sans">

      {/* ── Header ──────────────────────────────────── */}
      <header className="px-6 pt-12 pb-6 flex items-center justify-between bg-surface/80 backdrop-blur-md sticky top-0 z-20">
        <Link href="/" className="p-2 rounded-xl bg-surface-dim text-on-surface-variant/40">
          <ChevronLeft className="w-5 h-5" />
        </Link>
        <h2 className="font-serif font-bold text-on-surface text-lg">My Sevas</h2>
        <div className="w-10" />
      </header>

      <main className="flex-1 overflow-y-auto px-6 pt-4 pb-28">

        {/* ── Tabs ─────────────────────────────────── */}
        <div className="flex p-1.5 bg-surface-dim rounded-2xl mb-8">
          {tabs.map((tab) => (
            <button
              key={tab.label}
              onClick={() => setActiveTab(tab.label)}
              className={`flex-1 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${
                activeTab === tab.label
                  ? 'bg-secondary text-on-secondary shadow-level-1'
                  : 'text-on-surface-variant/40'
              }`}
            >
              <span className="text-sm">{tab.emoji}</span>
              {tab.label}
            </button>
          ))}
        </div>

        {/* ── Bookings list ────────────────────────── */}
        <div className="space-y-4 animate-fade-slide-up">
          {loading ? (
            <>
              <BookingCardSkeleton />
              <BookingCardSkeleton className="stagger-1" />
              <BookingCardSkeleton className="stagger-2" />
            </>
          ) : filteredBookings.length === 0 ? (
            <EmptyState
              icon={activeTab === 'Canceled' ? '❌' : '🙏'}
              title={`No ${activeTab} Bookings`}
              description={
                activeTab === 'Upcoming'
                  ? "You haven't booked any upcoming sevas yet. Explore temples to get started."
                  : activeTab === 'Past'
                  ? 'Your completed seva bookings will appear here.'
                  : 'No cancelled bookings on record.'
              }
              ctaLabel={activeTab === 'Upcoming' ? 'Explore Temples' : undefined}
              ctaHref={activeTab === 'Upcoming' ? '/discover' : undefined}
            />
          ) : (
            filteredBookings.map((booking, idx) => (
              <Link
                href={`/bookings/${booking.id}`}
                key={booking.id}
                className={`block group animate-fade-slide-up stagger-${idx}`}
              >
                <div className="bg-surface-bright rounded-[2rem] p-5 shadow-level-1 border border-outline/5 active:scale-[0.98] transition-all">
                  {/* Top row */}
                  <div className="flex items-center gap-5 mb-5">
                    {/* Date badge */}
                    <div className="w-16 h-16 rounded-2xl bg-primary/10 flex flex-col items-center justify-center text-primary shadow-inner border border-primary/5 flex-shrink-0">
                      <span className="text-[9px] font-bold uppercase tracking-tighter">
                        {new Date(booking.created_at).toLocaleDateString('en-US', { month: 'short' })}
                      </span>
                      <span className="text-xl font-serif font-bold">
                        {new Date(booking.created_at).getDate()}
                      </span>
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start mb-0.5">
                        <h4 className="font-serif font-bold text-on-surface text-base leading-tight truncate">
                          {booking.temple_detail?.name || 'Sacred Temple'}
                        </h4>
                        <div className="w-6 h-6 rounded-lg bg-secondary/10 flex items-center justify-center flex-shrink-0">
                          <div
                            className={`w-1.5 h-1.5 rounded-full animate-pulse ${
                              booking.status === 'CONFIRMED' ? 'bg-success' : 'bg-warning'
                            }`}
                          />
                        </div>
                      </div>
                      <p className="text-[11px] font-semibold text-on-surface-variant uppercase tracking-tight mb-1 truncate">
                        {booking.seva_detail?.name || 'Ritual Service'}
                      </p>
                      <div className="flex items-center gap-1 text-[11px] font-semibold text-on-surface-variant/60">
                        <Clock className="w-3 h-3" />
                        <span>Morning Session</span>
                      </div>
                    </div>
                  </div>

                  {/* Bottom row */}
                  <div className="flex justify-between items-center">
                    <div
                      className={`px-4 py-1.5 rounded-full text-[9px] font-bold flex items-center gap-1.5 uppercase tracking-widest ${
                        booking.status === 'CONFIRMED'
                          ? 'bg-success/10 text-success'
                          : 'bg-warning/10 text-warning'
                      }`}
                    >
                      <CheckCircle2 className="w-3 h-3" />
                      {booking.status}
                    </div>
                    <ChevronRight className="w-5 h-5 text-on-surface-variant/20 group-hover:text-secondary transition-colors" />
                  </div>
                </div>
              </Link>
            ))
          )}
        </div>
      </main>

      <div className="h-20 flex-shrink-0" />
    </div>
  );
}

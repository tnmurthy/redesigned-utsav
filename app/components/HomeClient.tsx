'use client';

import React, { Suspense, useState, useEffect } from 'react';
import { MapPin, Sparkles, Ticket } from 'lucide-react';
import Link from 'next/link';
import OfferingBar from './OfferingBar';
import GuidedTour from './GuidedTour';
import TempleCard from './TempleCard';
import SectionHeader from './SectionHeader';
import EmptyState from './EmptyState';
import { TempleCardSkeleton, HeroCardSkeleton } from './LoadingSkeleton';
import { useTempleDiscovery } from '@/app/hooks/useTempleDiscovery';
import LocationHeader from './LocationHeader';
import HeroCard from './HeroCard';
import { getImageUrl } from '@/utils/helpers';

interface HomeClientProps {
  initialTemples: any[];
  activeBooking: any;
  userName: string;
}

export default function HomeClient({ initialTemples, activeBooking, userName }: HomeClientProps) {
  const [selectedLocation, setSelectedLocation] = useState('current');
  const { state, startDiscovery, searchByCityName } = useTempleDiscovery();

  useEffect(() => {
    startDiscovery();
  }, [startDiscovery]);

  const handleLocationChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    setSelectedLocation(val);
    if (val === 'current') {
      startDiscovery();
    } else {
      searchByCityName(val);
    }
  };

  const isLoading =
    state.status === 'requesting_geolocation' ||
    state.status === 'fetching_nearby' ||
    state.status === 'fetching_city';

  let displayTemples = initialTemples;
  let isFallback = false;
  let bannerMessage = '';

  if (state.status === 'success') {
    displayTemples = state.temples;
  } else if (state.status === 'error') {
    displayTemples = state.fallbackTemples;
    if (state.errorType === 'api') {
      isFallback = true;
      bannerMessage = state.message;
    }
  }

  return (
    <div className="flex flex-col h-full bg-surface overflow-hidden font-sans pb-24">
      <GuidedTour />

      {/* ── Top Header ─────────────────────────────────── */}
      <LocationHeader 
        userName={userName}
        selectedLocation={selectedLocation}
        onLocationChange={handleLocationChange}
        label="Location"
        showAvatar={true}
      />

      <main className="flex-1 overflow-y-auto">

        {/* ── Personalized Greeting ───────────────────── */}
        <section className="px-5 pt-8 pb-4 animate-fade-slide-up">
          <div className="space-y-1">
            <p className="font-bold text-[10px] text-secondary uppercase tracking-[0.2em] opacity-80">
              Namaste, {userName} 🙏
            </p>
            <h1 className="text-3xl font-serif font-bold text-on-surface leading-tight">
              Find your peace today
            </h1>
          </div>
        </section>

        {/* ── Active Sevas Card ───────────────────────── */}
        <section id="tour-active-sevas" className="px-5 mb-8 animate-fade-slide-up stagger-1">
          <div className="relative overflow-hidden rounded-[2.5rem] p-6 spiritual-gradient text-white shadow-level-2">
            <div className="relative z-10 flex justify-between items-start">
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-primary-fixed" />
                  <span className="text-[10px] font-black uppercase tracking-[0.2em]">
                    Active Sevas
                  </span>
                </div>
                {activeBooking ? (
                  <div>
                    <p className="text-xl font-serif font-bold leading-tight">
                      {activeBooking.event_slot.event.title}
                    </p>
                    <p className="text-[11px] opacity-80 mt-1 font-bold uppercase tracking-wider">
                      {new Date(activeBooking.event_slot.start_time).toLocaleString('en-IN', {
                        weekday: 'long',
                        hour: 'numeric',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                ) : (
                  <div>
                    <p className="text-lg font-serif font-bold leading-tight">
                      No upcoming rituals
                    </p>
                    <p className="text-[11px] opacity-80 mt-1 font-bold">
                      Book a seva to see it here
                    </p>
                  </div>
                )}
                <Link
                  href={activeBooking ? '/bookings' : '/discover'}
                  className="inline-block bg-white/20 backdrop-blur-md px-5 py-2.5 rounded-full text-[10px] font-black uppercase tracking-[0.2em] border border-white/20 active:scale-95 transition-all"
                >
                  {activeBooking ? 'View Pass' : 'Explore'}
                </Link>
              </div>
              <div className="w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/10">
                <Ticket className="w-8 h-8 text-white/40" />
              </div>
            </div>
            <div className="absolute -right-8 -bottom-8 w-32 h-32 bg-white/5 rounded-full blur-2xl" />
          </div>
        </section>

        {/* ── Divine Calendar ─────────────────────────── */}
        <section id="tour-calendar" className="mb-10 animate-fade-slide-up stagger-2">
          <div className="px-5">
            <SectionHeader title="Divine Calendar" emoji="🌼🥥" href="/panchang" ctaLabel="Full View" />
          </div>
          <div className="flex gap-6 overflow-x-auto px-5 pb-4 hide-scrollbar snap-x">
            {[
              { name: 'Diwali',      date: 'Nov 12', icon: '🪔' },
              { name: 'Chhath Puja', date: 'Nov 17', icon: '☀️' },
              { name: 'Ekadashi',    date: 'Nov 23', icon: '🌙' },
            ].map((f, i) => (
              <Link
                key={f.name}
                href="/panchang"
                className={`min-w-[120px] flex flex-col items-center gap-3 snap-center transition-opacity ${i === 0 ? '' : 'opacity-50'}`}
              >
                <div
                  className={`w-20 h-20 rounded-full flex items-center justify-center text-3xl bg-white shadow-level-1 border-2 transition-all ${
                    i === 0 ? 'border-primary/30' : 'border-transparent'
                  }`}
                >
                  {f.icon}
                </div>
                <div className="text-center">
                  <p className="text-[11px] font-bold text-secondary uppercase tracking-wider">{f.name}</p>
                  <p className="text-[9px] font-black text-on-surface-variant/40 uppercase tracking-[0.2em]">{f.date}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* ── Offering Bar ────────────────────────────── */}
        <section id="tour-intent" className="mb-10 animate-fade-slide-up stagger-3">
          <div className="px-5 mb-4">
            <h3 className="text-[10px] font-black text-on-surface-variant/30 uppercase tracking-[0.3em]">
              Rituals by Intent
            </h3>
          </div>
          <Suspense fallback={<div className="h-14" />}>
            <OfferingBar />
          </Suspense>
        </section>

        {/* ── Fallback banner ─────────────────────────── */}
        {isFallback && (
          <div className="mx-5 mb-6 p-4 bg-amber-50 border border-amber-200 rounded-[2rem] flex items-center gap-3 text-amber-800 text-xs font-medium animate-fadeIn">
            <span className="text-lg">⚠️</span>
            <div>
              <p className="font-bold">Live search is currently offline</p>
              <p className="text-amber-700/80">{bannerMessage}</p>
            </div>
          </div>
        )}

        {/* ── Trending Temples (glow card list) ───────── */}
        <section className="px-5 mb-10 animate-fade-slide-up stagger-4">
          <SectionHeader
            title={selectedLocation === 'current' ? 'Trending Near You' : `Temples in ${selectedLocation}`}
            emoji="🔴🟡"
          />

          {isLoading ? (
            <div className="space-y-3">
              {/* Keep the hero card slot for the featured temple */}
              <HeroCardSkeleton />
              <TempleCardSkeleton className="stagger-1" />
              <TempleCardSkeleton className="stagger-2" />
            </div>
          ) : displayTemples.length > 0 ? (
            <div className="space-y-3">
              {/* ── Featured hero card (full-bleed image, kept for visual anchor) ── */}
              <HeroCard
                id={displayTemples[0].id}
                name={displayTemples[0].name}
                city={displayTemples[0].city || displayTemples[0].addr_city}
                imageUrl={displayTemples[0].images?.[0]?.image}
                isExternal={displayTemples[0].isExternal}
                badgeLabel={displayTemples[0].isExternal ? 'OSM Discovery' : 'Most Visited'}
                heightClass="h-56"
              />

              {/* ── Remaining temples as glow cards ── */}
              {displayTemples.slice(1, 5).map((t, idx) => (
                <TempleCard
                  key={t.id || t.osm_id || t.name}
                  id={t.id}
                  name={t.name}
                  city={t.city || t.addr_city}
                  imageUrl={getImageUrl(t.images?.[0]?.image, undefined as any)}
                  isExternal={t.isExternal}
                  className={`stagger-${idx + 1}`}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              icon="🛕"
              title="No temples found nearby"
              description="Try switching your location or explore the discovery map."
              ctaLabel="Open Discovery"
              ctaHref="/discover"
            />
          )}
        </section>
      </main>

      {/* ── Floating Action Button (Map) ─────────────── */}
      <Link
        id="tour-fab"
        href="/discover"
        className="fixed bottom-[88px] right-6 w-14 h-14 bg-secondary text-on-secondary rounded-[1.2rem] shadow-level-3 flex items-center justify-center active:scale-90 transition-transform z-40 border-4 border-surface"
      >
        <MapPin className="w-6 h-6" />
      </Link>
    </div>
  );
}

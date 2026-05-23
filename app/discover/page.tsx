'use client';

import React, { useState, useEffect } from 'react';
import { Search, MapPin, Star, Map as MapIcon, Filter } from 'lucide-react';
import Link from 'next/link';
import { createClient } from '@/utils/supabase/client';
import { useTempleDiscovery } from '@/app/hooks/useTempleDiscovery';
import TempleCard from '@/app/components/TempleCard';
import SevaCard from '@/app/components/SevaCard';
import SectionHeader from '@/app/components/SectionHeader';
import EmptyState from '@/app/components/EmptyState';
import { TempleCardSkeleton, SevaCardSkeleton, HeroCardSkeleton } from '@/app/components/LoadingSkeleton';

const getImageUrl = (imagePath: string | undefined, defaultUrl: string) => {
  if (!imagePath) return defaultUrl;
  if (imagePath.startsWith('http')) return imagePath;
  return defaultUrl;
};

const FILTER_TAGS = ['🪷 All', '🌼 Sevas', '🙏 Darshan', '🥥 Prasad', '🎁 Donations'];

export default function DiscoveryPage() {
  const [dbTemples, setDbTemples] = useState<any[]>([]);
  const [sevas, setSevas] = useState<any[]>([]);
  const [selectedLocation, setSelectedLocation] = useState('current');
  const [activeFilter, setActiveFilter] = useState(0);
  const supabase = createClient();

  const { state, startDiscovery, searchByCityName } = useTempleDiscovery();

  useEffect(() => {
    const fetchData = async () => {
      const { data: templesData } = await supabase
        .from('temples')
        .select('*, images:temple_images(*)')
        .limit(4);
      setDbTemples(templesData || []);

      const { data: sevasData } = await supabase
        .from('sevas')
        .select('*, temple:temples(*)')
        .limit(5);
      setSevas(sevasData || []);
    };
    fetchData();
  }, []);

  useEffect(() => {
    startDiscovery();
  }, [startDiscovery]);

  const handleLocationChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    setSelectedLocation(val);
    if (val === 'current') startDiscovery();
    else searchByCityName(val);
  };

  const isLoading =
    state.status === 'requesting_geolocation' ||
    state.status === 'fetching_nearby' ||
    state.status === 'fetching_city';

  let displayTemples = dbTemples;
  let isFallback = false;
  let bannerMessage = '';

  if (state.status === 'success') displayTemples = state.temples;
  else if (state.status === 'error') {
    displayTemples = state.fallbackTemples;
    if (state.errorType === 'api') { isFallback = true; bannerMessage = state.message; }
  }

  return (
    <div className="flex flex-col h-full bg-surface overflow-hidden font-sans pb-24">

      {/* ── Header ───────────────────────────────────── */}
      <header className="flex justify-between items-center w-full px-5 h-16 sticky top-0 z-50 bg-surface/90 backdrop-blur-md border-b border-outline/5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary border border-primary/10">
            <MapPin className="w-5 h-5" />
          </div>
          <div className="flex flex-col justify-center">
            <span className="text-[9px] font-black uppercase tracking-[0.2em] text-on-surface-variant/60">
              Discovery Location
            </span>
            <select
              value={selectedLocation}
              onChange={handleLocationChange}
              className="bg-transparent font-serif text-lg font-bold text-secondary outline-none appearance-none cursor-pointer"
            >
              <option value="current">Current Location</option>
              <option value="Cyberabad">Cyberabad</option>
              <option value="Hyderabad">Hyderabad</option>
              <option value="Malkajgiri">Malkajgiri</option>
            </select>
          </div>
        </div>
        <button className="text-primary hover:bg-primary/5 p-2 rounded-full transition-colors">
          <Search className="w-5 h-5" />
        </button>
      </header>

      <main className="flex-1 overflow-y-auto px-5 pt-6 space-y-10">

        {/* ── Search & Filter ───────────────────────── */}
        <section className="space-y-4 animate-fade-slide-up">
          <div className="relative">
            <input
              type="text"
              placeholder="Find a Temple or Seva..."
              className="w-full h-14 bg-surface-dim/30 border-none rounded-2xl px-12 font-medium text-on-surface placeholder-on-surface-variant/40 outline-none focus:ring-2 focus:ring-primary/20 transition-all"
            />
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-primary" />
            <Filter className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-on-surface-variant/40" />
          </div>

          <div className="flex gap-2 overflow-x-auto hide-scrollbar pb-2">
            {FILTER_TAGS.map((tag, i) => (
              <button
                key={tag}
                onClick={() => setActiveFilter(i)}
                className={`flex-shrink-0 px-5 py-2 rounded-full font-bold text-[10px] uppercase tracking-widest border transition-all active:scale-95 ${
                  activeFilter === i
                    ? 'bg-primary text-on-primary border-primary shadow-level-1'
                    : 'bg-surface-dim/30 text-on-surface-variant/60 border-outline/5 hover:bg-primary/5'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
        </section>

        {/* ── Fallback banner ───────────────────────── */}
        {isFallback && (
          <div className="p-4 bg-amber-50 border border-amber-200 rounded-[2rem] flex items-center gap-3 text-amber-800 text-xs font-medium animate-fadeIn">
            <span className="text-lg">⚠️</span>
            <div>
              <p className="font-bold">Live search is currently offline</p>
              <p className="text-amber-700/80">{bannerMessage}</p>
            </div>
          </div>
        )}

        {/* ── Sacred Destinations ───────────────────── */}
        <section className="space-y-4 animate-fade-slide-up stagger-1">
          <SectionHeader
            title={selectedLocation === 'current' ? 'Sacred Destinations' : `Destinations in ${selectedLocation}`}
          />

          {isLoading ? (
            <div className="space-y-3">
              <HeroCardSkeleton />
              <TempleCardSkeleton />
              <TempleCardSkeleton className="stagger-1" />
            </div>
          ) : displayTemples.length > 0 ? (
            <div className="space-y-3">
              {/* Hero full-bleed card */}
              <Link
                href={displayTemples[0].id ? `/temples/${displayTemples[0].id}` : '#'}
                className="block relative h-52 rounded-[2.5rem] overflow-hidden shadow-level-2 group"
              >
                <img
                  src={getImageUrl(
                    displayTemples[0].images?.[0]?.image,
                    'https://images.unsplash.com/photo-1590731130394-77c8e9c39ac1?auto=format&fit=crop&q=80&w=800'
                  )}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  alt=""
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <div className="absolute bottom-5 left-6 right-6">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="bg-primary/90 text-white px-2.5 py-1 rounded-lg text-[9px] font-black tracking-widest uppercase shadow-level-1">
                      {displayTemples[0].isExternal ? 'OSM Discovery' : 'Featured'}
                    </span>
                    <div className="flex items-center text-white/90 text-[10px] font-bold">
                      <Star className="w-3 h-3 text-primary-fixed fill-primary-fixed mr-1" />
                      4.9
                    </div>
                  </div>
                  <h3 className="text-2xl font-serif font-bold text-white leading-tight">
                    🙏 {displayTemples[0].name}
                  </h3>
                  <p className="text-white/70 text-[11px] font-bold uppercase tracking-widest mt-1">
                    {displayTemples[0].city || displayTemples[0].addr_city || 'India'}
                  </p>
                </div>
              </Link>

              {/* Rest as glow cards */}
              {displayTemples.slice(1).map((t, idx) => (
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
              title="No destinations found"
              description="Try switching your location or enable location access."
            />
          )}
        </section>

        {/* ── Trending Sevas ────────────────────────── */}
        <section className="space-y-4 pb-12 animate-fade-slide-up stagger-2">
          <SectionHeader title="Trending Sevas Nearby" emoji="🪷" />

          {sevas.length === 0 ? (
            <div className="space-y-3">
              <SevaCardSkeleton />
              <SevaCardSkeleton className="stagger-1" />
              <SevaCardSkeleton className="stagger-2" />
            </div>
          ) : (
            <div className="space-y-3">
              {sevas.map((seva, idx) => (
                <SevaCard
                  key={seva.id}
                  id={seva.id}
                  name={seva.name}
                  price={seva.default_price}
                  templeName={seva.temple?.name}
                  icon={['🪔', '🌺', '🥥', '📿', '🌸'][idx % 5]}
                  isPopular={idx === 0}
                  className={`stagger-${idx}`}
                />
              ))}
            </div>
          )}
        </section>
      </main>

      {/* ── FAB ──────────────────────────────────────── */}
      <Link
        href="/map"
        className="fixed bottom-[88px] right-6 w-14 h-14 bg-secondary text-on-secondary rounded-[1.2rem] shadow-level-3 flex items-center justify-center active:scale-90 transition-transform z-40 border-4 border-surface"
      >
        <MapIcon className="w-6 h-6" />
      </Link>
    </div>
  );
}

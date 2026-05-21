'use client';

import React, { useState, useEffect } from 'react';
import { 
  Search, 
  MapPin, 
  Star,
  Map as MapIcon,
  Filter
} from 'lucide-react';
import Link from 'next/link';
import { createClient } from '@/utils/supabase/client';
import { useTempleDiscovery } from '@/app/hooks/useTempleDiscovery';

const getImageUrl = (imagePath: string | undefined, defaultUrl: string) => {
  if (!imagePath) return defaultUrl;
  if (imagePath.startsWith('http')) return imagePath;
  return defaultUrl;
};

export default function DiscoveryPage() {
  const [dbTemples, setDbTemples] = useState<any[]>([]);
  const [sevas, setSevas] = useState<any[]>([]);
  const [selectedLocation, setSelectedLocation] = useState('current');
  const supabase = createClient();

  const { state, startDiscovery, searchByCityName } = useTempleDiscovery();

  useEffect(() => {
    const fetchData = async () => {
      // Fetch temples for bento grid fallback
      const { data: templesData } = await supabase
        .from('temples')
        .select('*, images:temple_images(*)')
        .limit(3);
      setDbTemples(templesData || []);

      // Fetch trending sevas
      const { data: sevasData } = await supabase
        .from('sevas')
        .select('*, temple:temples(*)')
        .limit(4);
      setSevas(sevasData || []);
    };
    fetchData();
  }, []);

  // Browser geolocation coordinate tracking on load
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

  const isLoading = state.status === 'requesting_geolocation' || 
                    state.status === 'fetching_nearby' || 
                    state.status === 'fetching_city';

  let displayTemples = dbTemples;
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
      
      {/* Top Header */}
      <header className="flex justify-between items-center w-full px-5 h-16 sticky top-0 z-50 bg-surface/90 backdrop-blur-md border-b border-outline/5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary border border-primary/10">
            <MapPin className="w-5 h-5" />
          </div>
          <div className="flex flex-col justify-center">
            <span className="text-[9px] font-black uppercase tracking-[0.2em] text-on-surface-variant/60">Discovery Location</span>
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
        
        {/* Search & Filter */}
        <section className="space-y-4">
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
            {['🪷 All', '🌼 Sevas', '🙏 Darshan', '🥥 Prasad', '🎁 Donations'].map((tag, i) => (
              <button key={tag} className={`flex-shrink-0 px-5 py-2 rounded-full font-bold text-[10px] uppercase tracking-widest border transition-all ${i === 0 ? 'bg-primary text-on-primary border-primary shadow-level-1' : 'bg-surface-dim/30 text-on-surface-variant/60 border-outline/5 hover:bg-primary/5'}`}>
                {tag}
              </button>
            ))}
          </div>
        </section>

        {/* Warning Banner if Fallback is Active */}
        {isFallback && (
          <div className="p-4 bg-amber-50 border border-amber-200 rounded-[2rem] flex items-center gap-3 text-amber-800 text-xs font-medium animate-fadeIn">
            <span className="text-lg">⚠️</span>
            <div>
              <p className="font-bold">Live search is currently offline</p>
              <p className="text-amber-700/80">{bannerMessage}</p>
            </div>
          </div>
        )}

        {/* Sacred Destinations (Asymmetric Bento) */}
        <section className="space-y-4">
          <div className="flex justify-between items-end">
            <h2 className="text-xl font-serif font-bold text-secondary">
              {selectedLocation === 'current' ? 'Sacred Destinations' : `Destinations in ${selectedLocation}`}
            </h2>
            <button className="text-[10px] font-black text-primary uppercase tracking-widest">View All</button>
          </div>
          
          <div className="grid grid-cols-2 grid-rows-2 gap-4 h-[420px]">
            {isLoading ? (
              <div className="col-span-2 row-span-2 space-y-4">
                <div className="h-64 w-full rounded-[2.5rem] bg-on-surface-variant/10 animate-pulse flex items-center justify-center text-sm font-semibold text-on-surface-variant/40">
                  Seeking nearby temples...
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="h-32 rounded-[2rem] bg-on-surface-variant/10 animate-pulse"></div>
                  <div className="h-32 rounded-[2rem] bg-on-surface-variant/10 animate-pulse"></div>
                </div>
              </div>
            ) : displayTemples.length > 0 ? (
              <>
                {/* Hero Card */}
                <Link href={displayTemples[0].id ? `/temples/${displayTemples[0].id}` : '#'} className="col-span-2 row-span-1 relative rounded-[2.5rem] overflow-hidden shadow-level-2 group">
                  <img src={getImageUrl(displayTemples[0].images?.[0]?.image, 'https://images.unsplash.com/photo-1590731130394-77c8e9c39ac1?auto=format&fit=crop&q=80&w=800')} 
                       className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" alt="" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
                  <div className="absolute bottom-6 left-6 right-6">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="bg-primary/90 text-white px-2.5 py-1 rounded-lg text-[9px] font-black tracking-widest uppercase shadow-level-1">
                        {displayTemples[0].isExternal ? 'OSM Discovery' : 'Featured'}
                      </span>
                      <div className="flex items-center text-white/90 text-[10px] font-bold">
                        <Star className="w-3 h-3 text-primary-fixed fill-primary-fixed mr-1" />
                        4.9
                      </div>
                    </div>
                    <h3 className="text-2xl font-serif font-bold text-white leading-tight">🙏 {displayTemples[0].name}</h3>
                    <p className="text-white/70 text-[11px] font-bold uppercase tracking-widest mt-1">
                      {displayTemples[0].city || displayTemples[0].addr_city || 'India'}
                    </p>
                  </div>
                </Link>

                {/* Small Card 1 */}
                {displayTemples[1] && (
                  <Link href={displayTemples[1].id ? `/temples/${displayTemples[1].id}` : '#'} className="relative rounded-[2rem] overflow-hidden shadow-level-1 group">
                    <img src={getImageUrl(displayTemples[1].images?.[0]?.image, 'https://images.unsplash.com/photo-1601058497548-f247dfe3398c?auto=format&fit=crop&q=80&w=400')} 
                         className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" alt="" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent"></div>
                    <div className="absolute bottom-4 left-4">
                      <h3 className="text-sm font-serif font-bold text-white truncate max-w-[150px]">{displayTemples[1].name}</h3>
                      <p className="text-white/70 text-[9px] font-bold uppercase tracking-widest mt-0.5">
                        {displayTemples[1].isExternal ? 'OSM Discovery' : 'Registered'}
                      </p>
                    </div>
                  </Link>
                )}

                {/* Small Card 2 */}
                {displayTemples[2] && (
                  <Link href={displayTemples[2].id ? `/temples/${displayTemples[2].id}` : '#'} className="relative rounded-[2rem] overflow-hidden shadow-level-1 group">
                    <img src={getImageUrl(displayTemples[2].images?.[0]?.image, 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&q=80&w=400')} 
                         className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" alt="" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent"></div>
                    <div className="absolute bottom-4 left-4">
                      <h3 className="text-sm font-serif font-bold text-white truncate max-w-[150px]">{displayTemples[2].name}</h3>
                      <p className="text-white/70 text-[9px] font-bold uppercase tracking-widest mt-0.5">
                        {displayTemples[2].isExternal ? 'OSM Discovery' : 'Registered'}
                      </p>
                    </div>
                  </Link>
                )}
              </>
            ) : (
              <div className="col-span-2 row-span-2 flex items-center justify-center text-on-surface-variant/40 font-semibold text-sm bg-surface-dim/30 rounded-[2.5rem]">
                No destinations found in this area.
              </div>
            )}
          </div>
        </section>

        {/* Trending Sevas */}
        <section className="space-y-6 pb-12">
          <h2 className="text-xl font-serif font-bold text-secondary">Trending Sevas Nearby <span className="text-xs opacity-40 ml-1">🪷</span></h2>
          <div className="space-y-4">
            {sevas.map((seva) => (
              <div key={seva.id} className="bg-surface-dim/30 rounded-[2.5rem] p-4 flex gap-4 border border-outline/5 hover:bg-surface transition-all group">
                <div className="w-24 h-24 rounded-[1.8rem] overflow-hidden flex-shrink-0 shadow-level-1">
                  <img src={getImageUrl(seva.image, 'https://images.unsplash.com/photo-1601058497548-f247dfe3398c?auto=format&fit=crop&q=80&w=200')} className="w-full h-full object-cover" alt="" />
                </div>
                <div className="flex-grow flex flex-col justify-between py-1">
                  <div>
                    <div className="flex justify-between items-start">
                      <h4 className="text-lg font-serif font-bold text-on-surface leading-tight">{seva.name}</h4>
                      <span className="text-primary font-bold text-lg">₹{Math.round(seva.default_price)}</span>
                    </div>
                    <p className="text-[10px] font-bold text-on-surface-variant/60 flex items-center gap-1 uppercase tracking-wider mt-1">
                      <MapPin className="w-3 h-3 text-secondary" />
                      {seva.temple.name}
                    </p>
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <div className="flex items-center gap-2">
                      <div className="flex text-primary">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star key={s} className="w-3 h-3 fill-primary text-primary" />
                        ))}
                      </div>
                      <span className="text-[9px] text-on-surface-variant/40 font-black uppercase tracking-tighter">850+ booked</span>
                    </div>
                    <button className="bg-primary text-on-primary px-4 py-2 rounded-full text-[9px] font-black uppercase tracking-widest shadow-level-1 active:scale-95 transition-all">
                      Book
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* FAB */}
      <button className="fixed bottom-24 right-6 w-14 h-14 bg-secondary text-on-secondary rounded-[1.2rem] shadow-level-3 flex items-center justify-center active:scale-90 transition-transform z-40 border-4 border-surface">
        <MapIcon className="w-6 h-6" />
      </button>
    </div>
  );
}

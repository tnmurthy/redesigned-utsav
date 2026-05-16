'use client';

import React, { useState, useEffect } from 'react';
import { 
  Search, 
  MapPin, 
  Star,
  Map as MapIcon,
  Filter,
  ArrowRight
} from 'lucide-react';
import Link from 'next/link';
import { createClient } from '@/utils/supabase/client';

const getImageUrl = (imagePath: string | undefined, defaultUrl: string) => {
  if (!imagePath) return defaultUrl;
  if (imagePath.startsWith('http')) return imagePath;
  return defaultUrl;
};

export default function DiscoveryPage() {
  const [temples, setTemples] = useState<any[]>([]);
  const [sevas, setSevas] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    const fetchData = async () => {
      // Fetch temples for bento grid
      const { data: templesData } = await supabase
        .from('temples')
        .select('*, images:temple_images(*)')
        .limit(3);
      setTemples(templesData || []);

      // Fetch trending sevas
      const { data: sevasData } = await supabase
        .from('sevas')
        .select('*, temple:temples(*)')
        .limit(4);
      setSevas(sevasData || []);

      setLoading(false);
    };
    fetchData();
  }, []);

  return (
    <div className="flex flex-col h-full bg-surface overflow-hidden font-sans pb-24">
      
      {/* Top Header */}
      <header className="flex justify-between items-center w-full px-5 h-16 sticky top-0 z-50 bg-surface/90 backdrop-blur-md border-b border-outline/5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary border border-primary/10">
            <MapPin className="w-5 h-5" />
          </div>
          <h1 className="font-serif text-xl font-bold text-secondary">Discovery</h1>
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

        {/* Sacred Destinations (Asymmetric Bento) */}
        <section className="space-y-4">
          <div className="flex justify-between items-end">
            <h2 className="text-xl font-serif font-bold text-secondary">Sacred Destinations</h2>
            <button className="text-[10px] font-black text-primary uppercase tracking-widest">View All</button>
          </div>
          
          <div className="grid grid-cols-2 grid-rows-2 gap-4 h-[420px]">
            {temples.length > 0 && (
              <>
                {/* Hero Card */}
                <Link href={`/temples/${temples[0].id}`} className="col-span-2 row-span-1 relative rounded-[2.5rem] overflow-hidden shadow-level-2 group">
                  <img src={getImageUrl(temples[0].images?.[0]?.image, 'https://images.unsplash.com/photo-1590731130394-77c8e9c39ac1?auto=format&fit=crop&q=80&w=800')} 
                       className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" alt="" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
                  <div className="absolute bottom-6 left-6 right-6">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="bg-primary/90 text-white px-2.5 py-1 rounded-lg text-[9px] font-black tracking-widest uppercase shadow-level-1">Featured</span>
                      <div className="flex items-center text-white/90 text-[10px] font-bold">
                        <Star className="w-3 h-3 text-primary-fixed fill-primary-fixed mr-1" />
                        4.9
                      </div>
                    </div>
                    <h3 className="text-2xl font-serif font-bold text-white leading-tight">🙏 {temples[0].name}</h3>
                    <p className="text-white/70 text-[11px] font-bold uppercase tracking-widest mt-1">{temples[0].city} • 2.4 km</p>
                  </div>
                </Link>

                {/* Small Card 1 */}
                {temples[1] && (
                  <Link href={`/temples/${temples[1].id}`} className="relative rounded-[2rem] overflow-hidden shadow-level-1 group">
                    <img src={getImageUrl(temples[1].images?.[0]?.image, 'https://images.unsplash.com/photo-1601058497548-f247dfe3398c?auto=format&fit=crop&q=80&w=400')} 
                         className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" alt="" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent"></div>
                    <div className="absolute bottom-4 left-4">
                      <h3 className="text-sm font-serif font-bold text-white">{temples[1].name}</h3>
                      <p className="text-white/70 text-[9px] font-bold uppercase tracking-widest mt-0.5">12 km away</p>
                    </div>
                  </Link>
                )}

                {/* Small Card 2 */}
                {temples[2] && (
                  <Link href={`/temples/${temples[2].id}`} className="relative rounded-[2rem] overflow-hidden shadow-level-1 group">
                    <img src={getImageUrl(temples[2].images?.[0]?.image, 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&q=80&w=400')} 
                         className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" alt="" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent"></div>
                    <div className="absolute bottom-4 left-4">
                      <h3 className="text-sm font-serif font-bold text-white">{temples[2].name}</h3>
                      <p className="text-white/70 text-[9px] font-bold uppercase tracking-widest mt-0.5">45 km away</p>
                    </div>
                  </Link>
                )}
              </>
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

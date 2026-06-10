'use client';

import React, { Suspense, useState, useEffect } from 'react';
import { 
  Search, 
  MapPin, 
  Star,
  ChevronRight,
  Sparkles,
  Ticket
} from 'lucide-react';
import Link from 'next/link';
import OfferingBar from './components/OfferingBar';
import GuidedTour from './components/GuidedTour';
import { createClient } from '@/utils/supabase/client';

const getImageUrl = (imagePath: string | undefined, defaultUrl: string) => {
  if (!imagePath) return defaultUrl;
  if (imagePath.startsWith('http')) return imagePath;
  return defaultUrl;
};

export default function Page() {
  const [temples, setTemples] = useState<any[]>([]);
  const [activeBooking, setActiveBooking] = useState<any>(null);
  const [userName, setUserName] = useState('Devotee');
  const supabase = createClient();

  useEffect(() => {
    const fetchData = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) setUserName(user.email?.split('@')[0] || 'Devotee');

      // Fetch temples
      const { data: templesData } = await supabase
        .from('temples')
        .select('*, images:temple_images(*)')
        .limit(6);
      setTemples(templesData || []);

      // Fetch active booking
      if (user) {
        const { data: bookingData } = await supabase
          .from('bookings')
          .select('*, event_slot:event_slots(*, event:events(*))')
          .eq('user_id', user.id)
          .eq('status', 'CONFIRMED')
          .gte('event_slot(start_time)', new Date().toISOString())
          .order('event_slot(start_time)', { ascending: true })
          .limit(1)
          .single();
        setActiveBooking(bookingData);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="flex flex-col h-full bg-surface overflow-hidden font-sans pb-24">
      <GuidedTour />
      
      {/* Top Header */}
      <header className="flex justify-between items-center w-full px-5 h-16 sticky top-0 z-50 bg-surface/90 backdrop-blur-md border-b border-outline/5">
          <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-primary/20">
            <div className="w-full h-full bg-primary/10 flex items-center justify-center text-primary font-bold">
              {userName[0]?.toUpperCase()}
            </div>
          </div>
          <div className="flex flex-col justify-center">
            <span className="text-[9px] font-black uppercase tracking-[0.2em] text-on-surface-variant/60">Location</span>
            <select className="bg-transparent font-serif text-lg font-bold text-secondary outline-none appearance-none cursor-pointer">
              <option>Cyberabad</option>
              <option>Hyderabad</option>
              <option>Malkajgiri</option>
            </select>
          </div>
        </div>
        <button className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-primary/5 transition-colors text-primary">
          <Search className="w-5 h-5" />
        </button>
      </header>

      <main className="flex-1 overflow-y-auto">
        
        {/* Personalized Greeting */}
        <section className="px-5 pt-8 pb-4">
          <div className="space-y-1">
            <p className="font-bold text-[10px] text-secondary uppercase tracking-[0.2em] opacity-80">Namaste, {userName} 🙏</p>
            <h1 className="text-3xl font-serif font-bold text-on-surface leading-tight">Find your peace today</h1>
          </div>
        </section>

        {/* Active Sevas Card */}
        <section id="tour-active-sevas" className="px-5 mb-8">
          <div className="relative overflow-hidden rounded-[2.5rem] p-6 spiritual-gradient text-white shadow-level-2">
            <div className="relative z-10 flex justify-between items-start">
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-primary-fixed" />
                  <span className="text-[10px] font-black uppercase tracking-[0.2em]">Active Sevas</span>
                </div>
                {activeBooking ? (
                  <div>
                    <p className="text-xl font-serif font-bold leading-tight">{activeBooking.event_slot.event.title}</p>
                    <p className="text-[11px] opacity-80 mt-1 font-bold uppercase tracking-wider">
                      {new Date(activeBooking.event_slot.start_time).toLocaleString('en-IN', { weekday: 'long', hour: 'numeric', minute: '2-digit' })}
                    </p>
                  </div>
                ) : (
                  <div>
                    <p className="text-lg font-serif font-bold leading-tight">No upcoming rituals</p>
                    <p className="text-[11px] opacity-80 mt-1 font-bold">Book a seva to see it here</p>
                  </div>
                )}
                <button className="bg-white/20 backdrop-blur-md px-5 py-2.5 rounded-full text-[10px] font-black uppercase tracking-[0.2em] border border-white/20 active:scale-95 transition-all">
                  {activeBooking ? 'View Pass' : 'Explore'}
                </button>
              </div>
              <div className="w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/10">
                <Ticket className="w-8 h-8 text-white/40" />
              </div>
            </div>
            <div className="absolute -right-8 -bottom-8 w-32 h-32 bg-white/5 rounded-full blur-2xl"></div>
          </div>
        </section>

        {/* Divine Calendar */}
        <section id="tour-calendar" className="mb-10">
          <div className="px-5 flex justify-between items-end mb-4">
            <h2 className="text-xl font-serif font-bold text-secondary flex items-center gap-2">
              Divine Calendar <span className="text-base opacity-50">🌼🥥</span>
            </h2>
            <button className="text-[10px] font-black text-primary uppercase tracking-widest flex items-center gap-1">
              Full View <ChevronRight className="w-3 h-3" />
            </button>
          </div>
          <div className="flex gap-6 overflow-x-auto px-5 pb-4 hide-scrollbar snap-x">
            {[
              { name: 'Diwali', date: 'Nov 12', icon: '🪔' },
              { name: 'Chhath Puja', date: 'Nov 17', icon: '☀️' },
              { name: 'Ekadashi', date: 'Nov 23', icon: '🌙' },
            ].map((f, i) => (
              <div key={f.name} className={`min-w-[120px] flex flex-col items-center gap-3 snap-center transition-opacity ${i === 0 ? '' : 'opacity-50'}`}>
                <div className={`w-20 h-20 rounded-full flex items-center justify-center text-3xl bg-white shadow-level-1 border-2 ${i === 0 ? 'border-primary/30' : 'border-transparent'}`}>
                  {f.icon}
                </div>
                <div className="text-center">
                  <p className="text-[11px] font-bold text-secondary uppercase tracking-wider">{f.name}</p>
                  <p className="text-[9px] font-black text-on-surface-variant/40 uppercase tracking-[0.2em]">{f.date}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Offering Bar */}
        <section id="tour-intent" className="mb-10">
          <div className="px-5 mb-4">
             <h3 className="text-[10px] font-black text-on-surface-variant/30 uppercase tracking-[0.3em]">Rituals by Intent</h3>
          </div>
          <Suspense fallback={<div className="h-14" />}>
            <OfferingBar />
          </Suspense>
        </section>

        {/* Trending Near You (Bento Grid) */}
        <section className="px-5 mb-10">
          <div className="flex justify-between items-end mb-6">
            <h2 className="text-xl font-serif font-bold text-secondary">Trending Near You <span className="text-xs opacity-40 ml-1">🔴🟡</span></h2>
          </div>
          <div className="flex flex-col sm:grid sm:grid-cols-2 gap-4">
            {temples.length > 0 && (
              <>
                {/* Large Featured Card */}
                <Link href={`/temples/${temples[0].id}`} className="col-span-2 relative h-64 rounded-[2.5rem] overflow-hidden group shadow-level-2">
                  <img src={getImageUrl(temples[0].images?.[0]?.image, 'https://images.unsplash.com/photo-1590731130394-77c8e9c39ac1?auto=format&fit=crop&q=80&w=800')} 
                       className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" alt={temples[0].name} />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
                  <div className="absolute bottom-6 left-6 right-6 flex justify-between items-end">
                    <div className="text-white">
                      <span className="bg-primary/90 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-wider mb-2 inline-block backdrop-blur-sm shadow-level-1">Most Visited</span>
                      <h3 className="text-2xl font-serif font-bold leading-tight">{temples[0].name}</h3>
                      <p className="text-[11px] font-bold opacity-80 uppercase tracking-widest">{temples[0].city}</p>
                    </div>
                    <div className="flex items-center gap-1 bg-white/20 backdrop-blur-md px-3 py-2 rounded-2xl border border-white/20 text-white font-bold text-xs">
                      <Star className="w-3 h-3 fill-primary-fixed text-primary-fixed" />
                      4.9
                    </div>
                  </div>
                </Link>

                {/* Smaller items */}
                {temples.slice(1, 3).map((t) => (
                  <Link key={t.id} href={`/temples/${t.id}`} className="relative h-48 rounded-[2rem] overflow-hidden group shadow-level-1">
                    <img src={getImageUrl(t.images?.[0]?.image, 'https://images.unsplash.com/photo-1590731130394-77c8e9c39ac1?auto=format&fit=crop&q=80&w=400')} 
                         className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" alt={t.name} />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent"></div>
                    <div className="absolute bottom-4 left-4 right-4">
                      <h4 className="text-sm font-serif font-bold text-white truncate">{t.name}</h4>
                      <p className="text-[9px] font-bold text-white/70 uppercase tracking-widest">1.2 km away</p>
                    </div>
                  </Link>
                ))}
              </>
            )}
          </div>
        </section>

      </main>

      {/* Floating Action Button (Map) */}
      <Link id="tour-fab" href="/discover" className="fixed bottom-24 right-6 w-14 h-14 bg-secondary text-on-secondary rounded-[1.2rem] shadow-level-3 flex items-center justify-center active:scale-90 transition-transform z-40 border-4 border-surface">
        <MapPin className="w-6 h-6" />
      </Link>
    </div>
  );
}

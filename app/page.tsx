import React from 'react';
import { 
  Search, 
  LayoutGrid, 
  MapPin, 
  ChevronDown, 
  Star, 
  Home as HomeIcon, 
  Compass, 
  CalendarDays, 
  User,
  Settings2
} from 'lucide-react';
import Link from 'next/link';

import { Suspense } from 'react';
import OfferingBar from './components/OfferingBar';

async function getTemples(benefit?: string) {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
    let url = `${baseUrl}/api/temples/`;
    if (benefit) {
      // In a real scenario, you might filter temples by benefit_tags too
      // For now, we'll fetch all and show how it could be filtered
      // Or we could fetch events if the user selected a benefit
      url += `?benefit=${benefit}`;
    }
    
    const res = await fetch(url, { cache: 'no-store' });
    if (!res.ok) throw new Error('Failed to fetch temples');
    const data = await res.json();
    return Array.isArray(data) ? data : (data.results || []);
  } catch (err) {
    console.error(err);
    return [];
  }
}

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ benefit?: string }>;
}) {
  const { benefit } = await searchParams;
  const temples = await getTemples(benefit);

  return (
    <div className="flex flex-col h-full relative pb-20 bg-surface overflow-hidden font-sans">
      
      {/* Top Header */}
      <header className="px-5 pt-10 pb-4 bg-surface z-20">
        <div className="flex items-center gap-2 mb-4">
           <Search className="w-5 h-5 text-on-surface-variant/40 absolute ml-4" />
           <input 
              type="text" 
              placeholder="Search temples, sevas..." 
              className="w-full pl-12 pr-12 py-3 bg-surface-dim/50 border border-transparent rounded-xl text-sm font-medium text-on-surface placeholder-on-surface-variant/40 outline-none focus:bg-surface-bright focus:border-primary/20 transition-all"
            />
            <div className="absolute right-9 flex items-center gap-2">
               <div className="w-[1px] h-4 bg-outline/20"></div>
               <LayoutGrid className="w-5 h-5 text-secondary" />
            </div>
        </div>

        <div className="flex items-center gap-1 text-xs font-bold text-on-surface-variant px-1">
          <MapPin className="w-3.5 h-3.5 text-secondary" />
          <span>Hyderabad, Telangana</span>
          <ChevronDown className="w-4 h-4 text-on-surface-variant/40" />
        </div>
      </header>

      <main className="flex-1 overflow-y-auto px-5 pt-2">
        
        {/* Hero Banner (Explore Nearby Temples) */}
        <div className="relative w-full h-44 rounded-[2.5rem] bg-secondary overflow-hidden mb-8 shadow-level-2 flex flex-col justify-end p-8">
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1590731130394-77c8e9c39ac1?auto=format&fit=crop&q=80&w=800')] bg-cover bg-center opacity-30 mix-blend-overlay"></div>
          <div className="absolute inset-0 bg-gradient-to-t from-secondary via-secondary/40 to-transparent"></div>
          <div className="relative z-10">
            <h2 className="text-white font-serif font-bold text-2xl tracking-tight leading-tight mb-2">Sacred Discoveries</h2>
            <p className="text-on-secondary/70 text-[10px] font-bold uppercase tracking-[0.2em]">Find peace in your neighborhood</p>
          </div>
        </div>

        {/* Offering Bar / Search Tags */}
        <div className="mb-8">
           <h3 className="text-[10px] font-bold text-on-surface-variant/40 uppercase tracking-[0.3em] mb-4 ml-1">Rituals by Intent</h3>
           <Suspense fallback={<div className="h-12 w-full animate-pulse bg-surface-dim rounded-full"></div>}>
             <OfferingBar />
           </Suspense>
        </div>

        {/* Nearby Temples Section */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-serif font-bold text-on-surface">Nearby Temples</h3>
            <button className="text-[10px] font-bold text-secondary uppercase tracking-widest">See All</button>
          </div>
          
          <div className="flex gap-4 overflow-x-auto pb-6 -mx-5 px-5 hide-scrollbar snap-x">
             {temples.length === 0 ? (
               <div className="w-full text-center py-12 px-6 text-on-surface-variant/40 text-sm font-medium italic border border-dashed border-outline/20 rounded-[2rem] bg-surface-dim/30">
                 No temples found matching your preferences.
               </div>
             ) : (
               temples.map((temple: any, index: number) => (
                 <div key={temple.id} className="min-w-[260px] max-w-[260px] bg-surface-bright rounded-[2.5rem] p-4 shadow-level-1 border border-outline/5 snap-center flex flex-col group transition-all hover:shadow-level-2">
                   <div className="relative w-full h-40 rounded-[2rem] overflow-hidden mb-4 bg-surface-dim">
                     <img 
                       src={temple.images?.[0]?.image || `https://images.unsplash.com/photo-${[
                         '1582510003544-4d00b7f74220',
                         '1601058497548-f247dfe3398c',
                         '1590731130394-77c8e9c39ac1'
                       ][index % 3]}?auto=format&fit=crop&q=80&w=400`} 
                       alt={temple.name} 
                       className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                     />
                     <div className="absolute top-3 left-3 bg-surface-bright/90 backdrop-blur-md px-2.5 py-1.5 rounded-full text-[10px] font-bold flex items-center gap-1 shadow-level-1 text-on-surface">
                       <MapPin className="w-3 h-3 text-secondary" />
                       1.2 km
                     </div>
                     {temple.is_featured && (
                        <div className="absolute top-3 right-3 bg-secondary/90 backdrop-blur-md px-2.5 py-1.5 rounded-full text-[9px] font-bold text-on-secondary shadow-level-1 uppercase tracking-wider">
                          Featured
                        </div>
                     )}
                   </div>
                   <div className="px-1">
                      <h4 className="font-serif font-bold text-on-surface text-lg mb-1 line-clamp-1 leading-tight">
                        {temple.name}
                      </h4>
                      <p className="text-[10px] text-on-surface-variant font-bold uppercase tracking-wider mb-4 flex items-center gap-2">
                        <span className="w-1 h-1 rounded-full bg-secondary"></span>
                        {temple.city}, {temple.state}
                      </p>
                      <Link href={`/temples/${temple.id}`} className="block w-full py-3.5 rounded-full bg-primary text-on-primary font-bold text-[10px] uppercase tracking-[0.25em] active:scale-95 transition-all text-center shadow-level-1 hover:shadow-level-2">
                        View Sevas
                      </Link>
                   </div>
                 </div>
               ))
             )}
          </div>
        </div>

        {/* Vertical List Section */}
        <div className="space-y-4 mb-10">
           {temples.slice(0, 3).map((temple: any, index: number) => (
              <div key={temple.id + '_list'} className="flex gap-4 bg-surface-bright p-3 rounded-2xl shadow-level-1 border border-outline/5 items-center">
                 <div className="w-20 h-20 rounded-xl overflow-hidden bg-surface-dim flex-shrink-0">
                    <img 
                      src={`https://images.unsplash.com/photo-${[
                        '1601058497548-f247dfe3398c',
                        '1590731130394-77c8e9c39ac1',
                        '1582510003544-4d00b7f74220'
                      ][index % 3]}?auto=format&fit=crop&q=80&w=200`} 
                      alt={temple.name} 
                      className="w-full h-full object-cover"
                    />
                 </div>
                 <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start mb-0.5">
                       <h5 className="font-serif font-bold text-on-surface text-sm truncate">{temple.name}</h5>
                       <div className="flex items-center gap-1 text-[10px] font-bold text-on-surface">
                          <Star className="w-3 h-3 text-primary fill-primary" />
                          4.8
                       </div>
                    </div>
                    <p className="text-[11px] text-on-surface-variant font-medium mb-2 truncate">Hindu {temple.city}, Info</p>
                    <div className="flex items-center gap-1 text-[11px] font-bold text-on-surface-variant">
                       <MapPin className="w-3 h-3 text-secondary" />
                       1.2 km
                    </div>
                 </div>
                 <div className="p-2 text-secondary">
                    <ChevronDown className="w-5 h-5 -rotate-90" />
                 </div>
              </div>
           ))}
        </div>

      </main>

      {/* Bottom Navigation */}
      <nav className="absolute bottom-0 w-full bg-white border-t border-gray-100 px-6 py-4 flex justify-between items-center pb-safe z-50 shadow-lg">
        <div className="flex flex-col items-center gap-1 cursor-pointer">
          <HomeIcon className="w-5 h-5 text-brand-saffron" />
          <span className="text-[9px] font-bold text-brand-saffron uppercase tracking-widest">Home</span>
        </div>
        <Link href="/map" className="flex flex-col items-center gap-1 cursor-pointer opacity-40 hover:opacity-100 transition-opacity">
          <Search className="w-5 h-5 text-gray-500" />
          <span className="text-[9px] font-bold text-gray-500 uppercase tracking-widest">Explore</span>
        </Link>
        <Link href="/bookings" className="flex flex-col items-center gap-1 cursor-pointer opacity-40 hover:opacity-100 transition-opacity">
          <CalendarDays className="w-5 h-5 text-gray-500" />
          <span className="text-[9px] font-bold text-gray-500 uppercase tracking-widest">Bookings</span>
        </Link>

        <Link href="/profile" className="flex flex-col items-center gap-1 cursor-pointer opacity-40 hover:opacity-100 transition-opacity">
          <User className="w-5 h-5 text-gray-500" />
          <span className="text-[9px] font-bold text-gray-500 uppercase tracking-widest">Profile</span>
        </Link>
      </nav>
    </div>
  );
}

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

async function getTemples() {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_API_URL || (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:8000');
    const res = await fetch(`${baseUrl}/api/temples/`, { cache: 'no-store' });
    if (!res.ok) throw new Error('Failed to fetch temples');
    const data = await res.json();
    return Array.isArray(data) ? data : (data.results || []);
  } catch (err) {
    console.error(err);
    return [];
  }
}

export default async function Page() {
  const temples = await getTemples();

  return (
    <div className="flex flex-col h-full relative pb-20 bg-[#FDFCFB] overflow-hidden font-inter">
      
      {/* Top Header */}
      <header className="px-5 pt-10 pb-4 bg-[#FDFCFB] z-20">
        <div className="flex items-center gap-2 mb-4">
           <Search className="w-5 h-5 text-gray-400 absolute ml-4" />
           <input 
              type="text" 
              placeholder="Search temples, sevas..." 
              className="w-full pl-12 pr-12 py-3 bg-gray-100/50 border border-transparent rounded-xl text-sm font-medium text-gray-700 placeholder-gray-400 outline-none focus:bg-white focus:border-brand-saffron/20 transition-all"
            />
            <div className="absolute right-9 flex items-center gap-2">
               <div className="w-[1px] h-4 bg-gray-300"></div>
               <LayoutGrid className="w-5 h-5 text-brand-maroon" />
            </div>
        </div>

        <div className="flex items-center gap-1 text-xs font-bold text-gray-600 px-1">
          <MapPin className="w-3.5 h-3.5 text-brand-maroon" />
          <span>Hyderabad, Telangana</span>
          <ChevronDown className="w-4 h-4 text-gray-400" />
        </div>
      </header>

      <main className="flex-1 overflow-y-auto px-5 pt-2">
        
        {/* Hero Banner (Explore Nearby Temples) */}
        <div className="relative w-full h-36 rounded-3xl bg-brand-maroon overflow-hidden mb-8 premium-shadow flex items-center justify-center">
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
          <div className="relative z-10 flex flex-col items-center">
            <div className="text-4xl mb-2">🪔</div>
            <h2 className="text-white font-bold text-lg">Explore Nearby Temples</h2>
            <div className="flex gap-1 mt-2">
               <div className="w-1.5 h-1.5 rounded-full bg-white"></div>
               <div className="w-1.5 h-1.5 rounded-full bg-white/30"></div>
            </div>
          </div>
        </div>

        {/* Nearby Temples Section */}
        <div className="mb-4">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Nearby Nearby Temples</h3>
          
          <div className="flex gap-4 overflow-x-auto pb-6 -mx-5 px-5 hide-scrollbar snap-x">
             {temples.length === 0 ? (
               <div className="w-full text-center py-8 text-gray-400 text-sm font-medium italic border border-dashed border-gray-200 rounded-2xl">
                 No temples found in your area.
               </div>
             ) : (
               temples.map((temple: any, index: number) => (
                <div key={temple.id} className="min-w-[240px] max-w-[240px] bg-white rounded-2xl p-3 shadow-sm border border-gray-100 snap-center flex flex-col group">
                  <div className="relative w-full h-32 rounded-xl overflow-hidden mb-3 bg-gray-100">
                    <img 
                      src={`https://images.unsplash.com/photo-${[
                        '1582510003544-4d00b7f74220',
                        '1601058497548-f247dfe3398c',
                        '1590731130394-77c8e9c39ac1'
                      ][index % 3]}?auto=format&fit=crop&q=80&w=400`} 
                      alt={temple.name} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-2 left-2 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-md text-[10px] font-bold flex items-center gap-1 shadow-sm text-gray-800">
                      <MapPin className="w-3 h-3 text-gray-500" />
                      1.2 km
                    </div>
                    <div className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-md text-[10px] font-bold flex items-center gap-1 shadow-sm text-gray-800">
                      <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />
                      4.6
                    </div>
                  </div>
                  <h4 className="font-bold text-gray-900 text-sm mb-0.5 line-clamp-1 leading-tight">
                    {temple.name}
                  </h4>
                  <p className="text-[10px] text-gray-400 font-medium mb-3">
                    Hindu {temple.city}, Info
                  </p>
                  <Link href={`/temples/${temple.id}`} className="w-full py-2 rounded-xl bg-brand-saffron text-white font-bold text-xs active:scale-95 transition-all text-center">
                    Book Seva
                  </Link>
                </div>
               ))
             )}
          </div>
        </div>

        {/* Vertical List Section */}
        <div className="space-y-4 mb-10">
           {temples.slice(0, 3).map((temple: any, index: number) => (
              <div key={temple.id + '_list'} className="flex gap-4 bg-white p-3 rounded-2xl shadow-sm border border-gray-100 items-center">
                 <div className="w-20 h-20 rounded-xl overflow-hidden bg-gray-100 flex-shrink-0">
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
                       <h5 className="font-bold text-gray-900 text-sm truncate">{temple.name}</h5>
                       <div className="flex items-center gap-1 text-[10px] font-bold text-gray-800">
                          <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />
                          4.8
                       </div>
                    </div>
                    <p className="text-[10px] text-gray-400 font-medium mb-2 truncate">Hindu {temple.city}, Info</p>
                    <div className="flex items-center gap-1 text-[10px] font-bold text-gray-600">
                       <MapPin className="w-3 h-3 text-brand-maroon" />
                       1.2 km
                    </div>
                 </div>
                 <div className="p-2 text-brand-maroon">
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

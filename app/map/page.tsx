'use client';

import React from 'react';
import { 
  ChevronLeft, 
  Search, 
  SlidersHorizontal,
  Navigation,
  MapPin,
  Star
} from 'lucide-react';
import Link from 'next/link';

export default function MapViewPage() {
  return (
    <div className="flex flex-col h-full bg-white relative overflow-hidden font-inter">
      
      {/* Search Overlay */}
      <div className="absolute top-12 left-6 right-6 z-20 space-y-4">
        <div className="flex gap-3 items-center">
           <Link href="/" className="p-3.5 rounded-2xl bg-white shadow-xl text-gray-400">
             <ChevronLeft className="w-5 h-5" />
           </Link>
           <h2 className="flex-1 text-center font-black text-gray-900 text-base font-outfit pr-10">Find Temples</h2>
        </div>
        
        <div className="flex gap-3">
           <div className="flex-1 bg-white shadow-xl rounded-2xl px-5 py-3.5 flex items-center gap-3">
              <Search className="w-5 h-5 text-gray-400" />
              <input 
                type="text" 
                placeholder="Search filters" 
                className="flex-1 bg-transparent border-none outline-none text-sm font-bold text-gray-700 placeholder-gray-300"
              />
              <SlidersHorizontal className="w-4 h-4 text-gray-300" />
           </div>
           <button className="bg-brand-maroon p-4 rounded-2xl shadow-xl shadow-brand-maroon/30 text-white">
              <SettingsIcon />
           </button>
        </div>
      </div>

      {/* Map Content (Simulated with Gradient and Pins) */}
      <div className="flex-1 bg-orange-50/30 relative">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/natural-paper.png')] opacity-20"></div>
        
        {/* Simulated Map Pins */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
           <h3 className="text-2xl font-black text-gray-200 uppercase tracking-[0.5em] select-none">Hyderabad</h3>
        </div>

        {[
          { top: '35%', left: '30%', name: 'Birla Mandir' },
          { top: '45%', left: '60%', name: 'ISKCON' },
          { top: '65%', left: '40%', name: 'Chilkur Balaji' },
          { top: '25%', left: '70%', name: 'Keesaragutta' }
        ].map((pin, i) => (
          <div key={i} className="absolute flex flex-col items-center gap-1" style={{ top: pin.top, left: pin.left }}>
             <div className="p-2 rounded-full bg-brand-maroon shadow-lg border-2 border-white animate-bounce">
                <MapPin className="w-4 h-4 text-white fill-white" />
             </div>
             <span className="text-[9px] font-black bg-white/80 backdrop-blur-sm px-2 py-0.5 rounded-md shadow-sm border border-white/50">{pin.name}</span>
          </div>
        ))}

        <button className="absolute bottom-80 right-6 p-4 rounded-2xl bg-white shadow-xl text-brand-maroon border border-gray-100 active:scale-95 transition-all">
           <Navigation className="w-5 h-5" />
        </button>
      </div>

      {/* Temple Card Bottom Sheet Overlay */}
      <div className="absolute bottom-0 w-full p-6 bg-white rounded-t-[3rem] shadow-[0_-20px_60px_rgba(0,0,0,0.1)] z-30 pb-safe">
         <div className="w-12 h-1.5 bg-gray-100 rounded-full mx-auto mb-6"></div>
         
         <div className="flex gap-4 mb-6">
            <div className="w-24 h-24 rounded-3xl overflow-hidden bg-gray-100 flex-shrink-0 shadow-inner">
               <img 
                 src="https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&q=80&w=200"
                 alt="Birla Mandir"
                 className="w-full h-full object-cover"
               />
            </div>
            <div className="flex-1 flex flex-col justify-center">
               <h4 className="font-black text-gray-900 text-lg font-outfit mb-0.5">Birla Mandir</h4>
               <p className="text-xs font-bold text-gray-400 mb-2 uppercase tracking-tighter">White marble temple, Lord Venkateswara</p>
               <div className="flex gap-0.5">
                  {[1,2,3,4,5].map(i => <Star key={i} className="w-3.5 h-3.5 text-yellow-500 fill-yellow-500" />)}
               </div>
            </div>
         </div>

         <div className="flex gap-4">
            <button className="flex-1 py-4 rounded-2xl border-2 border-brand-maroon text-brand-maroon font-black text-xs uppercase tracking-widest active:scale-[0.98] transition-all">
               View Details
            </button>
            <button className="flex-1 py-4 rounded-2xl bg-brand-maroon text-white font-black text-xs uppercase tracking-widest shadow-xl shadow-brand-maroon/30 active:scale-[0.98] transition-all">
               Book Seva
            </button>
         </div>
      </div>
    </div>
  );
}

function SettingsIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
       <line x1="4" y1="21" x2="4" y2="14" /><line x1="4" y1="10" x2="4" y2="3" />
       <line x1="12" y1="21" x2="12" y2="12" /><line x1="12" y1="8" x2="12" y2="3" />
       <line x1="20" y1="21" x2="20" y2="16" /><line x1="20" y1="12" x2="20" y2="3" />
       <line x1="2" y1="14" x2="6" y2="14" /><line x1="10" y1="12" x2="14" y2="12" />
       <line x1="18" y1="16" x2="22" y2="16" />
    </svg>
  );
}

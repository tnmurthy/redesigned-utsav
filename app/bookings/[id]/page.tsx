'use client';

import React from 'react';
import { 
  ChevronLeft, 
  Download, 
  Share2,
  Calendar,
  MessageCircle,
  MapPin,
  Clock,
  User,
  QrCode
} from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';

export default function TicketPage() {
  const { id } = useParams();

  return (
    <div className="flex flex-col h-full bg-[#FDFCFB] relative overflow-hidden font-inter">
      
      {/* Background Mandala Accent */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-brand-saffron/5 rounded-full blur-[100px] pointer-events-none"></div>

      {/* Header */}
      <header className="px-6 pt-12 pb-4 flex items-center justify-between relative z-10">
        <Link href="/bookings" className="p-2 rounded-xl bg-white shadow-sm border border-gray-100 text-gray-400">
           <ChevronLeft className="w-5 h-5" />
        </Link>
        <div className="flex items-center gap-1">
          <span className="text-xl font-black text-brand-maroon font-outfit">Temple</span>
          <span className="text-xl font-black text-brand-saffron font-outfit">Utsav</span>
        </div>
        <button className="p-2 rounded-xl bg-white shadow-sm border border-gray-100 text-gray-400">
           <Download className="w-5 h-5" />
        </button>
      </header>

      <main className="flex-1 overflow-y-auto px-6 pt-2 pb-10 relative z-10">
        
        {/* Success Header */}
        <div className="flex flex-col items-center text-center mb-10">
           <div className="relative mb-6">
              <div className="w-32 h-32 rounded-full bg-brand-saffron/10 flex items-center justify-center border-4 border-white shadow-2xl relative z-10">
                 <div className="text-6xl animate-pulse">🪔</div>
              </div>
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-40 h-40 bg-brand-saffron/20 rounded-full blur-2xl animate-pulse"></div>
           </div>
           <h2 className="text-2xl font-black text-gray-900 mb-2 font-outfit">Seva Booked<br/>Successfully</h2>
           <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Your ticket and details are below</p>
        </div>

        {/* Ticket Card */}
        <div className="bg-white rounded-[3rem] p-8 shadow-2xl shadow-gray-200/60 border border-gray-50 relative mb-10">
           <div className="space-y-6">
              <div>
                 <label className="text-[9px] font-black text-gray-300 uppercase tracking-widest mb-1 block">Temple</label>
                 <p className="text-sm font-black text-gray-800 flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-brand-maroon" />
                    Birla Mandir, Hyderabad
                 </p>
              </div>
              
              <div className="flex justify-between">
                 <div>
                    <label className="text-[9px] font-black text-gray-300 uppercase tracking-widest mb-1 block">Date</label>
                    <p className="text-sm font-black text-gray-800 flex items-center gap-2">
                       <Calendar className="w-4 h-4 text-brand-maroon" />
                       Oct 28, Mon
                    </p>
                 </div>
                 <div className="text-right">
                    <label className="text-[9px] font-black text-gray-300 uppercase tracking-widest mb-1 block text-right">Time</label>
                    <p className="text-sm font-black text-gray-800 flex items-center gap-2 justify-end">
                       <Clock className="w-4 h-4 text-brand-maroon" />
                       07:30 AM
                    </p>
                 </div>
              </div>

              <div className="flex justify-between">
                 <div>
                    <label className="text-[9px] font-black text-gray-300 uppercase tracking-widest mb-1 block">Seva</label>
                    <p className="text-sm font-black text-gray-800">Special Darshan</p>
                 </div>
                 <div className="text-right">
                    <label className="text-[9px] font-black text-gray-300 uppercase tracking-widest mb-1 block text-right">Attendees</label>
                    <p className="text-sm font-black text-gray-800 flex items-center gap-2 justify-end">
                       <User className="w-4 h-4 text-brand-maroon" />
                       2 Adults
                    </p>
                 </div>
              </div>

              <div className="pt-8 border-t border-dashed border-gray-100 flex flex-col items-center">
                 <div className="w-44 h-44 bg-gray-50 rounded-3xl p-4 flex items-center justify-center border border-gray-100 shadow-inner mb-4">
                    <QrCode className="w-full h-full text-gray-900" strokeWidth={1.5} />
                 </div>
                 <p className="text-[9px] font-black text-gray-300 uppercase tracking-[0.3em]">Booking ID: {id}</p>
              </div>
           </div>
           
           {/* Ticket Cutouts */}
           <div className="absolute top-1/2 -left-4 -translate-y-1/2 w-8 h-8 bg-[#FDFCFB] rounded-full border-r border-gray-100"></div>
           <div className="absolute top-1/2 -right-4 -translate-y-1/2 w-8 h-8 bg-[#FDFCFB] rounded-full border-l border-gray-100"></div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-4 px-2">
           <button className="w-full py-4 rounded-2xl bg-brand-maroon text-white font-black text-xs uppercase tracking-[0.2em] shadow-xl shadow-brand-maroon/30 active:scale-[0.98] transition-all flex items-center justify-center gap-3">
              <Calendar className="w-5 h-5" />
              Add to Calendar
           </button>
           <button className="w-full py-4 rounded-2xl bg-green-600 text-white font-black text-xs uppercase tracking-[0.2em] shadow-xl shadow-green-600/30 active:scale-[0.98] transition-all flex items-center justify-center gap-3">
              <MessageCircle className="w-5 h-5" />
              Share on WhatsApp
           </button>
        </div>
      </main>
    </div>
  );
}

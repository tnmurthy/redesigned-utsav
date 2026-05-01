'use client';

import React, { useState } from 'react';
import { 
  ChevronLeft, 
  CheckCircle2, 
  Clock, 
  MapPin,
  ChevronRight
} from 'lucide-react';
import Link from 'next/link';

export default function MyBookingsPage() {
  const [activeTab, setActiveTab] = useState('Upcoming');

  const bookings = [
    {
      id: 'TU-241028-001',
      temple: 'Birla Mandir',
      seva: 'Special Darshan',
      date: 'OCT 28',
      time: '7:30 AM - 9:00 AM',
      status: 'CONFIRMED',
      color: 'bg-green-500'
    },
    {
      id: 'TU-241030-002',
      temple: 'Chilkur Balaji Temple',
      seva: 'Archana Seva',
      date: 'OCT 30',
      time: '10:00 AM',
      status: 'PENDING',
      color: 'bg-orange-500'
    },
    {
      id: 'TU-241103-003',
      temple: 'Yadagirigutta Temple',
      seva: 'Satyanarayana Vratam',
      date: 'NOV 3',
      time: '5:00 PM',
      status: 'CONFIRMED',
      color: 'bg-green-500'
    }
  ];

  return (
    <div className="flex flex-col h-full bg-[#FDFCFB] relative overflow-hidden font-inter">
      
      {/* Header */}
      <header className="px-6 pt-12 pb-6 flex items-center justify-between bg-white/80 backdrop-blur-md sticky top-0 z-20">
        <Link href="/" className="p-2 rounded-xl bg-gray-50 text-gray-400">
           <ChevronLeft className="w-5 h-5" />
        </Link>
        <h2 className="font-black text-gray-900 text-base font-outfit">My Bookings</h2>
        <div className="w-10"></div>
      </header>

      <main className="flex-1 overflow-y-auto px-6 pt-4 pb-20">
        
        {/* Tabs */}
        <div className="flex p-1.5 bg-gray-100 rounded-2xl mb-8">
           {['Upcoming', 'Past', 'Canceled'].map(tab => (
             <button 
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === tab ? 'bg-brand-maroon text-white shadow-lg shadow-brand-maroon/20' : 'text-gray-400'}`}
             >
               {tab}
             </button>
           ))}
        </div>

        {/* Bookings List */}
        <div className="space-y-6">
           {bookings.map((booking, i) => (
              <Link href={`/bookings/${booking.id}`} key={booking.id} className="block group">
                <div className="bg-white rounded-[2rem] p-5 shadow-xl shadow-gray-200/50 border border-gray-50 active:scale-[0.98] transition-all">
                  <div className="flex items-center gap-5 mb-5">
                    <div className="w-16 h-16 rounded-2xl bg-orange-50 flex flex-col items-center justify-center text-orange-900 shadow-sm border border-orange-100/50">
                       <span className="text-[9px] font-black uppercase tracking-tighter">{booking.date.split(' ')[0]}</span>
                       <span className="text-xl font-black">{booking.date.split(' ')[1]}</span>
                    </div>
                    <div className="flex-1">
                       <div className="flex justify-between items-start mb-0.5">
                          <h4 className="font-black text-gray-900 text-sm font-outfit">{booking.temple}</h4>
                          <div className="w-6 h-6 rounded-lg bg-brand-maroon/10 flex items-center justify-center">
                             <div className="w-1.5 h-1.5 rounded-full bg-brand-maroon animate-pulse"></div>
                          </div>
                       </div>
                       <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">{booking.seva}</p>
                       <div className="flex items-center gap-1 text-[10px] font-bold text-gray-400">
                          <Clock className="w-3 h-3" />
                          <span>{booking.time}</span>
                       </div>
                    </div>
                  </div>

                  <div className="flex justify-between items-center">
                     <div className={`px-4 py-1.5 rounded-full ${booking.status === 'CONFIRMED' ? 'bg-green-50 text-green-600' : 'bg-orange-50 text-orange-600'} text-[9px] font-black flex items-center gap-1.5 uppercase tracking-widest`}>
                        <CheckCircle2 className="w-3 h-3" />
                        {booking.status}
                     </div>
                     <ChevronRight className="w-5 h-5 text-gray-200 group-hover:text-brand-maroon transition-colors" />
                  </div>
                </div>
              </Link>
           ))}
        </div>

      </main>

      {/* Bottom Nav Placeholder */}
      <div className="h-20 flex-shrink-0"></div>
    </div>
  );
}

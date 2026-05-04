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
    <div className="flex flex-col h-full bg-surface relative overflow-hidden font-sans">
      
      {/* Header */}
      <header className="px-6 pt-12 pb-6 flex items-center justify-between bg-surface/80 backdrop-blur-md sticky top-0 z-20">
        <Link href="/" className="p-2 rounded-xl bg-surface-dim text-on-surface-variant/40">
           <ChevronLeft className="w-5 h-5" />
        </Link>
        <h2 className="font-serif font-bold text-on-surface text-lg">My Bookings</h2>
        <div className="w-10"></div>
      </header>

      <main className="flex-1 overflow-y-auto px-6 pt-4 pb-20">
        
        {/* Tabs */}
        <div className="flex p-1.5 bg-surface-dim rounded-2xl mb-8">
           {['Upcoming', 'Past', 'Canceled'].map(tab => (
             <button 
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 py-2.5 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all ${activeTab === tab ? 'bg-secondary text-on-secondary shadow-level-1' : 'text-on-surface-variant/40'}`}
             >
               {tab}
             </button>
           ))}
        </div>

        {/* Bookings List */}
        <div className="space-y-6">
           {bookings.map((booking, i) => (
              <Link href={`/bookings/${booking.id}`} key={booking.id} className="block group">
                <div className="bg-surface-bright rounded-[2rem] p-5 shadow-level-1 border border-outline/5 active:scale-[0.98] transition-all">
                  <div className="flex items-center gap-5 mb-5">
                    <div className="w-16 h-16 rounded-2xl bg-primary/10 flex flex-col items-center justify-center text-primary shadow-inner border border-primary/5">
                       <span className="text-[9px] font-bold uppercase tracking-tighter">{booking.date.split(' ')[0]}</span>
                       <span className="text-xl font-serif font-bold">{booking.date.split(' ')[1]}</span>
                    </div>
                    <div className="flex-1">
                       <div className="flex justify-between items-start mb-0.5">
                          <h4 className="font-serif font-bold text-on-surface text-base leading-tight">{booking.temple}</h4>
                          <div className="w-6 h-6 rounded-lg bg-secondary/10 flex items-center justify-center">
                             <div className="w-1.5 h-1.5 rounded-full bg-secondary animate-pulse"></div>
                          </div>
                       </div>
                       <p className="text-[11px] font-semibold text-on-surface-variant uppercase tracking-tight mb-1">{booking.seva}</p>
                       <div className="flex items-center gap-1 text-[11px] font-semibold text-on-surface-variant/60">
                          <Clock className="w-3 h-3" />
                          <span>{booking.time}</span>
                       </div>
                    </div>
                  </div>

                  <div className="flex justify-between items-center">
                     <div className={`px-4 py-1.5 rounded-full ${booking.status === 'CONFIRMED' ? 'bg-success/10 text-success' : 'bg-warning/10 text-warning'} text-[9px] font-bold flex items-center gap-1.5 uppercase tracking-widest`}>
                        <CheckCircle2 className="w-3 h-3" />
                        {booking.status}
                     </div>
                     <ChevronRight className="w-5 h-5 text-on-surface-variant/20 group-hover:text-secondary transition-colors" />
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

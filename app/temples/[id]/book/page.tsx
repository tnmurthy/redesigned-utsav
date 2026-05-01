'use client';

import React, { useState } from 'react';
import { 
  ChevronLeft, 
  ChevronRight,
  Plus,
  Minus,
  Info
} from 'lucide-react';
import Link from 'next/link';
import { useRouter, useParams } from 'next/navigation';

export default function BookingFlowPage() {
  const router = useRouter();
  const { id } = useParams();
  
  const [selectedDate, setSelectedDate] = useState(23);
  const [selectedTime, setSelectedTime] = useState('06:00 AM');
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(1);

  const dates = [
    { day: 'S', date: 10 },
    { day: 'M', date: 21 },
    { day: 'T', date: 18 },
    { day: 'W', date: 23 },
    { day: 'T', date: 14 },
    { day: 'F', date: 16 },
    { day: 'S', date: 16 },
    { day: 'S', date: 22 },
    { day: 'M', date: 23 },
    { day: 'T', date: 24 },
    { day: 'W', date: 25 },
    { day: 'T', date: 26 },
    { day: 'F', date: 27 },
    { day: 'S', date: 28 },
  ];

  const handleConfirm = () => {
    // In a real app, this would call the /api/bookings/hold endpoint
    router.push('/bookings/TU-241028-001');
  };

  return (
    <div className="flex flex-col h-full bg-[#FDFCFB] relative overflow-hidden font-inter">
      
      {/* Header */}
      <header className="px-6 pt-12 pb-6 flex items-center justify-between bg-[#FDFCFB]">
        <Link href={`/temples/${id}`} className="p-2 rounded-xl bg-gray-50 text-gray-400">
           <ChevronLeft className="w-5 h-5" />
        </Link>
        <div className="flex items-center gap-1">
          <span className="text-xl font-black text-brand-maroon font-outfit">Temple</span>
          <span className="text-xl font-black text-brand-saffron font-outfit">Utsav</span>
        </div>
        <div className="w-10"></div>
      </header>

      <main className="flex-1 overflow-y-auto px-6 pt-2 pb-32">
        <h2 className="text-lg font-black text-gray-900 mb-6 font-outfit">
          Confirm Booking - <br/>
          <span className="text-brand-maroon">Suprabhatam Seva</span>
        </h2>

        {/* Date Picker Section */}
        <div className="mb-8">
           <div className="flex justify-between items-center mb-4">
              <h3 className="text-sm font-black text-gray-900">Oct 2023</h3>
              <div className="flex gap-4">
                 <ChevronLeft className="w-4 h-4 text-gray-400" />
                 <ChevronRight className="w-4 h-4 text-gray-400" />
              </div>
           </div>
           
           <div className="flex gap-3 overflow-x-auto hide-scrollbar -mx-2 px-2">
              {dates.map((d, i) => (
                 <div 
                    key={i} 
                    onClick={() => setSelectedDate(d.date)}
                    className={`min-w-[40px] flex flex-col items-center gap-2 cursor-pointer transition-all ${selectedDate === d.date ? 'text-white' : 'text-gray-400'}`}
                 >
                    <span className="text-[10px] font-black uppercase tracking-tighter">{d.day}</span>
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-sm transition-all ${selectedDate === d.date ? 'bg-brand-maroon shadow-lg shadow-brand-maroon/30 scale-110' : 'bg-gray-50 border border-gray-100'}`}>
                       {d.date}
                    </div>
                 </div>
              ))}
           </div>
        </div>

        {/* Time Slots */}
        <div className="mb-8">
           <h3 className="text-sm font-black text-gray-900 mb-4">Time Slots</h3>
           <div className="flex gap-4">
              {['06:00 AM', '07:00 AM'].map(time => (
                 <button 
                    key={time}
                    onClick={() => setSelectedTime(time)}
                    className={`px-6 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all ${selectedTime === time ? 'bg-brand-maroon text-white shadow-lg shadow-brand-maroon/30' : 'bg-gray-50 border border-gray-100 text-gray-400'}`}
                 >
                    {time}
                 </button>
              ))}
           </div>
        </div>

        {/* Attendees */}
        <div className="mb-8">
           <h3 className="text-sm font-black text-gray-900 mb-4">Attendees</h3>
           <div className="flex items-center justify-between bg-gray-50 p-4 rounded-2xl border border-gray-100">
              <div className="flex gap-4 text-xs font-black text-gray-800">
                 <span>{adults} Adults</span>
                 <span className="text-gray-300">{children} Child</span>
              </div>
              <div className="flex items-center gap-3 bg-white p-1.5 rounded-xl shadow-sm border border-gray-100">
                 <button onClick={() => setAdults(Math.max(1, adults - 1))} className="p-1 text-gray-400"><Minus className="w-4 h-4" /></button>
                 <span className="w-1 h-1 rounded-full bg-gray-200"></span>
                 <button onClick={() => setAdults(adults + 1)} className="p-1 text-brand-maroon"><Plus className="w-4 h-4" /></button>
              </div>
           </div>
        </div>

        {/* Price Breakdown */}
        <div className="mb-8">
           <h3 className="text-sm font-black text-gray-900 mb-4">Price Breakdown</h3>
           <div className="space-y-3">
              <div className="flex justify-between text-xs font-bold text-gray-400">
                 <span>Seva</span>
                 <span className="text-gray-800">₹500</span>
              </div>
              <div className="flex justify-between text-xs font-bold text-gray-400">
                 <span>Convenience Fee</span>
                 <span className="text-gray-800">₹30</span>
              </div>
              <div className="pt-3 border-t border-dashed border-gray-200 flex justify-between items-center">
                 <span className="text-base font-black text-gray-900">Total</span>
                 <span className="text-xl font-black text-brand-maroon">₹530</span>
              </div>
           </div>
        </div>
      </main>

      {/* Sticky Bottom Bar */}
      <div className="absolute bottom-0 w-full p-6 bg-white border-t border-gray-100 z-50 pb-safe">
        <button 
           onClick={handleConfirm}
           className="w-full py-4 rounded-2xl bg-brand-maroon text-white font-black text-xs uppercase tracking-[0.2em] shadow-xl shadow-brand-maroon/30 active:scale-[0.98] transition-all"
        >
           Confirm Booking (₹530)
        </button>
      </div>
    </div>
  );
}

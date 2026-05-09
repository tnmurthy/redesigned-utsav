'use client';

import React, { useState, useEffect } from 'react';
import { 
  ChevronLeft, 
  Download, 
  Wallet,
  Info,
  MapPin,
  Calendar,
  Clock,
  Ticket,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { createClient } from '@/utils/supabase/client';

export default function DigitalPassPage() {
  const { id } = useParams();
  const [booking, setBooking] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    const fetchData = async () => {
      const { data } = await supabase
        .from('bookings')
        .select('*, temple:temples(*), seva:sevas(*), user:user_profiles!bookings_user_id_fkey(full_name)')
        .eq('id', id)
        .single();
      setBooking(data);
      setLoading(false);
    };
    fetchData();
  }, [id]);

  if (loading) return (
    <div className="h-full flex items-center justify-center bg-surface">
      <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
    </div>
  );

  if (!booking) return (
    <div className="flex flex-col items-center justify-center h-full p-8 text-center bg-surface">
      <AlertCircle className="w-12 h-12 text-primary mb-4" />
      <h2 className="text-xl font-serif font-bold text-on-surface mb-2">Pass Not Found</h2>
      <Link href="/bookings" className="px-8 py-3 bg-secondary text-on-secondary rounded-full font-bold text-sm uppercase tracking-widest">View My Bookings</Link>
    </div>
  );

  return (
    <div className="flex flex-col h-full bg-surface-bright overflow-hidden font-sans pb-12">
      
      {/* Header */}
      <header className="px-5 h-20 flex items-center justify-between sticky top-0 z-50 bg-surface/90 backdrop-blur-md">
        <Link href="/notifications" className="w-10 h-10 rounded-xl bg-primary/5 flex items-center justify-center text-primary">
          <ChevronLeft className="w-5 h-5" />
        </Link>
        <h1 className="text-sm font-serif font-bold text-secondary uppercase tracking-widest">Digital Pass</h1>
        <div className="w-10"></div>
      </header>

      <main className="flex-1 overflow-y-auto px-6 pt-4 space-y-8 pb-12">
        
        {/* Pass Card */}
        <div className="relative bg-white rounded-[2.5rem] shadow-level-3 border border-outline/5 overflow-hidden">
           
           {/* Notch Cutouts */}
           <div className="absolute top-[48%] -left-4 w-8 h-8 rounded-full bg-surface-bright border-r border-outline/5 z-10 shadow-inner"></div>
           <div className="absolute top-[48%] -right-4 w-8 h-8 rounded-full bg-surface-bright border-l border-outline/5 z-10 shadow-inner"></div>

           {/* Top Section */}
           <div className="p-8 pb-10 space-y-6">
              <div className="flex justify-between items-start">
                 <div className="space-y-1">
                    <span className="text-[9px] font-black text-primary uppercase tracking-[0.2em] opacity-60">Confirmed Booking</span>
                    <h2 className="text-2xl font-serif font-bold text-secondary leading-tight">{booking.seva?.name || booking.seva_name}</h2>
                    <p className="text-[11px] font-bold text-on-surface-variant/60 flex items-center gap-1.5 uppercase tracking-widest">
                       <MapPin className="w-3.5 h-3.5 text-secondary" />
                       {booking.temple?.name}
                    </p>
                 </div>
                 <div className="w-16 h-16 rounded-2xl overflow-hidden border-2 border-primary/10 shadow-level-1 flex-shrink-0">
                    <img src={booking.temple?.images?.[0]?.image || "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&q=80&w=200"} className="w-full h-full object-cover" alt="" />
                 </div>
              </div>
           </div>

           {/* Dash Divider */}
           <div className="px-8 flex items-center gap-1 opacity-20">
              {Array.from({ length: 40 }).map((_, i) => (
                <div key={i} className="flex-1 h-0.5 bg-on-surface-variant rounded-full"></div>
              ))}
           </div>

           {/* QR Code Section */}
           <div className="p-10 flex flex-col items-center space-y-4 bg-surface-dim/10">
              <div className="p-6 bg-white rounded-[2rem] shadow-level-2 border border-outline/5">
                 <div className="w-40 h-40 bg-surface-dim/30 rounded-xl flex items-center justify-center overflow-hidden">
                    {/* Simulated QR Code with spiritual pattern */}
                    <img src="https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=UTS-BOOKING-ID-HERE" className="w-full h-full mix-blend-multiply" alt="QR Code" />
                 </div>
              </div>
              <p className="text-[10px] font-black text-on-surface-variant/40 uppercase tracking-[0.3em]">Scan at Temple Entrance</p>
           </div>

           {/* Details Section */}
           <div className="p-8 grid grid-cols-2 gap-y-8 bg-surface-bright/50">
              <div>
                 <p className="text-[9px] font-black text-on-surface-variant/30 uppercase tracking-widest mb-1">Devotee</p>
                 <p className="font-serif font-bold text-secondary">{booking.user?.full_name || 'Arjun Sharma'}</p>
              </div>
              <div className="text-right">
                 <p className="text-[9px] font-black text-on-surface-variant/30 uppercase tracking-widest mb-1">Booking ID</p>
                 <p className="font-serif font-bold text-secondary">#{booking.id.slice(0, 8).toUpperCase()}</p>
              </div>
              <div>
                 <p className="text-[9px] font-black text-on-surface-variant/30 uppercase tracking-widest mb-1">Date</p>
                 <p className="font-serif font-bold text-secondary">{new Date(booking.booking_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
              </div>
              <div className="text-right">
                 <p className="text-[9px] font-black text-on-surface-variant/30 uppercase tracking-widest mb-1">Time</p>
                 <p className="font-serif font-bold text-secondary">{booking.time_slot || '09:00 AM'}</p>
              </div>
           </div>
        </div>

        {/* Instructions */}
        <section className="p-6 bg-secondary/5 rounded-[2.2rem] border border-secondary/10 space-y-4">
           <div className="flex items-center gap-3 text-secondary">
              <Info className="w-5 h-5" />
              <h3 className="font-serif font-bold text-lg">Sacred Guidelines</h3>
           </div>
           <ul className="space-y-3">
              {[
                'Arrive 15 mins early for security check at Gate 4.',
                'Carry a valid government ID for verification.',
                'Traditional attire strictly required for entry.'
              ].map((text, i) => (
                <li key={i} className="flex gap-3 text-xs text-on-surface-variant font-medium leading-relaxed">
                   <div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 flex-shrink-0"></div>
                   <span>{text}</span>
                </li>
              ))}
           </ul>
        </section>

        {/* Actions */}
        <div className="space-y-4">
           <button className="w-full py-4 rounded-full bg-primary text-on-primary font-black text-[11px] uppercase tracking-[0.3em] shadow-level-2 active:scale-[0.98] transition-all flex items-center justify-center gap-3">
              <Download className="w-4 h-4" /> Download Pass
           </button>
           <button className="w-full py-4 rounded-full border-2 border-secondary text-secondary font-black text-[11px] uppercase tracking-[0.3em] active:scale-[0.98] transition-all flex items-center justify-center gap-3">
              <Wallet className="w-4 h-4" /> Add to Wallet
           </button>
        </div>

      </main>
    </div>
  );
}

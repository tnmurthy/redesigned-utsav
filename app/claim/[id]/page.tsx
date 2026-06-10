'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Shield, CheckCircle2, ArrowRight, Smartphone, Sparkles } from 'lucide-react';
import Link from 'next/link';

// Mock data for demonstration purposes
const MOCK_BOOKING = {
  id: 'BKG-9921',
  sevaName: 'Special Archana',
  templeName: 'Sri Venkateswara Swamy Temple',
  date: 'Tomorrow, 08:30 AM',
  amount: '₹501',
  devoteeName: 'Guest Devotee'
};

export default function ClaimBookingPage() {
  const { id } = useParams();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [claimed, setClaimed] = useState(false);

  // In a real app, we would fetch the booking details using the ID from the URL
  // const bookingDetails = await fetchBooking(id);

  const handleClaim = () => {
    setLoading(true);
    // Simulate API call to link offline booking to a new/existing digital profile
    setTimeout(() => {
      setLoading(false);
      setClaimed(true);
      
      // Redirect to profile or booking details after a short delay
      setTimeout(() => {
        router.push('/profile');
      }, 2000);
    }, 1500);
  };

  if (claimed) {
    return (
      <div className="flex flex-col h-[100dvh] bg-surface items-center justify-center p-6 text-center animate-fadeIn">
        <div className="w-24 h-24 bg-green-500/10 rounded-full flex items-center justify-center mb-6">
          <CheckCircle2 className="w-12 h-12 text-green-500" />
        </div>
        <h1 className="text-2xl font-serif font-bold text-on-surface mb-2">Booking Claimed!</h1>
        <p className="text-on-surface-variant/70 text-sm mb-8 max-w-[280px]">
          Your offline booking has been securely linked to your digital Utsav profile.
        </p>
        <div className="flex items-center gap-2 text-primary font-bold text-sm bg-primary/10 px-4 py-2 rounded-full">
          <Sparkles className="w-4 h-4" />
          +50 Karma Points Earned
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[100dvh] bg-surface relative overflow-hidden font-sans">
      
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-64 bg-gradient-to-b from-primary/10 to-transparent pointer-events-none" />
      <div className="absolute -top-24 -right-24 w-64 h-64 bg-secondary/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <header className="px-6 pt-12 pb-4 flex items-center justify-center relative z-10">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🕉️</span>
          <h1 className="font-serif font-black text-xl tracking-widest text-primary uppercase">Utsav</h1>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto px-6 pt-6 pb-24 relative z-10 flex flex-col">
        
        <div className="text-center mb-8">
          <h2 className="text-2xl font-serif font-bold text-on-surface mb-2">Digital Receipt</h2>
          <p className="text-on-surface-variant/70 text-sm">
            Please review your temple counter booking below.
          </p>
        </div>

        {/* Booking Card */}
        <div className="bg-surface-bright rounded-[2rem] p-6 shadow-level-2 border border-outline/5 mb-8 relative overflow-hidden">
          {/* Watermark */}
          <div className="absolute -bottom-6 -right-6 text-8xl opacity-5 pointer-events-none">🪔</div>
          
          <div className="flex justify-between items-start border-b border-outline/5 pb-4 mb-4">
            <div>
              <span className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant/50 block mb-1">
                Booking ID
              </span>
              <span className="font-bold text-on-surface">{id || MOCK_BOOKING.id}</span>
            </div>
            <div className="text-right">
              <span className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant/50 block mb-1">
                Amount Paid
              </span>
              <span className="font-bold text-green-600">{MOCK_BOOKING.amount}</span>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant/40 block mb-1">Seva Details</span>
              <p className="font-serif font-bold text-lg text-secondary">{MOCK_BOOKING.sevaName}</p>
              <p className="text-sm font-medium text-on-surface-variant/80">{MOCK_BOOKING.templeName}</p>
            </div>
            
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant/40 block mb-1">Schedule</span>
              <p className="font-medium text-on-surface flex items-center gap-2">
                📅 {MOCK_BOOKING.date}
              </p>
            </div>
          </div>
        </div>

        {/* Value Proposition */}
        <div className="bg-secondary/5 rounded-2xl p-4 flex items-start gap-4 mb-auto border border-secondary/10">
          <Shield className="w-6 h-6 text-secondary flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="text-sm font-bold text-secondary mb-1">Why claim this booking?</h4>
            <p className="text-[11px] font-medium text-on-surface-variant/70 leading-relaxed">
              Claiming securely links this receipt to your phone number. You'll get live updates, a fast-track QR code for temple entry, and earn Karma points.
            </p>
          </div>
        </div>

      </main>

      {/* Sticky Action Footer */}
      <div className="bg-surface/90 backdrop-blur-xl border-t border-outline/5 p-6 pb-safe relative z-20">
        <button
          onClick={handleClaim}
          disabled={loading}
          className="w-full h-14 bg-primary text-on-primary rounded-full font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 shadow-level-2 active:scale-[0.98] transition-all disabled:opacity-70"
        >
          {loading ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <>
              <Smartphone className="w-4 h-4" />
              Claim & Secure Booking
              <ArrowRight className="w-4 h-4 ml-1" />
            </>
          )}
        </button>
        <p className="text-[9px] text-center font-medium text-on-surface-variant/40 mt-4 uppercase tracking-widest">
          Secured by Utsav Digital Identity
        </p>
      </div>

    </div>
  );
}

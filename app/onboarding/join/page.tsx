'use client';

import React from 'react';
import { 
  ArrowRight, 
  HandsPraying, 
  MapPin, 
  Sparkles,
  UserPlus,
  Building2
} from 'lucide-react';
import Link from 'next/link';

export default function JoinUtsavPage() {
  return (
    <div className="flex flex-col h-full bg-surface overflow-hidden font-sans">
      
      {/* Hero Section */}
      <div className="relative h-[60%] w-full spiritual-gradient flex flex-col justify-end p-8 pb-16 overflow-hidden">
        {/* Background Patterns */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-black/5 rounded-full blur-2xl translate-y-1/2 -translate-x-1/2"></div>
        
        <div className="relative z-10 space-y-4">
          <div className="w-16 h-16 rounded-[1.5rem] bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/20 shadow-level-2">
            <Sparkles className="w-8 h-8 text-white" />
          </div>
          <div className="space-y-1">
            <h1 className="text-4xl font-serif font-bold text-white leading-tight">Your Digital Sanctuary Awaits</h1>
            <p className="text-white/70 text-sm font-medium leading-relaxed max-w-[280px]">Connect with your faith, discover nearby temples, and book sacred rituals with ease.</p>
          </div>
        </div>
      </div>

      {/* Action Section */}
      <div className="flex-1 bg-surface-bright rounded-t-[3rem] -mt-10 relative z-10 p-8 flex flex-col justify-center space-y-6 shadow-level-3">
        
        <Link href="/onboarding/register" className="group flex items-center gap-5 p-5 bg-white rounded-[2rem] border border-outline/5 shadow-level-1 hover:shadow-level-2 transition-all active:scale-[0.98]">
          <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-colors duration-300">
            <UserPlus className="w-6 h-6" />
          </div>
          <div className="flex-1">
            <h3 className="font-serif font-bold text-secondary text-lg">Enter as Devotee</h3>
            <p className="text-[10px] font-bold text-on-surface-variant/40 uppercase tracking-widest mt-0.5">Find peace & book sevas</p>
          </div>
          <ArrowRight className="w-5 h-5 text-on-surface-variant/20 group-hover:text-primary transition-colors" />
        </Link>

        <Link href="/admin/register" className="group flex items-center gap-5 p-5 bg-white rounded-[2rem] border border-outline/5 shadow-level-1 hover:shadow-level-2 transition-all active:scale-[0.98]">
          <div className="w-14 h-14 rounded-2xl bg-secondary/10 flex items-center justify-center text-secondary group-hover:bg-secondary group-hover:text-white transition-colors duration-300">
            <Building2 className="w-6 h-6" />
          </div>
          <div className="flex-1">
            <h3 className="font-serif font-bold text-secondary text-lg">Onboard Temple</h3>
            <p className="text-[10px] font-bold text-on-surface-variant/40 uppercase tracking-widest mt-0.5">Manage your sacred space</p>
          </div>
          <ArrowRight className="w-5 h-5 text-on-surface-variant/20 group-hover:text-secondary transition-colors" />
        </Link>

        <div className="pt-4 text-center">
          <p className="text-[10px] font-bold text-on-surface-variant/40 uppercase tracking-[0.2em]">Already a part of Utsav?</p>
          <Link href="/login" className="inline-block mt-2 font-serif font-bold text-primary border-b-2 border-primary/20 hover:border-primary transition-all">Sign In to Continue</Link>
        </div>
      </div>
    </div>
  );
}

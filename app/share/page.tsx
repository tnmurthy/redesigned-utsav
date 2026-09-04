'use client';

import React, { useRef } from 'react';
import { ChevronLeft, Share, Download, Camera, Sparkles } from 'lucide-react';
import Link from 'next/link';

export default function ShareMilestonePage() {
  const cardRef = useRef<HTMLDivElement>(null);

  // In a real app, we'd use html2canvas to convert the DOM node to an image for sharing
  const handleShare = () => {
    alert("Generating image for Instagram Stories...");
  };

  return (
    <div className="flex flex-col h-[100dvh] bg-[#0a0a0a] text-white font-sans relative overflow-hidden">
      
      {/* Header */}
      <header className="p-6 pt-12 flex justify-between items-center relative z-20">
        <Link href="/profile" className="w-11 h-11 rounded-full bg-white/5 backdrop-blur-md flex items-center justify-center border border-white/10 active:scale-95 transition-all">
          <ChevronLeft className="w-6 h-6" />
        </Link>
        <span className="font-bold text-sm tracking-widest uppercase text-white/50">Share Milestone</span>
        <div className="w-11" />
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 pb-8 relative z-10">
        
        {/* The Shareable Card (9:16 Aspect Ratio for IG Stories) */}
        <div 
          ref={cardRef}
          className="w-full max-w-sm aspect-[9/16] rounded-[2.5rem] relative overflow-hidden shadow-2xl transition-transform duration-700 ease-out animate-fade-slide-up"
          style={{ boxShadow: '0 25px 50px -12px rgba(255, 183, 125, 0.25)' }}
        >
          {/* Card Background gradient (Spotify Wrapped style) */}
          <div className="absolute inset-0 bg-gradient-to-br from-[#1a100c] via-[#4a2612] to-[#120a06]" />
          
          {/* Decorative Orbs */}
          <div className="absolute -top-24 -right-24 w-64 h-64 bg-[#ffb77d] rounded-full blur-[80px] mix-blend-overlay opacity-50" />
          <div className="absolute -bottom-32 -left-32 w-80 h-80 bg-red-600 rounded-full blur-[100px] mix-blend-overlay opacity-40" />
          
          {/* Card Content */}
          <div className="absolute inset-0 p-8 flex flex-col justify-between">
            
            {/* Top Badge */}
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#ffb77d]" />
              <span className="text-[10px] font-black uppercase tracking-[0.3em] text-[#ffb77d]">Spiritual Milestone</span>
            </div>

            {/* Main Typographic Art */}
            <div className="mt-auto mb-auto">
              <h2 className="font-serif text-6xl font-black leading-[0.9] tracking-tighter text-transparent bg-clip-text bg-gradient-to-br from-white via-white/90 to-white/50 mb-6">
                30<br/>
                Days<br/>
                Of<br/>
                Devotion.
              </h2>
              
              <div className="space-y-4 border-l-2 border-[#ffb77d]/30 pl-4">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-white/50">Total Karma</p>
                  <p className="font-serif text-2xl font-bold text-[#ffb77d]">Level 4</p>
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-white/50">Top Seva</p>
                  <p className="font-serif text-xl font-bold text-white/90">Annadanam</p>
                </div>
              </div>
            </div>

            {/* Footer Branding */}
            <div className="flex items-end justify-between border-t border-white/10 pt-4">
              <div>
                <span className="text-2xl block mb-1">🕉️</span>
                <span className="font-black text-xs uppercase tracking-[0.2em] text-white">Utsav</span>
              </div>
              <div className="text-right">
                <p className="text-[8px] font-bold uppercase tracking-widest text-white/40 mb-1">Devotee</p>
                <p className="text-sm font-bold text-white/80">@sri_devotee</p>
              </div>
            </div>
            
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-8 flex gap-4 w-full max-w-sm">
          <button 
            onClick={handleShare}
            className="flex-1 h-14 rounded-2xl bg-gradient-to-r from-pink-600 to-orange-500 text-white font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 shadow-lg shadow-pink-500/20 active:scale-95 transition-all"
          >
            <Camera className="w-5 h-5" />
            IG Story
          </button>
          
          <button 
            onClick={handleShare}
            className="w-14 h-14 rounded-2xl bg-white/10 text-white flex items-center justify-center border border-white/10 active:scale-95 transition-all"
          >
            <Download className="w-5 h-5" />
          </button>
          
          <button 
            onClick={handleShare}
            className="w-14 h-14 rounded-2xl bg-white/10 text-white flex items-center justify-center border border-white/10 active:scale-95 transition-all"
          >
            <Share className="w-5 h-5" />
          </button>
        </div>

      </main>

    </div>
  );
}

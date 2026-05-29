'use client';

import React, { useState, useEffect } from 'react';
import { ChevronLeft, Play, Pause, Flame, Share2, Heart, Sparkles } from 'lucide-react';
import Link from 'next/link';

export default function DailyDarshanPage() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [showArati, setShowArati] = useState(false);
  const [darshanCompleted, setDarshanCompleted] = useState(false);

  // Simulate audio playing
  const toggleAudio = () => {
    setIsPlaying(!isPlaying);
  };

  const performArati = () => {
    setShowArati(true);
    setTimeout(() => {
      setShowArati(false);
      setDarshanCompleted(true);
    }, 4000); // 4 seconds of arati animation
  };

  return (
    <div className="flex flex-col h-[100dvh] bg-black relative overflow-hidden font-sans text-white">
      
      {/* Immersive Background Image (The Deity) */}
      <div className="absolute inset-0 z-0">
        <img 
          src="https://images.unsplash.com/photo-1620219365994-f443a86ea63a?auto=format&fit=crop&q=80&w=1200" 
          alt="Daily Darshan" 
          className={`w-full h-full object-cover transition-transform duration-[20s] ease-linear ${isPlaying ? 'scale-110' : 'scale-100'}`}
        />
        {/* Gradients for text readability */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/90" />
      </div>

      {/* Header */}
      <header className="px-6 pt-12 pb-4 flex items-center justify-between relative z-10">
        <Link href="/" className="w-11 h-11 rounded-xl bg-black/40 backdrop-blur-md flex items-center justify-center border border-white/10 active:scale-95 transition-all">
           <ChevronLeft className="w-6 h-6" />
        </Link>
        <div className="bg-black/40 backdrop-blur-md px-4 py-2 rounded-full border border-white/10 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
          <span className="text-[10px] font-bold uppercase tracking-widest">Live Darshan</span>
        </div>
        <button className="w-11 h-11 rounded-xl bg-black/40 backdrop-blur-md flex items-center justify-center border border-white/10 active:scale-95 transition-all">
          <Share2 className="w-5 h-5" />
        </button>
      </header>

      {/* Main Interactive Area */}
      <main className="flex-1 relative z-10 flex flex-col justify-end px-6 pb-8">
        
        {/* Success State */}
        {darshanCompleted && (
          <div className="mb-8 p-4 bg-white/10 backdrop-blur-xl rounded-2xl border border-white/20 animate-fade-slide-up flex items-start gap-4">
            <div className="w-10 h-10 bg-[#ffb77d]/20 rounded-full flex items-center justify-center flex-shrink-0">
              <Sparkles className="w-5 h-5 text-[#ffb77d]" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-[#ffb77d] mb-1">Darshan Completed</h3>
              <p className="text-[11px] text-white/80 leading-relaxed font-medium">
                May you be blessed with peace. You have earned <strong className="text-white">+10 Karma Points</strong> and maintained your <strong className="text-white">12-Day Streak</strong>.
              </p>
            </div>
          </div>
        )}

        {/* Temple Info */}
        <div className="mb-6">
          <h1 className="text-4xl font-serif font-bold mb-2 leading-tight drop-shadow-2xl text-transparent bg-clip-text bg-gradient-to-br from-white to-white/70">
            Sri Kashi Vishwanath
          </h1>
          <p className="text-sm font-medium text-white/70 flex items-center gap-2 uppercase tracking-widest">
            <span>Varanasi, UP</span>
            <span className="w-1 h-1 rounded-full bg-white/30" />
            <span>Mangala Aarti</span>
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-4">
          
          {/* Audio Player Toggle */}
          <button 
            onClick={toggleAudio}
            className={`w-14 h-14 rounded-full flex items-center justify-center backdrop-blur-md border shadow-2xl transition-all ${
              isPlaying 
                ? 'bg-white text-black border-white scale-105' 
                : 'bg-black/40 text-white border-white/20 hover:bg-black/60'
            }`}
          >
            {isPlaying ? <Pause className="w-6 h-6 fill-current" /> : <Play className="w-6 h-6 fill-current ml-1" />}
          </button>

          {/* Perform Arati Button */}
          <button 
            onClick={performArati}
            disabled={darshanCompleted || showArati}
            className="flex-1 h-14 rounded-full bg-gradient-to-r from-[#ffb77d] to-[#ff9e5e] text-black font-black text-[11px] uppercase tracking-[0.2em] flex items-center justify-center gap-2 shadow-[0_0_30px_rgba(255,183,125,0.3)] disabled:opacity-50 disabled:grayscale transition-all active:scale-[0.98]"
          >
            <Flame className="w-5 h-5" />
            {showArati ? 'Offering...' : darshanCompleted ? 'Arati Offered' : 'Offer Virtual Arati'}
          </button>
          
        </div>

        {/* Now Playing Info */}
        {isPlaying && (
          <div className="mt-6 flex items-center gap-3 animate-fadeIn">
            <div className="flex gap-1 items-end h-4">
               <div className="w-1 bg-[#ffb77d] h-2 animate-[bounce_1s_infinite]" />
               <div className="w-1 bg-[#ffb77d] h-4 animate-[bounce_1s_infinite_100ms]" />
               <div className="w-1 bg-[#ffb77d] h-3 animate-[bounce_1s_infinite_200ms]" />
               <div className="w-1 bg-[#ffb77d] h-full animate-[bounce_1s_infinite_300ms]" />
            </div>
            <div>
               <p className="text-[10px] font-black uppercase tracking-widest text-[#ffb77d]">Now Playing</p>
               <p className="text-xs font-medium text-white/80">Vishwanath Suprabhatam</p>
            </div>
          </div>
        )}

      </main>

      {/* Arati Animation Overlay */}
      {showArati && (
        <div className="absolute inset-0 z-50 pointer-events-none flex items-center justify-center overflow-hidden">
          {/* Simulated floating lamps/light */}
          <div className="absolute top-1/3 left-1/4 w-32 h-32 bg-[#ffb77d] rounded-full blur-[100px] animate-pulse" />
          <div className="absolute bottom-1/3 right-1/4 w-40 h-40 bg-yellow-500 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '200ms' }} />
          <Flame className="w-32 h-32 text-[#ffb77d] animate-[bounce_2s_infinite] drop-shadow-[0_0_40px_rgba(255,183,125,0.8)]" />
        </div>
      )}

    </div>
  );
}

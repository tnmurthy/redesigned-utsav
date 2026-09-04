'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { ChevronLeft, RotateCcw, Volume2, VolumeX, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { addKarmaPoints } from '@/app/actions/karma';

// Helper to trigger mobile device haptics
const triggerHaptic = () => {
  if (typeof window !== 'undefined' && window.navigator && window.navigator.vibrate) {
    window.navigator.vibrate(15); // Light tap
  }
};

const triggerHeavyHaptic = () => {
  if (typeof window !== 'undefined' && window.navigator && window.navigator.vibrate) {
    window.navigator.vibrate([30, 50, 30]); // Success pattern
  }
};

export default function DigitalJapaPage() {
  const [count, setCount] = useState(0);
  const [target] = useState(108); // Standard Mala count
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [completed, setCompleted] = useState(false);
  const [rippleKey, setRippleKey] = useState(0);

  const handleTap = useCallback(() => {
    if (completed) return;
    
    // Trigger animations and haptics
    triggerHaptic();
    setRippleKey(prev => prev + 1);
    
    // Play subtle sound if enabled
    if (soundEnabled) {
      const audio = new Audio('/sounds/soft-bell.mp3'); // Assuming we'd add this asset
      audio.volume = 0.2;
      audio.play().catch(() => {}); // Catch if browser blocks auto-play
    }

    const newCount = count + 1;
    setCount(newCount);

    if (newCount === target) {
      setCompleted(true);
      triggerHeavyHaptic();
      
      // Wire up to Supabase via server action
      addKarmaPoints(20, 'digital_japa', 'Completed 1 Mala of Om Namah Shivaya').catch(console.error);
    }
  }, [count, target, soundEnabled, completed]);

  const resetCounter = () => {
    setCount(0);
    setCompleted(false);
  };

  const progress = (count / target) * 100;

  return (
    <div className="flex flex-col h-[100dvh] bg-[#1a1412] relative overflow-hidden font-sans text-white touch-none select-none">
      
      {/* Dynamic Background */}
      <div className="absolute inset-0 pointer-events-none opacity-40">
        <div className="absolute top-1/4 -left-1/4 w-96 h-96 bg-[#ffb77d] rounded-full blur-[150px] mix-blend-screen opacity-20" />
        <div className="absolute bottom-1/4 -right-1/4 w-[500px] h-[500px] bg-primary rounded-full blur-[150px] mix-blend-screen opacity-10" />
      </div>

      {/* Header */}
      <header className="px-6 pt-12 pb-4 flex items-center justify-between relative z-10">
        <Link href="/" className="w-11 h-11 rounded-xl bg-white/5 backdrop-blur-md flex items-center justify-center border border-white/5 active:scale-95 transition-all">
           <ChevronLeft className="w-6 h-6" />
        </Link>
        <h1 className="text-[11px] font-black uppercase tracking-[0.3em] text-[#ffb77d]">Digital Japa</h1>
        <div className="flex gap-2">
          <button 
            onClick={() => setSoundEnabled(!soundEnabled)}
            className="w-11 h-11 rounded-xl bg-white/5 backdrop-blur-md flex items-center justify-center border border-white/5 active:scale-95 transition-all"
          >
            {soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5 text-white/40" />}
          </button>
          <button 
            onClick={resetCounter}
            className="w-11 h-11 rounded-xl bg-white/5 backdrop-blur-md flex items-center justify-center border border-white/5 active:scale-95 transition-all"
          >
             <RotateCcw className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Main Interactive Area */}
      <main className="flex-1 relative z-10 flex flex-col items-center justify-center px-6 pb-20">
        
        {/* Progress Text */}
        <div className="text-center mb-12">
          <p className="font-serif text-white/50 mb-2 italic">Om Namah Shivaya</p>
          <div className="flex items-baseline justify-center gap-1">
            <span className="text-7xl font-serif font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-br from-white to-white/50">
              {count}
            </span>
            <span className="text-2xl font-serif text-white/30">/{target}</span>
          </div>
        </div>

        {/* The Mala Button (Tap Target) */}
        <div className="relative w-64 h-64 flex items-center justify-center">
          
          {/* Progress Ring */}
          <svg className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none">
            <circle
              cx="128"
              cy="128"
              r="120"
              fill="none"
              stroke="rgba(255, 255, 255, 0.05)"
              strokeWidth="4"
            />
            <circle
              cx="128"
              cy="128"
              r="120"
              fill="none"
              stroke="url(#gradient)"
              strokeWidth="6"
              strokeDasharray={2 * Math.PI * 120}
              strokeDashoffset={2 * Math.PI * 120 * (1 - progress / 100)}
              strokeLinecap="round"
              className="transition-all duration-300 ease-out"
            />
            <defs>
              <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ffb77d" />
                <stop offset="100%" stopColor="#ff9e5e" />
              </linearGradient>
            </defs>
          </svg>

          {/* Tap Button */}
          <button
            onClick={handleTap}
            className={`w-48 h-48 rounded-full flex items-center justify-center relative overflow-hidden transition-all duration-200 shadow-2xl active:scale-[0.97] ${
              completed 
                ? 'bg-gradient-to-br from-[#ffb77d] to-[#ff9e5e]' 
                : 'bg-[#2a201c] border border-white/5 hover:bg-[#322622]'
            }`}
          >
            {/* Ripple Effect Container */}
            <div key={rippleKey} className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-full h-full border border-[#ffb77d]/30 rounded-full animate-ping opacity-0" style={{ animationDuration: '0.8s' }} />
            </div>

            {completed ? (
              <div className="flex flex-col items-center animate-fadeIn">
                <Sparkles className="w-10 h-10 text-[#1a1412] mb-2" />
                <span className="text-[#1a1412] font-black text-xs uppercase tracking-widest">Mala Complete</span>
              </div>
            ) : (
              <span className="text-[#ffb77d]/30 font-black text-sm uppercase tracking-[0.3em]">TAP</span>
            )}
          </button>
        </div>

        {/* Completion Message */}
        {completed && (
          <div className="absolute bottom-12 p-4 bg-white/10 backdrop-blur-xl rounded-2xl border border-white/20 animate-fade-slide-up flex items-center gap-4 max-w-xs">
            <div className="w-10 h-10 bg-[#ffb77d]/20 rounded-full flex items-center justify-center flex-shrink-0">
              <Sparkles className="w-5 h-5 text-[#ffb77d]" />
            </div>
            <div>
              <p className="text-xs text-white/90 leading-relaxed font-medium">
                Beautiful focus. You have completed 1 Mala and earned <strong className="text-[#ffb77d]">+20 Karma Points</strong>.
              </p>
            </div>
          </div>
        )}

      </main>
    </div>
  );
}

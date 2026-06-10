'use client';

import React, { useState, useEffect } from 'react';
import { ChevronLeft, Play, Pause, X, Wind, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { addKarmaPoints } from '@/app/actions/karma';

export default function MicroSadhanaPage() {
  const [isActive, setIsActive] = useState(false);
  const [timeLeft, setTimeLeft] = useState(60);
  const [phase, setPhase] = useState<'Inhale' | 'Hold' | 'Exhale'>('Inhale');
  const [completed, setCompleted] = useState(false);

  // Breathing logic: 4s Inhale, 4s Hold, 4s Exhale
  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
        
        // Determine phase based on modulo of 12 seconds
        const cycleTime = timeLeft % 12;
        if (cycleTime > 8) setPhase('Inhale');
        else if (cycleTime > 4) setPhase('Hold');
        else setPhase('Exhale');
        
      }, 1000);
    } else if (timeLeft === 0 && !completed) {
      setCompleted(true);
      setIsActive(false);
      // Award Karma points
      addKarmaPoints(15, 'micro_sadhana', 'Completed 60-second Micro-Sadhana').catch(console.error);
    }
    
    return () => clearInterval(interval);
  }, [isActive, timeLeft, completed]);

  const toggleSadhana = () => {
    setIsActive(!isActive);
  };

  // Dynamic styles based on phase
  const getCircleStyle = () => {
    if (!isActive && !completed) return 'scale-100 opacity-50';
    if (completed) return 'scale-100 opacity-100 bg-[#ffb77d]';
    
    switch (phase) {
      case 'Inhale': return 'scale-150 opacity-100 transition-all duration-[4000ms] ease-out';
      case 'Hold': return 'scale-150 opacity-80 transition-all duration-[4000ms] ease-linear';
      case 'Exhale': return 'scale-100 opacity-50 transition-all duration-[4000ms] ease-in';
      default: return 'scale-100 opacity-50';
    }
  };

  const getGradient = () => {
    if (completed) return 'from-[#ffb77d]/20 to-[#ff9e5e]/10';
    switch (phase) {
      case 'Inhale': return 'from-teal-500/20 to-emerald-900/40';
      case 'Hold': return 'from-teal-600/30 to-emerald-800/50';
      case 'Exhale': return 'from-slate-800/40 to-black/80';
      default: return 'from-slate-900 to-black';
    }
  };

  return (
    <div className={`flex flex-col h-[100dvh] transition-colors duration-[4000ms] bg-gradient-to-b ${getGradient()} text-white overflow-hidden relative font-sans`}>
      
      {/* Header */}
      <header className="p-6 pt-12 flex justify-between items-center relative z-20">
        <Link href="/" className="w-11 h-11 rounded-full bg-white/5 backdrop-blur-md flex items-center justify-center border border-white/10 active:scale-95 transition-all">
          <X className="w-6 h-6" />
        </Link>
        <span className="font-black text-xs uppercase tracking-[0.2em] text-white/50">Micro Sadhana</span>
        <div className="w-11" />
      </header>

      {/* Main UI */}
      <main className="flex-1 flex flex-col items-center justify-center relative z-10 pb-20">
        
        {/* The Breathing Circle */}
        <div className="relative w-64 h-64 flex items-center justify-center mb-12">
          {/* Animated Glow */}
          <div className={`absolute inset-0 rounded-full bg-white blur-3xl ${getCircleStyle()} mix-blend-overlay`} />
          
          {/* Central Orb */}
          <div className={`relative w-32 h-32 rounded-full border-2 border-white/20 flex items-center justify-center backdrop-blur-sm ${getCircleStyle()}`}>
            {completed ? (
               <Sparkles className="w-8 h-8 text-black" />
            ) : (
               <Wind className="w-8 h-8 text-white/70" />
            )}
          </div>
        </div>

        {/* Text Instructions */}
        <div className="text-center h-24">
          {completed ? (
            <div className="animate-fade-slide-up">
              <h2 className="text-3xl font-serif font-bold text-[#ffb77d] mb-2">Centered.</h2>
              <p className="text-sm font-medium text-white/70">+15 Karma Points</p>
            </div>
          ) : (
            <div className={`transition-opacity duration-1000 ${isActive ? 'opacity-100' : 'opacity-0'}`}>
              <h2 className="text-4xl font-serif font-bold tracking-wider mb-2">{phase}</h2>
              <p className="text-sm font-medium text-white/50 uppercase tracking-widest">{timeLeft}s remaining</p>
            </div>
          )}
        </div>

      </main>

      {/* Play/Pause Button */}
      {!completed && (
        <div className="absolute bottom-16 left-1/2 -translate-x-1/2 z-20">
          <button 
            onClick={toggleSadhana}
            className="w-16 h-16 rounded-full bg-white text-black flex items-center justify-center shadow-[0_0_40px_rgba(255,255,255,0.3)] active:scale-90 transition-all"
          >
            {isActive ? <Pause className="w-6 h-6 fill-current" /> : <Play className="w-6 h-6 fill-current ml-1" />}
          </button>
        </div>
      )}

    </div>
  );
}

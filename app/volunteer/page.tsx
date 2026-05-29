'use client';

import React, { useState } from 'react';
import { ChevronLeft, Search, MapPin, Clock, Award, Users, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';

const MOCK_TASKS = [
  {
    id: 1,
    temple: 'Sri Kashi Vishwanath',
    title: 'Annadanam Food Service',
    date: 'Today, 12:00 PM - 2:00 PM',
    spotsLeft: 3,
    karma: 150,
    tags: ['Physical', 'Food Service'],
    claimed: false
  },
  {
    id: 2,
    temple: 'Meenakshi Amman Temple',
    title: 'Festival Crowd Management',
    date: 'Tomorrow, 5:00 PM - 9:00 PM',
    spotsLeft: 12,
    karma: 300,
    tags: ['High Demand', 'Crowd Control'],
    claimed: false
  },
  {
    id: 3,
    temple: 'Iskcon Temple',
    title: 'Garland Preparation (Mala Making)',
    date: 'Sunday, 6:00 AM - 8:00 AM',
    spotsLeft: 5,
    karma: 100,
    tags: ['Artistic', 'Morning'],
    claimed: false
  }
];

export default function VolunteerMarketplacePage() {
  const [tasks, setTasks] = useState(MOCK_TASKS);
  
  const claimTask = (id: number) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, claimed: true } : t));
    // In reality, this would trigger a server action to insert into task_assignments
  };

  return (
    <div className="min-h-screen bg-surface pb-safe font-sans">
      
      {/* Header */}
      <header className="bg-surface-bright sticky top-0 z-50 border-b border-outline/10 px-6 pt-12 pb-4">
        <div className="flex items-center justify-between mb-4">
          <Link href="/" className="w-10 h-10 rounded-full bg-surface flex items-center justify-center active:scale-95 transition-all shadow-sm">
            <ChevronLeft className="w-6 h-6 text-on-surface" />
          </Link>
          <div className="flex items-center gap-2 bg-secondary/10 px-3 py-1.5 rounded-full">
            <Award className="w-4 h-4 text-secondary" />
            <span className="text-xs font-bold text-secondary">Earn Karma</span>
          </div>
        </div>
        <h1 className="text-3xl font-serif font-black text-on-surface mb-2">Seva Marketplace</h1>
        <p className="text-on-surface-variant/70 text-sm">Offer your time. Elevate your spirit.</p>
        
        {/* Search */}
        <div className="mt-6 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-on-surface-variant/40" />
          <input 
            type="text" 
            placeholder="Search tasks by temple or skill..." 
            className="w-full h-12 bg-surface rounded-xl pl-12 pr-4 text-sm font-medium border border-outline/10 focus:outline-none focus:border-primary/50 transition-colors"
          />
        </div>
      </header>

      {/* Main Task List */}
      <main className="p-6 space-y-6">
        
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-widest text-on-surface-variant/50">Tasks Near You</h2>
          <span className="text-xs font-bold text-primary">Map View</span>
        </div>

        <div className="space-y-4">
          {tasks.map((task) => (
            <div key={task.id} className="bg-surface-bright border border-outline/5 rounded-[1.5rem] p-5 shadow-level-1 relative overflow-hidden transition-all">
              
              {/* Claimed Overlay */}
              {task.claimed && (
                <div className="absolute inset-0 bg-primary/5 backdrop-blur-[1px] z-10 flex items-center justify-center animate-fadeIn">
                  <div className="bg-surface shadow-level-3 px-6 py-3 rounded-full flex items-center gap-2 border border-primary/20">
                    <CheckCircle2 className="w-5 h-5 text-primary" />
                    <span className="font-bold text-primary text-sm">Seva Claimed!</span>
                  </div>
                </div>
              )}

              <div className="flex justify-between items-start mb-3">
                <span className="text-[10px] font-bold uppercase tracking-widest text-secondary bg-secondary/10 px-2 py-1 rounded-md">
                  +{task.karma} Karma
                </span>
                <div className="flex gap-1">
                  {task.tags.map(tag => (
                    <span key={tag} className="text-[9px] font-bold uppercase tracking-wider text-on-surface-variant/50 bg-surface px-2 py-1 rounded-md border border-outline/5">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <h3 className="font-serif font-bold text-lg text-on-surface mb-1">{task.title}</h3>
              <p className="text-sm font-medium text-on-surface-variant/80 flex items-center gap-1.5 mb-4">
                <MapPin className="w-4 h-4" /> {task.temple}
              </p>

              <div className="flex flex-col gap-2 mb-6">
                <div className="flex items-center gap-2 text-xs text-on-surface-variant/70 font-medium">
                  <Clock className="w-4 h-4" /> {task.date}
                </div>
                <div className="flex items-center gap-2 text-xs text-orange-600 font-bold">
                  <Users className="w-4 h-4" /> Only {task.spotsLeft} spots left
                </div>
              </div>

              <button 
                onClick={() => claimTask(task.id)}
                className="w-full h-12 rounded-xl bg-on-surface text-surface font-bold text-sm shadow-md active:scale-[0.98] transition-all"
              >
                Claim This Seva
              </button>
            </div>
          ))}
        </div>

      </main>

    </div>
  );
}

'use client';

import React, { useState } from 'react';
import { 
  ChevronLeft, 
  Search, 
  Filter, 
  HandHeart,
  Clock,
  Users,
  Calendar,
  Sparkles,
  ArrowRight,
  Verified,
  Trash2,
  Utensils,
  MapPin
} from 'lucide-react';
import Link from 'next/link';

export default function SevaMarketplacePage() {
  const [activeTab, setActiveTab] = useState('All');

  const categories = ['All', 'Cleaning', 'Prasad', 'Crowd', 'Rituals'];

  const missions = [
    {
      id: 1,
      title: 'Prasad Distribution 🥥',
      description: 'Assist in the organized distribution of sacred offerings to devotees during the evening Aarti ceremony.',
      category: 'Prasad',
      time: '05:30 PM - 08:30 PM',
      date: 'Oct 12',
      needed: 12,
      urgent: true,
      image: 'https://images.unsplash.com/photo-1590731130394-77c8e9c39ac1?auto=format&fit=crop&q=80&w=400',
      type: 'regular'
    },
    {
      id: 2,
      title: 'Crowd Management 🪷',
      description: 'Ensure a peaceful and safe experience for all visitors during the weekend peak hours. Gentle guidance required.',
      category: 'Crowd',
      time: '08:00 AM - 12:00 PM',
      date: 'Oct 14',
      needed: 8,
      urgent: false,
      image: 'https://images.unsplash.com/photo-1601058497548-f247dfe3398c?auto=format&fit=crop&q=80&w=400',
      type: 'regular'
    },
    {
      id: 3,
      title: 'Sanctuary Cleaning 🪔',
      description: 'A meditative Seva dedicated to maintaining the purity of the inner sanctum. Requires traditional attire.',
      category: 'Cleaning',
      time: '04:00 AM - 06:00 AM',
      date: 'Oct 15',
      needed: 4,
      urgent: false,
      featured: true,
      type: 'premium'
    }
  ];

  const filteredMissions = activeTab === 'All' 
    ? missions 
    : missions.filter(m => m.category === activeTab);

  return (
    <div className="flex flex-col h-full bg-surface-bright overflow-hidden font-sans pb-24">
      
      {/* Header */}
      <header className="px-5 h-20 flex items-center justify-between sticky top-0 z-50 bg-surface/90 backdrop-blur-md border-b border-outline/5 shadow-sm">
        <Link href="/" className="w-10 h-10 rounded-xl bg-primary/5 flex items-center justify-center text-primary">
          <ChevronLeft className="w-5 h-5" />
        </Link>
        <h1 className="text-xl font-serif font-bold text-secondary italic">Sacred Seva</h1>
        <div className="w-10 h-10 rounded-full border-2 border-primary overflow-hidden shadow-sm">
           <img src="https://images.unsplash.com/photo-1633332755192-727a05c4013d?auto=format&fit=crop&q=80&w=100" className="w-full h-full object-cover" alt="Profile" />
        </div>
      </header>

      <main className="flex-1 overflow-y-auto px-6 pt-8 space-y-8">
        
        {/* Hero */}
        <section className="relative h-56 rounded-[2.5rem] overflow-hidden shadow-level-3">
           <div className="absolute inset-0 bg-gradient-to-br from-primary to-secondary mix-blend-multiply opacity-80"></div>
           <img src="https://images.unsplash.com/photo-1590059223970-ebf7141503d6?auto=format&fit=crop&q=80&w=800" className="absolute inset-0 w-full h-full object-cover -z-10" alt="" />
           <div className="relative h-full flex flex-col justify-center px-8 space-y-2">
              <h2 className="text-3xl font-serif font-bold text-white leading-tight">Sacred Missions 🪷</h2>
              <p className="text-xs text-white/80 font-medium max-w-[200px] leading-relaxed">
                 Find your spiritual purpose through dedicated service. Join our community of Sevaks.
              </p>
           </div>
        </section>

        {/* Filters */}
        <div className="flex gap-2 overflow-x-auto hide-scrollbar pb-2">
          {categories.map((cat) => (
            <button 
              key={cat}
              onClick={() => setActiveTab(cat)}
              className={`flex-shrink-0 px-6 py-2.5 rounded-full font-black text-[9px] uppercase tracking-widest border transition-all ${activeTab === cat ? 'bg-secondary text-on-secondary border-secondary shadow-level-1' : 'bg-white text-on-surface-variant/40 border-outline/5'}`}
            >
              {cat === 'All' ? '🪷 All Missions' : cat}
            </button>
          ))}
        </div>

        {/* Missions List */}
        <div className="space-y-6">
          {filteredMissions.map((mission) => (
            <div 
              key={mission.id} 
              className={`rounded-[2.5rem] overflow-hidden shadow-level-2 border transition-all hover:shadow-level-3 group ${mission.type === 'premium' ? 'bg-secondary text-on-secondary border-secondary/20' : 'bg-white text-on-surface border-outline/5'}`}
            >
               {mission.image && (
                 <div className="h-48 relative overflow-hidden">
                    <img src={mission.image} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" alt="" />
                    <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-md px-4 py-1.5 rounded-full flex items-center gap-1.5 shadow-sm">
                       <Calendar className="w-3 h-3 text-secondary" />
                       <span className="text-[10px] font-black text-secondary uppercase tracking-widest">{mission.date}</span>
                    </div>
                    {mission.urgent && (
                      <div className="absolute top-4 right-4 bg-secondary text-on-secondary px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-[0.2em] animate-pulse">Urgent</div>
                    )}
                 </div>
               )}

               <div className="p-8 space-y-6">
                  <div>
                    {mission.type === 'premium' && (
                       <span className="inline-block px-3 py-1 rounded-full bg-white/10 text-[9px] font-black uppercase tracking-widest mb-3 border border-white/10">Premium Mission</span>
                    )}
                    <h3 className={`text-xl font-serif font-bold ${mission.type === 'premium' ? 'text-white' : 'text-secondary'} mb-2`}>{mission.title}</h3>
                    <p className={`text-xs font-medium leading-relaxed opacity-70`}>{mission.description}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                     <div className={`p-4 rounded-2xl border flex items-center gap-3 ${mission.type === 'premium' ? 'bg-white/5 border-white/10' : 'bg-surface-dim/30 border-outline/5'}`}>
                        <Clock className={`w-4 h-4 ${mission.type === 'premium' ? 'text-white/60' : 'text-primary'}`} />
                        <span className="text-[10px] font-bold uppercase tracking-tighter opacity-60">{mission.time}</span>
                     </div>
                     <div className={`p-4 rounded-2xl border flex items-center gap-3 ${mission.type === 'premium' ? 'bg-white/5 border-white/10' : 'bg-surface-dim/30 border-outline/5'}`}>
                        <Users className={`w-4 h-4 ${mission.type === 'premium' ? 'text-white/60' : 'text-primary'}`} />
                        <span className="text-[10px] font-bold uppercase tracking-tighter opacity-60">{mission.needed} Sevaks Left</span>
                     </div>
                  </div>

                  <button className={`w-full py-4 rounded-full font-black text-[11px] uppercase tracking-[0.3em] flex items-center justify-center gap-3 active:scale-95 transition-all shadow-level-1 ${mission.type === 'premium' ? 'bg-white text-secondary' : 'bg-secondary text-on-secondary'}`}>
                    Apply for Seva
                    <ArrowRight className="w-4 h-4" />
                  </button>
               </div>
            </div>
          ))}
        </div>

        {/* Motivation Card */}
        <section className="bg-primary/5 rounded-[2.5rem] p-8 text-center space-y-3 relative overflow-hidden border border-primary/10 mb-12">
           <div className="absolute top-0 right-0 p-8 opacity-5">
              <Verified className="w-24 h-24 text-primary" />
           </div>
           <h4 className="text-lg font-serif font-bold text-secondary">Service is its own Reward</h4>
           <p className="text-xs text-on-surface-variant font-medium leading-relaxed max-w-[240px] mx-auto">
              "Seva is not just work; it is an offering of the heart." Join 4,200+ volunteers.
           </p>
        </section>

      </main>
    </div>
  );
}

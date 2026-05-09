'use client';

import React, { useState } from 'react';
import { 
  ChevronLeft, 
  Search, 
  Filter, 
  Bell,
  Ticket,
  Sparkles,
  Calendar,
  MessageSquare,
  ArrowRight,
  Info,
  MapPin,
  Clock
} from 'lucide-react';
import Link from 'next/link';

export default function NotificationCenterPage() {
  const [activeCategory, setActiveCategory] = useState('All');

  const categories = ['All', 'Bookings', 'Festivals', 'Sevas', 'Community'];

  const notifications = [
    {
      id: 1,
      category: 'Bookings',
      title: 'Evening Aarti Confirmed',
      message: 'Your slot for the Dashashwamedh Ghat evening ritual is confirmed. Please arrive 15 mins early.',
      time: '2h ago',
      type: 'success',
      icon: Ticket,
      image: 'https://images.unsplash.com/photo-1590731130394-77c8e9c39ac1?auto=format&fit=crop&q=80&w=200',
      actions: [
        { label: 'View Pass', href: '/bookings/pass/1', primary: true },
        { label: 'Directions', href: '#', primary: false }
      ]
    },
    {
      id: 2,
      category: 'Festivals',
      title: 'Mahashivratri Celebrations',
      message: 'Join the city-wide procession starting tomorrow at Brahma Muhurta. Special darshan timings updated.',
      time: '5h ago',
      type: 'info',
      icon: Sparkles,
      heroImage: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&q=80&w=800',
      actions: [
        { label: 'Add to Calendar', href: '#', primary: true }
      ]
    },
    {
      id: 3,
      category: 'Sevas',
      title: 'New Mission: Anna Seva',
      message: 'Volunteers needed for the community kitchen project this weekend.',
      time: 'Yesterday',
      type: 'action',
      icon: Bell,
      actions: [
        { label: 'Join Mission', href: '/volunteer/marketplace', primary: true },
        { label: 'Dismiss', href: '#', primary: false }
      ]
    }
  ];

  const filteredNotifications = activeCategory === 'All' 
    ? notifications 
    : notifications.filter(n => n.category === activeCategory);

  return (
    <div className="flex flex-col h-full bg-surface-bright overflow-hidden font-sans pb-24">
      
      {/* Header */}
      <header className="px-5 h-20 flex items-center justify-between sticky top-0 z-50 bg-surface/90 backdrop-blur-md border-b border-outline/5 shadow-sm">
        <Link href="/" className="w-10 h-10 rounded-xl bg-primary/5 flex items-center justify-center text-primary">
          <ChevronLeft className="w-5 h-5" />
        </Link>
        <h1 className="text-xl font-serif font-bold text-secondary italic">Your Blessings</h1>
        <button className="w-10 h-10 rounded-xl bg-primary/5 flex items-center justify-center text-primary">
          <Filter className="w-5 h-5" />
        </button>
      </header>

      <main className="flex-1 overflow-y-auto px-6 pt-8 space-y-8">
        
        {/* Intro */}
        <section className="space-y-1">
          <h2 className="text-2xl font-serif font-bold text-on-surface">Spiritual Updates</h2>
          <p className="text-xs text-on-surface-variant font-medium">Stay connected to your spiritual journey and community rituals.</p>
        </section>

        {/* Categories */}
        <div className="flex gap-2 overflow-x-auto hide-scrollbar pb-2">
          {categories.map((cat) => (
            <button 
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`flex-shrink-0 px-5 py-2.5 rounded-full font-black text-[9px] uppercase tracking-widest border transition-all ${activeCategory === cat ? 'bg-secondary text-on-secondary border-secondary shadow-level-1' : 'bg-white text-on-surface-variant/40 border-outline/5'}`}
            >
              {cat === 'All' ? '🪷 All Alerts' : cat}
            </button>
          ))}
        </div>

        {/* Notification List */}
        <div className="space-y-6">
          {filteredNotifications.map((notif) => (
            <div key={notif.id} className="bg-white rounded-[2.5rem] p-6 shadow-level-1 border border-outline/5 space-y-4 relative overflow-hidden group hover:shadow-level-2 transition-all">
               
               {/* Type Indicator */}
               <div className="flex justify-between items-start">
                  <div className="flex items-center gap-2">
                     <span className="text-[9px] font-black text-primary uppercase tracking-[0.2em]">{notif.category}</span>
                     <div className="w-1 h-1 rounded-full bg-primary/20"></div>
                     <span className="text-[9px] font-bold text-on-surface-variant/40 uppercase">{notif.time}</span>
                  </div>
                  {notif.type === 'success' && <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>}
               </div>

               {/* Hero Image for large news */}
               {notif.heroImage && (
                 <div className="relative h-40 rounded-[1.8rem] overflow-hidden group">
                    <img src={notif.heroImage} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" alt="" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                 </div>
               )}

               <div className="flex gap-4">
                  {notif.image && !notif.heroImage && (
                    <div className="w-16 h-16 rounded-2xl overflow-hidden flex-shrink-0 border border-outline/5 shadow-sm">
                       <img src={notif.image} className="w-full h-full object-cover" alt="" />
                    </div>
                  )}
                  {!notif.image && !notif.heroImage && (
                    <div className="w-12 h-12 rounded-2xl bg-secondary/5 flex items-center justify-center text-secondary flex-shrink-0 border border-secondary/5">
                       <notif.icon className="w-6 h-6" />
                    </div>
                  )}
                  <div className="flex-1 space-y-1">
                    <h3 className="font-serif font-bold text-secondary text-lg leading-tight">{notif.title}</h3>
                    <p className="text-xs text-on-surface-variant font-medium leading-relaxed">{notif.message}</p>
                  </div>
               </div>

               {/* Actions */}
               <div className="flex gap-3 pt-2">
                  {notif.actions.map((action, i) => (
                    <Link 
                      key={i} 
                      href={action.href}
                      className={`flex-1 py-3.5 rounded-full font-black text-[9px] uppercase tracking-[0.2em] text-center transition-all active:scale-95 ${action.primary ? 'bg-primary text-on-primary shadow-level-1' : 'bg-surface-dim/30 text-secondary border border-outline/5'}`}
                    >
                      {action.label}
                    </Link>
                  ))}
               </div>
            </div>
          ))}
        </div>

        {/* Bento Styled Footer Highlight */}
        <section className="grid grid-cols-2 gap-4 pb-12">
           <div className="bg-primary/5 p-6 rounded-[2.2rem] border border-primary/10 flex flex-col justify-between aspect-square group hover:bg-primary/10 transition-all">
              <MapPin className="w-10 h-10 text-primary opacity-40 group-hover:opacity-100 transition-opacity" />
              <div>
                 <p className="font-serif font-bold text-secondary text-lg leading-tight">Varanasi Guide</p>
                 <p className="text-[9px] font-black text-primary uppercase tracking-widest mt-1">Explore now</p>
              </div>
           </div>
           <div className="bg-secondary/5 p-6 rounded-[2.2rem] border border-secondary/10 flex flex-col justify-between aspect-square group hover:bg-secondary/10 transition-all">
              <Sparkles className="w-10 h-10 text-secondary opacity-40 group-hover:opacity-100 transition-opacity" />
              <div>
                 <p className="font-serif font-bold text-secondary text-lg leading-tight">Daily Intention</p>
                 <p className="text-[9px] font-black text-secondary uppercase tracking-widest mt-1">Set Sankalpa</p>
              </div>
           </div>
        </section>

      </main>
    </div>
  );
}

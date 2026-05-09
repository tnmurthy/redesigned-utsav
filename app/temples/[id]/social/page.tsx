'use client';

import React, { useState } from 'react';
import { 
  ChevronLeft, 
  Share2, 
  MessageCircle, 
  Heart, 
  Camera, 
  Sparkles,
  Info,
  Calendar,
  Users,
  MoreVertical,
  ArrowRight
} from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';

export default function TempleSocialPage() {
  const { id } = useParams();
  const [activeTab, setActiveTab] = useState('Feed');

  const moments = [
    {
      id: 1,
      user: 'Priya S.',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=100',
      image: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&q=80&w=600',
      caption: 'The sunrise Aarti today was truly transcendent. Feeling blessed. 🙏',
      likes: 124,
      comments: 8,
      time: '2h ago'
    },
    {
      id: 2,
      user: 'Rahul M.',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=100',
      image: 'https://images.unsplash.com/photo-1590731130394-77c8e9c39ac1?auto=format&fit=crop&q=80&w=600',
      caption: 'Organized the flower Seva for tomorrow. Join us if you can!',
      likes: 85,
      comments: 12,
      time: '5h ago'
    }
  ];

  return (
    <div className="flex flex-col h-full bg-surface-bright overflow-hidden font-sans pb-24">
      
      {/* Header */}
      <header className="px-5 h-20 flex items-center justify-between sticky top-0 z-50 bg-surface/90 backdrop-blur-md border-b border-outline/5 shadow-sm">
        <Link href={`/temples/${id}`} className="w-10 h-10 rounded-xl bg-primary/5 flex items-center justify-center text-primary">
          <ChevronLeft className="w-5 h-5" />
        </Link>
        <div className="text-center">
           <h1 className="text-lg font-serif font-bold text-secondary italic">Digital Sangha</h1>
           <p className="text-[9px] font-black text-on-surface-variant/40 uppercase tracking-widest">Sri Meenakshi Temple</p>
        </div>
        <button className="w-10 h-10 rounded-xl bg-primary/5 flex items-center justify-center text-primary">
          <Share2 className="w-5 h-5" />
        </button>
      </header>

      <main className="flex-1 overflow-y-auto px-6 pt-8 space-y-8">
        
        {/* Sangha Intro */}
        <section className="flex items-center justify-between bg-white p-6 rounded-[2.5rem] shadow-level-1 border border-outline/5">
           <div className="space-y-1">
              <h2 className="text-xl font-serif font-bold text-secondary">Sacred Moments</h2>
              <p className="text-[10px] font-medium text-on-surface-variant/60 leading-tight">Shared by your spiritual community.</p>
           </div>
           <button className="w-14 h-14 rounded-full bg-secondary text-on-secondary shadow-level-2 flex items-center justify-center active:scale-95 transition-all">
              <Camera className="w-6 h-6" />
           </button>
        </section>

        {/* Announcements Bento */}
        <section className="grid grid-cols-2 gap-4">
           <div className="col-span-2 bg-primary p-6 rounded-[2.2rem] text-on-primary space-y-4 relative overflow-hidden group">
              <Sparkles className="absolute top-0 right-0 p-8 w-32 h-32 opacity-10 group-hover:scale-110 transition-transform duration-700" />
              <div className="space-y-1">
                 <span className="text-[8px] font-black uppercase tracking-[0.3em] opacity-60">Temple Update</span>
                 <h3 className="text-xl font-serif font-bold leading-tight">Annual Deepotsav Starts Tomorrow</h3>
              </div>
              <p className="text-[11px] font-medium leading-relaxed opacity-80">Join us for the grand lighting ceremony at 6:00 PM. Special seva slots open.</p>
              <button className="w-fit px-5 py-2 bg-white text-primary rounded-full font-black text-[9px] uppercase tracking-widest">Register</button>
           </div>
        </section>

        {/* Tabs */}
        <div className="flex gap-8 border-b border-outline/5 px-2">
           {['Feed', 'Wisdom', 'Events'].map((tab) => (
             <button 
               key={tab}
               onClick={() => setActiveTab(tab)}
               className={`pb-4 text-[10px] font-black uppercase tracking-[0.2em] transition-all relative ${activeTab === tab ? 'text-secondary' : 'text-on-surface-variant/30'}`}
             >
               {tab}
               {activeTab === tab && <div className="absolute bottom-0 left-0 right-0 h-1 bg-secondary rounded-full"></div>}
             </button>
           ))}
        </div>

        {/* Social Feed */}
        <div className="space-y-10 pb-12">
           {moments.map((moment) => (
             <div key={moment.id} className="space-y-4 group">
                <div className="flex justify-between items-center px-1">
                   <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full border-2 border-primary/20 overflow-hidden">
                         <img src={moment.avatar} className="w-full h-full object-cover" alt="" />
                      </div>
                      <div>
                         <h4 className="text-xs font-black text-secondary uppercase tracking-widest">{moment.user}</h4>
                         <p className="text-[9px] font-bold text-on-surface-variant/40 uppercase">{moment.time}</p>
                      </div>
                   </div>
                   <button className="text-on-surface-variant/30 hover:text-secondary transition-colors">
                      <MoreVertical className="w-5 h-5" />
                   </button>
                </div>

                <div className="relative aspect-square rounded-[3rem] overflow-hidden shadow-level-2 border border-outline/5 group-hover:shadow-level-3 transition-all">
                   <img src={moment.image} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000" alt="" />
                   <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
                </div>

                <div className="px-2 space-y-4">
                   <p className="text-xs text-on-surface-variant font-medium leading-relaxed">{moment.caption}</p>
                   <div className="flex items-center gap-6">
                      <button className="flex items-center gap-2 group/btn">
                         <Heart className="w-5 h-5 text-on-surface-variant/40 group-hover/btn:text-secondary group-hover/btn:fill-secondary transition-all" />
                         <span className="text-[10px] font-bold text-on-surface-variant/40">{moment.likes}</span>
                      </button>
                      <button className="flex items-center gap-2 group/btn">
                         <MessageCircle className="w-5 h-5 text-on-surface-variant/40 group-hover/btn:text-primary transition-all" />
                         <span className="text-[10px] font-bold text-on-surface-variant/40">{moment.comments}</span>
                      </button>
                      <button className="ml-auto text-on-surface-variant/40 hover:text-primary transition-colors">
                         <Share2 className="w-5 h-5" />
                      </button>
                   </div>
                </div>
             </div>
           ))}
        </div>

      </main>
    </div>
  );
}

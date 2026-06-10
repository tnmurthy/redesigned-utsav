'use client';

import React, { useState, useRef } from 'react';
import { ChevronLeft, Heart, Share2, MessageCircle, Bookmark, Music } from 'lucide-react';
import Link from 'next/link';

const MOCK_SHORTS = [
  {
    id: 1,
    temple: 'Kashi Vishwanath',
    title: 'The Origin of the Jyotirlinga',
    description: 'Discover how Shiva manifested as an infinite pillar of light in Kashi.',
    videoUrl: 'https://images.unsplash.com/photo-1596422846543-75c6fc197f07?auto=format&fit=crop&q=80&w=1080&h=1920', // Using image placeholder for demo
    likes: '12K',
    comments: '342',
    audioTrack: 'Original Sound - Utsav',
    tags: ['#Jyotirlinga', '#Shiva', '#Kashi']
  },
  {
    id: 2,
    temple: 'Meenakshi Amman',
    title: 'The Architecture of Devotion',
    description: 'A look at the 33,000 sculptures that adorn this architectural marvel.',
    videoUrl: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&q=80&w=1080&h=1920',
    likes: '8.5K',
    comments: '128',
    audioTrack: 'Temple Bells Ambient',
    tags: ['#Architecture', '#Madurai']
  }
];

export default function DivineShortsPage() {
  const [currentIndex, setCurrentIndex] = useState(0);

  // In a real app, we'd use an IntersectionObserver or onScroll to handle snap scrolling videos
  const nextShort = () => {
    setCurrentIndex((prev) => (prev + 1) % MOCK_SHORTS.length);
  };

  const currentShort = MOCK_SHORTS[currentIndex];

  return (
    <div className="flex flex-col h-[100dvh] bg-black text-white overflow-hidden relative font-sans">
      
      {/* Header */}
      <header className="absolute top-0 w-full z-50 p-6 flex justify-between items-center bg-gradient-to-b from-black/60 to-transparent pt-12 pb-8 pointer-events-none">
        <Link href="/discover" className="pointer-events-auto w-10 h-10 flex items-center justify-center rounded-full bg-black/40 backdrop-blur-md border border-white/10 active:scale-95 transition-all">
          <ChevronLeft className="w-6 h-6" />
        </Link>
        <span className="font-black text-sm uppercase tracking-[0.2em] drop-shadow-md">Divine Shorts</span>
        <div className="w-10" /> {/* Spacer */}
      </header>

      {/* Main Video Container */}
      <main className="flex-1 relative bg-black flex items-center justify-center" onClick={nextShort}>
        
        {/* Placeholder for actual <video> tag */}
        <div className="absolute inset-0">
           <img 
             src={currentShort.videoUrl} 
             alt={currentShort.title}
             className="w-full h-full object-cover opacity-80"
           />
           {/* Vignette */}
           <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/90" />
        </div>

        {/* Content Overlay */}
        <div className="absolute bottom-0 left-0 w-full p-6 pb-safe z-20 pointer-events-none flex items-end justify-between">
          
          {/* Left Info */}
          <div className="flex-1 pr-12">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center border border-primary/50 backdrop-blur-md">
                <span className="text-primary text-xs">🕉️</span>
              </div>
              <span className="font-bold text-sm drop-shadow-md">{currentShort.temple}</span>
            </div>
            
            <h2 className="text-xl font-serif font-bold mb-1 drop-shadow-md">{currentShort.title}</h2>
            <p className="text-sm font-medium text-white/80 line-clamp-2 mb-3 drop-shadow-md">
              {currentShort.description}
            </p>
            
            <div className="flex gap-2 mb-4">
              {currentShort.tags.map(tag => (
                <span key={tag} className="text-xs font-bold text-primary drop-shadow-md">{tag}</span>
              ))}
            </div>

            <div className="flex items-center gap-2 text-xs font-medium text-white/90">
              <Music className="w-3 h-3 animate-spin" style={{ animationDuration: '3s' }} />
              {currentShort.audioTrack}
            </div>
          </div>

          {/* Right Action Bar */}
          <div className="flex flex-col items-center gap-6 pointer-events-auto pb-4">
            <button className="flex flex-col items-center gap-1 active:scale-90 transition-all group">
              <div className="w-12 h-12 rounded-full bg-black/40 backdrop-blur-md flex items-center justify-center group-hover:bg-black/60">
                <Heart className="w-6 h-6 text-white" />
              </div>
              <span className="text-[10px] font-bold drop-shadow-md">{currentShort.likes}</span>
            </button>
            
            <button className="flex flex-col items-center gap-1 active:scale-90 transition-all group">
              <div className="w-12 h-12 rounded-full bg-black/40 backdrop-blur-md flex items-center justify-center group-hover:bg-black/60">
                <MessageCircle className="w-6 h-6 text-white" />
              </div>
              <span className="text-[10px] font-bold drop-shadow-md">{currentShort.comments}</span>
            </button>
            
            <button className="flex flex-col items-center gap-1 active:scale-90 transition-all group">
              <div className="w-12 h-12 rounded-full bg-black/40 backdrop-blur-md flex items-center justify-center group-hover:bg-black/60">
                <Bookmark className="w-6 h-6 text-white" />
              </div>
              <span className="text-[10px] font-bold drop-shadow-md">Save</span>
            </button>
            
            <button className="flex flex-col items-center gap-1 active:scale-90 transition-all group">
              <div className="w-12 h-12 rounded-full bg-black/40 backdrop-blur-md flex items-center justify-center group-hover:bg-black/60">
                <Share2 className="w-6 h-6 text-white" />
              </div>
              <span className="text-[10px] font-bold drop-shadow-md">Share</span>
            </button>
          </div>
        </div>

      </main>

    </div>
  );
}

'use client';

import React, { useState, useEffect } from 'react';
import {
  ChevronLeft,
  Heart,
  MapPin,
  Sparkles,
  ArrowRight,
  Star,
  Users,
  Share2,
} from 'lucide-react';
import Link from 'next/link';
import { createClient } from '@/utils/supabase/client';
import { useParams } from 'next/navigation';
import SevaCard from '@/app/components/SevaCard';
import EmptyState from '@/app/components/EmptyState';
import { SevaCardSkeleton } from '@/app/components/LoadingSkeleton';
import FavouriteButton from '@/app/components/FavouriteButton';

const SEVA_ICONS = ['🪔', '🌺', '🥥', '📿', '🌸'];

export default function TempleDetailPage() {
  const { id } = useParams();
  const [temple, setTemple] = useState<any>(null);
  const [sevas, setSevas] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState('Sevas');
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Discover ${temple?.name || 'this temple'}`,
          text: `Join me for darshan at ${temple?.name}. You can book your digital pass now!`,
          url: window.location.href,
        });
      } catch (err) {
        console.log('Error sharing:', err);
      }
    } else {
      window.open(
        `https://wa.me/?text=Join me for darshan at ${temple?.name}! ${encodeURIComponent(window.location.href)}`,
        '_blank'
      );
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data: templeData } = await supabase
          .from('temples')
          .select('*, images:temple_images(*)')
          .eq('id', id)
          .single();
        setTemple(templeData);

        const { data: sevasData } = await supabase
          .from('sevas')
          .select('*')
          .eq('temple_id', id);
        setSevas(sevasData || []);
      } catch (err) {
        console.error('Error fetching temple:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center bg-surface">
        <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  if (!temple) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-center bg-surface">
        <div className="text-5xl mb-4">🕉️</div>
        <h2 className="text-xl font-serif font-bold text-on-surface mb-2">Temple Not Found</h2>
        <Link href="/" className="px-8 py-3 bg-secondary text-on-secondary rounded-full font-bold text-sm uppercase tracking-widest">
          Return Home
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-surface relative overflow-hidden font-sans">

      {/* ── Hero Header ──────────────────────────────── */}
      <div className="relative w-full h-[360px] flex-shrink-0">
        <img
          src={
            temple.images?.[0]?.image ||
            'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&q=80&w=800'
          }
          alt={temple.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-surface via-transparent to-black/30" />

        {/* Nav bar */}
        <div className="absolute top-12 left-5 right-5 flex justify-between items-center z-20">
          <Link
            href="/"
            className="w-11 h-11 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white border border-white/20 shadow-level-2 active:scale-95 transition-all"
          >
            <ChevronLeft className="w-6 h-6" />
          </Link>
          <div className="flex gap-2">
            <button
              onClick={handleShare}
              className="w-11 h-11 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white border border-white/20 shadow-level-2 active:scale-95 transition-all"
            >
              <Share2 className="w-5 h-5" />
            </button>
            {/* Wired favourite button */}
            <FavouriteButton templeId={String(id)} className="w-11 h-11 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/20 shadow-level-2 active:scale-95 transition-all" />
          </div>
        </div>

        {/* Temple info overlay */}
        <div className="absolute bottom-10 left-6 right-6 z-10">
          <div className="flex items-center gap-2 mb-3">
            <span className="bg-primary/90 backdrop-blur-sm px-3 py-1 rounded-lg text-[9px] font-black text-white uppercase tracking-[0.2em] shadow-level-1">
              {temple.primary_deity || 'Sacred Space'}
            </span>
            <div className="flex items-center gap-1 bg-white/20 backdrop-blur-md px-2 py-1 rounded-lg border border-white/20 text-white text-[10px] font-bold">
              <Star className="w-3 h-3 fill-primary-fixed text-primary-fixed" />
              4.9
            </div>
          </div>
          <h1 className="text-3xl font-serif font-bold text-white mb-2 leading-tight drop-shadow-lg">
            {temple.name}
          </h1>
          <div className="flex items-center gap-1.5 text-white/80 text-[11px] font-bold uppercase tracking-widest">
            <MapPin className="w-3.5 h-3.5 text-primary-fixed" />
            <span>{temple.city} · 1.2 km away</span>
          </div>
        </div>
      </div>

      {/* ── Main content ─────────────────────────────── */}
      <main className="flex-1 overflow-y-auto bg-surface-bright rounded-t-[3.5rem] -mt-8 relative z-20 px-6 pt-10">

        {/* Divine Attributes */}
        <div className="flex gap-3 mb-8 overflow-x-auto hide-scrollbar">
          {['Ancient Heritage', 'Quiet Contemplation', 'Evening Arati'].map((attr) => (
            <div
              key={attr}
              className="flex-shrink-0 px-4 py-2.5 rounded-2xl bg-surface-dim/30 border border-outline/5 flex items-center gap-2 shadow-sm"
            >
              <Sparkles className="w-3.5 h-3.5 text-primary/40" />
              <span className="text-[10px] font-bold text-secondary uppercase tracking-widest whitespace-nowrap">
                {attr}
              </span>
            </div>
          ))}
        </div>

        {/* Digital Sangha card */}
        <Link href={`/temples/${id}/social`} className="mb-8 block group">
          <div className="bg-secondary p-6 rounded-[2.5rem] text-on-secondary shadow-level-2 relative overflow-hidden flex items-center justify-between">
            <div className="relative z-10 space-y-1">
              <span className="text-[8px] font-black uppercase tracking-[0.3em] opacity-60">
                Spiritual Community
              </span>
              <h3 className="text-xl font-serif font-bold">Digital Sangha</h3>
              <p className="text-[10px] font-medium opacity-80">
                Join 1.2k devotees in shared moments.
              </p>
            </div>
            <div className="relative z-10 w-12 h-12 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/20 group-hover:scale-110 transition-transform">
              <Users className="w-6 h-6 text-white" />
            </div>
            <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-white/5 rounded-full blur-2xl" />
          </div>
        </Link>

        {/* Tabs */}
        <div className="flex gap-8 mb-8 border-b border-outline/5 overflow-x-auto hide-scrollbar">
          {['Sevas', 'Events', 'Sthala Puran', 'Gallery'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`pb-3 text-[11px] font-black uppercase tracking-[0.2em] transition-all relative flex-shrink-0 ${
                activeTab === tab ? 'text-secondary' : 'text-on-surface-variant/30'
              }`}
            >
              {tab}
              {activeTab === tab && (
                <div className="absolute bottom-0 left-0 w-full h-0.5 bg-secondary rounded-full" />
              )}
            </button>
          ))}
        </div>

        {/* Tab content */}
        <div className="space-y-3 mb-36">
          {activeTab === 'Sevas' && (
            sevas.length === 0 ? (
              <EmptyState
                icon="🪔"
                title="No rituals scheduled"
                description="This temple hasn't added sevas yet. Check back soon."
              />
            ) : (
              sevas.map((seva: any, index: number) => (
                <SevaCard
                  key={seva.id}
                  id={seva.id}
                  name={seva.name}
                  price={seva.default_price}
                  icon={SEVA_ICONS[index % SEVA_ICONS.length]}
                  isPopular={index === 0}
                  onClick={() => {
                    window.location.href = `/temples/${id}/book?seva=${seva.id}`;
                  }}
                  className={`stagger-${index}`}
                />
              ))
            )
          )}

          {activeTab === 'Events' && (
            <EmptyState
              icon="📅"
              title="No upcoming events"
              description="Temple events will appear here when scheduled."
            />
          )}

          {activeTab === 'Sthala Puran' && (
            <div className="glow-card rounded-[2.5rem] p-8 relative overflow-hidden shadow-level-2">
              <div className="absolute -top-4 -right-4 p-6 opacity-10 pointer-events-none">
                <span className="text-9xl font-serif">🕉️</span>
              </div>
              <h3 className="text-lg font-serif font-bold text-[#ffb77d] mb-4 relative z-10 uppercase tracking-widest text-[11px]">
                Ancient Legend
              </h3>
              <p className="text-white/80 text-[13px] font-medium leading-relaxed font-serif relative z-10 first-letter:text-5xl first-letter:font-bold first-letter:text-[#ffb77d] first-letter:mr-3 first-letter:float-left first-line:uppercase first-line:tracking-widest">
                {temple.description ||
                  'According to ancient scriptures, this sacred space carries centuries of devotion and tradition. The sthala puran (legend of the place) is deeply woven into the spiritual fabric of the region, blessing all devotees who seek solace here.'}
              </p>
            </div>
          )}

          {activeTab === 'Gallery' && (
            <EmptyState
              icon="🖼️"
              title="Gallery coming soon"
              description="Photos from this temple will appear here."
            />
          )}
        </div>
      </main>

      {/* ── Sticky Book Bar ──────────────────────────── */}
      <div className="absolute bottom-0 w-full p-6 bg-surface/92 backdrop-blur-xl border-t border-outline/5 flex items-center z-30 pb-safe shadow-[0_-10px_40px_rgba(0,0,0,0.05)]">
        <Link
          href={`/temples/${id}/book`}
          className="w-full py-4 rounded-full bg-secondary text-on-secondary font-black text-[11px] uppercase tracking-[0.3em] shadow-level-3 active:scale-[0.98] transition-all text-center flex items-center justify-center gap-3"
        >
          Book Sacred Ritual <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}

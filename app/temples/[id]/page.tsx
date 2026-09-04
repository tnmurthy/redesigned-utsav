import { cookies } from 'next/headers';
import { createClient } from '@/utils/supabase/server';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ChevronLeft, Star, MapPin, Sparkles, Users } from 'lucide-react';
import TempleEvents, { type TempleEvent } from './components/TempleEvents';

type Temple = {
  id: string;
  name: string;
  city?: string;
  primary_deity?: string;
  images?: Array<{ image: string }>;
};

async function fetchTempleEvents(templeId: string): Promise<TempleEvent[]> {
  const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000';
  try {
    const res = await fetch(`${apiBase}/api/events/?temple=${templeId}`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? data : (data.results || []);
  } catch (err) {
    console.error('Error loading temple events:', err);
    return [];
  }
}

export default async function Page({ params }: { params: { id: string } }) {
  const { id } = params;
  if (!id) notFound();

  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  try {
    const { data: temple, error } = await supabase
      .from('temples')
      .select('*, images:temple_images(*)')
      .eq('id', id)
      .single();

    if (error || !temple) {
      return notFound();
    }

    const t = temple as Temple;
    const events = await fetchTempleEvents(id);

    const heroSrc = t.images?.[0]?.image || 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&q=80&w=800';

    return (
      <div className="flex flex-col h-full bg-surface relative overflow-hidden font-sans">
        <div className="relative w-full h-[360px] flex-shrink-0">
          <Image src={heroSrc} alt={t.name} fill className="object-cover" sizes="100vw" />
          <div className="absolute inset-0 bg-gradient-to-t from-surface via-transparent to-black/30" />

          <div className="absolute top-12 left-5 right-5 flex justify-between items-center z-20">
            <Link href="/" className="w-11 h-11 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white border border-white/20 shadow-level-2 active:scale-95 transition-all">
              <ChevronLeft className="w-6 h-6" />
            </Link>
            <div className="flex gap-2">
              {/* FavouriteButton and share are client concerns - links here point to dedicated routes */}
              <Link href={`/temples/${id}/social`} className="w-11 h-11 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white border border-white/20 shadow-level-2 active:scale-95 transition-all">
                <Users className="w-5 h-5" />
              </Link>
            </div>
          </div>

          <div className="absolute bottom-10 left-6 right-6 z-10">
            <div className="flex items-center gap-2 mb-3">
              <span className="bg-primary/90 backdrop-blur-sm px-3 py-1 rounded-lg text-[9px] font-black text-white uppercase tracking-[0.2em] shadow-level-1">
                {t.primary_deity || 'Sacred Space'}
              </span>
              <div className="flex items-center gap-1 bg-white/20 backdrop-blur-md px-2 py-1 rounded-lg border border-white/20 text-white text-[10px] font-bold">
                <Star className="w-3 h-3 fill-primary-fixed text-primary-fixed" />
                4.9
              </div>
            </div>
            <h1 className="text-3xl font-serif font-bold text-white mb-2 leading-tight drop-shadow-lg">{t.name}</h1>
            <div className="flex items-center gap-1.5 text-white/80 text-[11px] font-bold uppercase tracking-widest">
              <MapPin className="w-3.5 h-3.5 text-primary-fixed" />
              <span>{t.city || 'Unknown location'}</span>
            </div>
          </div>
        </div>

        <main className="flex-1 overflow-y-auto bg-surface-bright rounded-t-[3.5rem] -mt-8 relative z-20 px-6 pt-10">
          <div className="flex gap-3 mb-8 overflow-x-auto hide-scrollbar">
            {['Ancient Heritage', 'Quiet Contemplation', 'Evening Arati'].map((attr) => (
              <div key={attr} className="flex-shrink-0 px-4 py-2.5 rounded-2xl bg-surface-dim/30 border border-outline/5 flex items-center gap-2 shadow-sm">
                <Sparkles className="w-3.5 h-3.5 text-primary/40" />
                <span className="text-[10px] font-bold text-secondary uppercase tracking-widest whitespace-nowrap">{attr}</span>
              </div>
            ))}
          </div>

          <Link href={`/temples/${id}/social`} className="mb-8 block group">
            <div className="bg-secondary p-6 rounded-[2.5rem] text-on-secondary shadow-level-2 relative overflow-hidden flex items-center justify-between">
              <div className="relative z-10 space-y-1">
                <span className="text-[8px] font-black uppercase tracking-[0.3em] opacity-60">Spiritual Community</span>
                <h3 className="text-xl font-serif font-bold">Digital Sangha</h3>
                <p className="text-[10px] font-medium opacity-80">Join devotees in shared moments.</p>
              </div>
              <div className="relative z-10 w-12 h-12 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/20 group-hover:scale-110 transition-transform">
                <Users className="w-6 h-6 text-white" />
              </div>
              <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-white/5 rounded-full blur-2xl" />
            </div>
          </Link>

          <div className="mb-8">
            <h3 className="text-lg font-serif font-bold text-secondary mb-4">Upcoming Sevas & Events</h3>
            <TempleEvents templeId={id} events={events} />
          </div>
        </main>

        {/* Sticky Book Bar */}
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
  } catch (err) {
    // Surface server-side errors to the app error boundary
    console.error('Error loading temple detail:', err);
    throw err;
  }
}

import React from 'react';
import { 
  ChevronLeft, 
  Heart, 
  MapPin, 
  Star,
  Clock,
  Users,
  Info
} from 'lucide-react';
import Link from 'next/link';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

async function getTemple(id: string) {
  try {
    const res = await fetch(`${API_BASE}/api/temples/${id}/`, { cache: 'no-store' });
    if (!res.ok) throw new Error('Temple not found');
    return res.json();
  } catch (err) {
    return null;
  }
}

async function getSevas(templeId: string) {
    try {
      const res = await fetch(`${API_BASE}/api/catalog/sevas/?temple_id=${templeId}`, { cache: 'no-store' });
      const data = await res.json();
      return Array.isArray(data) ? data : (data.results || []);
    } catch (err) {
      return [];
    }
}

async function getEvents(templeId: string) {
  try {
    const res = await fetch(`${API_BASE}/api/catalog/events/?temple_pk=${templeId}`, { cache: 'no-store' });
    const data = await res.json();
    return Array.isArray(data) ? data : (data.results || []);
  } catch (err) {
    return [];
  }
}

export default async function TempleDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const temple = await getTemple(id);
  const sevas = await getSevas(id);
  const events = await getEvents(id);

  if (!temple) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-center bg-surface">
        <div className="text-5xl mb-4">🕉️</div>
        <h2 className="text-xl font-serif font-bold text-on-surface mb-2">Temple Not Found</h2>
        <p className="text-sm text-on-surface-variant mb-8">The temple you are looking for does not exist or has been relocated.</p>
        <Link href="/" className="px-8 py-3 bg-secondary text-on-secondary rounded-full font-bold text-sm uppercase tracking-widest">Return Home</Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-surface relative overflow-hidden font-sans">
      
      {/* Hero Header */}
      <div className="relative w-full h-[360px] flex-shrink-0">
        <img 
          src={temple.images?.[0]?.image || "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&q=80&w=800"}
          alt={temple.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-surface via-transparent to-black/20"></div>
        
        <div className="absolute top-12 left-5 right-5 flex justify-between items-center">
          <Link href="/" className="w-11 h-11 rounded-full bg-surface/20 backdrop-blur-md flex items-center justify-center text-white border border-white/20 shadow-level-2 active:scale-95 transition-all">
            <ChevronLeft className="w-6 h-6" />
          </Link>
          <button className="w-11 h-11 rounded-full bg-surface/20 backdrop-blur-md flex items-center justify-center text-white border border-white/20 shadow-level-2 active:scale-95 transition-all">
            <Heart className="w-5 h-5" />
          </button>
        </div>

        <div className="absolute bottom-10 left-6 right-6">
           {temple.primary_deity && (
             <span className="inline-block px-3 py-1 rounded-full bg-secondary/80 backdrop-blur-sm text-[9px] font-bold text-on-secondary uppercase tracking-[0.2em] mb-3 shadow-level-1">
               {temple.primary_deity}
             </span>
           )}
           <h1 className="text-3xl font-serif font-bold text-white mb-2 drop-shadow-md leading-tight">{temple.name}</h1>
           <div className="flex items-center gap-1.5 text-white/90 text-[11px] font-bold uppercase tracking-widest">
             <MapPin className="w-3.5 h-3.5 text-secondary" />
             <span>{temple.city}, {temple.state}</span>
           </div>
        </div>
      </div>

      <main className="flex-1 overflow-y-auto bg-surface-bright rounded-t-[3rem] -mt-6 relative z-10 px-6 pt-10">
        
        {/* Benefit Tags */}
        <div className="flex flex-wrap gap-2 mb-8">
           {['Peace', 'Health', 'Wealth'].map((tag) => (
             <span key={tag} className="px-3 py-1.5 rounded-full bg-surface-dim text-[9px] font-bold text-on-surface-variant uppercase tracking-widest border border-outline/5">
               ✨ {tag}
             </span>
           ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-8 mb-8 border-b border-outline/5">
           <button className="pb-3 border-b-2 border-secondary text-secondary font-bold text-xs uppercase tracking-widest">Sevas</button>
           <button className="pb-3 text-on-surface-variant/40 font-bold text-xs uppercase tracking-widest">Events</button>
           <button className="pb-3 text-on-surface-variant/40 font-bold text-xs uppercase tracking-widest">Details</button>
        </div>

        {/* Sevas List */}
        <div className="space-y-4 mb-32">
           {sevas.length === 0 ? (
             <div className="py-16 text-center text-on-surface-variant/40 font-medium italic bg-surface-dim/30 rounded-[2rem] border border-dashed border-outline/10">
               No rituals scheduled for today.
             </div>
           ) : (
             sevas.map((seva: any) => (
                <div key={seva.id} className="p-5 bg-surface-dim/50 rounded-[2rem] border border-outline/5 hover:bg-surface shadow-level-1 transition-all flex justify-between items-center group">
                   <div className="flex items-center gap-4">
                      <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center text-2xl shadow-level-1 border border-primary/5">
                         🪔
                      </div>
                      <div>
                         <h5 className="font-serif font-bold text-on-surface text-base mb-1">{seva.name}</h5>
                         <div className="flex items-center gap-3 text-[10px] font-bold text-on-surface-variant/50 uppercase tracking-widest">
                            <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> 6:00 AM</span>
                            {seva.benefit_tags?.length > 0 && (
                              <span className="flex items-center gap-1">✨ {seva.benefit_tags[0]}</span>
                            )}
                         </div>
                      </div>
                   </div>
                   <div className="text-right">
                      <span className="block font-serif font-bold text-secondary text-lg mb-1">₹{Math.round(seva.default_price)}</span>
                      <div className="flex items-center justify-end gap-1 text-[9px] font-bold text-on-surface-variant/40 uppercase tracking-tighter">
                         <Info className="w-3 h-3" />
                         <span>View</span>
                      </div>
                   </div>
                </div>
             ))
           )}
        </div>
      </main>

      {/* Sticky Bottom Bar */}
      <div className="absolute bottom-0 w-full p-8 bg-surface/80 backdrop-blur-xl border-t border-outline/5 flex items-center justify-between z-20 pb-safe shadow-2xl">
        <Link href={`/temples/${id}/book`} className="w-full py-4 rounded-full bg-secondary text-on-secondary font-bold text-xs uppercase tracking-[0.3em] shadow-level-3 active:scale-[0.98] transition-all text-center">
           Book Ritual
        </Link>
      </div>
    </div>
  );
}

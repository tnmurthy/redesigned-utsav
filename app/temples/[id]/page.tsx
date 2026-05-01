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

async function getTemple(id: string) {
  try {
    const res = await fetch(`http://localhost:8000/api/temples/${id}/`, { cache: 'no-store' });
    if (!res.ok) throw new Error('Temple not found');
    return res.json();
  } catch (err) {
    return null;
  }
}

async function getSevas(templeId: string) {
    try {
      const res = await fetch(`http://localhost:8000/api/catalog/sevas/?temple_id=${templeId}`, { cache: 'no-store' });
      const data = await res.json();
      return Array.isArray(data) ? data : (data.results || []);
    } catch (err) {
      return [];
    }
}

export default async function TempleDetailPage({ params }: { params: { id: string } }) {
  const { id } = await params;
  const temple = await getTemple(id);
  const sevas = await getSevas(id);

  if (!temple) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-center bg-white">
        <div className="text-5xl mb-4">🕉️</div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">Temple Not Found</h2>
        <p className="text-sm text-gray-500 mb-8">The temple you are looking for does not exist or has been relocated.</p>
        <Link href="/" className="px-8 py-3 bg-brand-maroon text-white rounded-2xl font-bold text-sm">Return Home</Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-[#FDFCFB] relative overflow-hidden font-inter">
      
      {/* Hero Header */}
      <div className="relative w-full h-[320px] flex-shrink-0">
        <img 
          src="https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&q=80&w=800"
          alt={temple.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/30"></div>
        
        <div className="absolute top-10 left-5 right-5 flex justify-between items-center">
          <Link href="/" className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white border border-white/20 shadow-lg active:scale-95 transition-all">
            <ChevronLeft className="w-6 h-6" />
          </Link>
          <button className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white border border-white/20 shadow-lg active:scale-95 transition-all">
            <Heart className="w-5 h-5" />
          </button>
        </div>

        <div className="absolute bottom-6 left-6 right-6">
           <h1 className="text-2xl font-bold text-white mb-1 drop-shadow-md">{temple.name}</h1>
           <div className="flex items-center gap-1.5 text-white/90 text-sm font-medium">
             <MapPin className="w-4 h-4" />
             <span>{temple.city}, {temple.state}</span>
           </div>
        </div>
      </div>

      <main className="flex-1 overflow-y-auto bg-white rounded-t-[2.5rem] -mt-8 relative z-10 px-6 pt-8">
        
        {/* Tabs */}
        <div className="flex gap-8 mb-8 border-b border-gray-100">
           <button className="pb-3 border-b-2 border-brand-maroon text-brand-maroon font-bold text-sm">Sevas</button>
           <button className="pb-3 text-gray-400 font-bold text-sm">Events</button>
           <button className="pb-3 text-gray-400 font-bold text-sm">Details</button>
        </div>

        {/* Sevas List */}
        <div className="space-y-4 mb-24">
           {sevas.length === 0 ? (
             <div className="py-10 text-center text-gray-400 font-medium italic">
               No sevas available at this time.
             </div>
           ) : (
             sevas.map((seva: any) => (
                <div key={seva.id} className="p-4 bg-gray-50 rounded-2xl border border-gray-100 hover:bg-white hover:shadow-md transition-all flex justify-between items-center group">
                   <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-orange-50 flex items-center justify-center text-2xl shadow-sm border border-orange-100">
                         🪔
                      </div>
                      <div>
                         <h5 className="font-bold text-gray-900 text-sm mb-0.5">{seva.name}</h5>
                         <div className="flex items-center gap-3 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                            <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> 6:00 AM</span>
                            <span className="flex items-center gap-1"><Users className="w-3 h-3" /> {seva.id.slice(0, 5)}</span>
                         </div>
                      </div>
                   </div>
                   <div className="text-right">
                      <span className="block font-black text-brand-maroon text-base mb-1">₹{seva.default_price}</span>
                      <div className="flex items-center gap-1 text-[10px] font-bold text-gray-400 uppercase tracking-tighter">
                         <Info className="w-3 h-3" />
                         <span>Details</span>
                      </div>
                   </div>
                </div>
             ))
           )}
        </div>
      </main>

      {/* Sticky Bottom Bar */}
      <div className="absolute bottom-0 w-full p-6 bg-white border-t border-gray-100 flex items-center justify-between z-20 pb-safe">
        <Link href={`/temples/${id}/book`} className="w-full py-4 rounded-2xl bg-brand-saffron text-white font-black text-sm uppercase tracking-[0.2em] shadow-lg shadow-brand-saffron/30 active:scale-[0.98] transition-all text-center">
           Book Darshan
        </Link>
      </div>
    </div>
  );
}

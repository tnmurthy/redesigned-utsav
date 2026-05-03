'use client';

import React from 'react';
import { ChevronLeft, Heart, MapPin, Trash2, ExternalLink } from 'lucide-react';
import Link from 'next/link';
import { useFavourites } from '@/app/hooks/useFavourites';

export default function FavouritesPage() {
  const { favourites, loading, removeFavourite } = useFavourites();

  const handleRemove = async (templeId: string) => {
    try {
      await removeFavourite(templeId);
    } catch (err) {
      console.error('Error removing favourite:', err);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#FDFCFB] relative overflow-hidden font-inter">
      
      <header className="px-6 pt-12 pb-6 flex items-center justify-between bg-white/80 backdrop-blur-md sticky top-0 z-20">
        <Link href="/profile" className="p-2 rounded-xl bg-gray-50 text-gray-400">
           <ChevronLeft className="w-5 h-5" />
        </Link>
        <h2 className="font-black text-gray-900 text-base font-outfit">My Favourites</h2>
        <div className="w-10"></div>
      </header>

      <main className="flex-1 overflow-y-auto px-6 pt-4 pb-28">
        
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-maroon"></div>
          </div>
        ) : favourites.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-96 text-center">
            <div className="w-24 h-24 bg-red-50 rounded-full flex items-center justify-center mb-6">
              <Heart className="w-10 h-10 text-red-300" />
            </div>
            <h3 className="text-xl font-black text-gray-900 font-outfit mb-3">No Favourites Yet</h3>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest max-w-[220px] leading-relaxed mb-8">
              Explore temples near you and tap the heart icon to save them here.
            </p>
            <Link href="/" className="px-8 py-4 bg-brand-maroon text-white rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] shadow-lg shadow-brand-maroon/20 active:scale-95 transition-all">
              Discover Temples
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-[10px] font-black text-gray-300 uppercase tracking-[0.3em] mb-4 ml-2">
              {favourites.length} Temple{favourites.length > 1 ? 's' : ''} Saved
            </p>
            
            {favourites.map((fav) => (
              <div key={fav.id} className="bg-white rounded-[2rem] p-5 shadow-sm border border-gray-50 transition-all">
                <div className="flex items-start gap-4">
                  {/* Temple color block */}
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-brand-saffron/20 to-brand-maroon/20 flex items-center justify-center flex-shrink-0">
                    <span className="text-lg">🛕</span>
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <h4 className="font-black text-gray-900 text-sm font-outfit leading-tight truncate">
                      {fav.temple?.name || 'Unknown Temple'}
                    </h4>
                    {fav.temple?.city && (
                      <div className="flex items-center gap-1 mt-1 text-gray-400">
                        <MapPin className="w-3 h-3 flex-shrink-0" />
                        <span className="text-[10px] font-bold uppercase tracking-wider truncate">
                          {fav.temple.city}{fav.temple.state ? `, ${fav.temple.state}` : ''}
                        </span>
                      </div>
                    )}
                    {fav.temple?.primary_deity && (
                      <span className="inline-block mt-2 px-3 py-1 rounded-full bg-brand-saffron/10 text-[9px] font-black text-brand-maroon uppercase tracking-wider">
                        {fav.temple.primary_deity}
                      </span>
                    )}
                    {fav.note && (
                      <p className="mt-2 text-xs text-gray-400 font-medium leading-relaxed">{fav.note}</p>
                    )}
                  </div>
                  
                  <div className="flex flex-col gap-2">
                    <Link 
                      href={`/temples/${fav.temple_id}`}
                      className="p-2.5 rounded-xl bg-gray-50 text-gray-400 hover:text-brand-maroon transition-colors"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </Link>
                    <button 
                      onClick={() => handleRemove(fav.temple_id)}
                      className="p-2.5 rounded-xl bg-red-50 text-red-400 hover:text-red-600 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Photo snapshot */}
                {fav.photo_url && (
                  <div className="mt-4 rounded-2xl overflow-hidden border border-gray-100">
                    <img src={fav.photo_url} alt="Pooja activity" className="w-full h-32 object-cover" />
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

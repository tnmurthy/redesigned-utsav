import React from 'react';
import Link from 'next/link';
import { Search, MapPin } from 'lucide-react';

interface LocationHeaderProps {
  userName?: string;
  selectedLocation: string;
  onLocationChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  label?: string;
  showAvatar?: boolean;
}

export default function LocationHeader({
  userName = 'Devotee',
  selectedLocation,
  onLocationChange,
  label = 'Location',
  showAvatar = true
}: LocationHeaderProps) {
  return (
    <header className="flex justify-between items-center w-full px-5 h-16 sticky top-0 z-50 bg-surface/90 backdrop-blur-md border-b border-outline/5">
      <div className="flex items-center gap-3">
        {showAvatar ? (
          <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-primary/20">
            <div className="w-full h-full bg-primary/10 flex items-center justify-center text-primary font-bold">
              {userName[0]?.toUpperCase() || 'D'}
            </div>
          </div>
        ) : (
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary border border-primary/10">
            <MapPin className="w-5 h-5" />
          </div>
        )}
        <div className="flex flex-col justify-center">
          <span className="text-[9px] font-black uppercase tracking-[0.2em] text-on-surface-variant/60">
            {label}
          </span>
          <select
            value={selectedLocation}
            onChange={onLocationChange}
            className="bg-transparent font-serif text-lg font-bold text-secondary outline-none appearance-none cursor-pointer"
          >
            <option value="current">Current Location</option>
            <option value="Cyberabad">Cyberabad</option>
            <option value="Hyderabad">Hyderabad</option>
            <option value="Malkajgiri">Malkajgiri</option>
          </select>
        </div>
      </div>
      {showAvatar ? (
        <Link href="/discover" className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-primary/5 transition-colors text-primary">
          <Search className="w-5 h-5" />
        </Link>
      ) : (
        <button className="text-primary hover:bg-primary/5 p-2 rounded-full transition-colors">
          <Search className="w-5 h-5" />
        </button>
      )}
    </header>
  );
}

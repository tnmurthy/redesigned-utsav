import { MapPin } from 'lucide-react';
import type { Panchang, PanchangPlace } from '../panchang-engine';

interface PanchangCardProps {
  panchang: Panchang;
  place: PanchangPlace;
}

export function PanchangCard({ panchang, place }: PanchangCardProps) {
  const grid: [string, string, string][] = [
    ['Nakshatra', panchang.nakshatra, '🌟'],
    ['Yoga',      panchang.yoga,      '🔱'],
    ['Karana',    panchang.karana,    '📿'],
    ['Vaar',      panchang.weekday,   '📅'],
  ];

  return (
    <section className="overflow-hidden rounded-[2rem] bg-secondary text-on-secondary shadow-level-2">
      <div className="p-6">
        <p className="text-[10px] font-black uppercase tracking-[0.28em] text-on-secondary/60">
          {panchang.dateLabel}
        </p>
        <div className="mt-2 flex items-start justify-between gap-3">
          <h2 className="text-2xl font-bold leading-tight flex-1">
            {panchang.paksha}<br />
            <span className="text-on-secondary/70 text-lg">{panchang.tithi}</span>
          </h2>
          <div className="flex flex-col items-center gap-1">
            <span className="text-4xl leading-none">{panchang.moonPhase}</span>
            <span className="text-[9px] font-black uppercase tracking-wider text-on-secondary/50">
              Day {panchang.lunarAgeDays}
            </span>
          </div>
        </div>
        <p className="mt-3 flex items-center gap-2 text-sm font-semibold text-on-secondary/75">
          <MapPin className="h-4 w-4 flex-shrink-0" />
          {place.name}, {place.region}
        </p>
        <p className="mt-1 text-[10px] font-bold text-on-secondary/50 uppercase tracking-widest">
          {panchang.masa} Masa
        </p>
      </div>

      <div className="grid grid-cols-2 border-t border-white/10">
        {grid.map(([label, value, emoji]) => (
          <div key={label} className="border-r border-t border-white/10 p-4">
            <p className="text-[9px] font-black uppercase tracking-widest text-on-secondary/50">{emoji} {label}</p>
            <p className="mt-1 text-sm font-bold truncate">{value}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

import { Sun } from 'lucide-react';
import type { Panchang } from '../panchang-engine';

interface SunArcProps {
  panchang: Panchang;
  placeName: string;
}

export function SunArc({ panchang, placeName }: SunArcProps) {
  return (
    <section className="rounded-[2rem] border border-outline/10 bg-surface-bright p-5 shadow-level-1 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-black text-on-surface">
          <Sun className="w-4 h-4 text-primary" />
          Sun Arc — {placeName}
        </div>
        <span className="text-[10px] font-bold text-on-surface-variant/50 uppercase tracking-widest">
          {panchang.isDaytime ? '☀️ Daytime' : '🌙 Nighttime'}
        </span>
      </div>

      <div className="relative h-3 bg-surface-dim rounded-full overflow-hidden">
        <div
          className="absolute left-0 top-0 h-full rounded-full transition-all duration-1000"
          style={{
            width: `${panchang.sunProgress}%`,
            background: 'linear-gradient(90deg, #974400 0%, #ffb77d 100%)',
          }}
        />
        <div
          className="absolute top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-primary-fixed shadow-level-2 flex items-center justify-center text-[10px] transition-all duration-1000"
          style={{ left: `calc(${panchang.sunProgress}% - 10px)` }}
        >
          ☀️
        </div>
      </div>

      <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-on-surface-variant/50">
        <span>🌅 {panchang.sunrise}</span>
        <span>🌇 {panchang.sunset}</span>
      </div>
    </section>
  );
}

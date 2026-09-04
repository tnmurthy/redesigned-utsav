import type { Panchang } from '../panchang-engine';

interface ExtendedPanchangProps {
  panchang: Panchang;
}

export function ExtendedPanchang({ panchang }: ExtendedPanchangProps) {
  const grid: { label: string; value: string; emoji: string }[] = [
    { label: 'Masa',      value: panchang.masa,                  emoji: '🌙' },
    { label: 'Paksha',    value: panchang.paksha.split(' ')[0],  emoji: '🔆' },
    { label: 'Tithi',     value: panchang.tithi,                 emoji: '📿' },
    { label: 'Nakshatra', value: panchang.nakshatra,             emoji: '🌟' },
    { label: 'Yoga',      value: panchang.yoga,                  emoji: '🔱' },
    { label: 'Karana',    value: panchang.karana,                emoji: '⚡' },
  ];

  return (
    <section className="glow-card rounded-[2rem] p-5 space-y-4">
      <div>
        <p className="text-[10px] font-black uppercase tracking-[0.24em] text-[#ffb77d]/60">
          TempleUtsav Engine
        </p>
        <h2 className="text-lg font-bold text-[#ffb77d]">Extended Panchang</h2>
        <p className="text-[11px] text-white/40 font-medium mt-0.5">
          Computed locally · No external sources
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {grid.map(({ label, value, emoji }) => (
          <div
            key={label}
            className="rounded-xl p-3"
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(151,68,0,0.2)' }}
          >
            <p className="text-[9px] font-black uppercase tracking-widest text-white/40">{emoji} {label}</p>
            <p className="text-sm font-bold text-white/80 mt-0.5 truncate">{value}</p>
          </div>
        ))}
      </div>

      <div
        className="rounded-xl p-3 text-center"
        style={{ background: 'rgba(151,68,0,0.12)', border: '1px solid rgba(151,68,0,0.25)' }}
      >
        <p className="text-[9px] font-black uppercase tracking-widest text-[#ffb77d]/60">Moon Age</p>
        <p className="text-2xl font-bold text-[#ffb77d] mt-1">
          {panchang.moonPhase} Day {panchang.lunarAgeDays} / 30
        </p>
        <div className="mt-2 h-1.5 bg-white/10 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full bg-[#ffb77d]/60"
            style={{ width: `${(panchang.lunarAgeDays / 30) * 100}%` }}
          />
        </div>
      </div>
    </section>
  );
}

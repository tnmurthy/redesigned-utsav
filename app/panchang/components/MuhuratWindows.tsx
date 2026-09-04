import type { PanchangWindow } from '../panchang-engine';

interface MuhuratWindowsProps {
  windows: PanchangWindow[];
}

export function MuhuratWindows({ windows }: MuhuratWindowsProps) {
  return (
    <section className="space-y-3">
      <h2 className="text-lg font-bold text-secondary px-1">Muhurat Windows</h2>
      {windows.map((w) => (
        <div
          key={w.label}
          className={`relative overflow-hidden flex items-center justify-between gap-4 rounded-2xl bg-surface-bright p-4 shadow-level-1 border ${
            w.tone === 'good' ? 'border-success/20' : w.tone === 'caution' ? 'border-secondary/20' : 'border-outline/10'
          }`}
        >
          <div
            className={`absolute left-0 top-0 h-full w-1 rounded-l-2xl ${
              w.tone === 'good' ? 'bg-success' : w.tone === 'caution' ? 'bg-secondary' : 'bg-outline/30'
            }`}
          />

          <div className="flex items-center gap-3 pl-3">
            <span className="text-xl">{w.emoji}</span>
            <div>
              <p className="text-sm font-black text-on-surface">{w.label}</p>
              <p className="text-[9px] font-bold uppercase tracking-widest text-on-surface-variant/50">
                {w.tone === 'good' ? 'Auspicious' : 'Avoid'}
              </p>
            </div>
          </div>

          <div className="text-right">
            <p className="text-xs font-bold text-on-surface-variant leading-snug">
              {w.value.split(' – ').map((t, i) => (
                <span key={i} className="block">{i === 0 ? t : `→ ${t}`}</span>
              ))}
            </p>
          </div>
        </div>
      ))}
    </section>
  );
}

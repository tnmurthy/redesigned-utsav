import { Moon, Sun } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { Panchang } from '../panchang-engine';

type AstroMetric = {
  label: string;
  value: string;
  Icon: LucideIcon;
  isSun?: boolean;
};

interface AstroMetricsProps {
  panchang: Panchang;
}

export function AstroMetrics({ panchang }: AstroMetricsProps) {
  const metrics: AstroMetric[] = [
    { label: 'Sunrise',  value: panchang.sunrise,  Icon: Sun,  isSun: true  },
    { label: 'Sunset',   value: panchang.sunset,   Icon: Sun,  isSun: true  },
    { label: 'Moonrise', value: panchang.moonrise, Icon: Moon, isSun: false },
    { label: 'Moonset',  value: panchang.moonset,  Icon: Moon, isSun: false },
  ];

  return (
    <section className="grid grid-cols-2 gap-3">
      {metrics.map(({ label, value, Icon, isSun }) => (
        <div
          key={label}
          className="rounded-2xl border border-outline/10 bg-surface-bright p-4 shadow-level-1 flex items-center gap-3"
        >
          <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${isSun ? 'bg-primary/10' : 'bg-secondary/10'}`}>
            <Icon className={`h-4 w-4 ${isSun ? 'text-primary' : 'text-secondary'}`} />
          </div>
          <div>
            <p className="text-[9px] font-black uppercase tracking-widest text-on-surface-variant/50">{label}</p>
            <p className="text-sm font-black text-on-surface">{value}</p>
          </div>
        </div>
      ))}
    </section>
  );
}

import Link from 'next/link';
import { CalendarDays, Sparkles } from 'lucide-react';
import EmptyState from '@/app/components/EmptyState';

export type TempleEvent = {
  id: string;
  title: string;
  event_type: string;
  start_datetime: string;
  venue_area?: string;
  benefit_tags?: string[];
  event_sevas?: Array<{ id: string; seva_detail?: { name: string } }>;
};

interface TempleEventsProps {
  templeId: string;
  events: TempleEvent[];
}

const EVENT_TYPE_LABELS: Record<string, string> = {
  FESTIVAL: 'Festival',
  DAILY_SEVA: 'Daily Seva',
  HOMAM: 'Homam',
  ANNADANAM: 'Annadanam',
  LECTURE: 'Lecture',
  ECLIPSE_SPECIAL: 'Eclipse Special',
  OTHER: 'Event',
};

function formatEventDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-IN', {
    weekday: 'short', day: 'numeric', month: 'short',
  });
}

export default function TempleEvents({ templeId, events }: TempleEventsProps) {
  if (events.length === 0) {
    return (
      <EmptyState
        icon="🪔"
        title="No upcoming sevas"
        description="This temple hasn't published any events or sevas yet. Check back soon."
      />
    );
  }

  return (
    <div className="space-y-3">
      {events.map((event) => (
        <Link
          key={event.id}
          href={`/temples/${templeId}/book?event=${event.id}`}
          className="block rounded-[1.75rem] border border-outline/10 bg-surface-dim/20 p-5 shadow-sm active:scale-[0.98] transition-transform"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <span className="text-[9px] font-black uppercase tracking-widest text-primary/70">
                {EVENT_TYPE_LABELS[event.event_type] || 'Event'}
              </span>
              <h4 className="text-base font-serif font-bold text-on-surface leading-tight mt-0.5 truncate">
                {event.title}
              </h4>
              {event.venue_area && (
                <p className="text-[11px] text-on-surface-variant/60 font-medium mt-0.5">{event.venue_area}</p>
              )}
            </div>
            <div className="flex-shrink-0 flex items-center gap-1.5 rounded-xl bg-secondary/10 px-3 py-1.5 text-[10px] font-bold text-secondary">
              <CalendarDays className="w-3 h-3" />
              {formatEventDate(event.start_datetime)}
            </div>
          </div>

          {event.event_sevas && event.event_sevas.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-3">
              {event.event_sevas.slice(0, 4).map((es) => (
                <span
                  key={es.id}
                  className="flex items-center gap-1 rounded-lg bg-primary/5 px-2.5 py-1 text-[9px] font-bold text-primary/80 uppercase tracking-wide"
                >
                  <Sparkles className="w-2.5 h-2.5" />
                  {es.seva_detail?.name || 'Seva'}
                </span>
              ))}
            </div>
          )}
        </Link>
      ))}
    </div>
  );
}

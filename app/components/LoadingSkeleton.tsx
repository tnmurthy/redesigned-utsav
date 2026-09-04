import React from 'react';

/**
 * LoadingSkeleton — shimmer skeleton variants that match the glow card shapes.
 * Uses `.glow-card` / `.glow-card-maroon` as the base so skeletons
 * are visually consistent with real cards.
 */

// ── Temple card skeleton ────────────────────────────────────────────────────
export function TempleCardSkeleton({ className = '', style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <div className={`glow-card rounded-[1.8rem] p-3.5 flex items-center gap-4 ${className}`} style={style}>
      {/* Thumbnail placeholder */}
      <div className="w-[72px] h-[72px] rounded-[1.1rem] bg-white/10 skeleton-shimmer flex-shrink-0" />
      {/* Text placeholders */}
      <div className="flex-1 space-y-2.5 py-1">
        <div className="h-3.5 bg-white/10 skeleton-shimmer rounded-lg w-3/4" />
        <div className="h-2.5 bg-white/10 skeleton-shimmer rounded-lg w-1/2" />
        <div className="h-2.5 bg-white/10 skeleton-shimmer rounded-full w-1/3" />
      </div>
    </div>
  );
}

// ── Seva card skeleton ─────────────────────────────────────────────────────
export function SevaCardSkeleton({ className = '', style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <div className={`glow-card-maroon rounded-[1.8rem] p-4 flex items-center gap-4 ${className}`} style={style}>
      {/* Icon placeholder */}
      <div className="w-16 h-16 rounded-[1.1rem] bg-white/10 skeleton-shimmer flex-shrink-0" />
      {/* Text placeholders */}
      <div className="flex-1 space-y-2.5 py-1">
        <div className="h-3.5 bg-white/10 skeleton-shimmer rounded-lg w-2/3" />
        <div className="h-2.5 bg-white/10 skeleton-shimmer rounded-lg w-1/2" />
        <div className="h-2.5 bg-white/10 skeleton-shimmer rounded-full w-1/4" />
      </div>
      {/* Price placeholder */}
      <div className="flex flex-col items-end gap-2 flex-shrink-0">
        <div className="w-12 h-5 bg-white/10 skeleton-shimmer rounded-lg" />
        <div className="w-7 h-7 bg-white/10 skeleton-shimmer rounded-full" />
      </div>
    </div>
  );
}

// ── Booking card skeleton ──────────────────────────────────────────────────
export function BookingCardSkeleton({ className = '' }: { className?: string }) {
  return (
    <div className={`bg-surface-bright rounded-[2rem] p-5 border border-outline/5 shadow-level-1 ${className}`}>
      <div className="flex items-center gap-5 mb-5">
        <div className="w-16 h-16 rounded-2xl bg-surface-dim animate-pulse flex-shrink-0" />
        <div className="flex-1 space-y-2">
          <div className="h-3.5 bg-surface-dim animate-pulse rounded-lg w-3/4" />
          <div className="h-2.5 bg-surface-dim animate-pulse rounded-lg w-1/2" />
          <div className="h-2.5 bg-surface-dim animate-pulse rounded-full w-1/3" />
        </div>
      </div>
      <div className="flex justify-between items-center">
        <div className="h-6 w-24 bg-surface-dim animate-pulse rounded-full" />
        <div className="h-5 w-5 bg-surface-dim animate-pulse rounded-lg" />
      </div>
    </div>
  );
}

// ── Hero bento card skeleton ───────────────────────────────────────────────
export function HeroCardSkeleton() {
  return (
    <div className="col-span-2 h-64 rounded-[2.5rem] bg-on-surface-variant/10 animate-pulse flex items-center justify-center">
      <span className="text-sm font-semibold text-on-surface-variant/30">Seeking nearby temples…</span>
    </div>
  );
}

import React from 'react';
import Link from 'next/link';

interface EmptyStateProps {
  icon?: string;
  title: string;
  description?: string;
  ctaLabel?: string;
  ctaHref?: string;
  onCta?: () => void;
}

/**
 * EmptyState — premium empty/zero-data state with glow icon container,
 * headline, optional sub-copy, and optional CTA.
 */
export default function EmptyState({
  icon = '🕉️',
  title,
  description,
  ctaLabel,
  ctaHref,
  onCta,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-6 text-center animate-fadeIn">
      {/* Glow icon bubble */}
      <div className="glow-card w-24 h-24 rounded-[2rem] flex items-center justify-center text-4xl mb-6">
        {icon}
      </div>

      <h3 className="text-lg font-serif font-bold text-on-surface mb-2">{title}</h3>

      {description && (
        <p className="text-sm text-on-surface-variant/60 font-medium leading-relaxed max-w-[240px] mb-6">
          {description}
        </p>
      )}

      {ctaLabel && ctaHref && (
        <Link
          href={ctaHref}
          className="px-8 py-3 bg-secondary text-on-secondary rounded-full font-black text-[10px] uppercase tracking-[0.2em] shadow-level-2 active:scale-95 transition-transform"
        >
          {ctaLabel}
        </Link>
      )}

      {ctaLabel && onCta && !ctaHref && (
        <button
          onClick={onCta}
          className="px-8 py-3 bg-secondary text-on-secondary rounded-full font-black text-[10px] uppercase tracking-[0.2em] shadow-level-2 active:scale-95 transition-transform"
        >
          {ctaLabel}
        </button>
      )}
    </div>
  );
}

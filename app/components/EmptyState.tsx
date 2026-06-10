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

const CTA_CLASS = 'px-8 py-3 bg-secondary text-on-secondary rounded-full label-xs shadow-level-2 active:scale-95 transition-transform';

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
        <Link href={ctaHref} className={CTA_CLASS}>
          {ctaLabel}
        </Link>
      )}

      {ctaLabel && onCta && !ctaHref && (
        <button onClick={onCta} className={CTA_CLASS}>
          {ctaLabel}
        </button>
      )}
    </div>
  );
}

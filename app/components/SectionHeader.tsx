import React from 'react';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';

interface SectionHeaderProps {
  title: string;
  emoji?: string;
  href?: string;
  ctaLabel?: string;
  className?: string;
}

/**
 * SectionHeader — consistent title + optional "See All" CTA used across
 * Home, Discover, Bookings, and Temple Detail pages.
 */
export default function SectionHeader({
  title,
  emoji,
  href,
  ctaLabel = 'See All',
  className = '',
}: SectionHeaderProps) {
  return (
    <div className={`flex justify-between items-end mb-4 ${className}`}>
      <h2 className="text-xl font-serif font-bold text-secondary">
        {title}
        {emoji && <span className="text-base opacity-50 ml-2">{emoji}</span>}
      </h2>

      {href && (
        <Link
          href={href}
          className="text-[10px] font-black text-primary uppercase tracking-widest flex items-center gap-0.5 hover:opacity-70 transition-opacity"
        >
          {ctaLabel}
          <ChevronRight className="w-3 h-3" />
        </Link>
      )}
    </div>
  );
}

'use client';

import React from 'react';
import { ArrowRight, Clock, Sparkles } from 'lucide-react';

interface SevaCardProps {
  id?: string | number;
  name: string;
  price?: number;
  templeName?: string;
  icon?: string;
  isPopular?: boolean;
  onClick?: () => void;
  style?: React.CSSProperties;
  className?: string;
}

const ACCENT = '#fe624e';

/**
 * SevaCard — glowing dark card with maroon border.
 * Icon-left + name/temple + price-right layout, breathing glow animation.
 */
export default function SevaCard({
  name,
  price,
  templeName,
  icon = '🪔',
  isPopular,
  onClick,
  style,
  className = '',
}: SevaCardProps) {
  const words = name.trim().split(' ');
  const firstWord = words[0];
  const restWords = words.slice(1).join(' ');

  return (
    <button
      onClick={onClick}
      className={`w-full text-left group animate-fade-slide-up ${className}`}
      style={style}
    >
      <div className="glow-card-maroon rounded-[1.8rem] p-4 flex items-center gap-4 active:scale-[0.97] transition-transform duration-150">

        {/* Seva icon */}
        <div
          className="w-16 h-16 rounded-[1.1rem] flex items-center justify-center text-2xl flex-shrink-0"
          style={{
            background: 'linear-gradient(135deg, rgba(178,43,29,0.25) 0%, rgba(100,0,0,0.35) 100%)',
            border: '1px solid rgba(178,43,29,0.35)',
            boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.07)',
          }}
        >
          {icon}
        </div>

        {/* Text */}
        <div className="flex-1 min-w-0 py-0.5">
          <h4 className="font-serif font-bold text-sm leading-snug truncate mb-1">
            <span className="text-white/80">{firstWord}</span>
            {restWords && <span style={{ color: ACCENT }}> {restWords}</span>}
          </h4>

          {templeName && (
            <p className="text-[10px] font-bold text-white/35 uppercase tracking-wide truncate mb-2">
              {templeName}
            </p>
          )}

          <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-white/30">
            <Clock className="w-3 h-3" />
            <span>Daily</span>
            {isPopular && (
              <>
                <span className="text-white/20">·</span>
                <Sparkles className="w-3 h-3" style={{ color: ACCENT }} />
                <span style={{ color: ACCENT }}>Popular</span>
              </>
            )}
          </div>
        </div>

        {/* Price + arrow */}
        <div className="flex-shrink-0 flex flex-col items-end gap-2">
          {price !== undefined && (
            <span
              className="font-serif font-bold text-lg leading-none"
              style={{ color: ACCENT }}
            >
              ₹{Math.round(price)}
            </span>
          )}
          <div
            className="w-7 h-7 rounded-full flex items-center justify-center"
            style={{
              background: 'rgba(178,43,29,0.2)',
              border: '1px solid rgba(178,43,29,0.35)',
            }}
          >
            <ArrowRight className="w-3.5 h-3.5" style={{ color: ACCENT }} />
          </div>
        </div>
      </div>
    </button>
  );
}

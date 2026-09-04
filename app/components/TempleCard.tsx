'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { MapPin, Star } from 'lucide-react';

interface TempleCardProps {
  id?: string | number;
  name: string;
  city?: string;
  imageUrl?: string;
  rating?: number;
  isExternal?: boolean;
  distance?: string;
  href?: string;
  className?: string;
  style?: React.CSSProperties;
}

const DEFAULT_IMAGE =
  'https://images.unsplash.com/photo-1590731130394-77c8e9c39ac1?auto=format&fit=crop&q=80&w=200';

export default function TempleCard({
  id,
  name,
  city,
  imageUrl,
  rating = 4.9,
  isExternal,
  distance,
  href,
  className = '',
  style,
}: TempleCardProps) {
  const destination = href ?? (id ? `/temples/${id}` : '#');
  const words = name.trim().split(' ');
  const firstWord = words[0];
  const restWords = words.slice(1).join(' ');

  return (
    <Link href={destination} className={`block group animate-fade-slide-up ${className}`} style={style}>
      <div className="glow-card rounded-[1.8rem] p-3.5 flex items-center gap-4 active:scale-[0.97] transition-transform duration-150">
        <div className="relative w-[72px] h-[72px] rounded-[1.1rem] overflow-hidden flex-shrink-0">
          <Image
            src={imageUrl || DEFAULT_IMAGE}
            alt={name}
            width={72}
            height={72}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          />
          <div className="absolute inset-0 rounded-[1.1rem] ring-1 ring-inset ring-white/10 pointer-events-none" />
        </div>

        <div className="flex-1 min-w-0 py-0.5">
          <h3 className="heading-card truncate mb-1">
            <span className="text-white">{firstWord}</span>
            {restWords && <span className="text-primary-fixed"> {restWords}</span>}
          </h3>

          <p className="label-sm flex items-center gap-1 mb-2.5 truncate">
            <MapPin className="w-3 h-3 text-primary-fixed/60 flex-shrink-0" />
            {city || 'India'}{distance ? ` · ${distance}` : ''}
          </p>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1">
              <Star className="w-3 h-3 fill-primary-fixed text-primary-fixed" />
              <span className="label-badge text-primary-fixed">{rating}</span>
            </div>
            <span
              className={`label-badge px-2 py-0.5 rounded-full border ${
                isExternal
                  ? 'bg-primary/20 text-primary-fixed border-primary/30'
                  : 'bg-white/8 text-white/40 border-white/10'
              }`}
            >
              {isExternal ? 'Nearby' : 'Registered'}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}

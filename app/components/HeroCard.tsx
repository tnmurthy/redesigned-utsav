import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Star } from 'lucide-react';
import { getImageUrl } from '@/utils/helpers';

interface HeroCardProps {
  id?: string;
  name: string;
  city?: string;
  imageUrl?: string;
  isExternal?: boolean;
  href?: string;
  badgeLabel?: string;
  heightClass?: string;
  icon?: string;
  priority?: boolean;
}

export default function HeroCard({
  id,
  name,
  city,
  imageUrl,
  isExternal,
  href,
  badgeLabel,
  heightClass = "h-56",
  icon = "",
  priority = true
}: HeroCardProps) {
  const linkHref = href || (id ? `/temples/${id}` : '#');
  
  return (
    <Link
      href={linkHref}
      className={`block relative ${heightClass} rounded-[2.5rem] overflow-hidden group shadow-level-2 mb-1 w-full col-span-2`}
    >
      <Image
        src={getImageUrl(
          imageUrl,
          'https://images.unsplash.com/photo-1590731130394-77c8e9c39ac1?auto=format&fit=crop&q=80&w=800'
        )}
        fill
        priority={priority}
        sizes="(max-width: 768px) 100vw, 50vw"
        className="object-cover group-hover:scale-105 transition-transform duration-700"
        alt={name}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
      <div className="absolute bottom-5 left-6 right-6 flex justify-between items-end">
        <div className="text-white">
          <div className="flex items-center gap-2 mb-2">
            <span className="bg-primary/90 text-white px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest inline-block backdrop-blur-sm shadow-level-1">
              {badgeLabel || (isExternal ? 'OSM Discovery' : 'Featured')}
            </span>
            <div className="flex items-center gap-1 bg-white/20 backdrop-blur-md px-2 py-1 rounded-2xl border border-white/20 text-white font-bold text-[10px]">
              <Star className="w-3 h-3 fill-primary-fixed text-primary-fixed" />
              4.9
            </div>
          </div>
          <h3 className="text-2xl font-serif font-bold leading-tight flex items-center gap-2">
            {icon} {name}
          </h3>
          <p className="text-[11px] font-bold opacity-80 uppercase tracking-widest mt-1 text-white/70">
            {city || 'India'}
          </p>
        </div>
      </div>
    </Link>
  );
}

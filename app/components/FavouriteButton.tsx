'use client';

import React, { useState } from 'react';
import { Heart } from 'lucide-react';
import { useIsFavourite } from '@/app/hooks/useFavourites';

interface FavouriteButtonProps {
  templeId: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export default function FavouriteButton({ templeId, size = 'md', className = '' }: FavouriteButtonProps) {
  const { isFavourite, loading, toggle } = useIsFavourite(templeId);
  const [animating, setAnimating] = useState(false);

  const sizeMap = {
    sm: { button: 'w-8 h-8', icon: 'w-4 h-4' },
    md: { button: 'w-10 h-10', icon: 'w-5 h-5' },
    lg: { button: 'w-12 h-12', icon: 'w-6 h-6' },
  };

  const handleToggle = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (loading) return;

    setAnimating(true);
    try {
      await toggle();
    } catch {
      // Error handled in hook
    }
    setTimeout(() => setAnimating(false), 600);
  };

  return (
    <button
      onClick={handleToggle}
      disabled={loading}
      className={`
        ${sizeMap[size].button} rounded-2xl flex items-center justify-center
        transition-all duration-300 ease-out
        ${isFavourite 
          ? 'bg-red-50 text-red-500 shadow-lg shadow-red-100/50' 
          : 'bg-white/80 backdrop-blur-sm text-gray-300 hover:text-red-400 shadow-sm border border-gray-100/50'
        }
        ${animating ? 'scale-125' : 'scale-100'}
        active:scale-90
        disabled:opacity-50
        ${className}
      `}
      aria-label={isFavourite ? 'Remove from favourites' : 'Add to favourites'}
    >
      <Heart
        className={`
          ${sizeMap[size].icon}
          transition-all duration-300
          ${isFavourite ? 'fill-red-500 stroke-red-500' : 'fill-none'}
          ${animating ? 'animate-bounce' : ''}
        `}
      />
    </button>
  );
}

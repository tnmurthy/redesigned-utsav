'use client';

import React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

const BENEFITS = [
  { id: 'all', name: 'All Offerings', emoji: '🕉️' },
  { id: 'Health', name: 'Health', emoji: '🌿' },
  { id: 'Prosperity', name: 'Wealth', emoji: '💰' },
  { id: 'Family', name: 'Family', emoji: '🏠' },
  { id: 'Peace', name: 'Peace', emoji: '🕊️' },
  { id: 'Ancestors', name: 'Ancestors', emoji: '🙏' },
  { id: 'Protection', name: 'Protection', emoji: '🛡️' },
];

export default function OfferingBar() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const currentBenefit = searchParams.get('benefit') || 'all';

  const handleBenefitClick = (id: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (id === 'all') {
      params.delete('benefit');
    } else {
      params.set('benefit', id);
    }
    router.push(`/?${params.toString()}`, { scroll: false });
  };

  return (
    <div className="flex gap-3 overflow-x-auto pb-6 -mx-5 px-5 hide-scrollbar">
      {BENEFITS.map((benefit) => {
        const isActive = currentBenefit === benefit.id;
        return (
          <button
            key={benefit.id}
            onClick={() => handleBenefitClick(benefit.id)}
            className={`
              flex items-center gap-2 px-5 py-3 rounded-full whitespace-nowrap transition-all duration-300
              ${isActive 
                ? 'bg-secondary text-on-secondary shadow-level-2 scale-105' 
                : 'bg-surface-bright text-on-surface-variant border border-outline/5 hover:bg-surface-dim shadow-level-1'
              }
            `}
          >
            <span className="text-lg">{benefit.emoji}</span>
            <span className="text-xs font-bold uppercase tracking-wider">
              {benefit.name}
            </span>
          </button>
        );
      })}
    </div>
  );
}

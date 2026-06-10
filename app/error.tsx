"use client";

import React from 'react';

export default function GlobalError({ error, reset }: { error: Error; reset?: () => void }) {
  // Log for server logs; in client build this will still surface to browser console
  console.error('Unhandled error in App Router:', error);

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface p-6">
      <div className="max-w-md w-full bg-white/5 rounded-2xl p-8 text-center">
        <h2 className="text-2xl font-bold mb-2">Something went wrong</h2>
        <p className="text-sm opacity-80 mb-6">We encountered an unexpected error. Try refreshing or come back later.</p>
        <div className="flex gap-3 justify-center">
          <button
            onClick={() => reset?.()}
            className="px-4 py-2 bg-secondary text-on-secondary rounded-lg font-semibold"
          >
            Retry
          </button>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-transparent border border-outline rounded-lg font-semibold"
          >
            Reload
          </button>
        </div>
      </div>
    </div>
  );
}

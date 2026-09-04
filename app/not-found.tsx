import React from 'react';
import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-surface p-6">
      <div className="max-w-md w-full bg-white/5 rounded-2xl p-8 text-center">
        <div className="text-6xl mb-4">🕉️</div>
        <h2 className="text-2xl font-bold mb-2">Page not found</h2>
        <p className="text-sm opacity-80 mb-6">The content you&apos;re looking for doesn&apos;t exist or has been moved.</p>
        <Link href="/" className="px-6 py-2 bg-secondary text-on-secondary rounded-full font-semibold">
          Return Home
        </Link>
      </div>
    </div>
  );
}

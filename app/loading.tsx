import React from 'react';

export default function Loading() {
  return (
    <div className="min-h-screen bg-surface p-6 font-sans flex flex-col animate-pulse">
      
      {/* Header Skeleton */}
      <div className="flex justify-between items-center mb-8 pt-4">
        <div>
          <div className="w-24 h-4 bg-outline/10 rounded mb-2"></div>
          <div className="w-48 h-8 bg-outline/10 rounded"></div>
        </div>
        <div className="w-12 h-12 bg-outline/10 rounded-full"></div>
      </div>

      {/* Active Booking Skeleton */}
      <div className="w-full h-32 bg-outline/10 rounded-3xl mb-8"></div>

      {/* Search Bar Skeleton */}
      <div className="w-full h-14 bg-outline/10 rounded-2xl mb-8"></div>

      {/* Category Tabs Skeleton */}
      <div className="flex gap-4 overflow-hidden mb-8">
        <div className="w-20 h-10 bg-outline/10 rounded-full shrink-0"></div>
        <div className="w-24 h-10 bg-outline/10 rounded-full shrink-0"></div>
        <div className="w-32 h-10 bg-outline/10 rounded-full shrink-0"></div>
        <div className="w-24 h-10 bg-outline/10 rounded-full shrink-0"></div>
      </div>

      {/* Temples Grid Skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="w-full h-64 bg-outline/10 rounded-3xl"></div>
        <div className="w-full h-64 bg-outline/10 rounded-3xl"></div>
        <div className="w-full h-64 bg-outline/10 rounded-3xl hidden md:block"></div>
      </div>

    </div>
  );
}

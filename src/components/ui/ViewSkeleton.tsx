'use client';

import React from 'react';

export default function ViewSkeleton() {
  return (
    <div className="w-full px-4 sm:px-6 md:px-8 py-6 space-y-8 animate-pulse select-none">
      {/* Top Banner Skeleton */}
      <div className="space-y-2">
        <div className="h-8 w-48 bg-white/10 rounded-xl" />
        <div className="h-3.5 w-72 bg-white/5 rounded-lg" />
      </div>

      {/* Quick Access 6 Cards Skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="flex items-center gap-3.5 p-2.5 bg-white/5 rounded-xl border border-white/5">
            <div className="w-14 h-14 bg-white/10 rounded-lg flex-shrink-0" />
            <div className="space-y-2 flex-1">
              <div className="h-3.5 w-24 bg-white/10 rounded" />
              <div className="h-2.5 w-16 bg-white/5 rounded" />
            </div>
          </div>
        ))}
      </div>

      {/* Section 1: Playlists Skeleton */}
      <div className="space-y-3">
        <div className="h-5 w-36 bg-white/10 rounded-lg" />
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3 sm:gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="p-3 bg-white/5 rounded-2xl border border-white/5 space-y-2.5">
              <div className="aspect-square w-full bg-white/10 rounded-xl" />
              <div className="h-3 w-3/4 bg-white/10 rounded" />
              <div className="h-2 w-1/2 bg-white/5 rounded" />
            </div>
          ))}
        </div>
      </div>

      {/* Section 2: Tracks List Skeleton */}
      <div className="space-y-3">
        <div className="h-5 w-44 bg-white/10 rounded-lg" />
        <div className="space-y-2 bg-white/[0.02] border border-white/5 rounded-2xl p-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex items-center gap-3 py-2 px-2">
              <div className="w-6 h-3 bg-white/5 rounded" />
              <div className="w-11 h-11 bg-white/10 rounded-lg flex-shrink-0" />
              <div className="space-y-1.5 flex-1">
                <div className="h-3.5 w-36 bg-white/10 rounded" />
                <div className="h-2.5 w-24 bg-white/5 rounded" />
              </div>
              <div className="w-12 h-3 bg-white/5 rounded" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

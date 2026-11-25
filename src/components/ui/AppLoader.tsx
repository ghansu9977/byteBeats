'use client';

import React, { useState, useEffect } from 'react';
import { useMusic } from '@/context/MusicContext';

export default function AppLoader() {
  const { currentView } = useMusic();
  const [isViewTransitioning, setIsViewTransitioning] = useState(false);

  // Top Screen Progress Bar on View Change (smooth, non-blocking)
  useEffect(() => {
    setIsViewTransitioning(true);
    const timer = setTimeout(() => {
      setIsViewTransitioning(false);
    }, 250);
    return () => clearTimeout(timer);
  }, [currentView]);

  if (!isViewTransitioning) return null;

  return (
    <div className="fixed top-0 left-0 right-0 h-[2.5px] z-50 overflow-hidden pointer-events-none">
      <div className="h-full w-full bg-gradient-to-r from-rose-500 via-pink-500 to-amber-400 animate-pulse shadow-[0_0_12px_rgba(244,63,94,0.8)] transition-all duration-300" />
    </div>
  );
}


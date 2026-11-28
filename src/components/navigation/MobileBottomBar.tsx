'use client';

import React from 'react';
import { useMusic } from '@/context/MusicContext';
import { Home, Compass, ListMusic, Radio, Heart } from 'lucide-react';
import { ViewType } from '@/types/music';

export default function MobileBottomBar() {
  const { currentView, setCurrentView, likedSongIds, playlists } = useMusic();

  const navItems = [
    {
      id: 'home' as ViewType,
      label: 'Home',
      icon: Home,
      isActive: currentView === 'home',
      onClick: () => setCurrentView('home'),
    },
    {
      id: 'browse' as ViewType,
      label: 'Explore',
      icon: Compass,
      isActive: currentView === 'browse' || currentView === 'search',
      onClick: () => setCurrentView('browse'),
    },
    {
      id: 'playlists' as ViewType,
      label: 'Playlists',
      icon: ListMusic,
      isActive: currentView === 'playlists' || currentView === 'playlist-detail',
      badge: playlists.length > 0 ? playlists.length : undefined,
      onClick: () => setCurrentView('playlists'),
    },
    {
      id: 'radio' as ViewType,
      label: 'Radio',
      icon: Radio,
      isActive: currentView === 'radio',
      onClick: () => setCurrentView('radio'),
    },
    {
      id: 'liked' as ViewType,
      label: 'Liked',
      icon: Heart,
      isActive: currentView === 'liked',
      badge: likedSongIds.length > 0 ? likedSongIds.length : undefined,
      onClick: () => setCurrentView('liked'),
    },
  ];

  return (
    <nav
      aria-label="Mobile Navigation Bar"
      className="fixed bottom-0 left-0 right-0 h-[calc(64px+env(safe-area-inset-bottom,0px))] pb-[env(safe-area-inset-bottom,0px)] bg-[#0e0e14]/95 backdrop-blur-2xl border-t border-white/10 flex items-center justify-around z-50 lg:hidden px-2 select-none shadow-[0_-10px_35px_rgba(0,0,0,0.8)]"
    >
      {navItems.map((item) => {
        const Icon = item.icon;
        const active = item.isActive;

        return (
          <button
            key={item.id}
            type="button"
            onClick={item.onClick}
            className={`group relative flex-1 flex flex-col items-center justify-center py-1 transition-all duration-200 active:scale-90 ${
              active ? 'text-rose-500' : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            {/* Icon with optional badge */}
            <div className="relative flex items-center justify-center">
              <Icon
                size={21}
                strokeWidth={active ? 2.4 : 1.9}
                fill={active && item.id === 'liked' ? 'currentColor' : 'none'}
                className={`transition-transform duration-200 ${active ? 'scale-110' : 'group-hover:scale-105'}`}
              />

              {item.badge !== undefined && item.badge > 0 && (
                <span className="absolute -top-1 -right-2 px-1 min-w-[14px] h-[14px] bg-rose-600 text-[9px] font-black text-white rounded-full flex items-center justify-center shadow-md">
                  {item.badge > 99 ? '99+' : item.badge}
                </span>
              )}
            </div>

            {/* Label */}
            <span
              className={`text-[10px] tracking-tight mt-1 transition-all ${
                active ? 'font-bold text-rose-500 scale-105' : 'font-medium text-gray-400'
              }`}
            >
              {item.label}
            </span>

            {/* Active Pill Indicator */}
            {active && (
              <span className="absolute -bottom-1 w-4 h-1 bg-rose-500 rounded-full shadow-lg shadow-rose-500/80 animate-fade-in" />
            )}
          </button>
        );
      })}
    </nav>
  );
}

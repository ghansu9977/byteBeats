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
      color: 'text-rose-400',
      glowColor: 'rgba(255,45,85,0.25)',
      onClick: () => setCurrentView('home'),
    },
    {
      id: 'browse' as ViewType,
      label: 'Explore',
      icon: Compass,
      isActive: currentView === 'browse' || currentView === 'search',
      color: 'text-violet-400',
      glowColor: 'rgba(139,92,246,0.25)',
      onClick: () => setCurrentView('browse'),
    },
    {
      id: 'playlists' as ViewType,
      label: 'Playlists',
      icon: ListMusic,
      isActive: currentView === 'playlists' || currentView === 'playlist-detail',
      badge: playlists.length > 0 ? playlists.length : undefined,
      color: 'text-amber-400',
      glowColor: 'rgba(251,191,36,0.25)',
      onClick: () => setCurrentView('playlists'),
    },
    {
      id: 'radio' as ViewType,
      label: 'Radio',
      icon: Radio,
      isActive: currentView === 'radio',
      color: 'text-cyan-400',
      glowColor: 'rgba(34,211,238,0.25)',
      onClick: () => setCurrentView('radio'),
    },
    {
      id: 'liked' as ViewType,
      label: 'Liked',
      icon: Heart,
      isActive: currentView === 'liked',
      badge: likedSongIds.length > 0 ? likedSongIds.length : undefined,
      color: 'text-pink-400',
      glowColor: 'rgba(244,114,182,0.25)',
      onClick: () => setCurrentView('liked'),
    },
  ];

  return (
    <nav
      aria-label="Mobile Navigation Bar"
      className="fixed bottom-0 left-0 right-0 h-[calc(68px+env(safe-area-inset-bottom,0px))] pb-[env(safe-area-inset-bottom,0px)] lg:hidden z-50 select-none"
      style={{
        background: 'linear-gradient(to top, rgba(7,7,11,0.99) 0%, rgba(11,11,18,0.97) 100%)',
        borderTop: '1px solid rgba(255,255,255,0.06)',
        backdropFilter: 'blur(28px)',
        WebkitBackdropFilter: 'blur(28px)',
        boxShadow: '0 -2px 40px rgba(0,0,0,0.95), 0 -1px 0 rgba(255,255,255,0.04)',
      }}
    >
      {/* Top glow accent line */}
      <div
        className="absolute top-0 left-1/4 right-1/4 h-px rounded-full"
        style={{ background: 'linear-gradient(to right, transparent, rgba(255,45,85,0.4), transparent)' }}
      />

      <div className="flex items-center justify-around h-full px-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = item.isActive;

          return (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              className="relative flex-1 flex flex-col items-center justify-center gap-1 py-2 transition-all duration-200 active:scale-90"
              style={{ WebkitTapHighlightColor: 'transparent' }}
            >
              {/* Active floating pill background */}
              {active && (
                <span
                  className="absolute top-2 w-12 h-8 rounded-2xl transition-all duration-300"
                  style={{
                    background: item.glowColor,
                    boxShadow: `0 0 16px ${item.glowColor}`,
                  }}
                />
              )}

              {/* Icon */}
              <div className="relative flex items-center justify-center z-10">
                <Icon
                  size={active ? 22 : 20}
                  strokeWidth={active ? 2.5 : 1.8}
                  fill={active && item.id === 'liked' ? 'currentColor' : 'none'}
                  className={`transition-all duration-300 ${
                    active ? item.color : 'text-gray-500'
                  } ${active ? 'drop-shadow-sm' : ''}`}
                  style={active ? { filter: `drop-shadow(0 0 6px ${item.glowColor})` } : {}}
                />

                {/* Badge */}
                {item.badge !== undefined && item.badge > 0 && (
                  <span
                    className="absolute -top-1.5 -right-2.5 px-1 min-w-[15px] h-[15px] text-[8px] font-black text-white rounded-full flex items-center justify-center"
                    style={{ background: 'linear-gradient(135deg, #ff2d55, #c0003a)', boxShadow: '0 2px 6px rgba(255,45,85,0.5)' }}
                  >
                    {item.badge > 99 ? '99+' : item.badge}
                  </span>
                )}
              </div>

              {/* Label */}
              <span
                className={`text-[9px] font-bold tracking-wide uppercase transition-all duration-300 z-10 ${
                  active ? item.color : 'text-gray-600'
                }`}
              >
                {item.label}
              </span>

              {/* Active bottom dot */}
              {active && (
                <span
                  className="absolute bottom-1.5 w-1 h-1 rounded-full"
                  style={{ background: item.glowColor.replace('0.25', '0.9'), boxShadow: `0 0 6px ${item.glowColor}` }}
                />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}

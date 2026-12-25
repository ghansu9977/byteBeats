'use client';

import React from 'react';
import { useMusic } from '@/context/MusicContext';
import {
  Home,
  Compass,
  TrendingUp,
  Radio,
  Heart,
  ListMusic,
  Disc,
  Users,
  Plus,
  Settings,
  Sparkles,
  Music4,
  Smartphone,
  X
} from 'lucide-react';
import { ViewType } from '@/types/music';

export default function Sidebar() {
  const {
    currentView,
    setCurrentView,
    playlists,
    likedSongIds,
    setCreatePlaylistOpen,
    setSelectedPlaylistId,
    setDownloadAppOpen,
    userProfile,
    isMobileMenuOpen,
    setMobileMenuOpen,
    allArtists,
  } = useMusic();

  const mainNavItems = [
    { id: 'home' as ViewType, label: 'Home', icon: Home },
    { id: 'browse' as ViewType, label: 'Discover', icon: Compass },
    { id: 'trending' as ViewType, label: 'Trending', icon: TrendingUp },
    { id: 'radio' as ViewType, label: 'Radio', icon: Radio },
  ];

  const libraryItems = [
    {
      id: 'liked' as ViewType,
      label: 'Liked Songs',
      icon: Heart,
      badge: likedSongIds.length > 0 ? likedSongIds.length : undefined,
    },
    {
      id: 'playlists' as ViewType,
      label: 'Playlists',
      icon: ListMusic,
      badge: playlists.length,
    },
    { id: 'album' as ViewType, label: 'Albums', icon: Disc },
    { id: 'artists' as ViewType, label: 'Artists', icon: Users, badge: allArtists.length },
  ];

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isMobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-40 lg:hidden transition-opacity"
        />
      )}

      {/* Responsive Sidebar Drawer */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 w-64 flex flex-col h-full select-none flex-shrink-0 z-50 lg:z-30 lg:pb-24 transition-transform duration-300 ease-out ${
          isMobileMenuOpen ? 'translate-x-0 shadow-2xl shadow-black/60' : '-translate-x-full lg:translate-x-0'
        }`}
        style={{ background: 'linear-gradient(180deg, #131318 0%, #0f0f14 100%)', borderRight: '1px solid rgba(255,255,255,0.06)' }}
      >
        {/* Brand Header */}
        <div className="px-5 py-5 flex items-center justify-between">
          <div
            onClick={() => setCurrentView('home')}
            className="flex items-center gap-3 cursor-pointer group"
          >
            <div className="relative w-10 h-10 rounded-2xl bg-gradient-to-br from-rose-500 via-rose-600 to-pink-700 flex items-center justify-center shadow-lg group-hover:shadow-rose-600/50 transition-all duration-300 group-hover:scale-105">
              <Music4 size={20} className="text-white drop-shadow" />
              {/* subtle pulse ring on hover */}
              <span className="absolute inset-0 rounded-2xl ring-0 group-hover:ring-2 ring-rose-500/40 transition-all duration-300" />
            </div>
            <div>
              <h1 className="text-lg font-black tracking-tight text-white leading-tight">
                Byte<span className="text-rose-500">Beats</span>
              </h1>
              <p className="text-[9px] text-gray-500 uppercase tracking-widest font-bold flex items-center gap-1 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shadow-sm shadow-emerald-400" />
                Direct Stream
              </p>
            </div>
          </div>

          {/* Close button on mobile */}
          <button
            onClick={() => setMobileMenuOpen(false)}
            className="p-1.5 text-gray-400 hover:text-white rounded-lg lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation Sections */}
        <div className="flex-1 overflow-y-auto px-4 py-2 space-y-6">
          {/* Main Section */}
          <div>
            <ul className="space-y-1">
              {mainNavItems.map((item) => {
                const Icon = item.icon;
                const isActive = currentView === item.id;
                return (
                  <li key={item.id}>
                    <button
                      onClick={() => setCurrentView(item.id)}
                      className={`w-full flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all ${
                        isActive
                          ? 'bg-gradient-to-r from-rose-600 to-rose-500 text-white shadow-md shadow-rose-600/30'
                          : 'text-gray-400 hover:text-white hover:bg-white/[0.06]'
                      }`}
                    >
                      <Icon size={18} />
                      <span>{item.label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Your Library */}
          <div>
            <div className="px-3 pb-2.5 flex items-center justify-between">
              <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Your Library</span>
            </div>

            <ul className="space-y-1">
              {libraryItems.map((item) => {
                const Icon = item.icon;
                const isActive = currentView === item.id || (item.id === 'artists' && currentView === 'artist');
                return (
                  <li key={item.id}>
                    <button
                      onClick={() => setCurrentView(item.id)}
                      className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all ${
                        isActive
                          ? 'bg-rose-500/10 text-rose-400 border border-rose-500/25 shadow-sm'
                          : 'text-gray-400 hover:text-white hover:bg-white/[0.06] border border-transparent'
                      }`}
                    >
                      <div className="flex items-center gap-3.5">
                        <Icon size={18} />
                        <span>{item.label}</span>
                      </div>
                        {item.badge !== undefined && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-white/[0.08] text-gray-400 font-mono border border-white/5">
                            {item.badge}
                          </span>
                        )}
                    </button>
                  </li>
                );
              })}
            </ul>

            {/* New Playlist CTA */}
            <button
              onClick={() => {
                setCreatePlaylistOpen(true);
                setMobileMenuOpen(false);
              }}
              className="w-full mt-2 flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-gray-400 hover:text-rose-300 border border-dashed border-white/10 hover:border-rose-500/40 hover:bg-rose-500/5 transition-all group"
            >
              <Plus size={16} className="text-rose-500 group-hover:rotate-90 transition-transform duration-200" />
              <span>Create Playlist</span>
            </button>
          </div>

          {/* Custom Playlists Quick List */}
          {playlists.length > 0 && (
            <div>
              <div className="px-3 pb-2 text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
                Quick Playlists
              </div>
              <ul className="space-y-0.5 max-h-36 overflow-y-auto custom-scrollbar pr-1">
                {playlists.map((pl) => (
                  <li key={pl.id}>
                    <button
                      onClick={() => {
                        setSelectedPlaylistId(pl.id);
                        setCurrentView('playlist-detail');
                      }}
                      className="w-full text-left px-3 py-1.5 text-xs text-gray-400 hover:text-white truncate rounded-lg hover:bg-white/5 transition"
                    >
                      {pl.title}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Download Android App Card */}
        <div className="px-4 py-3">
          <div
            onClick={() => setDownloadAppOpen(true)}
            className="p-3 rounded-2xl bg-gradient-to-br from-emerald-950/40 via-[#121c17] to-[#141419] border border-emerald-500/20 hover:border-emerald-500/40 cursor-pointer transition shadow-md group"
          >
            <div className="flex items-center gap-2.5 mb-1.5">
              <div className="w-6 h-6 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                <Smartphone size={13} />
              </div>
              <span className="text-xs font-bold text-white group-hover:text-emerald-300 transition">
                ByteBeats App
              </span>
            </div>
            <p className="text-[10px] text-gray-400">Install native Android APK</p>
          </div>
        </div>

        {/* Direct Flow User Badge (No login needed!) */}
        <div className="p-4 border-t border-white/[0.06]" style={{ background: 'linear-gradient(to top, #0d0d12, transparent)' }}>
          <div
            onClick={() => setCurrentView('profile')}
            className="flex items-center gap-3 p-2.5 rounded-2xl hover:bg-white/[0.05] cursor-pointer transition group border border-transparent hover:border-white/5"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={userProfile.avatar}
              alt={userProfile.name}
              className="w-9 h-9 rounded-full object-cover border-2 border-white/10 group-hover:border-rose-500/40 transition"
            />
            <div className="flex-1 min-w-0">
              <h5 className="text-xs font-bold text-white truncate group-hover:text-rose-300 transition leading-tight">
                {userProfile.name}
              </h5>
              <p className="text-[10px] text-gray-500 flex items-center gap-1 mt-0.5">
                <Sparkles size={9} className="text-amber-400" />
                Direct Access
              </p>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setCurrentView('profile');
              }}
              className="text-gray-500 hover:text-white p-1.5 rounded-lg hover:bg-white/5 transition"
              title="Settings"
            >
              <Settings size={15} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}

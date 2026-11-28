'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useMusic } from '@/context/MusicContext';
import { useRain } from '@/context/RainContext';
import { useFocus } from '@/context/FocusContext';
import { Search, ChevronLeft, ChevronRight, Link2, CloudRain, X, Timer, Sparkles, Moon, Smartphone } from 'lucide-react';

export default function Header() {
  const {
    currentView,
    setCurrentView,
    navigateBack,
    canNavigateBack,
    searchQuery,
    setSearchQuery,
    setDirectYTOpen,
    setDownloadAppOpen,
    userProfile,
  } = useMusic();

  const { isRainActive, toggleRain } = useRain();
  const {
    setFocusModalOpen,
    sleepTimerActive,
    sleepTimeLeft,
    pomodoroState,
    pomodoroTimeLeft,
    isAmbientMasterActive,
  } = useFocus();
  const [listenerCount, setListenerCount] = useState(1842);
  const [inputVal, setInputVal] = useState(searchQuery);
  const inputRef = useRef<HTMLInputElement>(null);

  // Active status text for Focus & Sleep
  const getFocusBadge = () => {
    if (pomodoroState === 'running') {
      const m = Math.floor(pomodoroTimeLeft / 60);
      const s = pomodoroTimeLeft % 60;
      return `${m}:${s.toString().padStart(2, '0')}`;
    }
    if (sleepTimerActive) {
      return `🌙 ${Math.ceil(sleepTimeLeft / 60)}m`;
    }
    if (isAmbientMasterActive) {
      return '🎚️ Ambience';
    }
    return null;
  };

  const focusBadge = getFocusBadge();

  // Fluctuating real-time listener counter like Deluxe Salon Music
  useEffect(() => {
    const interval = setInterval(() => {
      setListenerCount((prev) => {
        const delta = Math.floor(Math.random() * 9) - 4;
        return Math.max(1650, Math.min(2100, prev + delta));
      });
    }, 4500);
    return () => clearInterval(interval);
  }, []);

  // Sync inputVal when searchQuery changes externally
  useEffect(() => {
    setInputVal(searchQuery);
  }, [searchQuery]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const query = inputVal.trim();
    if (!query) return;

    // If user pasted a YouTube link or playlist in the search bar
    if (query.includes('youtube.com') || query.includes('youtu.be') || query.includes('list=') || query.startsWith('PL')) {
      setDirectYTOpen(true);
      return;
    }

    setSearchQuery(query);
    if (currentView !== 'search') {
      setCurrentView('search');
    }
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputVal(e.target.value);
    setSearchQuery(e.target.value);
    if (e.target.value.trim() && currentView !== 'search') {
      setCurrentView('search');
    }
  };

  const clearSearch = () => {
    setInputVal('');
    setSearchQuery('');
    inputRef.current?.focus();
  };

  return (
    <header className="md:h-16 flex-shrink-0 px-3 sm:px-4 md:px-6 flex flex-col justify-center relative z-30 select-none py-2 md:py-0"
      style={{ background: 'linear-gradient(to bottom, rgba(9,9,13,0.98) 0%, rgba(9,9,13,0.92) 100%)', borderBottom: '1px solid rgba(255,255,255,0.05)', boxShadow: '0 1px 24px rgba(0,0,0,0.5)' }}
    >
      {/* =========================================================================
          MOBILE HEADER LAYOUT (Below md) - Two-Row Pro Mobile Header
          Row 1: Brand & Actions, Row 2: 100% Full Width Spacious Search Bar
         ========================================================================= */}
      <div className="flex md:hidden flex-col w-full gap-2">
        {/* Top Row: Brand / Back & Quick Actions */}
        <div className="flex items-center justify-between w-full">
          {/* Left: Back Arrow and/or ByteBeats Brand Logo */}
          <div className="flex items-center gap-2">
            {canNavigateBack && (
              <button
                onClick={navigateBack}
                className="p-1.5 rounded-full text-gray-300 hover:text-white bg-white/5 active:scale-90 transition flex-shrink-0"
                title="Back"
              >
                <ChevronLeft size={20} />
              </button>
            )}

            <div
              onClick={() => setCurrentView('home')}
              className="flex items-center gap-2 cursor-pointer active:scale-95 transition"
              title="ByteBeats Home"
            >
              <div className="w-7 h-7 rounded-xl bg-gradient-to-tr from-rose-600 to-rose-400 flex items-center justify-center text-white font-black text-xs shadow-md shadow-rose-600/30 flex-shrink-0">
                B
              </div>
              <span className="font-bold text-sm sm:text-base text-white tracking-tight">
                Byte<span className="text-rose-500">Beats</span>
              </span>
            </div>
          </div>

          {/* Right: Focus Hub, Rain Mood, YouTube Link, and Profile Avatar */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Focus & Sleep Hub Trigger (Mobile) */}
            <button
              onClick={() => setFocusModalOpen(true)}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium transition active:scale-90 border ${
                focusBadge
                  ? 'bg-rose-500/20 text-rose-300 border-rose-500/40 shadow-sm shadow-rose-500/30 animate-pulse'
                  : 'bg-white/5 text-gray-300 border-white/5 hover:text-white'
              }`}
              title="Focus & Sleep Hub"
            >
              <Timer size={13} className={focusBadge ? 'text-rose-400' : ''} />
              <span>{focusBadge || 'Focus'}</span>
            </button>

            {/* Rain Ambiance Mode Button */}
            <button
              onClick={toggleRain}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium transition active:scale-90 border ${
                isRainActive
                  ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40 shadow-sm shadow-cyan-500/30'
                  : 'bg-white/5 text-gray-300 border-white/5 hover:text-white'
              }`}
              title={isRainActive ? 'Rain Ambiance: ON' : 'Turn On Rain Sounds'}
            >
              <CloudRain size={13} className={isRainActive ? 'animate-bounce text-cyan-300' : ''} />
              <span>{isRainActive ? 'Rain ON' : 'Rain'}</span>
            </button>

            {/* Download Android App Button (Mobile) */}
            <button
              onClick={() => setDownloadAppOpen(true)}
              className="p-1.5 rounded-full bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 active:scale-90 transition"
              title="Download Android App (.APK)"
            >
              <Smartphone size={15} />
            </button>

            {/* YouTube Link / Playlist Button */}
            <button
              onClick={() => setDirectYTOpen(true)}
              className="p-1.5 rounded-full bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 active:scale-90 transition"
              title="Stream or Import YouTube Playlist / Track"
            >
              <Link2 size={15} />
            </button>

            {/* User Profile Avatar */}
            <div
              onClick={() => setCurrentView('profile')}
              className="w-7 h-7 rounded-full overflow-hidden border border-white/20 cursor-pointer active:scale-90 transition flex-shrink-0"
              title="Your Profile"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={userProfile.avatar}
                alt={userProfile.name}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Bottom Row: 100% Full-Width Spacious Search Bar */}
        <form onSubmit={handleSearchSubmit} className="w-full relative">
          <Search
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
          />
          <input
            ref={inputRef}
            type="text"
            value={inputVal}
            onChange={handleSearchChange}
            onFocus={() => {
              if (currentView !== 'search') {
                setCurrentView('search');
              }
            }}
            placeholder="Search songs, artists, albums, or paste YouTube link..."
            className="w-full bg-[#181824] text-xs sm:text-sm text-white placeholder-gray-400 pl-10 pr-9 py-2 rounded-full border border-white/10 focus:border-rose-500 focus:bg-[#20202e] focus:outline-none transition shadow-inner font-sans"
          />
          {inputVal && (
            <button
              type="button"
              onClick={clearSearch}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-white rounded-full"
            >
              <X size={14} />
            </button>
          )}
        </form>
      </div>

      {/* =========================================================================
          DESKTOP & TABLET HEADER (md: and above) - Spacious Pro Layout
         ========================================================================= */}
      <div className="hidden md:flex items-center justify-between w-full">
        {/* Left: History Nav */}
        <div className="flex items-center gap-2">
          <button
            onClick={navigateBack}
            disabled={!canNavigateBack}
            className={`p-2 rounded-full transition ${
              canNavigateBack
                ? 'text-gray-300 hover:text-white bg-white/5 hover:bg-white/10 active:scale-95'
                : 'text-gray-600 bg-white/5 cursor-not-allowed opacity-50'
            }`}
            title="Back"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            onClick={() => setCurrentView('home')}
            className="p-2 rounded-full text-gray-300 hover:text-white bg-white/5 hover:bg-white/10 active:scale-95 transition hidden sm:inline-flex"
            title="Home"
          >
            <ChevronRight size={18} />
          </button>
        </div>

        {/* Center: Full Pro Search Bar */}
        <form onSubmit={handleSearchSubmit} className="flex-1 max-w-xl mx-4">
          <div className="relative group">
            <Search
              size={16}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-rose-500 transition-colors pointer-events-none"
            />
            <input
              type="text"
              value={inputVal}
              onChange={handleSearchChange}
              placeholder="Search songs, artists, albums, or paste YouTube link..."
              className="w-full text-sm text-white placeholder-gray-500 pl-11 pr-10 py-2.5 rounded-full border focus:outline-none transition-all"
              style={{
                background: 'rgba(255,255,255,0.04)',
                borderColor: 'rgba(255,255,255,0.08)',
              }}
              onFocus={(e) => {
                e.currentTarget.style.background = 'rgba(255,255,255,0.07)';
                e.currentTarget.style.borderColor = 'rgba(255,45,85,0.5)';
                e.currentTarget.style.boxShadow = '0 0 0 3px rgba(255,45,85,0.1)';
                if (currentView !== 'search') setCurrentView('search');
              }}
              onBlur={(e) => {
                e.currentTarget.style.background = 'rgba(255,255,255,0.04)';
                e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)';
                e.currentTarget.style.boxShadow = 'none';
              }}
            />
            {inputVal && (
              <button
                type="button"
                onClick={clearSearch}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-gray-500 hover:text-white rounded-full transition"
              >
                <X size={14} />
              </button>
            )}
          </div>
        </form>

        {/* Right Actions */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          {/* Live Synchronized Listener Counter (Deluxe Salon Inspired) */}
          <div
            className="hidden xl:flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-xs font-semibold select-none"
            title={`${listenerCount} people across India are currently vibing together`}
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
            <span className="font-mono text-[11px]">{listenerCount.toLocaleString()}</span>
            <span className="text-[10px] text-emerald-300/80">Vibing</span>
          </div>

          {/* 🍅 Focus & Sleep Hub Trigger (Desktop) */}
          <button
            onClick={() => setFocusModalOpen(true)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition active:scale-95 border ${
              focusBadge
                ? 'bg-rose-500/20 text-rose-300 border-rose-500/40 shadow-lg shadow-rose-500/20'
                : 'bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white border-white/5'
            }`}
            title="Focus & Sleep Hub: Pomodoro, Sleep Timer & Soundscapes"
          >
            <Timer size={14} className={focusBadge ? 'animate-pulse text-rose-400' : ''} />
            <span>Focus & Sleep</span>
            {focusBadge && (
              <span className="text-[10px] px-1.5 py-0.5 rounded-full font-mono bg-rose-500/30 text-rose-200 font-bold">
                {focusBadge}
              </span>
            )}
          </button>

          {/* 🌧️ Rain Ambiance Mode Toggle (Deluxe Salon Inspired) */}
          <button
            onClick={toggleRain}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition active:scale-95 border ${
              isRainActive
                ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40 shadow-lg shadow-cyan-500/20'
                : 'bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white border-white/5'
            }`}
            title="Toggle Atmospheric Rain & Thunder Sound Layer"
          >
            <CloudRain size={14} className={isRainActive ? 'animate-bounce text-cyan-400' : ''} />
            <span className="hidden md:inline">Rain Mood</span>
            <span
              className={`text-[9px] px-1.5 py-0.5 rounded-full font-mono ${
                isRainActive ? 'bg-cyan-500/40 text-cyan-100 font-bold' : 'bg-white/10 text-gray-400'
              }`}
            >
              {isRainActive ? 'ON' : 'OFF'}
            </span>
          </button>

          {/* Download Android App Button (Desktop) */}
          <button
            onClick={() => setDownloadAppOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 rounded-full transition active:scale-95 shadow-sm shadow-emerald-500/10"
            title="Download Android App (.APK)"
          >
            <Smartphone size={14} />
            <span>App APK</span>
          </button>

          {/* Play YouTube Link / Playlist Button */}
          <button
            onClick={() => setDirectYTOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-rose-400 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 rounded-full transition active:scale-95"
            title="Stream or Import any YouTube Track or Playlist"
          >
            <Link2 size={14} />
            <span className="hidden sm:inline">YT Playlist / Track</span>
          </button>

          {/* Direct Profile Chip */}
          <div
            onClick={() => setCurrentView('profile')}
            className="flex items-center gap-2.5 pl-2 pr-3 py-1 bg-white/5 hover:bg-white/10 rounded-full cursor-pointer transition border border-white/5"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={userProfile.avatar}
              alt={userProfile.name}
              className="w-7 h-7 rounded-full object-cover"
            />
            <span className="text-xs font-medium text-white max-w-[100px] truncate hidden md:inline">
              {userProfile.name}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}

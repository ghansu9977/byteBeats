'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useMusic } from '@/context/MusicContext';
import { useRain } from '@/context/RainContext';
import { useFocus } from '@/context/FocusContext';
import { Search, ChevronLeft, ChevronRight, Link2, CloudRain, X, Timer, Sparkles, Moon, Smartphone, ArrowUpLeft } from 'lucide-react';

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
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [activeSuggestionIdx, setActiveSuggestionIdx] = useState(-1);
  const [isInsideApp, setIsInsideApp] = useState(false);

  useEffect(() => {
    if (typeof navigator !== 'undefined' && /;\s*wv\)|ByteBeatsApp/i.test(navigator.userAgent)) {
      setIsInsideApp(true);
    }
  }, []);
  const inputRef = useRef<HTMLInputElement>(null);
  const desktopInputRef = useRef<HTMLInputElement>(null);
  const mobileSearchRef = useRef<HTMLFormElement>(null);
  const desktopSearchRef = useRef<HTMLFormElement>(null);
  const dismissedSuggestionsRef = useRef<boolean>(false);
  const suggestAbortRef = useRef<AbortController | null>(null);
  const suggestReqIdRef = useRef<number>(0);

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

  // Fetch live YouTube search suggestions (debounced)
  useEffect(() => {
    const q = inputVal.trim();
    if (!q || dismissedSuggestionsRef.current || q.includes('youtube.com') || q.includes('youtu.be') || q.includes('list=') || q.startsWith('PL')) {
      setSuggestions([]);
      return;
    }

    const reqId = ++suggestReqIdRef.current;
    suggestAbortRef.current?.abort();
    const controller = new AbortController();
    suggestAbortRef.current = controller;

    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/suggest?q=${encodeURIComponent(q)}`, { signal: controller.signal });
        if (!res.ok) return;
        const data = await res.json();
        if (
          reqId === suggestReqIdRef.current &&
          !dismissedSuggestionsRef.current &&
          Array.isArray(data?.suggestions)
        ) {
          setSuggestions(data.suggestions);
          setActiveSuggestionIdx(-1);
        }
      } catch {
        // Ignore abort / network errors
      }
    }, 160);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [inputVal]);

  // Close suggestions dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        mobileSearchRef.current && !mobileSearchRef.current.contains(target) &&
        desktopSearchRef.current && !desktopSearchRef.current.contains(target)
      ) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const dismissSuggestions = () => {
    dismissedSuggestionsRef.current = true;
    suggestReqIdRef.current += 1;
    suggestAbortRef.current?.abort();
    setShowSuggestions(false);
    setSuggestions([]);
    setActiveSuggestionIdx(-1);
  };

  const selectSuggestion = (text: string) => {
    dismissSuggestions();
    setInputVal(text);
    setSearchQuery(text);
    if (currentView !== 'search') {
      setCurrentView('search');
    }
  };

  const fillSuggestion = (e: React.MouseEvent, text: string, isDesktop: boolean) => {
    e.preventDefault();
    e.stopPropagation();
    setInputVal(text);
    setActiveSuggestionIdx(-1);
    (isDesktop ? desktopInputRef : inputRef).current?.focus();
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      dismissSuggestions();
      return;
    }
    if (!showSuggestions || suggestions.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveSuggestionIdx((prev) => (prev < suggestions.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveSuggestionIdx((prev) => (prev > 0 ? prev - 1 : suggestions.length - 1));
    } else if (e.key === 'Enter' && activeSuggestionIdx >= 0 && suggestions[activeSuggestionIdx]) {
      e.preventDefault();
      selectSuggestion(suggestions[activeSuggestionIdx]);
    }
  };

  const renderSuggestionsDropdown = (isDesktop: boolean) => {
    if (!showSuggestions || dismissedSuggestionsRef.current || suggestions.length === 0 || !inputVal.trim()) return null;

    return (
      <div
        className={
          isDesktop
            ? 'absolute left-0 top-full mt-2 w-[480px] max-w-[90vw] rounded-2xl overflow-hidden z-50 animate-fade-in'
            : 'fixed left-3 right-3 top-[120px] rounded-2xl overflow-hidden z-50 animate-fade-in'
        }
        style={{
          background: 'rgba(14, 14, 22, 0.98)',
          backdropFilter: 'blur(24px)',
          WebkitBackdropFilter: 'blur(24px)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          boxShadow: '0 20px 50px rgba(0, 0, 0, 0.85), 0 0 0 1px rgba(255, 45, 85, 0.15)',
        }}
      >
        <div className="py-2 max-h-[55vh] overflow-y-auto divide-y divide-white/[0.04]">
          {suggestions.map((item, idx) => {
            const isActive = idx === activeSuggestionIdx;
            return (
              <div
                key={`${item}-${idx}`}
                onMouseDown={(e) => {
                  e.preventDefault();
                  selectSuggestion(item);
                }}
                onMouseEnter={() => setActiveSuggestionIdx(idx)}
                className="flex items-center justify-between gap-3 px-4 py-3 cursor-pointer transition-colors"
                style={{
                  background: isActive ? 'rgba(255, 45, 85, 0.16)' : 'transparent',
                }}
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <Search
                    size={16}
                    className={isActive ? 'text-rose-400 shrink-0' : 'text-gray-400 shrink-0'}
                  />
                  <span className={`text-sm truncate ${isActive ? 'text-white font-semibold' : 'text-gray-100'}`}>
                    {item}
                  </span>
                </div>
                <button
                  type="button"
                  onMouseDown={(e) => fillSuggestion(e, item, isDesktop)}
                  aria-label={`Fill search bar with ${item}`}
                  title="Fill search bar"
                  className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition shrink-0"
                >
                  <ArrowUpLeft size={16} />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const query = inputVal.trim();
    if (!query) return;

    // If user pasted a YouTube link or playlist in the search bar
    if (query.includes('youtube.com') || query.includes('youtu.be') || query.includes('list=') || query.startsWith('PL')) {
      setDirectYTOpen(true);
      return;
    }

    setShowSuggestions(false);
    setSearchQuery(query);
    if (currentView !== 'search') {
      setCurrentView('search');
    }
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    dismissedSuggestionsRef.current = false;
    setInputVal(e.target.value);
    setSearchQuery(e.target.value);
    setShowSuggestions(true);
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
          MOBILE HEADER - Refined Premium Mobile Header
         ========================================================================= */}
      <div className="flex md:hidden flex-col w-full gap-2.5">
        {/* Top Row: Brand + Actions */}
        <div className="flex items-center justify-between w-full">

          {/* Left: Back + Brand */}
          <div className="flex items-center gap-2">
            {canNavigateBack && (
              <button
                onClick={navigateBack}
                aria-label="Go back"
                className="w-8 h-8 rounded-full flex items-center justify-center active:scale-90 transition"
                style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)' }}
                title="Back"
              >
                <ChevronLeft size={18} />
              </button>
            )}

            <div
              onClick={() => setCurrentView('home')}
              className="flex items-center gap-2 cursor-pointer active:scale-95 transition"
            >
              {/* Logo icon with glow */}
              <div
                className="w-8 h-8 rounded-xl flex items-center justify-center text-white font-black text-sm flex-shrink-0"
                style={{
                  background: 'linear-gradient(135deg, #ff2d55 0%, #c0003a 100%)',
                  boxShadow: '0 0 14px rgba(255,45,85,0.45), 0 2px 6px rgba(0,0,0,0.5)',
                }}
              >
                B
              </div>
              <span className="font-black text-sm text-white tracking-tight">
                Byte<span style={{ color: '#ff2d55' }}>Beats</span>
              </span>
            </div>
          </div>

          {/* Right: Action pills */}
          <div className="flex items-center gap-1.5">
            {/* Focus badge pill */}
            <button
              onClick={() => setFocusModalOpen(true)}
              className="flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-semibold transition active:scale-90"
              style={focusBadge ? {
                background: 'rgba(255,45,85,0.15)',
                border: '1px solid rgba(255,45,85,0.35)',
                color: '#ff8099',
                boxShadow: '0 0 10px rgba(255,45,85,0.2)',
              } : {
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.07)',
                color: '#9b9bb0',
              }}
            >
              <Timer size={12} />
              <span>{focusBadge || 'Focus'}</span>
            </button>

            {/* Rain pill */}
            <button
              onClick={toggleRain}
              className="flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-semibold transition active:scale-90"
              style={isRainActive ? {
                background: 'rgba(34,211,238,0.12)',
                border: '1px solid rgba(34,211,238,0.3)',
                color: '#67e8f9',
              } : {
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.07)',
                color: '#9b9bb0',
              }}
            >
              <CloudRain size={12} />
              <span>{isRainActive ? 'Rain ✓' : 'Rain'}</span>
            </button>

            {/* YT link icon */}
            <button
              onClick={() => setDirectYTOpen(true)}
              aria-label="Stream YouTube link or playlist"
              title="Stream YouTube link or playlist"
              className="w-8 h-8 rounded-full flex items-center justify-center active:scale-90 transition"
              style={{ background: 'rgba(255,45,85,0.1)', border: '1px solid rgba(255,45,85,0.25)', color: '#ff7090' }}
            >
              <Link2 size={14} />
            </button>

            {/* Avatar with glow ring */}
            <div
              onClick={() => setCurrentView('profile')}
              className="relative w-8 h-8 rounded-full overflow-hidden cursor-pointer active:scale-90 transition flex-shrink-0"
              style={{ border: '2px solid rgba(255,45,85,0.4)', boxShadow: '0 0 10px rgba(255,45,85,0.25)' }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={userProfile.avatar} alt={userProfile.name} className="w-full h-full object-cover" />
            </div>
          </div>
        </div>

        {/* Search Bar – glowing on focus */}
        <form ref={mobileSearchRef} onSubmit={handleSearchSubmit} className="w-full relative">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" />
          <input
            ref={inputRef}
            type="text"
            value={inputVal}
            onChange={handleSearchChange}
            onKeyDown={handleSearchKeyDown}
            placeholder="Songs, artists, albums, YouTube link..."
            aria-label="Search songs, artists, albums, or paste YouTube link"
            className="w-full text-sm text-white placeholder-gray-500 pl-10 pr-10 py-3 rounded-2xl focus:outline-none transition-all"
            style={{
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(255,255,255,0.08)',
            }}
            onFocus={(e) => {
              e.currentTarget.style.background = 'rgba(255,255,255,0.08)';
              e.currentTarget.style.borderColor = 'rgba(255,45,85,0.45)';
              e.currentTarget.style.boxShadow = '0 0 0 3px rgba(255,45,85,0.1), inset 0 1px 0 rgba(255,255,255,0.05)';
              setShowSuggestions(!dismissedSuggestionsRef.current);
              if (currentView !== 'search') setCurrentView('search');
            }}
            onBlur={(e) => {
              e.currentTarget.style.background = 'rgba(255,255,255,0.05)';
              e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)';
              e.currentTarget.style.boxShadow = 'none';
              setTimeout(() => setShowSuggestions(false), 150);
            }}
          />
          {inputVal && (
            <button
              type="button"
              onClick={clearSearch}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full flex items-center justify-center text-gray-500 hover:text-white transition"
              style={{ background: 'rgba(255,255,255,0.08)' }}
            >
              <X size={12} />
            </button>
          )}
          {renderSuggestionsDropdown(false)}
        </form>
      </div>

      {/* =========================================================================
          DESKTOP & TABLET HEADER (md: and above) - Spacious Pro Layout
         ========================================================================= */}
      <div className="hidden md:flex items-center justify-between w-full">
        {/* Center: Full Pro Search Bar */}
        <form ref={desktopSearchRef} onSubmit={handleSearchSubmit} className="flex-1 max-w-2xl min-w-[260px] mr-4">
          <div className="relative group">
            <Search
              size={16}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-rose-500 transition-colors pointer-events-none"
            />
            <input
              ref={desktopInputRef}
              type="text"
              value={inputVal}
              onChange={handleSearchChange}
              onKeyDown={handleSearchKeyDown}
              placeholder="Search songs, artists, albums, or paste YouTube link..."
              aria-label="Search songs, artists, albums, or paste YouTube link"
              className="w-full text-sm text-white placeholder-gray-500 pl-11 pr-10 py-2.5 rounded-full border focus:outline-none transition-all"
              style={{
                background: 'rgba(255,255,255,0.04)',
                borderColor: 'rgba(255,255,255,0.08)',
              }}
              onFocus={(e) => {
                e.currentTarget.style.background = 'rgba(255,255,255,0.07)';
                e.currentTarget.style.borderColor = 'rgba(255,45,85,0.5)';
                e.currentTarget.style.boxShadow = '0 0 0 3px rgba(255,45,85,0.1)';
                setShowSuggestions(!dismissedSuggestionsRef.current);
                if (currentView !== 'search') setCurrentView('search');
              }}
              onBlur={(e) => {
                e.currentTarget.style.background = 'rgba(255,255,255,0.04)';
                e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)';
                e.currentTarget.style.boxShadow = 'none';
                setTimeout(() => setShowSuggestions(false), 150);
              }}
            />
            {inputVal && (
              <button
                type="button"
                onClick={clearSearch}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-gray-500 hover:text-white rounded-full transition"
              >
                <X size={14} />
              </button>
            )}
            {renderSuggestionsDropdown(true)}
          </div>
        </form>

        {/* Right Actions */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Live Synchronized Listener Counter (2XL+ only) */}
          <div
            className="hidden 2xl:flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-xs font-semibold select-none"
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
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-semibold transition active:scale-95 border ${
              focusBadge
                ? 'bg-rose-500/20 text-rose-300 border-rose-500/40 shadow-lg shadow-rose-500/20'
                : 'bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white border-white/5'
            }`}
            title="Focus & Sleep Hub: Pomodoro, Sleep Timer & Soundscapes"
          >
            <Timer size={14} className={focusBadge ? 'animate-pulse text-rose-400' : ''} />
            <span className="hidden lg:inline">Focus</span>
            {focusBadge && (
              <span className="text-[10px] px-1.5 py-0.5 rounded-full font-mono bg-rose-500/30 text-rose-200 font-bold">
                {focusBadge}
              </span>
            )}
          </button>

          {/* 🌧️ Rain Ambiance Mode Toggle */}
          <button
            onClick={toggleRain}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-semibold transition active:scale-95 border ${
              isRainActive
                ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40 shadow-lg shadow-cyan-500/20'
                : 'bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white border-white/5'
            }`}
            title="Toggle Atmospheric Rain & Thunder Sound Layer"
          >
            <CloudRain size={14} className={isRainActive ? 'animate-bounce text-cyan-400' : ''} />
            <span className="hidden lg:inline">Rain</span>
          </button>

          {/* Download Android App Button (Icon-only compact, hidden inside APK) */}
          {!isInsideApp && (
            <button
              onClick={() => setDownloadAppOpen(true)}
              aria-label="Download Android App"
              className="p-2 text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 rounded-full transition active:scale-95"
              title="Download Android App (.APK)"
            >
              <Smartphone size={15} />
            </button>
          )}

          {/* Play YouTube Link / Playlist Button */}
          <button
            onClick={() => setDirectYTOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-rose-400 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 rounded-full transition active:scale-95"
            title="Stream or Import any YouTube Track or Playlist"
          >
            <Link2 size={14} />
            <span className="hidden xl:inline">YT Link</span>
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

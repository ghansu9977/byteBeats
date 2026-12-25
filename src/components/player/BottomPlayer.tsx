'use client';

import React, { useState } from 'react';
import { usePlayer } from '@/context/PlayerContext';
import { useMusic } from '@/context/MusicContext';
import { useRain } from '@/context/RainContext';
import { useFocus } from '@/context/FocusContext';
import MobileNowPlayingModal from '@/components/player/MobileNowPlayingModal';
import { formatTime } from '@/utils/formatters';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Shuffle,
  Repeat,
  Repeat1,
  Volume2,
  VolumeX,
  Heart,
  ListMusic,
  Gauge,
  CloudRain,
  Maximize2,
  Timer,
  Moon,
  Mic2,
  Disc3,
  Radio,
  Share2,
  Sparkles,
  ListPlus,
} from 'lucide-react';

export default function BottomPlayer() {
  const {
    currentSong,
    isPlaying,
    isBuffering,
    currentTime,
    duration,
    volume,
    isMuted,
    playbackRate,
    repeatMode,
    isShuffle,
    queue,
    isSeeking,
    setIsSeeking,
    playbackAlert,
    clearPlaybackAlert,
    playbackError,
    clearPlaybackError,
    retryPlayback,
    togglePlay,
    seekTo,
    setVolume,
    toggleMute,
    setPlaybackRate,
    toggleRepeat,
    toggleShuffle,
    playNext,
    playPrev,
    setQueueDrawerOpen,
  } = usePlayer();

  const [isMobileNowPlayingOpen, setIsMobileNowPlayingOpen] = useState<boolean>(false);

  const {
    isSongLiked,
    toggleLikeSong,
    setCurrentView,
    allArtists,
    setSelectedArtistId,
    setLyricsOpen,
    setVinylVisualizerOpen,
    setListenTogetherOpen,
    setShareStoryOpen,
    setAddToPlaylistSong,
  } = useMusic();
  const { isRainActive, toggleRain } = useRain();
  const {
    setFocusModalOpen,
    sleepTimerActive,
    sleepTimeLeft,
    pomodoroState,
    pomodoroTimeLeft,
  } = useFocus();
  const [isHoveringSeek, setIsHoveringSeek] = useState(false);
  const [speedMenuOpen, setSpeedMenuOpen] = useState(false);
  const [mobileQuickMenuOpen, setMobileQuickMenuOpen] = useState(false);
  const [localSeekTime, setLocalSeekTime] = useState<number | null>(null);

  if (!currentSong) return null;

  const isLiked = isSongLiked(currentSong.id);
  const activeSeekTime = isSeeking && localSeekTime !== null ? localSeekTime : currentTime;
  const progressPercent = duration > 0 ? (activeSeekTime / duration) * 100 : 0;

  const speedOptions = [0.75, 1, 1.25, 1.5, 2];

  return (
    <div
      className="fixed bottom-[calc(68px+env(safe-area-inset-bottom,0px))] lg:bottom-0 left-2 right-2 lg:left-0 lg:right-0 h-16 sm:h-16 lg:h-20 backdrop-blur-2xl border border-white/[0.09] lg:border-t lg:border-x-0 lg:border-b-0 rounded-2xl lg:rounded-none px-3 sm:px-4 md:px-6 flex items-center justify-between z-40 lg:z-[55] select-none transition-all duration-300"
      style={{
        background: 'linear-gradient(135deg, rgba(18,18,26,0.97) 0%, rgba(14,14,20,0.98) 100%)',
        boxShadow: '0 -1px 0 rgba(255,255,255,0.05), 0 8px 40px rgba(0,0,0,0.7), 0 0 80px rgba(255,45,85,0.05)',
      }}
    >
      {/* Toast playback restriction notification if track cannot be streamed */}
      {(playbackError || playbackAlert) && (
        <div
          role="alert"
          className="absolute -top-14 left-0 right-0 md:left-auto md:right-6 bg-[#1f1620]/95 border border-amber-500/40 text-amber-200 text-xs px-3.5 py-2 rounded-xl shadow-2xl flex items-center gap-2 z-50 animate-fade-in"
        >
          <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping flex-shrink-0" />
          <span className="truncate">{playbackError || playbackAlert}</span>
          {playbackError && (
            <div className="flex items-center gap-1.5 ml-auto flex-shrink-0">
              <button
                onClick={retryPlayback}
                aria-label="Retry playback"
                className="px-2 py-0.5 rounded-md bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 font-semibold transition"
              >
                Retry
              </button>
              <button
                onClick={() => {
                  clearPlaybackError();
                  playNext();
                }}
                aria-label="Skip unavailable track"
                className="px-2 py-0.5 rounded-md bg-rose-600/80 hover:bg-rose-500 text-white font-semibold transition"
              >
                Skip
              </button>
            </div>
          )}
          <button
            onClick={() => {
              clearPlaybackAlert();
              clearPlaybackError();
            }}
            aria-label="Dismiss playback notification"
            className="p-0.5 text-gray-400 hover:text-white"
          >
            ×
          </button>
        </div>
      )}

      {/* Mobile Interactive Touch Scrubber – top edge, clearly visible & touch-friendly */}
      <div className="absolute top-0 left-3 right-3 h-[3px] md:hidden z-30 rounded-full overflow-visible" style={{ background: 'rgba(255,255,255,0.14)' }}>
        <div
          className="h-full rounded-full transition-all duration-150 relative"
          style={{
            width: `${progressPercent}%`,
            background: 'linear-gradient(to right, #ff2d55, #ff7090)',
            boxShadow: '0 0 10px rgba(255,45,85,0.8)',
          }}
        >
          <span
            className="absolute right-0 top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-white shadow"
            style={{ boxShadow: '0 0 8px rgba(255,45,85,0.9)' }}
          />
        </div>
        <input
          type="range"
          min={0}
          max={duration || 100}
          value={activeSeekTime}
          aria-label="Seek track position"
          onMouseDown={() => { setIsSeeking(true); setLocalSeekTime(currentTime); }}
          onTouchStart={() => { setIsSeeking(true); setLocalSeekTime(currentTime); }}
          onChange={(e) => setLocalSeekTime(Number(e.target.value))}
          onMouseUp={(e) => { seekTo(Number((e.target as HTMLInputElement).value)); setLocalSeekTime(null); setIsSeeking(false); }}
          onTouchEnd={() => { if (localSeekTime !== null) seekTo(localSeekTime); setLocalSeekTime(null); setIsSeeking(false); }}
          className="absolute left-0 right-0 w-full opacity-0 cursor-pointer"
          style={{ height: '24px', top: '-10px' }}
        />
      </div>

      {/* Left: Song Info */}
      <div className="flex items-center gap-2.5 flex-1 md:flex-initial min-w-0 md:max-w-[320px] md:w-1/4 pr-2 md:pr-0">
        {/* Album Art – larger on mobile with glow when playing */}
        <div
          onClick={() => setCurrentView('album')}
          className="relative flex-shrink-0 cursor-pointer group"
          style={{
            width: 44,
            height: 44,
            borderRadius: 12,
            overflow: 'hidden',
            boxShadow: isPlaying
              ? '0 0 18px rgba(255,45,85,0.4), 0 4px 12px rgba(0,0,0,0.6)'
              : '0 4px 12px rgba(0,0,0,0.5)',
            transition: 'box-shadow 0.4s ease',
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={currentSong.cover}
            alt={currentSong.title}
            className="w-full h-full object-cover group-active:scale-105 transition-transform duration-300"
          />
          {/* EQ bars overlay when playing */}
          {isPlaying && (
            <div className="absolute inset-0 flex items-end justify-center gap-0.5 pb-1.5 bg-black/30">
              <span className="w-1 bg-rose-400 rounded-full animate-eq-1" style={{ minHeight: 4 }} />
              <span className="w-1 bg-rose-300 rounded-full animate-eq-2" style={{ minHeight: 4 }} />
              <span className="w-1 bg-rose-400 rounded-full animate-eq-3" style={{ minHeight: 4 }} />
            </div>
          )}
        </div>

        {/* Song title + artist */}
        <div className="overflow-hidden min-w-0 flex-1" onClick={() => setIsMobileNowPlayingOpen(true)}>
          <h4
            onClick={(e) => {
              e.stopPropagation();
              if (window.innerWidth < 768) {
                setIsMobileNowPlayingOpen(true);
              } else {
                setCurrentView('album');
              }
            }}
            className="text-sm font-bold text-white truncate cursor-pointer leading-tight"
            title={currentSong.title}
          >
            {currentSong.title}
          </h4>
          <p
            onClick={() => {
              if (currentSong) {
                const primaryArtist = currentSong.artist.split(',')[0].trim().toLowerCase();
                const match = allArtists.find(
                  (a) =>
                    a.name.toLowerCase().includes(primaryArtist) ||
                    primaryArtist.includes(a.name.toLowerCase())
                );
                if (match) setSelectedArtistId(match.id);
              }
              setCurrentView('artist');
            }}
            className="text-[11px] text-gray-500 truncate cursor-pointer hover:text-gray-300 transition mt-0.5"
            title={currentSong.artist}
          >
            {currentSong.artist}
          </p>
        </div>

        {/* Desktop-only secondary buttons */}
        <div className="hidden md:flex items-center gap-1 sm:gap-1.5 ml-1 sm:ml-2">
          <button
            onClick={() => toggleLikeSong(currentSong.id, currentSong)}
            aria-label={isLiked ? 'Remove from Liked Songs' : 'Save to Liked Songs'}
            aria-pressed={isLiked}
            className={`p-1 sm:p-1.5 rounded-full transition-transform active:scale-90 ${
              isLiked ? 'text-rose-500' : 'text-gray-400 hover:text-white'
            }`}
            title={isLiked ? 'Remove from Liked' : 'Save to Liked Songs'}
          >
            <Heart size={16} fill={isLiked ? 'currentColor' : 'none'} />
          </button>

          <button
            onClick={() => setAddToPlaylistSong(currentSong)}
            aria-label="Add current song to playlist"
            className="p-1 sm:p-1.5 rounded-full text-gray-400 hover:text-white transition"
            title="Add to Playlist"
          >
            <ListPlus size={16} />
          </button>

          {/* Rain Ambiance Mode Button */}
          <button
            onClick={toggleRain}
            aria-label={isRainActive ? 'Turn Off Rain Ambiance' : 'Turn On Rain Ambiance'}
            aria-pressed={isRainActive}
            className={`p-1 sm:p-1.5 rounded-full transition hidden md:inline-flex ${
              isRainActive
                ? 'text-cyan-300 bg-cyan-500/20'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
            title={isRainActive ? 'Rain Ambiance: ON' : 'Turn On Rain Ambiance'}
          >
            <CloudRain size={16} className={isRainActive ? 'animate-bounce text-cyan-300' : ''} />
          </button>
        </div>
      </div>

      {/* Mobile-Only Quick Playback Controls */}
      <div className="flex md:hidden items-center gap-2 flex-shrink-0 relative">
        {/* Sparkles / Features menu trigger */}
        <div className="relative">
          <button
            onClick={() => setMobileQuickMenuOpen((prev) => !prev)}
            className="w-8 h-8 rounded-xl flex items-center justify-center transition active:scale-90"
            style={mobileQuickMenuOpen
              ? { background: 'rgba(255,45,85,0.15)', color: '#ff7090' }
              : { background: 'rgba(255,255,255,0.05)', color: '#6b6b80' }}
            title="Features & Karaoke"
          >
            <Sparkles size={16} />
          </button>

          {/* Mobile Popover – glassmorphism card */}
          {mobileQuickMenuOpen && (
            <div
              className="absolute bottom-11 right-0 rounded-2xl p-1.5 shadow-2xl z-50 flex flex-col gap-0.5 min-w-[160px] animate-fade-in"
              style={{
                background: 'rgba(16,16,24,0.97)',
                backdropFilter: 'blur(24px)',
                WebkitBackdropFilter: 'blur(24px)',
                border: '1px solid rgba(255,255,255,0.1)',
                boxShadow: '0 20px 60px rgba(0,0,0,0.8), 0 0 0 1px rgba(255,255,255,0.05)',
              }}
            >
              {[
                { label: 'Live Lyrics', icon: Mic2, color: '#ff7090', action: () => { setLyricsOpen(true); setMobileQuickMenuOpen(false); } },
                { label: '3D Vinyl', icon: Disc3, color: '#fbbf24', action: () => { setVinylVisualizerOpen(true); setMobileQuickMenuOpen(false); } },
                { label: 'Party Room', icon: Radio, color: '#34d399', action: () => { setListenTogetherOpen(true); setMobileQuickMenuOpen(false); } },
                { label: 'Share Story', icon: Share2, color: '#c084fc', action: () => { setShareStoryOpen(true); setMobileQuickMenuOpen(false); } },
              ].map(({ label, icon: Icon, color, action }) => (
                <button
                  key={label}
                  onClick={action}
                  className="flex items-center gap-2.5 px-3 py-2.5 text-xs text-gray-300 rounded-xl transition active:scale-95 text-left"
                  style={{ WebkitTapHighlightColor: 'transparent' }}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.07)'; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = ''; }}
                >
                  <Icon size={15} style={{ color }} />
                  <span className="font-medium">{label}</span>
                </button>
              ))}
              <div style={{ height: 1, background: 'rgba(255,255,255,0.07)', margin: '2px 8px' }} />
              <button
                onClick={() => { setFocusModalOpen(true); setMobileQuickMenuOpen(false); }}
                className="flex items-center gap-2.5 px-3 py-2.5 text-xs text-gray-300 rounded-xl transition active:scale-95 text-left"
                onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.07)'; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = ''; }}
              >
                <Timer size={15} style={{ color: '#67e8f9' }} />
                <span className="font-medium">Sleep Timer</span>
              </button>
            </div>
          )}
        </div>

        {/* Like button */}
        <button
          onClick={() => toggleLikeSong(currentSong.id, currentSong)}
          className="w-8 h-8 rounded-xl flex items-center justify-center transition active:scale-90"
          style={isLiked
            ? { color: '#ff2d55', background: 'rgba(255,45,85,0.12)' }
            : { color: '#6b6b80', background: 'rgba(255,255,255,0.05)' }}
          title={isLiked ? 'Remove from Liked' : 'Save to Liked'}
        >
          <Heart size={16} fill={isLiked ? 'currentColor' : 'none'} />
        </button>

        {/* Prev */}
        <button
          onClick={playPrev}
          className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-white transition active:scale-90"
          title="Previous"
        >
          <SkipBack size={18} />
        </button>

        {/* Play/Pause – prominent rose glow button */}
        <button
          onClick={togglePlay}
          aria-label={isBuffering ? 'Loading track' : isPlaying ? 'Pause' : 'Play'}
          className="w-10 h-10 rounded-full text-white flex items-center justify-center transition-transform active:scale-90"
          style={{
            background: 'linear-gradient(135deg, #ff2d55 0%, #c0003a 100%)',
            boxShadow: isPlaying
              ? '0 0 20px rgba(255,45,85,0.55), 0 4px 12px rgba(0,0,0,0.5)'
              : '0 4px 16px rgba(255,45,85,0.35), 0 2px 8px rgba(0,0,0,0.5)',
          }}
          title={isPlaying ? 'Pause' : 'Play'}
        >
          {isBuffering ? (
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : isPlaying ? (
            <Pause size={18} fill="currentColor" />
          ) : (
            <Play size={18} fill="currentColor" className="ml-0.5" />
          )}
        </button>

        {/* Next */}
        <button
          onClick={playNext}
          className="w-8 h-8 flex items-center justify-center text-gray-300 hover:text-white transition active:scale-90"
          title="Next"
        >
          <SkipForward size={18} />
        </button>

        {/* Next */}
        <button
          onClick={playNext}
          className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-white transition active:scale-90"
          title="Next"
        >
          <SkipForward size={18} />
        </button>
      </div>

      {/* Center: Controls & Scrubber (Desktop / Tablet) */}
      <div className="hidden md:flex flex-col items-center justify-center flex-1 max-w-2xl px-4">
        {/* Buttons */}
        <div className="flex items-center gap-4 mb-1">
          <button
            onClick={toggleShuffle}
            className={`relative p-2 rounded-full transition ${
              isShuffle ? 'text-rose-500' : 'text-gray-400 hover:text-white'
            }`}
            title={`Shuffle: ${isShuffle ? 'On' : 'Off'}`}
          >
            <Shuffle size={16} />
            {isShuffle && (
              <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-rose-500 rounded-full" />
            )}
          </button>

          <button
            onClick={playPrev}
            className="p-2 text-gray-300 hover:text-white transition active:scale-95"
            title="Previous Song"
          >
            <SkipBack size={20} />
          </button>

          <button
            onClick={togglePlay}
            aria-label={isBuffering ? 'Loading track' : isPlaying ? 'Pause' : 'Play'}
            className="w-10 h-10 rounded-full bg-rose-600 hover:bg-rose-500 text-white flex items-center justify-center shadow-lg shadow-rose-600/30 transition-transform hover:scale-105 active:scale-95"
            title={isPlaying ? 'Pause' : 'Play'}
          >
            {isBuffering ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : isPlaying ? (
              <Pause size={20} fill="currentColor" />
            ) : (
              <Play size={20} fill="currentColor" className="ml-0.5" />
            )}
          </button>

          <button
            onClick={playNext}
            className="p-2 text-gray-300 hover:text-white transition active:scale-95"
            title="Next Song"
          >
            <SkipForward size={20} />
          </button>

          <button
            onClick={toggleRepeat}
            className={`relative p-2 rounded-full transition ${
              repeatMode !== 'off' ? 'text-rose-500' : 'text-gray-400 hover:text-white'
            }`}
            title={`Repeat: ${repeatMode}`}
          >
            {repeatMode === 'one' ? <Repeat1 size={17} /> : <Repeat size={17} />}
            {repeatMode !== 'off' && (
              <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-rose-500 rounded-full" />
            )}
          </button>
        </div>

        {/* Scrubber Bar */}
        <div
          className="w-full flex items-center gap-3 text-xs text-gray-400 font-mono"
          onMouseEnter={() => setIsHoveringSeek(true)}
          onMouseLeave={() => setIsHoveringSeek(false)}
        >
          <span className="w-10 text-right">{formatTime(activeSeekTime)}</span>

          <div className="relative flex-1 flex items-center group cursor-pointer py-1">
            {/* Background track */}
            <div className="w-full h-1 group-hover:h-1.5 bg-white/10 rounded-full overflow-hidden transition-all">
              <div
                className="h-full bg-gradient-to-r from-rose-600 to-rose-400 rounded-full relative"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            {/* Range Input for smooth scrubbing */}
            <input
              type="range"
              min={0}
              max={duration || 100}
              value={activeSeekTime}
              aria-label="Seek track position"
              onMouseDown={() => {
                setIsSeeking(true);
                setLocalSeekTime(currentTime);
              }}
              onTouchStart={() => {
                setIsSeeking(true);
                setLocalSeekTime(currentTime);
              }}
              onChange={(e) => setLocalSeekTime(Number(e.target.value))}
              onMouseUp={(e) => {
                seekTo(Number((e.target as HTMLInputElement).value));
                setLocalSeekTime(null);
                setIsSeeking(false);
              }}
              onTouchEnd={() => {
                if (localSeekTime !== null) seekTo(localSeekTime);
                setLocalSeekTime(null);
                setIsSeeking(false);
              }}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
          </div>

          <span className="w-10 text-left">{formatTime(duration)}</span>
        </div>
      </div>

      {/* Right: Tools & Volume (Desktop / Tablet) */}
      <div className="hidden md:flex items-center justify-end gap-1.5 sm:gap-2 min-w-0 md:w-1/4 md:max-w-[340px]">
        {/* Real-time Lyrics / Karaoke */}
        <button
          onClick={() => setLyricsOpen(true)}
          aria-label="Open Live Lyrics & Karaoke"
          className="p-1.5 sm:p-2 text-gray-300 hover:text-rose-400 hover:bg-white/5 rounded-lg transition"
          title="Live Lyrics & Karaoke"
        >
          <Mic2 size={17} />
        </button>

        {/* 3D Vinyl Studio & Audio Visualizer */}
        <button
          onClick={() => setVinylVisualizerOpen(true)}
          aria-label="Open 3D Vinyl & Visualizer Studio"
          className="p-1.5 sm:p-2 text-gray-300 hover:text-amber-400 hover:bg-white/5 rounded-lg transition"
          title="3D Vinyl & Visualizer Studio"
        >
          <Disc3 size={17} />
        </button>

        {/* Listen Together / Party Room */}
        <button
          onClick={() => setListenTogetherOpen(true)}
          aria-label="Open Listen Together Party Room"
          className="p-1.5 sm:p-2 text-gray-300 hover:text-emerald-400 hover:bg-white/5 rounded-lg transition"
          title="Listen Together / Party Sync"
        >
          <Radio size={17} />
        </button>

        {/* Share Story Card Generator */}
        <button
          onClick={() => setShareStoryOpen(true)}
          aria-label="Open Share Music Story"
          className="p-1.5 sm:p-2 text-gray-300 hover:text-purple-400 hover:bg-white/5 rounded-lg transition"
          title="Create Story Card for WhatsApp / Instagram"
        >
          <Share2 size={17} />
        </button>

        {/* Playback Speed Pill */}
        <div className="relative hidden lg:block">
          <button
            onClick={() => setSpeedMenuOpen(!speedMenuOpen)}
            className="px-2 py-1 text-xs font-semibold text-gray-300 hover:text-white bg-white/5 hover:bg-white/10 rounded-md transition flex items-center gap-1"
            title="Playback Speed"
          >
            <Gauge size={13} />
            <span>{playbackRate}x</span>
          </button>

          {speedMenuOpen && (
            <div className="absolute bottom-9 right-0 bg-[#1e1e26] border border-white/10 rounded-xl py-1 shadow-xl z-50 flex flex-col min-w-[80px]">
              {speedOptions.map((rate) => (
                <button
                  key={rate}
                  onClick={() => {
                    setPlaybackRate(rate);
                    setSpeedMenuOpen(false);
                  }}
                  className={`px-3 py-1.5 text-xs text-left hover:bg-white/10 transition ${
                    playbackRate === rate ? 'text-rose-500 font-bold' : 'text-gray-300'
                  }`}
                >
                  {rate}x {rate === 1 && '(Normal)'}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Focus & Sleep Timer Hub Trigger */}
        <button
          onClick={() => setFocusModalOpen(true)}
          className={`relative p-2 rounded-lg transition flex items-center gap-1.5 ${
            pomodoroState === 'running'
              ? 'text-rose-400 bg-rose-500/15 border border-rose-500/30'
              : sleepTimerActive
              ? 'text-indigo-400 bg-indigo-500/15 border border-indigo-500/30'
              : 'text-gray-300 hover:text-white hover:bg-white/5'
          }`}
          title="Focus & Sleep Hub"
        >
          {sleepTimerActive ? <Moon size={17} className="animate-pulse" /> : <Timer size={18} />}
          {(pomodoroState === 'running' || sleepTimerActive) && (
            <span className="text-[10px] font-mono font-bold pr-1">
              {pomodoroState === 'running'
                ? `${Math.floor(pomodoroTimeLeft / 60)}:${(pomodoroTimeLeft % 60).toString().padStart(2, '0')}`
                : `${Math.ceil(sleepTimeLeft / 60)}m`}
            </span>
          )}
        </button>

        {/* Up Next / Queue Drawer Toggle */}
        <button
          onClick={() => setQueueDrawerOpen((prev) => !prev)}
          aria-label="Play Queue"
          className="relative p-2 text-gray-300 hover:text-white hover:bg-white/5 rounded-lg transition"
          title="Play Queue"
        >
          <ListMusic size={18} />
          {queue.length > 0 && (
            <span className="absolute top-1 right-1 px-1 min-w-[14px] h-[14px] bg-rose-600 text-[9px] font-bold text-white rounded-full flex items-center justify-center">
              {queue.length}
            </span>
          )}
        </button>

        {/* Volume Slider */}
        <div className="hidden md:flex items-center gap-2">
          <button
            onClick={toggleMute}
            className="text-gray-300 hover:text-white transition"
            title={isMuted ? 'Unmute' : 'Mute'}
          >
            {isMuted || volume === 0 ? <VolumeX size={18} /> : <Volume2 size={18} />}
          </button>

          <input
            type="range"
            min={0}
            max={100}
            value={isMuted ? 0 : volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            aria-label="Volume"
            className="w-20 h-1 bg-white/20 rounded-lg appearance-none cursor-pointer accent-rose-500"
            title={`Volume: ${isMuted ? 0 : volume}%`}
          />
        </div>
      </div>

      <MobileNowPlayingModal
        isOpen={isMobileNowPlayingOpen}
        onClose={() => setIsMobileNowPlayingOpen(false)}
      />
    </div>
  );
}

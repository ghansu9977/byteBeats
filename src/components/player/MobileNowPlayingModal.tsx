'use client';

import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { usePlayer } from '@/context/PlayerContext';
import { useMusic } from '@/context/MusicContext';
import {
  ChevronDown,
  Heart,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Shuffle,
  ListMusic,
  Mic2,
} from 'lucide-react';

interface MobileNowPlayingModalProps {
  isOpen: boolean;
  onClose: () => void;
}

function formatTime(sec: number) {
  if (!sec || isNaN(sec)) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export default function MobileNowPlayingModal({ isOpen, onClose }: MobileNowPlayingModalProps) {
  const {
    currentSong,
    isPlaying,
    isBuffering,
    currentTime,
    duration,
    isShuffle,
    togglePlay,
    playNext,
    playPrev,
    seekTo,
    toggleShuffle,
    setQueueDrawerOpen,
  } = usePlayer();

  const { isSongLiked, toggleLikeSong, setLyricsOpen } = useMusic();
  const [localSeek, setLocalSeek] = useState<number | null>(null);

  if (!isOpen || !currentSong || typeof document === 'undefined') return null;

  const isLiked = isSongLiked(currentSong.id);
  const activeTime = localSeek !== null ? localSeek : currentTime;
  const progress = duration > 0 ? Math.min(100, (activeTime / duration) * 100) : 0;

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] md:hidden flex flex-col justify-between px-6 pt-6 pb-8 animate-fade-in overflow-hidden"
      style={{
        background:
          'radial-gradient(circle at 50% 22%, rgba(219, 39, 119, 0.52) 0%, rgba(88, 28, 135, 0.35) 38%, #09090d 78%)',
        backgroundColor: '#09090d',
      }}
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between">
        <button
          onClick={onClose}
          className="w-10 h-10 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center text-white active:scale-90 transition"
          aria-label="Close Now Playing"
        >
          <ChevronDown size={20} />
        </button>

        <span className="text-sm font-bold tracking-wide text-white/95">Now Playing</span>

        <button
          onClick={() => toggleLikeSong(currentSong.id, currentSong)}
          className={`w-10 h-10 rounded-full backdrop-blur-md flex items-center justify-center active:scale-90 transition ${
            isLiked ? 'bg-rose-500/25 text-rose-400' : 'bg-white/10 text-white'
          }`}
          aria-label="Like Song"
        >
          <Heart size={18} fill={isLiked ? 'currentColor' : 'none'} />
        </button>
      </div>

      {/* Circular Glowing Album Art */}
      <div className="flex flex-col items-center my-auto py-4">
        <div className="relative flex items-center justify-center">
          <div
            className={`absolute w-64 h-64 rounded-full blur-3xl opacity-50 ${
              isPlaying ? 'animate-pulse' : ''
            }`}
            style={{ background: 'radial-gradient(circle, #ec4899 0%, transparent 70%)' }}
          />
          <div
            className="w-60 h-60 rounded-full overflow-hidden border-2 border-white/20 shadow-2xl"
            style={{
              boxShadow: '0 20px 60px rgba(236, 72, 153, 0.35)',
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={currentSong.cover}
              alt={currentSong.title}
              className={`w-full h-full object-cover ${isPlaying ? 'animate-spin' : ''}`}
              style={{ animationDuration: '24s' }}
            />
          </div>
        </div>

        {/* Song Title & Artist */}
        <div className="mt-8 text-center w-full px-2">
          <h2 className="text-xl font-black text-white truncate">{currentSong.title}</h2>
          <p className="text-sm text-gray-300/80 truncate mt-1">{currentSong.artist}</p>
        </div>

        {/* Quick Lyrics Pill */}
        <button
          onClick={() => {
            onClose();
            setLyricsOpen(true);
          }}
          className="mt-4 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/10 text-xs font-semibold text-white/90 active:scale-95 transition"
        >
          <Mic2 size={13} className="text-rose-400" />
          <span>View Lyrics</span>
        </button>
      </div>

      {/* Bottom Seek Bar & Controls */}
      <div className="space-y-5">
        {/* Seek Bar */}
        <div className="space-y-1.5">
          <div className="relative h-1.5 rounded-full bg-white/15">
            <div
              className="h-full rounded-full relative"
              style={{
                width: `${progress}%`,
                background: 'linear-gradient(90deg, #ff2d55, #ec4899)',
                boxShadow: '0 0 12px rgba(255, 45, 85, 0.8)',
              }}
            >
              <span className="absolute right-0 top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-white shadow-md" />
            </div>
            <input
              type="range"
              min={0}
              max={duration || 100}
              value={activeTime}
              onChange={(e) => setLocalSeek(Number(e.target.value))}
              onMouseUp={(e) => {
                seekTo(Number((e.target as HTMLInputElement).value));
                setLocalSeek(null);
              }}
              onTouchEnd={() => {
                if (localSeek !== null) seekTo(localSeek);
                setLocalSeek(null);
              }}
              className="absolute inset-0 w-full opacity-0 cursor-pointer"
              style={{ height: '28px', top: '-11px' }}
            />
          </div>
          <div className="flex justify-between text-[11px] font-mono text-gray-400">
            <span>{formatTime(activeTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>

        {/* Playback Controls */}
        <div className="flex items-center justify-between px-2">
          <button
            onClick={toggleShuffle}
            className={`p-2.5 rounded-full transition active:scale-90 ${
              isShuffle ? 'text-rose-400 bg-rose-500/15' : 'text-gray-400'
            }`}
            aria-label="Shuffle"
          >
            <Shuffle size={20} />
          </button>

          <button
            onClick={playPrev}
            className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center text-white active:scale-90 transition"
            aria-label="Previous"
          >
            <SkipBack size={22} fill="currentColor" />
          </button>

          <button
            onClick={togglePlay}
            className="w-16 h-16 rounded-full flex items-center justify-center text-white active:scale-90 transition"
            style={{
              background: 'linear-gradient(135deg, #ff2d55 0%, #db2777 100%)',
              boxShadow: '0 0 28px rgba(255, 45, 85, 0.65)',
            }}
            aria-label={isPlaying ? 'Pause' : 'Play'}
          >
            {isBuffering ? (
              <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : isPlaying ? (
              <Pause size={26} fill="currentColor" />
            ) : (
              <Play size={26} fill="currentColor" className="ml-0.5" />
            )}
          </button>

          <button
            onClick={playNext}
            className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center text-white active:scale-90 transition"
            aria-label="Next"
          >
            <SkipForward size={22} fill="currentColor" />
          </button>

          <button
            onClick={() => {
              onClose();
              setQueueDrawerOpen(true);
            }}
            className="p-2.5 rounded-full text-gray-400 hover:text-white active:scale-90 transition"
            aria-label="Open Queue"
          >
            <ListMusic size={20} />
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

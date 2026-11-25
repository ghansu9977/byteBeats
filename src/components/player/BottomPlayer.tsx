'use client';

import React, { useState } from 'react';
import { usePlayer } from '@/context/PlayerContext';
import { useMusic } from '@/context/MusicContext';
import { useRain } from '@/context/RainContext';
import { useFocus } from '@/context/FocusContext';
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
  Moon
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

  const { isSongLiked, toggleLikeSong, setCurrentView } = useMusic();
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

  if (!currentSong) return null;

  const isLiked = isSongLiked(currentSong.id);
  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  const speedOptions = [0.75, 1, 1.25, 1.5, 2];

  return (
    <div className="fixed bottom-[70px] lg:bottom-0 left-2.5 right-2.5 lg:left-0 lg:right-0 h-14 sm:h-16 lg:h-20 bg-[#161622]/95 lg:bg-[#121217]/95 backdrop-blur-2xl border border-white/10 lg:border-t lg:border-x-0 lg:border-b-0 lg:border-white/5 rounded-2xl lg:rounded-none px-3 sm:px-4 md:px-6 flex items-center justify-between z-40 select-none shadow-2xl transition-all duration-300">
      {/* Mobile-only progress line along bottom of card */}
      <div className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-white/10 md:hidden overflow-hidden rounded-b-2xl">
        <div
          className="h-full bg-gradient-to-r from-rose-600 to-rose-400"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Left: Song Info */}
      <div className="flex items-center gap-2 sm:gap-3 flex-1 md:flex-initial min-w-0 md:max-w-[320px] md:w-1/4 pr-2 md:pr-0">
        <div
          onClick={() => setCurrentView('album')}
          className="relative w-10 h-10 sm:w-12 sm:h-12 rounded-lg overflow-hidden flex-shrink-0 cursor-pointer group shadow-md"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={currentSong.cover}
            alt={currentSong.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          {isPlaying && (
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center gap-0.5">
              <span className="w-1 bg-rose-500 rounded-full animate-eq-1" />
              <span className="w-1 bg-rose-500 rounded-full animate-eq-2" />
              <span className="w-1 bg-rose-500 rounded-full animate-eq-3" />
            </div>
          )}
        </div>

        <div className="overflow-hidden min-w-0 flex-1">
          <h4
            onClick={() => setCurrentView('album')}
            className="text-xs sm:text-sm font-semibold text-white truncate cursor-pointer hover:underline"
            title={currentSong.title}
          >
            {currentSong.title}
          </h4>
          <p
            onClick={() => setCurrentView('artist')}
            className="text-[11px] sm:text-xs text-gray-400 truncate cursor-pointer hover:text-white transition"
            title={currentSong.artist}
          >
            {currentSong.artist}
          </p>
          {currentSong.lyrics && (
            <p className="text-[10px] text-rose-400/90 truncate italic hidden md:block font-serif">
              "{currentSong.lyrics}"
            </p>
          )}
        </div>

        {/* Desktop-only secondary buttons */}
        <div className="hidden md:flex items-center gap-1 sm:gap-1.5 ml-1 sm:ml-2">
          <button
            onClick={() => toggleLikeSong(currentSong.id)}
            className={`p-1 sm:p-1.5 rounded-full transition-transform active:scale-90 ${
              isLiked ? 'text-rose-500' : 'text-gray-400 hover:text-white'
            }`}
            title={isLiked ? 'Remove from Liked' : 'Save to Liked Songs'}
          >
            <Heart size={16} fill={isLiked ? 'currentColor' : 'none'} />
          </button>

          {/* Rain Ambiance Mode Button */}
          <button
            onClick={toggleRain}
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
      <div className="flex md:hidden items-center gap-2 flex-shrink-0">
        <button
          onClick={() => toggleLikeSong(currentSong.id)}
          className={`p-1.5 rounded-full transition-transform active:scale-90 ${
            isLiked ? 'text-rose-500' : 'text-gray-400 hover:text-white'
          }`}
          title={isLiked ? 'Remove from Liked' : 'Save to Liked'}
        >
          <Heart size={18} fill={isLiked ? 'currentColor' : 'none'} />
        </button>

        <button
          onClick={togglePlay}
          disabled={isBuffering && !isPlaying}
          className="w-9 h-9 rounded-full bg-rose-600 hover:bg-rose-500 text-white flex items-center justify-center shadow-lg shadow-rose-600/30 transition-transform active:scale-95"
          title={isPlaying ? 'Pause' : 'Play'}
        >
          {isBuffering ? (
            <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : isPlaying ? (
            <Pause size={16} fill="currentColor" />
          ) : (
            <Play size={16} fill="currentColor" className="ml-0.5" />
          )}
        </button>

        <button
          onClick={playNext}
          className="p-1.5 text-gray-300 hover:text-white transition active:scale-95"
          title="Next Track"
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
            disabled={isBuffering && !isPlaying}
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
          <span className="w-10 text-right">{formatTime(currentTime)}</span>

          <div className="relative flex-1 flex items-center group cursor-pointer py-1">
            {/* Background track */}
            <div className="w-full h-1 group-hover:h-1.5 bg-white/10 rounded-full overflow-hidden transition-all">
              <div
                className="h-full bg-gradient-to-r from-rose-600 to-rose-400 rounded-full relative"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            {/* Invisible Range Input for scrubbing */}
            <input
              type="range"
              min={0}
              max={duration || 100}
              value={currentTime}
              onChange={(e) => seekTo(Number(e.target.value))}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
          </div>

          <span className="w-10 text-left">{formatTime(duration)}</span>
        </div>
      </div>

      {/* Right: Tools & Volume (Desktop / Tablet) */}
      <div className="hidden md:flex items-center justify-end gap-2 sm:gap-3 min-w-0 md:w-1/4 md:max-w-[320px]">
        {/* Playback Speed Pill */}
        <div className="relative hidden md:block">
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
            className="w-20 h-1 bg-white/20 rounded-lg appearance-none cursor-pointer accent-rose-500"
            title={`Volume: ${isMuted ? 0 : volume}%`}
          />
        </div>
      </div>
    </div>
  );
}

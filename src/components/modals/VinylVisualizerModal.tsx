'use client';

import React, { useEffect, useRef, useState } from 'react';
import { usePlayer } from '@/context/PlayerContext';
import { useMusic } from '@/context/MusicContext';
import { formatTime } from '@/utils/formatters';
import { X, Play, Pause, SkipBack, SkipForward, Disc3, Sparkles, Volume2, Maximize2, Minimize2 } from 'lucide-react';

export default function VinylVisualizerModal() {
  const {
    currentSong,
    isPlaying,
    isBuffering,
    playbackError,
    retryPlayback,
    clearPlaybackError,
    togglePlay,
    playNext,
    playPrev,
    currentTime,
    duration,
  } = usePlayer();
  const { isVinylVisualizerOpen, setVinylVisualizerOpen } = useMusic();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const [visualizerTheme, setVisualizerTheme] = useState<'neon' | 'sunset' | 'cyber'>('neon');

  useEffect(() => {
    if (!isVinylVisualizerOpen) return;
    const prevFocus = document.activeElement as HTMLElement | null;
    dialogRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setVinylVisualizerOpen(false);
        return;
      }
      if (e.key === 'Tab' && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      prevFocus?.focus?.();
    };
  }, [isVinylVisualizerOpen, setVinylVisualizerOpen]);

  // Animated Audio Frequency Spectrum Canvas
  useEffect(() => {
    if (!isVinylVisualizerOpen) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const barCount = 64;
    const bars = Array.from({ length: barCount }, () => ({
      val: Math.random() * 20 + 5,
      speed: Math.random() * 0.15 + 0.05,
      target: Math.random() * 80 + 10,
    }));

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      const barWidth = Math.max(3, (width * 0.8) / barCount);
      const startX = width * 0.1;
      const centerY = height * 0.82;

      for (let i = 0; i < barCount; i++) {
        const b = bars[i];
        if (isPlaying) {
          b.val += (b.target - b.val) * 0.15;
          if (Math.abs(b.target - b.val) < 2) {
            b.target = Math.random() * 95 + 10;
          }
        } else {
          b.val += (4 - b.val) * 0.05;
        }

        const barHeight = b.val * (isPlaying ? 1.4 : 0.4);
        const x = startX + i * (barWidth + 4);

        // Color palette based on theme
        let gradient = ctx.createLinearGradient(0, centerY - barHeight, 0, centerY);
        if (visualizerTheme === 'neon') {
          gradient.addColorStop(0, '#f43f5e');
          gradient.addColorStop(0.5, '#fb7185');
          gradient.addColorStop(1, '#a855f7');
        } else if (visualizerTheme === 'sunset') {
          gradient.addColorStop(0, '#f97316');
          gradient.addColorStop(0.5, '#ec4899');
          gradient.addColorStop(1, '#6366f1');
        } else {
          gradient.addColorStop(0, '#06b6d4');
          gradient.addColorStop(0.5, '#3b82f6');
          gradient.addColorStop(1, '#10b981');
        }

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.roundRect(x, centerY - barHeight, barWidth, barHeight, 4);
        ctx.fill();

        // Subtle bottom reflection
        ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
        ctx.fillRect(x, centerY + 3, barWidth, barHeight * 0.25);
      }

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, [isVinylVisualizerOpen, isPlaying, visualizerTheme]);

  if (!isVinylVisualizerOpen || !currentSong) return null;

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="vinyl-visualizer-title"
      tabIndex={-1}
      className="fixed inset-0 z-50 flex flex-col items-center justify-between bg-[#08080d]/95 backdrop-blur-3xl p-6 md:p-12 overflow-hidden select-none animate-fade-in focus:outline-none"
    >
      {/* Background Animated Sound Spectrum Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none z-0 opacity-40" />

      {/* Top Header Bar */}
      <div className="relative z-10 w-full max-w-5xl flex items-center justify-between border-b border-white/10 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-rose-600/20 text-rose-500 flex items-center justify-center">
            <Disc3 size={18} className={isPlaying ? 'animate-spin' : ''} />
          </div>
          <div>
            <h3 id="vinyl-visualizer-title" className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
              <span>Vinyl & Spectrum Studio</span>
              <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-rose-500/20 text-rose-300">
                Hi-Fi
              </span>
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Theme switcher */}
          <div className="flex items-center gap-1 bg-white/5 border border-white/10 rounded-xl p-1 text-xs" role="group" aria-label="Visualizer themes">
            <button
              onClick={() => setVisualizerTheme('neon')}
              aria-pressed={visualizerTheme === 'neon'}
              className={`px-2.5 py-1 rounded-lg transition ${
                visualizerTheme === 'neon' ? 'bg-rose-600 text-white font-bold' : 'text-gray-400 hover:text-white'
              }`}
            >
              Neon Rose
            </button>
            <button
              onClick={() => setVisualizerTheme('sunset')}
              aria-pressed={visualizerTheme === 'sunset'}
              className={`px-2.5 py-1 rounded-lg transition ${
                visualizerTheme === 'sunset' ? 'bg-orange-600 text-white font-bold' : 'text-gray-400 hover:text-white'
              }`}
            >
              Sunset
            </button>
            <button
              onClick={() => setVisualizerTheme('cyber')}
              aria-pressed={visualizerTheme === 'cyber'}
              className={`px-2.5 py-1 rounded-lg transition ${
                visualizerTheme === 'cyber' ? 'bg-cyan-600 text-white font-bold' : 'text-gray-400 hover:text-white'
              }`}
            >
              Cyber
            </button>
          </div>

          <button
            onClick={() => setVinylVisualizerOpen(false)}
            aria-label="Close visualizer"
            className="p-2 rounded-xl bg-rose-600/20 hover:bg-rose-600/30 text-rose-400 hover:text-white transition border border-rose-500/30"
          >
            <X size={18} />
          </button>
        </div>
      </div>

      {/* Center 3D Vinyl Stage */}
      <div className="relative z-10 flex flex-col items-center justify-center my-auto space-y-6">
        {/* Vinyl Disc Container */}
        <div className="relative w-64 h-64 sm:w-80 sm:h-80 md:w-96 md:h-96 flex items-center justify-center">
          {/* Outer Vinyl Grooves */}
          <div
            className={`w-full h-full rounded-full bg-gradient-to-tr from-[#111] via-[#1a1a1a] to-[#0a0a0a] border-4 border-[#252525] shadow-[0_0_60px_rgba(0,0,0,0.9),0_0_40px_rgba(244,63,94,0.15)] flex items-center justify-center transition-transform duration-1000 ${
              isPlaying ? 'animate-[spin_10s_linear_infinite]' : ''
            }`}
            style={{
              backgroundImage:
                'repeating-radial-gradient(circle at center, transparent 0, transparent 2px, rgba(255,255,255,0.03) 3px, transparent 4px)',
            }}
          >
            {/* Center Record Label / Artwork Sticker */}
            <div className="relative w-28 h-28 sm:w-36 sm:h-36 rounded-full overflow-hidden border-4 border-[#121216] shadow-2xl flex items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={currentSong.cover} alt={currentSong.title} className="w-full h-full object-cover" />
              {/* Spindle hole */}
              <div className="absolute w-6 h-6 rounded-full bg-[#08080d] border-2 border-white/40 shadow-inner" />
            </div>
          </div>

          {/* Tonearm needle imitation */}
          <div
            className={`absolute -top-4 right-2 sm:right-6 w-24 h-48 pointer-events-none transition-transform duration-700 origin-top-right ${
              isPlaying ? 'rotate-12' : '-rotate-12 opacity-60'
            }`}
          >
            <div className="w-1.5 h-36 bg-gradient-to-b from-gray-400 to-gray-600 rounded-full mx-auto shadow-md" />
            <div className="w-4 h-6 bg-rose-600 rounded-sm mx-auto shadow-lg" />
          </div>
        </div>

        {/* Current Song Details */}
        <div className="text-center space-y-1.5 max-w-lg">
          <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight drop-shadow-md">
            {currentSong.title}
          </h2>
          <p className="text-sm sm:text-base text-gray-400 font-medium">{currentSong.artist}</p>
          {currentSong.lyrics && (
            <p className="text-xs text-rose-400/90 italic pt-1 font-serif">
              &quot;{currentSong.lyrics}&quot;
            </p>
          )}
          {playbackError && (
            <div role="alert" className="mt-3 inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-500/15 border border-amber-500/30 text-xs text-amber-200">
              <span>{playbackError}</span>
              <button
                onClick={retryPlayback}
                className="px-2 py-0.5 rounded bg-amber-500/20 hover:bg-amber-500/30 font-semibold"
              >
                Retry
              </button>
              <button
                onClick={() => {
                  clearPlaybackError();
                  playNext();
                }}
                className="px-2 py-0.5 rounded bg-rose-600/80 hover:bg-rose-500 text-white font-semibold"
              >
                Skip
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Transport Controls */}
      <div className="relative z-10 w-full max-w-md flex flex-col items-center gap-3">
        {/* Scrubber */}
        <div className="w-full flex items-center gap-3 text-xs text-gray-400 font-mono">
          <span>{formatTime(currentTime)}</span>
          <div className="relative flex-1 h-1.5 bg-white/10 rounded-full overflow-hidden cursor-pointer group">
            <div
              className="h-full bg-gradient-to-r from-rose-600 to-rose-400 rounded-full"
              style={{ width: `${duration > 0 ? (currentTime / duration) * 100 : 0}%` }}
            />
          </div>
          <span>{formatTime(duration)}</span>
        </div>

        {/* Buttons */}
        <div className="flex items-center gap-6">
          <button onClick={playPrev} aria-label="Previous Song" className="p-2 text-gray-300 hover:text-white transition active:scale-90">
            <SkipBack size={22} />
          </button>
          <button
            onClick={togglePlay}
            aria-label={isBuffering ? 'Loading track' : isPlaying ? 'Pause' : 'Play'}
            className="w-12 h-12 rounded-full bg-rose-600 hover:bg-rose-500 text-white flex items-center justify-center shadow-lg shadow-rose-600/40 transition-transform hover:scale-105 active:scale-95"
          >
            {isBuffering ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : isPlaying ? (
              <Pause size={22} fill="currentColor" />
            ) : (
              <Play size={22} fill="currentColor" className="ml-0.5" />
            )}
          </button>
          <button onClick={playNext} aria-label="Next Song" className="p-2 text-gray-300 hover:text-white transition active:scale-90">
            <SkipForward size={22} />
          </button>
        </div>
      </div>
    </div>
  );
}

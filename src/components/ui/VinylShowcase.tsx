'use client';

import React, { useState, useRef } from 'react';
import { usePlayer } from '@/context/PlayerContext';
import { useMusic } from '@/context/MusicContext';
import { Play, Pause, Disc3, Sparkles, Volume2, Radio, Heart } from 'lucide-react';
import { CURATED_SONGS } from '@/data/mockData';

export default function VinylShowcase() {
  const { currentSong, isPlaying, togglePlay, playSong } = usePlayer();
  const { isSongLiked, toggleLikeSong } = useMusic();

  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  const activeSong = currentSong || CURATED_SONGS[0];
  const isLiked = isSongLiked(activeSong.id);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 20; // -10 to +10 deg
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * -20;
    setMousePos({ x, y });
  };

  const handleMouseLeave = () => {
    setMousePos({ x: 0, y: 0 });
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative w-full rounded-3xl overflow-hidden bg-gradient-to-br from-[#181119] via-[#120f17] to-[#0c0b11] border border-white/10 shadow-2xl p-6 md:p-10 transition-all duration-300"
    >
      {/* Atmospheric Audio Aura & Smoke (Like in the Webmotion Studio referral video) */}
      <div className="absolute top-1/2 left-1/3 -translate-x-1/2 -translate-y-1/2 w-[420px] h-[420px] bg-rose-600/20 rounded-full blur-[90px] pointer-events-none animate-aura-breathe" />
      <div className="absolute top-1/3 right-1/4 w-[340px] h-[340px] bg-purple-700/15 rounded-full blur-[80px] pointer-events-none animate-aura-breathe" style={{ animationDelay: '2s' }} />

      <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-10">
        {/* Left: Deep Story & Interactive Player Info */}
        <div className="max-w-xl space-y-4 text-center lg:text-left">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-rose-500/15 text-rose-400 border border-rose-500/30 text-xs font-bold uppercase tracking-widest shadow-inner">
            <Sparkles size={14} className="animate-spin" style={{ animationDuration: '4s' }} />
            <span>Master Vinyl Experience • Studio Quality</span>
          </div>

          <div>
            <span className="text-xs font-semibold text-rose-400 uppercase tracking-wider block mb-1">
              Now On The Turntable
            </span>
            <h2 className="text-3xl md:text-5xl font-black text-white tracking-tight leading-tight">
              {activeSong.title}
            </h2>
            <p className="text-base md:text-xl text-gray-300 font-medium mt-1">
              {activeSong.artist} • <span className="text-rose-400">{activeSong.album}</span>
            </p>
          </div>

          {activeSong.lyrics && (
            <p className="text-xs md:text-sm text-gray-400 italic border-l-2 border-rose-500/60 pl-3 py-1 font-serif">
              "{activeSong.lyrics}"
            </p>
          )}

          {/* Interactive Equalizer Waveform Bars (Reacting with music) */}
          <div className="pt-2 flex items-center justify-center lg:justify-start gap-1.5 h-8">
            {[40, 75, 55, 90, 60, 85, 45, 95, 70, 50, 80, 65, 90, 40, 75, 60].map((h, i) => (
              <span
                key={i}
                className="w-1.5 bg-gradient-to-t from-rose-600 to-rose-400 rounded-full transition-all duration-300"
                style={{
                  height: isPlaying ? `${Math.max(12, (h * ((i % 3) + 1)) % 32)}px` : '6px',
                  opacity: isPlaying ? 0.9 : 0.35,
                }}
              />
            ))}
            <span className="ml-3 text-[11px] font-mono text-gray-400 font-bold uppercase">
              {isPlaying ? '24-Bit / 96kHz Studio FLAC' : 'Ready To Spin'}
            </span>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-center lg:justify-start gap-4 pt-3">
            <button
              onClick={togglePlay}
              className="flex items-center gap-2.5 px-7 py-3.5 bg-rose-600 hover:bg-rose-500 text-white font-bold text-sm rounded-full shadow-lg shadow-rose-600/40 transition-transform active:scale-95"
            >
              {isPlaying ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />}
              <span>{isPlaying ? 'Pause Turntable' : 'Spin Master Record'}</span>
            </button>

            <button
              onClick={() => toggleLikeSong(activeSong.id)}
              className={`p-3.5 rounded-full border transition active:scale-90 ${
                isLiked
                  ? 'bg-rose-500/20 text-rose-500 border-rose-500/40'
                  : 'bg-white/5 hover:bg-white/10 text-white border-white/10'
              }`}
              title="Add to Favorites"
            >
              <Heart size={18} fill={isLiked ? 'currentColor' : 'none'} />
            </button>
          </div>
        </div>

        {/* Right: 3D Kinetic Vinyl & Album Sleeve Showcase */}
        <div
          className="relative perspective-1000 flex items-center justify-center flex-shrink-0"
          style={{
            transform: `perspective(1000px) rotateY(${mousePos.x}deg) rotateX(${mousePos.y}deg)`,
            transition: 'transform 0.25s ease-out',
          }}
        >
          {/* Soundwave Ripple Rings emitted when music is playing */}
          {isPlaying && (
            <>
              <div className="absolute w-64 h-64 md:w-80 md:h-80 rounded-full border-2 border-rose-500/40 animate-soundwave-ripple pointer-events-none" />
              <div className="absolute w-64 h-64 md:w-80 md:h-80 rounded-full border-2 border-rose-500/30 animate-soundwave-ripple-delayed pointer-events-none" />
            </>
          )}

          {/* 3D Vinyl Disc that slides out and spins */}
          <div
            className={`relative w-56 h-56 md:w-72 md:h-72 rounded-full vinyl-grooves shadow-2xl border-4 border-[#222] flex items-center justify-center transition-all duration-700 cursor-pointer ${
              isPlaying
                ? 'translate-x-12 md:translate-x-16 rotate-12 animate-spin-slow'
                : 'translate-x-4 hover:translate-x-8'
            }`}
            onClick={togglePlay}
            title={isPlaying ? 'Click to Pause' : 'Click to Play Vinyl'}
          >
            {/* Center Label on Vinyl Disc */}
            <div className="w-20 h-20 md:w-24 md:h-24 rounded-full overflow-hidden border-2 border-white/20 shadow-inner relative flex items-center justify-center bg-black">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activeSong.cover}
                alt={activeSong.title}
                className="w-full h-full object-cover opacity-90"
              />
              <div className="absolute w-4 h-4 rounded-full bg-[#111] border border-white/40 shadow-inner z-10" />
            </div>
          </div>

          {/* 3D Embossed Album Sleeve / Jacket */}
          <div className="absolute -left-4 md:-left-8 top-1/2 -translate-y-1/2 w-48 h-48 md:w-64 md:h-64 rounded-2xl overflow-hidden shadow-2xl border border-white/20 bg-[#16161f] z-20 transition-transform duration-300 pointer-events-none">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={activeSong.cover}
              alt={activeSong.title}
              className="w-full h-full object-cover brightness-90 contrast-105"
            />
            {/* Sleeve sheen */}
            <div className="absolute inset-0 bg-gradient-to-tr from-black/80 via-transparent to-white/10" />
            <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[11px] font-bold text-white/90 drop-shadow-md">
              <span className="truncate max-w-[140px]">{activeSong.album}</span>
              <span className="px-1.5 py-0.5 rounded bg-black/60 font-mono text-[9px] text-rose-400">
                STEREO
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

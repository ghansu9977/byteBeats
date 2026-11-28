'use client';

import React, { useState } from 'react';
import { usePlayer } from '@/context/PlayerContext';
import { useMusic } from '@/context/MusicContext';
import { X, Share2, Copy, Check, Sparkles, Heart, Download, Music2, Palette } from 'lucide-react';

export default function ShareStoryModal() {
  const { isShareStoryOpen, setShareStoryOpen } = useMusic();
  const { currentSong } = usePlayer();
  const [selectedGradient, setSelectedGradient] = useState<string>('from-rose-600 via-pink-700 to-indigo-900');
  const [copied, setCopied] = useState(false);

  if (!isShareStoryOpen || !currentSong) return null;

  const gradientOptions = [
    { id: 'rose', name: 'Midnight Rose', classes: 'from-rose-600 via-pink-700 to-indigo-900' },
    { id: 'sunset', name: 'Sunset Glow', classes: 'from-amber-500 via-rose-600 to-purple-800' },
    { id: 'cyan', name: 'Cyber Neon', classes: 'from-cyan-500 via-blue-600 to-slate-900' },
    { id: 'dark', name: 'Obsidian Velvet', classes: 'from-zinc-800 via-zinc-900 to-black' },
  ];

  const shareText = `Currently vibing to "${currentSong.title}" by ${currentSong.artist} on ByteBeats ✨🎵`;

  const handleCopyShareLink = () => {
    const url = typeof window !== 'undefined' ? `${window.location.origin}/?song=${currentSong.youtubeId}` : 'https://bytebeats.app';
    if (typeof navigator !== 'undefined') {
      navigator.clipboard.writeText(`${shareText}\nListen here: ${url}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleShareNative = () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      navigator
        .share({
          title: currentSong.title,
          text: shareText,
          url: window.location.href,
        })
        .catch(() => {});
    } else {
      handleCopyShareLink();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="w-full max-w-sm bg-[#15151e] border border-white/10 rounded-3xl p-5 shadow-2xl relative">
        <button
          onClick={() => setShareStoryOpen(false)}
          className="absolute top-4 right-4 p-1.5 rounded-full bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition"
        >
          <X size={18} />
        </button>

        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-lg bg-rose-600/20 text-rose-500 flex items-center justify-center">
            <Share2 size={16} />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">Share Music Story</h3>
            <p className="text-[11px] text-gray-400">Export for WhatsApp Status & Instagram Stories</p>
          </div>
        </div>

        {/* 9:16 Ratio Aesthetic Story Card Preview */}
        <div
          id="bytebeats-story-card"
          className={`relative aspect-[4/5] rounded-2xl bg-gradient-to-br ${selectedGradient} p-5 flex flex-col justify-between shadow-2xl overflow-hidden border border-white/20`}
        >
          {/* Top Brand Watermark */}
          <div className="flex items-center justify-between z-10">
            <div className="flex items-center gap-1.5 bg-black/40 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/10">
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
              <span className="text-[10px] font-black text-white tracking-wider uppercase">
                ByteBeats Direct
              </span>
            </div>
            <Sparkles size={16} className="text-white/80" />
          </div>

          {/* Center Cover Art & Details */}
          <div className="flex flex-col items-center text-center my-auto z-10 space-y-3">
            <div className="w-32 h-32 rounded-2xl overflow-hidden shadow-2xl border-2 border-white/20 bg-black/50">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={currentSong.cover} alt={currentSong.title} className="w-full h-full object-cover" />
            </div>

            <div className="space-y-0.5 max-w-[240px]">
              <h4 className="text-base font-black text-white truncate drop-shadow-md">
                {currentSong.title}
              </h4>
              <p className="text-xs text-white/80 font-medium truncate drop-shadow-sm">
                {currentSong.artist}
              </p>
            </div>

            {currentSong.lyrics && (
              <div className="bg-black/30 backdrop-blur-md p-2 rounded-xl border border-white/10 max-w-[220px]">
                <p className="text-[10px] text-white/90 italic font-serif truncate">
                  "{currentSong.lyrics}"
                </p>
              </div>
            )}
          </div>

          {/* Bottom Card Footer */}
          <div className="flex items-center justify-between text-[10px] text-white/70 font-mono z-10 pt-2 border-t border-white/10">
            <span>{currentSong.genre || 'Trending'}</span>
            <span>bytebeats.app</span>
          </div>

          {/* Background Ambient Blur */}
          <div className="absolute inset-0 bg-black/10 backdrop-blur-[2px]" />
        </div>

        {/* Gradient Style Selector */}
        <div className="mt-4 flex items-center justify-center gap-2">
          {gradientOptions.map((g) => (
            <button
              key={g.id}
              onClick={() => setSelectedGradient(g.classes)}
              className={`w-7 h-7 rounded-full bg-gradient-to-tr ${g.classes} border-2 transition-transform ${
                selectedGradient === g.classes ? 'scale-110 border-white' : 'border-transparent opacity-70 hover:opacity-100'
              }`}
              title={g.name}
            />
          ))}
        </div>

        {/* Action Buttons */}
        <div className="mt-4 flex gap-2">
          <button
            onClick={handleShareNative}
            className="flex-1 py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-rose-600/30 flex items-center justify-center gap-2 transition active:scale-95"
          >
            <Share2 size={15} />
            <span>Share to Story</span>
          </button>

          <button
            onClick={handleCopyShareLink}
            className="px-3.5 py-2.5 bg-white/10 hover:bg-white/15 text-white font-semibold text-xs rounded-xl border border-white/10 flex items-center justify-center gap-1.5 transition active:scale-95"
            title="Copy Shareable Text & Link"
          >
            {copied ? <Check size={15} className="text-emerald-400" /> : <Copy size={15} />}
          </button>
        </div>
      </div>
    </div>
  );
}

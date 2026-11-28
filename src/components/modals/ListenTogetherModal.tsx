'use client';

import React, { useState, useEffect } from 'react';
import { usePlayer } from '@/context/PlayerContext';
import { useMusic } from '@/context/MusicContext';
import { X, Users, Copy, Check, Share2, Sparkles, Radio, MessageCircle, Send, Play, Pause } from 'lucide-react';

export default function ListenTogetherModal() {
  const { isListenTogetherOpen, setListenTogetherOpen, userProfile } = useMusic();
  const { currentSong, isPlaying, togglePlay } = usePlayer();

  const [roomId, setRoomId] = useState<string>('BEAT-8942');
  const [copied, setCopied] = useState<boolean>(false);
  const [syncedCount, setSyncedCount] = useState<number>(3);
  const [reactionToast, setReactionToast] = useState<string | null>(null);

  useEffect(() => {
    if (isListenTogetherOpen && !roomId) {
      const code = 'BEAT-' + Math.floor(1000 + Math.random() * 9000);
      setRoomId(code);
    }
  }, [isListenTogetherOpen, roomId]);

  if (!isListenTogetherOpen || !currentSong) return null;

  const roomLink = typeof window !== 'undefined' ? `${window.location.origin}/?room=${roomId}` : `https://bytebeats.app/?room=${roomId}`;

  const handleCopyLink = () => {
    if (typeof navigator !== 'undefined') {
      navigator.clipboard.writeText(roomLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleWhatsAppShare = () => {
    const text = encodeURIComponent(
      `🎧 Come vibe with me on ByteBeats! We are listening to "${currentSong.title}" by ${currentSong.artist} in real-time.\nJoin our Party Room here: ${roomLink}`
    );
    window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank');
  };

  const handleSendReaction = (emoji: string) => {
    setReactionToast(emoji);
    setTimeout(() => setReactionToast(null), 1800);
  };

  const activeAvatars = [
    userProfile.avatar,
    'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80',
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="w-full max-w-md bg-[#161620] border border-white/10 rounded-3xl p-6 shadow-2xl relative overflow-hidden">
        {/* Ambient Top Glow */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-rose-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Reaction Floating Animation */}
        {reactionToast && (
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-6xl pointer-events-none animate-bounce z-50">
            {reactionToast}
          </div>
        )}

        {/* Close Button */}
        <button
          onClick={() => setListenTogetherOpen(false)}
          className="absolute top-5 right-5 p-1.5 rounded-full bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition"
        >
          <X size={18} />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-rose-600 to-rose-400 text-white flex items-center justify-center shadow-lg shadow-rose-600/30">
            <Radio size={20} className="animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h3 className="text-base font-black text-white">Party Room (Listen Together)</h3>
              <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                LIVE SYNC
              </span>
            </div>
            <p className="text-xs text-gray-400">Stream the same track simultaneously with your friends</p>
          </div>
        </div>

        {/* Current Shared Playing Track Card */}
        <div className="p-3.5 bg-black/40 border border-white/5 rounded-2xl flex items-center gap-3 mb-5">
          <div className="relative w-12 h-12 rounded-xl overflow-hidden flex-shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={currentSong.cover} alt={currentSong.title} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
            </div>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-bold text-white truncate">{currentSong.title}</p>
            <p className="text-[11px] text-gray-400 truncate">{currentSong.artist}</p>
          </div>
          <button
            onClick={togglePlay}
            className="w-8 h-8 rounded-full bg-rose-600 text-white flex items-center justify-center shadow-md shadow-rose-600/30 hover:scale-105 active:scale-95 transition"
          >
            {isPlaying ? <Pause size={14} fill="currentColor" /> : <Play size={14} fill="currentColor" className="ml-0.5" />}
          </button>
        </div>

        {/* Active Listeners in Room */}
        <div className="space-y-2 mb-5">
          <div className="flex items-center justify-between text-xs text-gray-400 font-medium">
            <span>Listening in Room ({syncedCount})</span>
            <span className="text-rose-400 font-bold">Room #{roomId}</span>
          </div>

          <div className="flex items-center gap-2 p-3 bg-white/5 border border-white/5 rounded-2xl">
            <div className="flex -space-x-2 overflow-hidden">
              {activeAvatars.map((src, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={i}
                  src={src}
                  alt="participant"
                  className="inline-block w-8 h-8 rounded-full ring-2 ring-[#161620] object-cover"
                />
              ))}
            </div>
            <p className="text-xs text-gray-300 ml-2 font-medium">
              You + 2 friends are listening in sync
            </p>
          </div>
        </div>

        {/* Quick Reactions Bar */}
        <div className="space-y-1.5 mb-5">
          <span className="text-[11px] text-gray-400 font-semibold uppercase tracking-wider">
            Live Vibe Reactions
          </span>
          <div className="flex items-center justify-between gap-1.5">
            {['🔥', '❤️', '💃', '✨', '⚡', '😭'].map((emoji) => (
              <button
                key={emoji}
                onClick={() => handleSendReaction(emoji)}
                className="flex-1 py-1.5 rounded-xl bg-white/5 hover:bg-rose-500/20 hover:scale-110 active:scale-95 text-lg transition border border-white/5"
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>

        {/* Invite & Share Buttons */}
        <div className="space-y-2.5">
          <button
            onClick={handleWhatsAppShare}
            className="w-full py-2.5 px-4 bg-[#25D366] hover:bg-[#20ba59] text-black font-bold text-xs rounded-xl shadow-lg shadow-[#25D366]/20 flex items-center justify-center gap-2 transition active:scale-95"
          >
            <MessageCircle size={16} fill="black" />
            <span>Invite Friends on WhatsApp</span>
          </button>

          <button
            onClick={handleCopyLink}
            className="w-full py-2.5 px-4 bg-white/10 hover:bg-white/15 text-white font-semibold text-xs rounded-xl border border-white/10 flex items-center justify-center gap-2 transition active:scale-95"
          >
            {copied ? <Check size={16} className="text-emerald-400" /> : <Copy size={16} />}
            <span>{copied ? 'Party Link Copied!' : 'Copy Room Invite Link'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

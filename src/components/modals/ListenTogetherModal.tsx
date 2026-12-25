'use client';

import React, { useState, useEffect, useRef } from 'react';
import { usePlayer } from '@/context/PlayerContext';
import { useMusic } from '@/context/MusicContext';
import { X, Copy, Check, Radio, MessageCircle, Play, Pause, LogOut, AlertCircle } from 'lucide-react';

export default function ListenTogetherModal() {
  const {
    isListenTogetherOpen,
    setListenTogetherOpen,
    userProfile,
    joinedRoomId,
    roomError,
    joinRoom,
    leaveRoom,
  } = useMusic();
  const { currentSong, isPlaying, togglePlay } = usePlayer();

  const [hostRoomId, setHostRoomId] = useState<string>('BEAT-8942');
  const [copied, setCopied] = useState<boolean>(false);
  const [reactionToast, setReactionToast] = useState<string | null>(null);
  const [roomInput, setRoomInput] = useState<string>('');
  const dialogRef = useRef<HTMLDivElement>(null);

  const activeRoomId = joinedRoomId || hostRoomId;

  useEffect(() => {
    if (isListenTogetherOpen && !hostRoomId) {
      const code = 'BEAT-' + Math.floor(1000 + Math.random() * 9000);
      setHostRoomId(code);
    }
  }, [isListenTogetherOpen, hostRoomId]);

  useEffect(() => {
    if (!isListenTogetherOpen) return;
    const prevFocus = document.activeElement as HTMLElement | null;
    dialogRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setListenTogetherOpen(false);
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
  }, [isListenTogetherOpen, setListenTogetherOpen]);

  if (!isListenTogetherOpen || !currentSong) return null;

  const roomLink =
    typeof window !== 'undefined'
      ? `${window.location.origin}/?room=${activeRoomId}`
      : `https://bytebeats.app/?room=${activeRoomId}`;

  const handleCopyLink = () => {
    if (typeof navigator !== 'undefined') {
      navigator.clipboard.writeText(roomLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleWhatsAppShare = () => {
    const text = encodeURIComponent(
      `🎧 Come vibe with me on ByteBeats! We are listening to "${currentSong.title}" by ${currentSong.artist}.\nJoin our Party Room here: ${roomLink}`
    );
    window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank');
  };

  const handleSendReaction = (emoji: string) => {
    setReactionToast(emoji);
    setTimeout(() => setReactionToast(null), 1800);
  };

  const handleJoinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!roomInput.trim()) return;
    joinRoom(roomInput);
    setRoomInput('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in"
      onClick={() => setListenTogetherOpen(false)}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="party-room-modal-title"
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-[#161620] border border-white/10 rounded-3xl p-6 shadow-2xl relative overflow-hidden focus:outline-none"
      >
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
          aria-label="Close Party Room dialog"
          className="absolute top-5 right-5 p-1.5 rounded-full bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition"
        >
          <X size={18} />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-4 pr-8">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-rose-600 to-rose-400 text-white flex items-center justify-center shadow-lg shadow-rose-600/30 flex-shrink-0">
            <Radio size={20} className="animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-1.5 flex-wrap">
              <h3 id="party-room-modal-title" className="text-base font-black text-white">
                Party Room (Listen Together)
              </h3>
              <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/30">
                LOCAL DEMO
              </span>
            </div>
            <p className="text-xs text-gray-400">
              Share a room invite link (local session preview — multi-user live sync requires backend)
            </p>
          </div>
        </div>

        {/* Joined / Error Room Banner */}
        {roomError && (
          <div
            role="alert"
            className="mb-4 p-3 rounded-2xl bg-red-500/15 border border-red-500/30 text-xs text-red-200 flex items-start gap-2"
          >
            <AlertCircle size={16} className="text-red-400 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-semibold">Room join unsupported / invalid</p>
              <p className="text-[11px] text-red-300/90 mt-0.5">{roomError}</p>
            </div>
          </div>
        )}

        {joinedRoomId && !roomError && (
          <div
            role="status"
            className="mb-4 p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-200 flex items-center justify-between gap-2"
          >
            <div>
              <p className="font-bold text-emerald-300">Joined Room #{joinedRoomId}</p>
              <p className="text-[11px] text-emerald-200/80">
                Local preview active — remote peer sync is not connected in guest mode.
              </p>
            </div>
            <button
              onClick={leaveRoom}
              aria-label={`Leave room ${joinedRoomId}`}
              className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-[11px] font-semibold flex items-center gap-1 flex-shrink-0 transition"
            >
              <LogOut size={12} />
              <span>Leave</span>
            </button>
          </div>
        )}

        {/* Current Shared Playing Track Card */}
        <div className="p-3.5 bg-black/40 border border-white/5 rounded-2xl flex items-center gap-3 mb-4">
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
            aria-label={isPlaying ? `Pause ${currentSong.title}` : `Play ${currentSong.title}`}
            className="w-8 h-8 rounded-full bg-rose-600 text-white flex items-center justify-center shadow-md shadow-rose-600/30 hover:scale-105 active:scale-95 transition"
          >
            {isPlaying ? <Pause size={14} fill="currentColor" /> : <Play size={14} fill="currentColor" className="ml-0.5" />}
          </button>
        </div>

        {/* Active Listeners in Room */}
        <div className="space-y-2 mb-4">
          <div className="flex items-center justify-between text-xs text-gray-400 font-medium">
            <span>Listening in Room (1)</span>
            <span className="text-rose-400 font-bold">Room #{activeRoomId}</span>
          </div>

          <div className="flex items-center gap-2.5 p-3 bg-white/5 border border-white/5 rounded-2xl">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={userProfile.avatar}
              alt={userProfile.name}
              className="inline-block w-8 h-8 rounded-full ring-2 ring-rose-500/40 object-cover"
            />
            <div className="min-w-0">
              <p className="text-xs text-gray-200 font-semibold truncate">{userProfile.name} (You)</p>
              <p className="text-[11px] text-gray-400">
                {joinedRoomId ? 'Connected to local room session' : 'Hosting local room'}
              </p>
            </div>
          </div>
        </div>

        {/* Join another room by code */}
        <form onSubmit={handleJoinSubmit} className="flex items-center gap-2 mb-4">
          <input
            type="text"
            value={roomInput}
            onChange={(e) => setRoomInput(e.target.value)}
            placeholder="Enter room code (e.g. BEAT-8942)"
            aria-label="Room code"
            className="flex-1 bg-black/40 border border-white/10 focus:border-rose-500 rounded-xl px-3 py-2 text-xs text-white placeholder-gray-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={!roomInput.trim()}
            className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 disabled:opacity-50 text-white text-xs font-semibold transition"
          >
            Join
          </button>
        </form>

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
                aria-label={`Send ${emoji} reaction`}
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

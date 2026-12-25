'use client';

import React, { useEffect, useRef } from 'react';
import { useMusic } from '@/context/MusicContext';
import { X, Plus, Check, ListMusic } from 'lucide-react';

export default function AddToPlaylistModal() {
  const {
    addToPlaylistSong,
    setAddToPlaylistSong,
    playlists,
    addSongToPlaylist,
    removeSongFromPlaylist,
    setCreatePlaylistOpen,
  } = useMusic();

  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!addToPlaylistSong) return;
    const prevFocus = document.activeElement as HTMLElement | null;
    dialogRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setAddToPlaylistSong(null);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      prevFocus?.focus?.();
    };
  }, [addToPlaylistSong, setAddToPlaylistSong]);

  if (!addToPlaylistSong) return null;

  const editablePlaylists = playlists.filter((p) => !p.youtubePlaylistId);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fade-in"
      onClick={() => setAddToPlaylistSong(null)}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-to-playlist-title"
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-[#16161d] border border-white/10 rounded-2xl p-6 shadow-2xl relative focus:outline-none"
      >
        <button
          onClick={() => setAddToPlaylistSong(null)}
          aria-label="Close Add to Playlist dialog"
          className="absolute top-4 right-4 text-gray-400 hover:text-white p-1 rounded-lg transition"
        >
          <X size={20} />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="w-9 h-9 rounded-xl bg-rose-500/20 text-rose-500 flex items-center justify-center">
            <ListMusic size={18} />
          </div>
          <div className="min-w-0 pr-6">
            <h3 id="add-to-playlist-title" className="text-base font-bold text-white">
              Add to Playlist
            </h3>
            <p className="text-xs text-gray-400 truncate">
              {addToPlaylistSong.title} • {addToPlaylistSong.artist}
            </p>
          </div>
        </div>

        <div className="max-h-64 overflow-y-auto custom-scrollbar space-y-1.5 pr-1">
          {editablePlaylists.map((pl) => {
            const isAlreadyIn = pl.songs.some(
              (s) => s.id === addToPlaylistSong.id || s.youtubeId === addToPlaylistSong.youtubeId
            );
            return (
              <button
                key={pl.id}
                onClick={() => {
                  if (isAlreadyIn) {
                    removeSongFromPlaylist(pl.id, addToPlaylistSong.id);
                  } else {
                    addSongToPlaylist(pl.id, addToPlaylistSong);
                  }
                }}
                aria-pressed={isAlreadyIn}
                className={`w-full flex items-center justify-between gap-3 p-2.5 rounded-xl border text-left transition ${
                  isAlreadyIn
                    ? 'bg-rose-500/15 border-rose-500/40 text-white'
                    : 'bg-[#101015] hover:bg-white/5 border-white/5 text-gray-200'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={pl.cover}
                    alt={pl.title}
                    className="w-10 h-10 rounded-lg object-cover flex-shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold truncate">{pl.title}</p>
                    <p className="text-[11px] text-gray-400 font-mono">
                      {pl.songs.length} {pl.songs.length === 1 ? 'track' : 'tracks'}
                    </p>
                  </div>
                </div>
                <span
                  className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${
                    isAlreadyIn ? 'bg-rose-600 text-white' : 'bg-white/10 text-gray-400'
                  }`}
                >
                  {isAlreadyIn ? <Check size={14} /> : <Plus size={14} />}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              setAddToPlaylistSong(null);
              setCreatePlaylistOpen(true);
            }}
            className="flex items-center gap-1.5 text-xs font-semibold text-rose-400 hover:text-rose-300 transition"
          >
            <Plus size={14} />
            <span>New Playlist</span>
          </button>
          <button
            type="button"
            onClick={() => setAddToPlaylistSong(null)}
            className="px-4 py-2 text-xs font-semibold text-white bg-white/10 hover:bg-white/15 rounded-xl transition"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

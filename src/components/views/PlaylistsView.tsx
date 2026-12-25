'use client';

import React, { useState } from 'react';
import { useMusic } from '@/context/MusicContext';
import { usePlayer } from '@/context/PlayerContext';
import { Plus, Play, Music, Trash2, Video } from 'lucide-react';

export default function PlaylistsView() {
  const { playlists, setCreatePlaylistOpen, setSelectedPlaylistId, setCurrentView, deletePlaylist } = useMusic();
  const { playSong, playDirectYouTubePlaylist } = usePlayer();
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const handlePlayPlaylist = (e: React.MouseEvent, pl: any) => {
    e.stopPropagation();
    if (pl.youtubePlaylistId) {
      playDirectYouTubePlaylist(pl.youtubePlaylistId, pl.title);
      return;
    }
    if (pl.songs.length > 0) {
      playSong(pl.songs[0], pl.songs);
    }
  };

  return (
    <div className="p-6 md:p-8 space-y-6 pb-56 animate-fade-in">
      {/* 06 Playlists Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl md:text-3xl font-black text-white tracking-tight">Your Playlists</h2>
          <p className="text-xs text-gray-400 mt-1">Curated mixes & your custom music collections</p>
        </div>

        <button
          onClick={() => setCreatePlaylistOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold rounded-full shadow-lg shadow-rose-600/30 transition active:scale-95"
        >
          <Plus size={16} />
          <span>Create Playlist</span>
        </button>
      </div>

      {/* Grid of Playlists (Matching 06 Playlists screenshot) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {playlists.map((pl) => (
          <div
            key={pl.id}
            onClick={() => {
              setSelectedPlaylistId(pl.id);
              setCurrentView('playlist-detail');
            }}
            className="group bg-[#16161d] hover:bg-[#1e1e27] border border-white/5 hover:border-white/10 p-3 rounded-2xl transition duration-300 flex flex-col cursor-pointer relative shadow-md"
          >
            <div className="relative aspect-square rounded-xl overflow-hidden mb-3 bg-[#242430]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={pl.cover}
                alt={pl.title}
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />

              {/* Play Overlay Button */}
              {(pl.songs.length > 0 || pl.youtubePlaylistId) && (
                <button
                  onClick={(e) => handlePlayPlaylist(e, pl)}
                  className="absolute bottom-2.5 right-2.5 w-10 h-10 rounded-full bg-rose-600 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition shadow-lg shadow-rose-600/40 hover:scale-105 active:scale-95"
                  title="Play Playlist"
                >
                  <Play size={16} fill="currentColor" className="ml-0.5" />
                </button>
              )}

              {/* YouTube Live Badge */}
              {pl.youtubePlaylistId && (
                <div className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full bg-red-600/90 text-white text-[9px] font-bold uppercase tracking-wider flex items-center gap-1 shadow-md backdrop-blur-sm">
                  <Video size={10} />
                  <span>YT Live</span>
                </div>
              )}

              {/* Delete button if user created */}
              {pl.isUserCreated && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setConfirmDeleteId(pl.id);
                  }}
                  aria-label={`Delete playlist ${pl.title}`}
                  className="absolute top-2.5 right-2.5 p-1.5 rounded-full bg-black/60 text-gray-300 hover:text-red-400 opacity-0 group-hover:opacity-100 focus:opacity-100 transition"
                  title="Delete playlist"
                >
                  <Trash2 size={13} />
                </button>
              )}
            </div>

            {confirmDeleteId === pl.id && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="mb-2 p-2 rounded-xl bg-red-500/15 border border-red-500/30 flex items-center justify-between gap-2"
              >
                <span className="text-[11px] text-red-200 font-medium">Delete?</span>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setConfirmDeleteId(null)}
                    className="px-2 py-0.5 text-[10px] rounded-md bg-white/10 text-gray-200 hover:bg-white/20"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => {
                      deletePlaylist(pl.id);
                      setConfirmDeleteId(null);
                    }}
                    className="px-2 py-0.5 text-[10px] rounded-md bg-red-600 text-white font-semibold hover:bg-red-500"
                  >
                    Delete
                  </button>
                </div>
              </div>
            )}

            <h4 className="text-xs font-bold text-white truncate group-hover:text-rose-400 transition">
              {pl.title}
            </h4>
            <p className="text-[11px] text-gray-400 line-clamp-2 mt-1 leading-snug">
              {pl.description}
            </p>
            <p className="text-[10px] text-rose-400/90 font-mono mt-1">
              {pl.songs.length} {pl.songs.length === 1 ? 'track' : 'tracks'}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

'use client';

import React from 'react';
import { useMusic } from '@/context/MusicContext';
import { usePlayer } from '@/context/PlayerContext';
import { CURATED_SONGS } from '@/data/mockData';
import { Heart, Play, Clock, Sparkles, ListPlus } from 'lucide-react';

export default function LikedSongsView() {
  const { likedSongs, toggleLikeSong, isSongLiked, setAddToPlaylistSong } = useMusic();
  const { playSong, currentSong, isPlaying } = usePlayer();

  const handlePlayAll = () => {
    if (likedSongs.length > 0) {
      playSong(likedSongs[0], likedSongs);
    }
  };

  return (
    <div className="p-6 md:p-8 space-y-6 pb-56">
      {/* 09 Liked Songs Header (Matching 09 screenshot) */}
      <div className="flex flex-col md:flex-row items-center md:items-end gap-6 bg-gradient-to-br from-rose-950/60 via-[#201319] to-transparent p-6 md:p-8 rounded-3xl border border-white/5 shadow-2xl">
        <div className="w-36 h-36 md:w-44 md:h-44 rounded-2xl bg-gradient-to-br from-rose-600 to-pink-600 flex items-center justify-center shadow-2xl flex-shrink-0 shadow-rose-600/30">
          <Heart size={64} fill="white" className="text-white drop-shadow-md" />
        </div>

        <div className="flex-1 text-center md:text-left space-y-2">
          <span className="text-xs font-semibold text-rose-400 uppercase tracking-widest">
            Personal Collection
          </span>
          <h2 className="text-3xl md:text-5xl font-black text-white tracking-tight">Liked Songs</h2>
          <p className="text-xs md:text-sm text-gray-300">
            {likedSongs.length} {likedSongs.length === 1 ? 'song' : 'songs'} saved in your library
          </p>

          <div className="pt-2 flex items-center justify-center md:justify-start gap-4">
            <button
              onClick={handlePlayAll}
              disabled={likedSongs.length === 0}
              className="flex items-center gap-2 px-6 py-2.5 bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white font-semibold text-xs rounded-full shadow-lg shadow-rose-600/30 transition-transform active:scale-95"
            >
              <Play size={16} fill="currentColor" />
              <span>Play All</span>
            </button>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-[#141419] border border-white/5 rounded-2xl overflow-hidden shadow-xl">
        <div className="grid grid-cols-12 px-5 py-3 border-b border-white/5 text-[11px] font-bold text-gray-400 uppercase tracking-wider">
          <div className="col-span-1">#</div>
          <div className="col-span-7 md:col-span-6">Title</div>
          <div className="hidden md:block md:col-span-3">Artist</div>
          <div className="col-span-4 md:col-span-2 text-right flex items-center justify-end gap-1">
            <Clock size={14} />
          </div>
        </div>

        {likedSongs.length === 0 ? (
          <div className="p-10 text-center text-gray-500 flex flex-col items-center justify-center">
            <Heart size={36} className="mb-2 opacity-30 text-rose-500" />
            <p className="text-sm font-medium">No liked songs yet</p>
            <p className="text-xs text-gray-600 mt-1">Tap the heart icon on any song to add it here!</p>
          </div>
        ) : (
          <div className="divide-y divide-white/5">
            {likedSongs.map((song, idx) => {
              const isPlayingThis = currentSong?.id === song.id && isPlaying;
              const isLiked = isSongLiked(song.id);

              return (
                <div
                  key={song.id}
                  onClick={() => playSong(song, likedSongs)}
                  className={`group grid grid-cols-12 items-center px-5 py-3 hover:bg-white/5 cursor-pointer transition ${
                    isPlayingThis ? 'bg-rose-500/10' : ''
                  }`}
                >
                  <div className="col-span-1 text-xs text-gray-500 font-mono">
                    {isPlayingThis ? (
                      <div className="flex items-center gap-0.5">
                        <span className="w-1 bg-rose-500 rounded-full animate-eq-1" />
                        <span className="w-1 bg-rose-500 rounded-full animate-eq-2" />
                        <span className="w-1 bg-rose-500 rounded-full animate-eq-3" />
                      </div>
                    ) : (
                      <span>{idx + 1}</span>
                    )}
                  </div>

                  <div className="col-span-7 md:col-span-6 flex items-center gap-3 min-w-0 pr-2">
                    <div className="relative w-10 h-10 rounded-lg overflow-hidden flex-shrink-0 bg-[#23232c]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={song.cover} alt={song.title} className="w-full h-full object-cover" />
                    </div>
                    <div className="min-w-0">
                      <p className={`text-sm font-semibold truncate ${isPlayingThis ? 'text-rose-400' : 'text-white'}`}>
                        {song.title}
                      </p>
                      <p className="text-xs text-gray-400 truncate md:hidden">{song.artist}</p>
                    </div>
                  </div>

                  <div className="hidden md:block md:col-span-3 text-xs text-gray-300 truncate">
                    {song.artist}
                  </div>

                  <div className="col-span-4 md:col-span-2 flex items-center justify-end gap-2">
                    <span className="text-xs text-gray-400 font-mono">{song.durationFormatted}</span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setAddToPlaylistSong(song);
                      }}
                      aria-label={`Add ${song.title} to playlist`}
                      className="p-1.5 text-gray-400 hover:text-white transition"
                      title="Add to playlist"
                    >
                      <ListPlus size={15} />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleLikeSong(song.id);
                      }}
                      aria-label={`Remove ${song.title} from Liked`}
                      className="p-1.5 text-rose-500 hover:text-rose-400 transition"
                      title="Remove from Liked"
                    >
                      <Heart size={15} fill="currentColor" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

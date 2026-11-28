'use client';

import React from 'react';
import { useMusic } from '@/context/MusicContext';
import { usePlayer } from '@/context/PlayerContext';
import { Play, Heart, Trash2, ArrowLeft, Clock, Music } from 'lucide-react';

export default function PlaylistDetailView() {
  const {
    selectedPlaylistId,
    playlists,
    setCurrentView,
    removeSongFromPlaylist,
    isSongLiked,
    toggleLikeSong,
  } = useMusic();
  const { playSong, playDirectYouTubePlaylist, currentSong, isPlaying } = usePlayer();

  const playlist = playlists.find((p) => p.id === selectedPlaylistId);

  if (!playlist) {
    return (
      <div className="p-8 text-center text-gray-400">
        <p>Playlist not found.</p>
        <button
          onClick={() => setCurrentView('playlists')}
          className="mt-4 px-4 py-2 bg-rose-600 text-white rounded-xl text-xs font-semibold"
        >
          Back to Playlists
        </button>
      </div>
    );
  }

  const handlePlayAll = () => {
    if (playlist.youtubePlaylistId) {
      playDirectYouTubePlaylist(playlist.youtubePlaylistId, playlist.title);
      return;
    }
    if (playlist.songs.length > 0) {
      playSong(playlist.songs[0], playlist.songs);
    }
  };

  return (
    <div className="p-6 md:p-8 space-y-6 pb-56">
      {/* Back button */}
      <button
        onClick={() => setCurrentView('playlists')}
        className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-white transition"
      >
        <ArrowLeft size={16} />
        <span>Back to Playlists</span>
      </button>

      {/* Hero Header */}
      <div className="flex flex-col md:flex-row items-center md:items-end gap-6 bg-gradient-to-b from-rose-950/30 to-transparent p-6 rounded-3xl border border-white/5">
        <div className="w-40 h-40 md:w-48 md:h-48 rounded-2xl overflow-hidden shadow-2xl flex-shrink-0 border border-white/10 bg-[#242430]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={playlist.cover} alt={playlist.title} className="w-full h-full object-cover" />
        </div>

        <div className="flex-1 text-center md:text-left space-y-2">
          <div className="flex items-center justify-center md:justify-start gap-2">
            <span className="text-xs font-semibold text-rose-500 uppercase tracking-widest">Playlist</span>
            {playlist.youtubePlaylistId && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-600/20 text-red-400 border border-red-500/30 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping" />
                <span>YouTube Live Stream</span>
              </span>
            )}
          </div>
          <h2 className="text-3xl md:text-4xl font-black text-white tracking-tight">{playlist.title}</h2>
          <p className="text-xs text-gray-300">{playlist.description}</p>
          <p className="text-xs text-gray-500 font-mono">
            {playlist.youtubePlaylistId
              ? `${playlist.songs.length > 0 ? playlist.songs.length + ' featured songs • ' : ''}Continuous YouTube Autoplay`
              : `${playlist.songs.length} ${playlist.songs.length === 1 ? 'song' : 'songs'}`}
          </p>

          <div className="pt-2 flex items-center justify-center md:justify-start gap-3">
            <button
              onClick={handlePlayAll}
              disabled={playlist.songs.length === 0 && !playlist.youtubePlaylistId}
              className="flex items-center gap-2 px-6 py-2.5 bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white font-semibold text-xs rounded-full shadow-lg shadow-rose-600/30 transition-transform active:scale-95"
            >
              <Play size={15} fill="currentColor" />
              <span>{playlist.youtubePlaylistId ? 'Stream YouTube Playlist' : 'Play All'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Songs Table */}
      <div className="bg-[#141419] border border-white/5 rounded-2xl overflow-hidden shadow-xl">
        <div className="grid grid-cols-12 px-5 py-3 border-b border-white/5 text-[11px] font-bold text-gray-400 uppercase tracking-wider">
          <div className="col-span-1">#</div>
          <div className="col-span-7 md:col-span-6">Title</div>
          <div className="hidden md:block md:col-span-3">Artist</div>
          <div className="col-span-4 md:col-span-2 text-right flex items-center justify-end gap-1">
            <Clock size={14} />
          </div>
        </div>

        {playlist.songs.length === 0 ? (
          playlist.youtubePlaylistId ? (
            <div className="p-8 text-center text-gray-400 flex flex-col items-center justify-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-red-600/20 text-red-400 flex items-center justify-center">
                <Play size={24} fill="currentColor" className="ml-0.5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">Continuous YouTube Streaming Playlist</p>
                <p className="text-xs text-gray-400 mt-1 max-w-md mx-auto">
                  This YouTube playlist streams seamlessly with automatic continuous autoplay directly via the YouTube engine.
                </p>
              </div>
              <button
                onClick={handlePlayAll}
                className="mt-2 flex items-center gap-2 px-5 py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs rounded-full shadow-lg shadow-rose-600/30 transition-transform active:scale-95"
              >
                <Play size={14} fill="currentColor" />
                <span>Start Streaming Playlist Now</span>
              </button>
            </div>
          ) : (
            <div className="p-8 text-center text-gray-500 flex flex-col items-center justify-center">
              <Music size={32} className="mb-2 opacity-30" />
              <p className="text-sm">This playlist has no songs yet.</p>
              <p className="text-xs text-gray-600 mt-1">Browse trending songs or search to add music!</p>
            </div>
          )
        ) : (
          <div className="divide-y divide-white/5">
            {playlist.songs.map((song, idx) => {
              const isPlayingThis = currentSong?.id === song.id && isPlaying;
              const isLiked = isSongLiked(song.id);

              return (
                <div
                  key={`${song.id}-${idx}`}
                  onClick={() => playSong(song, playlist.songs)}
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
                        toggleLikeSong(song.id, song);
                      }}
                      className={`p-1.5 transition ${isLiked ? 'text-rose-500' : 'text-gray-500 opacity-0 group-hover:opacity-100 hover:text-white'}`}
                    >
                      <Heart size={14} fill={isLiked ? 'currentColor' : 'none'} />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        removeSongFromPlaylist(playlist.id, song.id);
                      }}
                      className="p-1.5 text-gray-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition"
                      title="Remove from playlist"
                    >
                      <Trash2 size={14} />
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

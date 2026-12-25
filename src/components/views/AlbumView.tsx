'use client';

import React from 'react';
import { usePlayer } from '@/context/PlayerContext';
import { useMusic } from '@/context/MusicContext';
import { CURATED_SONGS } from '@/data/mockData';
import { Play, Heart, Clock, Disc3, ListPlus } from 'lucide-react';

export default function AlbumView() {
  const { playSong, currentSong, isPlaying } = usePlayer();
  const { isSongLiked, toggleLikeSong, setAddToPlaylistSong, selectedAlbum } = useMusic();

  const activeSong = React.useMemo(() => {
    if (selectedAlbum) {
      const match = CURATED_SONGS.find(
        (s) => s.album.toLowerCase() === selectedAlbum.toLowerCase()
      );
      if (match) return match;
    }
    return currentSong || CURATED_SONGS[0];
  }, [selectedAlbum, currentSong]);

  const targetAlbumName = selectedAlbum || activeSong.album;

  const albumSongs = React.useMemo(() => {
    const matchingAlbum = CURATED_SONGS.filter(
      (s) => s.album.toLowerCase() === targetAlbumName.toLowerCase()
    );
    const list = matchingAlbum.length > 0 ? matchingAlbum : [activeSong];
    const seen = new Set<string>();
    return list.filter((s) => {
      const key = s.youtubeId || `${s.title.toLowerCase()}::${s.album.toLowerCase()}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [targetAlbumName, activeSong]);

  const handlePlayAll = () => {
    if (albumSongs.length > 0) {
      playSong(albumSongs[0], albumSongs);
    }
  };

  return (
    <div className="p-6 md:p-8 space-y-8 pb-56">
      {/* 04 Song / Album Details Header */}
      <div className="flex flex-col md:flex-row items-center md:items-end gap-6 bg-gradient-to-b from-rose-950/40 to-transparent p-6 rounded-3xl border border-white/5">
        <div className="relative w-48 h-48 md:w-56 md:h-56 rounded-2xl overflow-hidden shadow-2xl flex-shrink-0 border border-white/10">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={activeSong.cover} alt={activeSong.album} className="w-full h-full object-cover" />
        </div>

        <div className="flex-1 text-center md:text-left space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-gray-300 text-xs font-semibold uppercase">
            <Disc3 size={14} className="text-rose-500" />
            <span>Album Release</span>
          </div>

          <h2 className="text-3xl md:text-5xl font-black text-white tracking-tight">
            {targetAlbumName || 'Featured Album'}
          </h2>

          <p className="text-sm md:text-base text-gray-300">
            {activeSong.artist} • <span className="text-gray-400">{activeSong.releaseYear || 2024}</span> •{' '}
            <span className="text-gray-400">{albumSongs.length} Songs</span>
          </p>

          <div className="pt-3 flex items-center justify-center md:justify-start gap-4">
            <button
              onClick={handlePlayAll}
              className="flex items-center gap-2 px-6 py-3 bg-rose-600 hover:bg-rose-500 text-white font-semibold text-sm rounded-full shadow-lg shadow-rose-600/30 transition-transform active:scale-95"
            >
              <Play size={18} fill="currentColor" />
              <span>Play All</span>
            </button>
            <button
              onClick={() => toggleLikeSong(activeSong.id, activeSong)}
              aria-label={isSongLiked(activeSong.id) ? `Unlike ${activeSong.title}` : `Like ${activeSong.title}`}
              aria-pressed={isSongLiked(activeSong.id)}
              className={`p-3 rounded-full border border-white/10 transition ${
                isSongLiked(activeSong.id) ? 'text-rose-500 bg-rose-500/10 border-rose-500/30' : 'text-gray-400 hover:text-white'
              }`}
            >
              <Heart size={18} fill={isSongLiked(activeSong.id) ? 'currentColor' : 'none'} />
            </button>
          </div>
        </div>
      </div>

      {/* Album Tracklist Table */}
      <div className="bg-[#141419] border border-white/5 rounded-2xl overflow-hidden">
        <div className="grid grid-cols-12 px-5 py-3 border-b border-white/5 text-[11px] font-bold text-gray-400 uppercase tracking-wider">
          <div className="col-span-1">#</div>
          <div className="col-span-8 md:col-span-7">Title</div>
          <div className="hidden md:block md:col-span-3">Artist</div>
          <div className="col-span-3 md:col-span-1 text-right flex items-center justify-end">
            <Clock size={14} />
          </div>
        </div>

        <div className="divide-y divide-white/5">
          {albumSongs.map((song, idx) => {
            const isPlayingThis = currentSong?.id === song.id && isPlaying;
            const isLiked = isSongLiked(song.id);

            return (
              <div
                key={song.id}
                onClick={() => playSong(song, albumSongs)}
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

                <div className="col-span-8 md:col-span-7 pr-2 min-w-0">
                  <p className={`text-sm font-semibold truncate ${isPlayingThis ? 'text-rose-400' : 'text-white'}`}>
                    {song.title}
                  </p>
                  <p className="text-xs text-gray-400 truncate md:hidden">{song.artist}</p>
                </div>

                <div className="hidden md:block md:col-span-3 text-xs text-gray-300 truncate">
                  {song.artist}
                </div>

                <div className="col-span-3 md:col-span-1 flex items-center justify-end gap-1.5">
                  <span className="text-xs text-gray-400 font-mono">{song.durationFormatted}</span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setAddToPlaylistSong(song);
                    }}
                    aria-label={`Add ${song.title} to playlist`}
                    title="Add to playlist"
                    className="p-1 text-gray-400 opacity-0 group-hover:opacity-100 focus:opacity-100 hover:text-white transition"
                  >
                    <ListPlus size={14} />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleLikeSong(song.id, song);
                    }}
                    aria-label={isLiked ? `Unlike ${song.title}` : `Like ${song.title}`}
                    className={`p-1 transition ${isLiked ? 'text-rose-500' : 'text-gray-500 opacity-0 group-hover:opacity-100 focus:opacity-100 hover:text-white'}`}
                  >
                    <Heart size={14} fill={isLiked ? 'currentColor' : 'none'} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

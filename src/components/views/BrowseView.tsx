'use client';

import React, { useState } from 'react';
import { GENRES, CURATED_SONGS } from '@/data/mockData';
import { usePlayer } from '@/context/PlayerContext';
import { useMusic } from '@/context/MusicContext';
import { Play, Sparkles, Music2 } from 'lucide-react';
import SongActions from '@/components/ui/SongActions';

export default function BrowseView() {
  const { playSong, currentSong, isPlaying } = usePlayer();
  const { isSongLiked, toggleLikeSong } = useMusic();
  const [activeGenre, setActiveGenre] = useState<string | null>(null);
  const [displayLimit, setDisplayLimit] = useState(10);

  const displayedSongs = activeGenre
    ? CURATED_SONGS.filter(
        (s) => s.genre.toLowerCase() === activeGenre.toLowerCase()
      )
    : CURATED_SONGS;

  const handlePlayGenre = (genreName: string) => {
    setActiveGenre(genreName);
    setDisplayLimit(10);
    const genreTracks = CURATED_SONGS.filter(
      (s) => s.genre.toLowerCase() === genreName.toLowerCase()
    );
    if (genreTracks.length > 0) {
      playSong(genreTracks[0], genreTracks);
    }
  };

  return (
    <div className="p-6 md:p-8 space-y-8 pb-56 animate-fade-in">
      {/* Title */}
      <div>
        <h2 className="text-2xl md:text-3xl font-black text-white tracking-tight">Browse Genres</h2>
        <p className="text-xs text-gray-400 mt-1">
          Explore curated sounds across global and regional categories
        </p>
      </div>

      {/* Genre Cards Grid (Matching 02 Browse / Genres screenshot) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        {GENRES.map((genre) => {
          const isSelected = activeGenre?.toLowerCase() === genre.name.toLowerCase();

          return (
            <div
              key={genre.id}
              role="button"
              tabIndex={0}
              onClick={() => handlePlayGenre(genre.name)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handlePlayGenre(genre.name);
                }
              }}
              aria-label={`Play ${genre.name} genre tracks`}
              className={`group relative aspect-[4/3] rounded-2xl overflow-hidden cursor-pointer shadow-lg transition-all duration-300 border focus:outline-none focus:ring-2 focus:ring-rose-500 ${
                isSelected
                  ? 'border-rose-500 ring-2 ring-rose-500/30 scale-[1.02]'
                  : 'border-white/10 hover:border-white/20 hover:scale-[1.02]'
              }`}
            >
              {/* Cover Image */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={genre.cover}
                alt={genre.name}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 brightness-75 group-hover:brightness-90"
              />

              {/* Gradient Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />

              {/* Text Info */}
              <div className="absolute inset-x-4 bottom-4 flex items-end justify-between">
                <div>
                  <h3 className="text-lg font-bold text-white tracking-tight">{genre.name}</h3>
                  <p className="text-[11px] text-gray-300 font-medium">{genre.count}</p>
                </div>

                <div className="w-9 h-9 rounded-full bg-rose-600 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-lg shadow-rose-600/40">
                  <Play size={15} fill="currentColor" className="ml-0.5" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Filtered Tracklist */}
      <div className="pt-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Music2 size={18} className="text-rose-500" />
            <span>{activeGenre ? `${activeGenre} Tracks` : 'All Trending Tracks'}</span>
            <span className="text-xs text-gray-400 font-normal">({displayedSongs.length})</span>
          </h3>

          {activeGenre && (
            <button
              onClick={() => setActiveGenre(null)}
              className="text-xs text-rose-400 hover:text-rose-300 transition"
            >
              Reset filter
            </button>
          )}
        </div>

        <div className="bg-[#14141a] border border-white/5 rounded-2xl overflow-hidden divide-y divide-white/5">
          {displayedSongs.slice(0, displayLimit).map((song, index) => {
            const isPlayingThis = currentSong?.id === song.id && isPlaying;
            const isLiked = isSongLiked(song.id);

            return (
              <div
                key={song.id}
                className={`group flex items-center gap-4 px-4 py-3 hover:bg-white/5 transition ${
                  isPlayingThis ? 'bg-rose-500/10' : ''
                }`}
              >
                <span className="w-6 text-center text-xs text-gray-500 font-mono">
                  {index + 1}
                </span>

                <div
                  onClick={() => playSong(song, displayedSongs)}
                  className="relative w-11 h-11 rounded-lg overflow-hidden flex-shrink-0 cursor-pointer"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={song.cover} alt={song.title} loading="lazy" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition">
                    <Play size={15} fill="white" className="text-white ml-0.5" />
                  </div>
                </div>

                <div
                  className="flex-1 min-w-0 cursor-pointer"
                  onClick={() => playSong(song, displayedSongs)}
                >
                  <p className={`text-sm font-semibold truncate ${isPlayingThis ? 'text-rose-400' : 'text-white'}`}>
                    {song.title}
                  </p>
                  <p className="text-xs text-gray-400 truncate">{song.artist}</p>
                </div>

                <span className="text-xs text-gray-400 hidden sm:inline">{song.album}</span>
                <span className="text-xs text-gray-500 font-mono">{song.durationFormatted}</span>

                <SongActions song={song} iconSize={16} />
              </div>
            );
          })}
        </div>

        {/* Load More Button (10 at a time) */}
        {displayedSongs.length > displayLimit && (
          <div className="flex justify-center pt-4">
            <button
              onClick={() => setDisplayLimit((prev) => prev + 10)}
              className="px-6 py-2.5 rounded-full bg-white/5 hover:bg-white/10 text-xs font-semibold text-white border border-white/10 transition active:scale-95"
            >
              Load Next 10 Tracks (+10)
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

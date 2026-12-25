'use client';

import React, { useState } from 'react';
import { useMusic } from '@/context/MusicContext';
import { usePlayer } from '@/context/PlayerContext';
import { CheckCircle2, Play, Users, Search, Flame } from 'lucide-react';
import TiltCard from '@/components/ui/TiltCard';

export default function AllArtistsView() {
  const { allArtists, setSelectedArtistId, setCurrentView } = useMusic();
  const { playSong } = usePlayer();
  const [filterText, setFilterText] = useState('');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const trimmedFilter = filterText.trim().toLowerCase();
  const displayedArtists = trimmedFilter
    ? allArtists.filter(
        (a) =>
          a.name.toLowerCase().includes(trimmedFilter) ||
          a.role.toLowerCase().includes(trimmedFilter)
      )
    : allArtists;

  const handleArtistClick = (artistId: string) => {
    setSelectedArtistId(artistId);
    setCurrentView('artist');
  };

  const handlePlayArtistTop = (e: React.MouseEvent, artist: any) => {
    e.stopPropagation();
    if (artist.popularSongs.length > 0) {
      playSong(artist.popularSongs[0], artist.popularSongs);
    }
  };

  return (
    <div className="w-full px-6 md:px-8 py-6 space-y-8 pb-56 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/15 text-rose-400 text-xs font-semibold uppercase tracking-wider mb-2">
            <Users size={14} />
            <span>Master Discography</span>
          </div>
          <h2 className="text-3xl md:text-4xl font-black text-white tracking-tight">
            Popular & Legend Artists
          </h2>
          <p className="text-xs text-gray-400 mt-1">
            Discover {allArtists.length} top Bollywood, Punjabi, Indie, and Global music icons
          </p>
        </div>

        {/* Filter Input */}
        <div className="relative w-full md:w-72">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            placeholder="Search artists by name..."
            aria-label="Search artists by name"
            className="w-full bg-[#181822] border border-white/10 rounded-full pl-9 pr-4 py-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-rose-500 transition"
          />
        </div>
      </div>

      {/* Empty State */}
      {displayedArtists.length === 0 ? (
        <div className="p-10 text-center bg-[#15151d] border border-white/5 rounded-3xl space-y-3">
          <p className="text-base font-bold text-white">No artists found</p>
          <p className="text-xs text-gray-400">
            No artists matched &quot;{filterText.trim()}&quot;. Try a different name or clear your search.
          </p>
          <button
            onClick={() => setFilterText('')}
            className="px-4 py-2 rounded-full bg-rose-600 hover:bg-rose-500 text-xs font-semibold text-white transition"
          >
            Clear search
          </button>
        </div>
      ) : (
      /* Responsive Artists Grid */
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-5">
        {displayedArtists.map((artist) => (
          <TiltCard
            key={artist.id}
            onClick={() => handleArtistClick(artist.id)}
            className="group bg-[#15151d] hover:bg-[#1e1e29] border border-white/5 hover:border-rose-500/40 p-4 rounded-3xl flex flex-col items-center text-center cursor-pointer shadow-lg hover:shadow-2xl transition duration-300 relative"
          >
            {/* Avatar with Play Overlay */}
            <div className="relative w-28 h-28 md:w-32 md:h-32 rounded-full overflow-hidden mb-3.5 border-2 border-white/10 group-hover:border-rose-500/60 shadow-xl group-hover:scale-105 transition-transform duration-300 bg-[#222] flex items-center justify-center">
              {failedImages[artist.id] ? (
                <span className="text-2xl font-black text-rose-400 select-none">
                  {artist.name.slice(0, 2).toUpperCase()}
                </span>
              ) : (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={artist.avatar}
                  alt={artist.name}
                  onError={() => setFailedImages((prev) => ({ ...prev, [artist.id]: true }))}
                  className="w-full h-full object-cover"
                />
              )}

              {/* Play Button Overlay */}
              <button
                onClick={(e) => handlePlayArtistTop(e, artist)}
                aria-label={`Play Top Songs by ${artist.name}`}
                className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition shadow-lg"
                title={`Play Top Songs by ${artist.name}`}
              >
                <div className="w-11 h-11 rounded-full bg-rose-600 text-white flex items-center justify-center shadow-lg shadow-rose-600/50 hover:scale-110 active:scale-95 transition">
                  <Play size={18} fill="currentColor" className="ml-0.5" />
                </div>
              </button>
            </div>

            {/* Info */}
            <div className="w-full min-w-0">
              <h3
                className="text-sm font-bold text-white group-hover:text-rose-400 transition flex items-center justify-center gap-1 min-w-0"
                title={artist.name}
              >
                <span className="truncate">{artist.name}</span>
                <CheckCircle2 size={13} className="text-rose-500 flex-shrink-0" />
              </h3>
              <p className="text-[11px] text-gray-400 truncate mt-0.5">{artist.role}</p>
              <div className="mt-2 pt-2 border-t border-white/5 flex items-center justify-between text-[10px] text-gray-400 font-mono">
                <span>{artist.followers}</span>
                <span className="text-rose-400">{artist.popularSongs.length} Tracks</span>
              </div>
            </div>
          </TiltCard>
        ))}
      </div>
      )}
    </div>
  );
}

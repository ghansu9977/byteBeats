'use client';

import React, { useState } from 'react';
import { ALL_ARTISTS } from '@/data/mockData';
import { usePlayer } from '@/context/PlayerContext';
import { useMusic } from '@/context/MusicContext';
import { Play, Heart, CheckCircle2, UserPlus, Disc3, ArrowLeft, Flame, Sparkles } from 'lucide-react';
import TiltCard from '@/components/ui/TiltCard';

export default function ArtistView() {
  const { playSong, currentSong, isPlaying } = usePlayer();
  const { isSongLiked, toggleLikeSong, setCurrentView, selectedArtistId, setSelectedArtistId, allSongs } = useMusic();
  const [isFollowing, setIsFollowing] = useState(false);
  const [showAllTracks, setShowAllTracks] = useState(false);

  const artist = ALL_ARTISTS.find((a) => a.id === selectedArtistId) || ALL_ARTISTS[0];
  
  // Combine artist popularSongs with any other curated songs by this artist
  const allArtistSongs = [
    ...artist.popularSongs,
    ...allSongs.filter(
      (s) =>
        s.artist.toLowerCase().includes(artist.name.toLowerCase()) &&
        !artist.popularSongs.some((ps) => ps.id === s.id)
    ),
  ];

  const artistSongs = showAllTracks ? allArtistSongs : artist.popularSongs;

  const handlePlayTop = () => {
    if (allArtistSongs.length > 0) {
      playSong(allArtistSongs[0], allArtistSongs);
    }
  };

  const handleSelectOtherArtist = (otherId: string) => {
    setSelectedArtistId(otherId);
  };

  return (
    <div className="w-full px-6 md:px-8 py-6 space-y-10 pb-56 animate-fade-in">
      {/* Back to All Artists navigation button */}
      <button
        onClick={() => setCurrentView('artists')}
        className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/5 hover:bg-white/10 text-xs font-semibold text-gray-300 hover:text-white transition active:scale-95 border border-white/5"
      >
        <ArrowLeft size={14} />
        <span>View All Artists</span>
      </button>

      {/* 05 Artist Profile Banner */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-rose-950/70 via-[#19151e] to-[#121217] border border-white/10 p-6 md:p-10 flex flex-col md:flex-row items-center md:items-end justify-between min-h-[320px] shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-rose-500/15 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row items-center md:items-end gap-6 text-center md:text-left">
          {/* Avatar */}
          <div className="relative w-36 h-36 md:w-48 md:h-48 rounded-full overflow-hidden shadow-2xl border-4 border-white/15 flex-shrink-0 bg-[#222]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={artist.avatar} alt={artist.name} className="w-full h-full object-cover" />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-center md:justify-start gap-1.5 text-xs text-rose-400 font-semibold uppercase tracking-wider">
              <CheckCircle2 size={16} />
              <span>Verified Artist</span>
            </div>

            <h2 className="text-3xl md:text-6xl font-black text-white tracking-tight">
              {artist.name}
            </h2>

            <p className="text-xs md:text-sm text-gray-300 font-medium">
              {artist.role} • <span className="font-mono text-rose-400">{artist.monthlyListeners}</span> monthly listeners
            </p>

            <div className="pt-3 flex items-center justify-center md:justify-start gap-3">
              <button
                onClick={handlePlayTop}
                className="flex items-center gap-2 px-7 py-3 bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs rounded-full shadow-lg shadow-rose-600/30 transition-transform active:scale-95"
              >
                <Play size={16} fill="currentColor" />
                <span>Play All</span>
              </button>

              <button
                onClick={() => setIsFollowing(!isFollowing)}
                className={`flex items-center gap-1.5 px-5 py-3 rounded-full text-xs font-semibold border transition ${
                  isFollowing
                    ? 'bg-rose-500/20 text-rose-400 border-rose-500/40'
                    : 'bg-white/10 text-white border-white/10 hover:bg-white/15'
                }`}
              >
                <UserPlus size={15} />
                <span>{isFollowing ? 'Following' : 'Follow'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Popular Tracks Table */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Flame size={18} className="text-rose-500" />
            <span>Popular Tracks</span>
          </h3>
          <div className="flex items-center gap-3">
            <span className="text-xs text-gray-400 font-mono">{artistSongs.length} Songs</span>
            {allArtistSongs.length > artist.popularSongs.length && (
              <button
                onClick={() => setShowAllTracks(!showAllTracks)}
                className="text-xs text-rose-400 hover:text-rose-300 font-semibold transition"
              >
                {showAllTracks ? 'Show Less' : `Show All (${allArtistSongs.length})`}
              </button>
            )}
          </div>
        </div>

        <div className="bg-[#141419] border border-white/5 rounded-2xl overflow-hidden divide-y divide-white/5 shadow-xl">
          {artistSongs.map((song, idx) => {
            const isPlayingThis = currentSong?.id === song.id && isPlaying;
            const isLiked = isSongLiked(song.id);

            return (
              <div
                key={song.id}
                onClick={() => playSong(song, artistSongs)}
                className={`group flex items-center gap-4 px-5 py-3.5 hover:bg-white/5 cursor-pointer transition ${
                  isPlayingThis ? 'bg-rose-500/10' : ''
                }`}
              >
                <span className="w-6 text-xs text-gray-500 font-mono">
                  {isPlayingThis ? (
                    <div className="flex items-center gap-0.5">
                      <span className="w-1 bg-rose-500 rounded-full animate-eq-1" />
                      <span className="w-1 bg-rose-500 rounded-full animate-eq-2" />
                      <span className="w-1 bg-rose-500 rounded-full animate-eq-3" />
                    </div>
                  ) : (
                    <span>{idx + 1}</span>
                  )}
                </span>

                <div className="relative w-11 h-11 rounded-lg overflow-hidden flex-shrink-0 bg-[#23232c]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={song.cover} alt={song.title} className="w-full h-full object-cover" />
                </div>

                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-semibold truncate ${isPlayingThis ? 'text-rose-400' : 'text-white'}`}>
                    {song.title}
                  </p>
                  <p className="text-xs text-gray-400 truncate">{song.album}</p>
                </div>

                <span className="text-xs text-gray-400 font-mono hidden sm:inline">{song.plays || '150M'} plays</span>
                <span className="text-xs text-gray-500 font-mono">{song.durationFormatted}</span>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleLikeSong(song.id);
                  }}
                  className={`p-1.5 transition ${isLiked ? 'text-rose-500' : 'text-gray-500 opacity-0 group-hover:opacity-100 hover:text-white'}`}
                >
                  <Heart size={15} fill={isLiked ? 'currentColor' : 'none'} />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Albums / Discography Grid */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <Disc3 size={18} className="text-rose-500" />
          <span>Albums & Discography</span>
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {artist.albums.map((album) => (
            <TiltCard
              key={album.id}
              onClick={() => setCurrentView('album')}
              className="bg-[#15151c] border border-white/5 hover:border-white/10 p-3.5 rounded-2xl cursor-pointer group shadow-md"
            >
              <div className="relative aspect-square rounded-xl overflow-hidden mb-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={album.cover} alt={album.title} className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
              </div>
              <h4 className="text-xs font-semibold text-white truncate group-hover:text-rose-400 transition">{album.title}</h4>
              <p className="text-[11px] text-gray-400 mt-0.5">{album.year} • {album.songCount} Songs</p>
            </TiltCard>
          ))}
        </div>
      </div>

      {/* Biography & Story */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-white">About the Artist</h3>
        <div className="bg-[#141419] border border-white/5 rounded-2xl p-6 md:p-8 space-y-4 shadow-xl">
          <p className="text-sm text-gray-300 leading-relaxed max-w-3xl">
            {artist.bio}
          </p>
          <div className="pt-4 grid grid-cols-2 sm:grid-cols-3 gap-6 border-t border-white/5 text-xs text-gray-400">
            <div>
              <p className="font-extrabold text-white text-xl">{artist.followers}</p>
              <p className="text-gray-400 mt-0.5">Global Followers</p>
            </div>
            <div>
              <p className="font-extrabold text-white text-xl">{artist.monthlyListeners}</p>
              <p className="text-gray-400 mt-0.5">Monthly Listeners</p>
            </div>
            <div>
              <p className="font-extrabold text-rose-500 text-xl">Top Charting</p>
              <p className="text-gray-400 mt-0.5">Streaming Ranking</p>
            </div>
          </div>
        </div>
      </div>

      {/* Fans Also Like / Explore Other Artists */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-white">Explore Other Artists</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
          {ALL_ARTISTS.filter((a) => a.id !== artist.id).slice(0, 6).map((a) => (
            <TiltCard
              key={a.id}
              onClick={() => handleSelectOtherArtist(a.id)}
              className="bg-[#15151c] hover:bg-[#1d1d26] border border-white/5 p-4 rounded-2xl flex flex-col items-center text-center cursor-pointer group shadow-md"
            >
              <div className="w-18 h-18 rounded-full overflow-hidden mb-3 border-2 border-white/10 group-hover:border-rose-500/50 group-hover:scale-105 transition duration-300">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={a.avatar} alt={a.name} className="w-full h-full object-cover" />
              </div>
              <h4 className="text-xs font-bold text-white truncate group-hover:text-rose-400 transition">
                {a.name}
              </h4>
              <p className="text-[10px] text-gray-400 truncate mt-0.5">{a.role}</p>
            </TiltCard>
          ))}
        </div>
      </div>
    </div>
  );
}

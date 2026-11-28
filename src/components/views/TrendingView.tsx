'use client';

import React, { useState, useEffect } from 'react';
import { CURATED_SONGS } from '@/data/mockData';
import { usePlayer } from '@/context/PlayerContext';
import { useMusic } from '@/context/MusicContext';
import { Play, Shuffle, Heart, Flame, Clock, Sparkles } from 'lucide-react';
import { Song } from '@/types/music';

export default function TrendingView() {
  const { playSong, currentSong, isPlaying } = usePlayer();
  const { isSongLiked, toggleLikeSong } = useMusic();
  const [displayCount, setDisplayCount] = useState(25);
  const [dailyTrending, setDailyTrending] = useState<Song[]>([]);
  const [loadingDaily, setLoadingDaily] = useState(true);

  useEffect(() => {
    let isMounted = true;
    fetch('/api/trending-daily')
      .then((res) => res.json())
      .then((data) => {
        if (isMounted && data?.results && Array.isArray(data.results) && data.results.length > 0) {
          setDailyTrending(data.results);
        }
      })
      .catch((err) => console.warn('Could not load trending:', err))
      .finally(() => {
        if (isMounted) setLoadingDaily(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const songList = dailyTrending.length > 0 ? dailyTrending : CURATED_SONGS;

  const handlePlayAll = () => {
    if (songList.length > 0) {
      playSong(songList[0], songList);
    }
  };

  const handleShufflePlay = () => {
    if (songList.length > 0) {
      const shuffled = [...songList].sort(() => Math.random() - 0.5);
      playSong(shuffled[0], shuffled);
    }
  };

  return (
    <div className="p-6 md:p-8 space-y-6 pb-56 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/15 text-rose-400 text-xs font-semibold mb-2">
            <Flame size={14} />
            <span>Global & Regional Hot 50</span>
          </div>
          <h2 className="text-3xl md:text-4xl font-black text-white tracking-tight">Trending Songs</h2>
          <p className="text-xs text-gray-400 mt-1">The most popular songs right now across ByteBeats</p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handlePlayAll}
            className="flex items-center gap-2 px-5 py-2.5 bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold rounded-full shadow-lg shadow-rose-600/30 transition active:scale-95"
          >
            <Play size={16} fill="currentColor" />
            <span>Play All</span>
          </button>
          <button
            onClick={handleShufflePlay}
            className="flex items-center gap-2 px-4 py-2.5 bg-white/10 hover:bg-white/15 text-white text-xs font-medium rounded-full border border-white/10 transition active:scale-95"
          >
            <Shuffle size={15} />
            <span>Shuffle</span>
          </button>
        </div>
      </div>

      {/* Table (Matching 03 Trending Songs screenshot) */}
      <div className="bg-[#141419] border border-white/5 rounded-2xl overflow-hidden shadow-xl">
        <div className="grid grid-cols-12 px-5 py-3 border-b border-white/5 text-[11px] font-bold text-gray-400 uppercase tracking-wider">
          <div className="col-span-1">#</div>
          <div className="col-span-6 md:col-span-5">Title</div>
          <div className="hidden md:block md:col-span-3">Artist</div>
          <div className="col-span-3 md:col-span-2 text-right">Plays</div>
          <div className="col-span-2 md:col-span-1 text-right flex items-center justify-end">
            <Clock size={14} />
          </div>
        </div>

        <div className="divide-y divide-white/5">
          {songList.slice(0, displayCount).map((song, index) => {
            const isPlayingThis = currentSong?.id === song.id && isPlaying;
            const isLiked = isSongLiked(song.id);

            return (
              <div
                key={song.id}
                onClick={() => playSong(song, songList)}
                className={`group grid grid-cols-12 items-center px-5 py-3 hover:bg-white/5 cursor-pointer transition ${
                  isPlayingThis ? 'bg-rose-500/10' : ''
                }`}
              >
                {/* Rank Number / Play Icon */}
                <div className="col-span-1 text-sm font-semibold text-gray-400 group-hover:text-white">
                  {isPlayingThis ? (
                    <div className="flex items-center gap-0.5">
                      <span className="w-1 bg-rose-500 rounded-full animate-eq-1" />
                      <span className="w-1 bg-rose-500 rounded-full animate-eq-2" />
                      <span className="w-1 bg-rose-500 rounded-full animate-eq-3" />
                    </div>
                  ) : (
                    <span>{index + 1}</span>
                  )}
                </div>

                {/* Title & Cover */}
                <div className="col-span-6 md:col-span-5 flex items-center gap-3 min-w-0 pr-2">
                  <div className="relative w-11 h-11 rounded-lg overflow-hidden flex-shrink-0 bg-[#23232c]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={song.cover} alt={song.title} loading="lazy" className="w-full h-full object-cover" />
                  </div>
                  <div className="min-w-0">
                    <p className={`text-sm font-semibold truncate ${isPlayingThis ? 'text-rose-400' : 'text-white'}`}>
                      {song.title}
                    </p>
                    <p className="text-xs text-gray-400 truncate md:hidden">{song.artist}</p>
                  </div>
                </div>

                {/* Artist (Desktop) */}
                <div className="hidden md:block md:col-span-3 text-xs text-gray-300 truncate">
                  {song.artist}
                </div>

                {/* Plays */}
                <div className="col-span-3 md:col-span-2 text-right text-xs text-gray-400 font-mono">
                  {song.plays || '150M'}
                </div>

                {/* Duration & Like */}
                <div className="col-span-2 md:col-span-1 flex items-center justify-end gap-2">
                  <span className="text-xs text-gray-400 font-mono">{song.durationFormatted}</span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleLikeSong(song.id, song);
                    }}
                    className={`p-1.5 transition ${isLiked ? 'text-rose-500' : 'text-gray-500 opacity-0 group-hover:opacity-100 hover:text-white'}`}
                  >
                    <Heart size={15} fill={isLiked ? 'currentColor' : 'none'} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Load More Button (10 at a time) */}
        {songList.length > displayCount && (
          <div className="flex justify-center p-4 border-t border-white/5 bg-white/[0.01]">
            <button
              onClick={() => setDisplayCount((prev) => prev + 10)}
              className="px-6 py-2.5 rounded-full bg-white/5 hover:bg-white/10 text-xs font-semibold text-white border border-white/10 transition active:scale-95"
            >
              Load Next 10 Songs (+10)
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

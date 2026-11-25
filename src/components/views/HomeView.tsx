'use client';

import React, { useState } from 'react';
import { usePlayer } from '@/context/PlayerContext';
import { useMusic } from '@/context/MusicContext';
import { CURATED_SONGS } from '@/data/mockData';
import {
  Play,
  Heart,
  Flame,
  Disc3,
  Sparkles,
} from 'lucide-react';
import { Song, Playlist } from '@/types/music';

type HomeCategoryTab = 'trending' | 'new' | 'bollywood' | 'punjabi' | 'lofi';

export default function HomeView() {
  const { playSong, playDirectYouTubePlaylist, currentSong, isPlaying } = usePlayer();
  const {
    setCurrentView,
    isSongLiked,
    toggleLikeSong,
    playlists,
    setSelectedPlaylistId,
    likedSongIds,
    allSongs,
  } = useMusic();

  const [activeTab, setActiveTab] = useState<HomeCategoryTab>('trending');
  const [visibleCount, setVisibleCount] = useState<number>(10);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  const handleTabChange = (tab: HomeCategoryTab) => {
    setActiveTab(tab);
    setVisibleCount(10);
  };

  // 1. Trending Songs
  const trendingSongs = CURATED_SONGS.slice(0, 30);

  // 2. New 2024-2025 Blockbuster Releases
  const newReleases = CURATED_SONGS.filter(
    (s) => s.releaseYear === 2024 || s.releaseYear === 2023
  );

  // 3. Bollywood Hits
  const bollywoodSongs = CURATED_SONGS.filter((s) => s.genre === 'Bollywood');

  // 4. Punjabi Bangers
  const punjabiSongs = CURATED_SONGS.filter((s) => s.genre === 'Punjabi');

  // 5. Late Night & Lo-Fi
  const lofiSongs = CURATED_SONGS.filter(
    (s) => s.mood?.includes('Chill') || s.genre === 'Lo-Fi' || s.mood?.includes('Romantic')
  );

  const getTabSongs = (): Song[] => {
    switch (activeTab) {
      case 'trending':
        return trendingSongs;
      case 'new':
        return newReleases;
      case 'bollywood':
        return bollywoodSongs;
      case 'punjabi':
        return punjabiSongs;
      case 'lofi':
        return lofiSongs;
      default:
        return trendingSongs;
    }
  };

  const displayedSongs = getTabSongs();

  const handlePlayPlaylist = (e: React.MouseEvent, pl: Playlist) => {
    e.stopPropagation();
    if (pl.youtubePlaylistId) {
      playDirectYouTubePlaylist(pl.youtubePlaylistId, pl.title);
      showToast(`Streaming: ${pl.title}`);
      return;
    }
    if (pl.songs.length > 0) {
      playSong(pl.songs[0], pl.songs);
      showToast(`Playing: ${pl.title}`);
    }
  };

  const handlePlaySongWithFeedback = (song: Song, list?: Song[]) => {
    playSong(song, list);
    showToast(`Now Playing: ${song.title}`);
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 md:px-8 py-5 space-y-7 pb-40">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-16 right-6 z-50 bg-[#1e1e28]/95 backdrop-blur-md border border-rose-500/40 text-white text-xs font-semibold px-4 py-2 rounded-xl shadow-xl flex items-center gap-2 animate-bounce">
          <Sparkles size={13} className="text-rose-500" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Greeting & Fast Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <span>{getGreeting()}</span>
            <span className="text-rose-500">✨</span>
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">
            Your personal soundtrack • 10 songs at a time
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Liked Songs Quick Pill */}
          <button
            onClick={() => {
              const likedList = allSongs.filter((s) => likedSongIds.includes(s.id));
              if (likedList.length > 0) {
                playSong(likedList[0], likedList);
                showToast('Playing Liked Songs ❤️');
              } else {
                setCurrentView('liked');
              }
            }}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 text-xs font-semibold border border-rose-500/25 transition active:scale-95"
          >
            <Heart size={13} fill="currentColor" className="text-rose-500" />
            <span>Liked ({likedSongIds.length})</span>
          </button>

          {/* Play All Current Tab */}
          <button
            onClick={() => handlePlaySongWithFeedback(displayedSongs[0], displayedSongs)}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold shadow-md shadow-rose-600/30 transition active:scale-95"
          >
            <Play size={13} fill="currentColor" />
            <span>Play All</span>
          </button>
        </div>
      </div>

      {/* =========================================================================
          1. FEATURED PLAYLISTS (4 Clean Cards)
         ========================================================================= */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-bold text-gray-300">
            <Disc3 size={15} className="text-rose-500" />
            <span>Top Playlists</span>
          </div>
          <button
            onClick={() => setCurrentView('playlists')}
            className="text-[11px] text-gray-400 hover:text-white transition"
          >
            View all ({playlists.length})
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {playlists.slice(0, 4).map((pl) => (
            <div
              key={pl.id}
              onClick={() => {
                setSelectedPlaylistId(pl.id);
                setCurrentView('playlist-detail');
              }}
              className="group bg-[#161620] hover:bg-[#20202e] border border-white/5 hover:border-white/10 p-2.5 rounded-xl cursor-pointer transition flex items-center gap-3"
            >
              <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-[#242430] flex-shrink-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={pl.cover}
                  alt={pl.title}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <button
                  onClick={(e) => handlePlayPlaylist(e, pl)}
                  className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition"
                  title="Play"
                >
                  <Play size={14} fill="white" className="text-white ml-0.5" />
                </button>
              </div>
              <div className="min-w-0 flex-1">
                <h4 className="text-xs font-bold text-white truncate group-hover:text-rose-400 transition">
                  {pl.title}
                </h4>
                <p className="text-[10px] text-gray-400 font-mono mt-0.5">{pl.songs.length} tracks</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* =========================================================================
          2. SONGS LIST (STRICTLY 10 AT A TIME WITH TABS)
         ========================================================================= */}
      <div className="space-y-3.5 bg-[#14141c]/80 border border-white/5 rounded-2xl p-4 sm:p-5 shadow-lg">
        {/* Category Tabs Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/5 pb-3">
          <div className="flex items-center gap-2">
            <Flame size={17} className="text-rose-500" />
            <h3 className="text-sm sm:text-base font-bold text-white">
              {activeTab === 'trending' && 'Top Trending Songs'}
              {activeTab === 'new' && 'New Releases (2024–2025)'}
              {activeTab === 'bollywood' && 'Bollywood Superhits'}
              {activeTab === 'punjabi' && 'Punjabi Bangers'}
              {activeTab === 'lofi' && 'Late Night & Lo-Fi'}
            </h3>
          </div>

          {/* 5 Quick Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 custom-scrollbar">
            {[
              { id: 'trending' as HomeCategoryTab, label: 'Trending' },
              { id: 'new' as HomeCategoryTab, label: 'New Drops' },
              { id: 'bollywood' as HomeCategoryTab, label: 'Bollywood' },
              { id: 'punjabi' as HomeCategoryTab, label: 'Punjabi' },
              { id: 'lofi' as HomeCategoryTab, label: 'Lo-Fi' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => handleTabChange(tab.id)}
                className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap transition ${
                  activeTab === tab.id
                    ? 'bg-rose-600 text-white font-semibold shadow-sm'
                    : 'bg-white/5 text-gray-400 hover:text-white hover:bg-white/10'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* 10 Songs List */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-1">
          {displayedSongs.slice(0, visibleCount).map((song, index) => {
            const isPlayingThis = currentSong?.id === song.id && isPlaying;
            const isLiked = isSongLiked(song.id);
            const rank = index + 1;

            return (
              <div
                key={song.id}
                onClick={() => handlePlaySongWithFeedback(song, displayedSongs)}
                className={`group flex items-center justify-between px-3 py-2 rounded-xl hover:bg-white/5 cursor-pointer transition ${
                  isPlayingThis ? 'bg-rose-500/10' : ''
                }`}
              >
                {/* Left: Rank, Cover, Title, Artist */}
                <div className="flex items-center gap-3 min-w-0 pr-2">
                  <span
                    className={`w-5 text-center text-xs font-mono font-bold ${
                      rank === 1
                        ? 'text-amber-400'
                        : rank === 2
                        ? 'text-gray-300'
                        : rank === 3
                        ? 'text-amber-600'
                        : 'text-gray-500'
                    }`}
                  >
                    {rank}
                  </span>

                  <div className="relative w-10 h-10 rounded-lg overflow-hidden flex-shrink-0 bg-[#242430]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={song.cover}
                      alt={song.title}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition">
                      <Play size={13} fill="white" className="text-white ml-0.5" />
                    </div>
                  </div>

                  <div className="min-w-0">
                    <p
                      className={`text-xs font-semibold truncate ${
                        isPlayingThis ? 'text-rose-400 font-bold' : 'text-white group-hover:text-rose-300 transition'
                      }`}
                    >
                      {song.title}
                    </p>
                    <p className="text-[11px] text-gray-400 truncate">{song.artist}</p>
                  </div>
                </div>

                {/* Right: Duration & Heart */}
                <div className="flex items-center gap-2.5 flex-shrink-0">
                  <span className="text-[11px] text-gray-500 font-mono">
                    {song.durationFormatted}
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleLikeSong(song.id);
                      showToast(isLiked ? 'Removed from Liked' : 'Saved ❤️');
                    }}
                    className={`p-1 transition ${
                      isLiked ? 'text-rose-500' : 'text-gray-500 hover:text-white'
                    }`}
                  >
                    <Heart size={14} fill={isLiked ? 'currentColor' : 'none'} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Load Next 10 Songs Button */}
        {displayedSongs.length > visibleCount && (
          <div className="flex justify-center pt-3 pb-1 border-t border-white/5">
            <button
              onClick={() => setVisibleCount((prev) => prev + 10)}
              className="px-5 py-2 rounded-full bg-white/5 hover:bg-white/10 text-xs font-semibold text-white border border-white/10 transition active:scale-95 flex items-center gap-2"
            >
              <span>Load Next 10 Songs (+10)</span>
              <span className="text-[10px] text-gray-400 font-mono">
                ({Math.min(visibleCount, displayedSongs.length)} / {displayedSongs.length})
              </span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

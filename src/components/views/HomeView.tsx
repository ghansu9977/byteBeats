'use client';

import React, { useState, useEffect } from 'react';
import { usePlayer } from '@/context/PlayerContext';
import { useMusic } from '@/context/MusicContext';
import { CURATED_SONGS } from '@/data/mockData';
import {
  Play,
  Heart,
  Flame,
  Disc3,
  Sparkles,
  TrendingUp,
  Clock,
  Radio,
  ListPlus,
} from 'lucide-react';
import { Song, Playlist } from '@/types/music';

type HomeCategoryTab = 'trending' | 'new' | 'bollywood' | 'punjabi' | 'lofi';

export default function HomeView() {
  const { playSong, playDirectYouTubePlaylist, currentSong, isPlaying, recentlyPlayed } = usePlayer();
  const {
    setCurrentView,
    isSongLiked,
    toggleLikeSong,
    playlists,
    setSelectedPlaylistId,
    setAddToPlaylistSong,
    likedSongIds,
    likedSongs,
  } = useMusic();

  const [activeTab, setActiveTab] = useState<HomeCategoryTab>('trending');
  const [visibleCount, setVisibleCount] = useState<number>(10);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [dailyTop25, setDailyTop25] = useState<Song[]>([]);
  const [isDailyLoading, setIsDailyLoading] = useState<boolean>(true);
  const [liveBollywood, setLiveBollywood] = useState<Song[]>([]);
  const [livePunjabi, setLivePunjabi] = useState<Song[]>([]);
  const [liveHindi, setLiveHindi] = useState<Song[]>([]);
  const [greeting, setGreeting] = useState<string>('Welcome Back');

  // Set time-of-day greeting after mount to avoid SSR/client hydration mismatch
  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good Morning');
    else if (hour < 17) setGreeting('Good Afternoon');
    else setGreeting('Good Evening');
  }, []);

  // Fetch Daily Trending Top 25 songs + Live YouTube Bollywood, Punjabi & Hindi songs
  useEffect(() => {
    let isMounted = true;
    fetch('/api/trending-daily')
      .then((res) => res.json())
      .then((data) => {
        if (isMounted && data?.results && Array.isArray(data.results) && data.results.length > 0) {
          setDailyTop25(data.results);
        }
      })
      .catch((err) => {
        console.warn('Could not load daily top 25:', err);
      })
      .finally(() => {
        if (isMounted) setIsDailyLoading(false);
      });

    Promise.all([
      fetch('/api/search?q=' + encodeURIComponent('latest bollywood hits')).then((r) => r.json()).catch(() => null),
      fetch('/api/search?q=' + encodeURIComponent('latest punjabi hits')).then((r) => r.json()).catch(() => null),
      fetch('/api/search?q=' + encodeURIComponent('hindi romantic hits')).then((r) => r.json()).catch(() => null),
    ]).then(([bolly, punjabi, hindi]) => {
      if (!isMounted) return;
      if (bolly?.results?.length) setLiveBollywood(bolly.results);
      if (punjabi?.results?.length) setLivePunjabi(punjabi.results);
      if (hindi?.results?.length) setLiveHindi(hindi.results);
    });

    return () => {
      isMounted = false;
    };
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  const handleTabChange = (tab: HomeCategoryTab) => {
    setActiveTab(tab);
    setVisibleCount(10);
  };

  // 1. Trending Songs
  // 1. Trending Songs (Live from YouTube Daily Top 25)
  const trendingSongs = dailyTop25;

  // 2. Live Hindi Hits
  const newReleases = liveHindi;

  // 3. Bollywood Hits (Live from YouTube)
  const bollywoodSongs = liveBollywood;

  // 4. Punjabi Bangers (Live from YouTube)
  const punjabiSongs = livePunjabi;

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
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 md:px-8 py-6 space-y-8 pb-40">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-20 right-5 z-50 animate-fade-in"
          style={{ background: 'rgba(20,20,30,0.95)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,45,85,0.3)', borderRadius: '14px', boxShadow: '0 8px 32px rgba(0,0,0,0.5), 0 0 20px rgba(255,45,85,0.1)' }}>
          <div className="flex items-center gap-2.5 px-4 py-2.5 text-white text-xs font-semibold">
            <Sparkles size={12} className="text-rose-400 flex-shrink-0" />
            <span>{toastMessage}</span>
          </div>
        </div>
      )}

      {/* Top Greeting & Fast Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight flex items-center gap-2 leading-tight">
            <span>{greeting}</span>
            <span className="text-rose-500">✨</span>
          </h2>
          <p className="text-xs text-gray-500 mt-1 font-medium">
            Your personal soundtrack • Vibe karo bina ruko 🎵
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Liked Songs Quick Pill */}
          <button
            onClick={() => {
              if (likedSongs.length > 0) {
                playSong(likedSongs[0], likedSongs);
                showToast('Playing Liked Songs ❤️');
              } else {
                setCurrentView('liked');
              }
            }}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition active:scale-95"
            style={{ background: 'rgba(255,45,85,0.08)', borderColor: 'rgba(255,45,85,0.2)', color: '#ff8099' }}
          >
            <Heart size={12} fill="currentColor" className="text-rose-500" />
            <span>Liked ({likedSongIds.length})</span>
          </button>

          {/* Play All Current Tab */}
          <button
            onClick={() => handlePlaySongWithFeedback(displayedSongs[0], displayedSongs)}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold text-white transition active:scale-95"
            style={{ background: 'linear-gradient(135deg, #ff2d55 0%, #e0003e 100%)', boxShadow: '0 4px 16px rgba(255,45,85,0.35)' }}
          >
            <Play size={13} fill="currentColor" />
            <span>Play All</span>
          </button>
        </div>
      </div>

      {/* =========================================================================
          AI MOOD & VIBE SELECTOR (1-Click Personalized Radio Mixes)
         ========================================================================= */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="p-1 rounded-md bg-rose-500/20 text-rose-400">
              <Sparkles size={14} />
            </span>
            <h3 className="text-sm font-bold text-white tracking-tight">AI Mood & Vibe Selector</h3>
            <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-white/10 text-rose-300">
              1-Click Continuous Mix
            </span>
          </div>
          <span className="text-[11px] text-gray-500 hidden sm:inline">Tap any vibe to start instant streaming</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {[
            {
              id: 'broken',
              name: 'Dil Toota 💔',
              subtitle: 'Arijit & Sad Acoustic Hits',
              gradient: 'from-blue-950/80 via-[#181326] to-[#12121c] hover:border-blue-500/40',
              accent: 'text-blue-400',
              filter: (s: Song) => s.mood?.includes('Sad') || s.title.toLowerCase().includes('satranga') || s.artist.toLowerCase().includes('arijit'),
            },
            {
              id: 'rain',
              name: 'Chai & Baarish 🌧️',
              subtitle: 'Lo-Fi Hindi & Midnight Chill',
              gradient: 'from-teal-950/80 via-[#132022] to-[#12121c] hover:border-teal-500/40',
              accent: 'text-teal-400',
              filter: (s: Song) => s.mood?.includes('Chill') || s.genre === 'Lo-Fi' || s.mood?.includes('Romantic'),
            },
            {
              id: 'drive',
              name: 'Night Drive 🚗',
              subtitle: 'Punjabi Bangers & 808 Bass',
              gradient: 'from-amber-950/80 via-[#231a14] to-[#12121c] hover:border-amber-500/40',
              accent: 'text-amber-400',
              filter: (s: Song) => s.genre === 'Punjabi' || s.title.toLowerCase().includes('dawgs') || s.mood?.includes('Party'),
            },
            {
              id: 'gym',
              name: 'Gym Beast 🏋️',
              subtitle: 'High Energy Workout Heat',
              gradient: 'from-rose-950/80 via-[#25131a] to-[#12121c] hover:border-rose-500/40',
              accent: 'text-rose-400',
              filter: (s: Song) => s.mood?.includes('Workout') || s.mood?.includes('Party') || s.genre === 'Indie',
            },
            {
              id: 'party',
              name: 'Party Blast 💃',
              subtitle: 'Bollywood Club Blockbusters',
              gradient: 'from-purple-950/80 via-[#22132a] to-[#12121c] hover:border-purple-500/40',
              accent: 'text-purple-400',
              filter: (s: Song) => s.genre === 'Bollywood' && (s.mood?.includes('Party') || s.releaseYear === 2024),
            },
          ].map((vibe) => (
            <div
              key={vibe.id}
              role="button"
              tabIndex={0}
              onClick={() => {
                const matching = CURATED_SONGS.filter(vibe.filter);
                const list = matching.length > 0 ? matching : CURATED_SONGS;
                playSong(list[0], list);
                showToast(`Streaming ${vibe.name} Mix ✨`);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  const matching = CURATED_SONGS.filter(vibe.filter);
                  const list = matching.length > 0 ? matching : CURATED_SONGS;
                  playSong(list[0], list);
                  showToast(`Streaming ${vibe.name} Mix ✨`);
                }
              }}
              className={`group p-3.5 rounded-2xl bg-gradient-to-br ${vibe.gradient} border border-white/5 cursor-pointer shadow-lg hover:shadow-2xl transition duration-300 hover:scale-[1.02] flex flex-col justify-between relative overflow-hidden focus:outline-none focus:ring-2 focus:ring-rose-500`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-bold text-white tracking-tight">{vibe.name}</span>
                <div className="w-7 h-7 rounded-full bg-white/10 group-hover:bg-rose-600 text-white flex items-center justify-center transition shadow-md">
                  <Play size={12} fill="currentColor" className="ml-0.5" />
                </div>
              </div>
              <p className="text-[11px] text-gray-400 line-clamp-1">{vibe.subtitle}</p>
              {/* subtle bottom shine */}
              <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent opacity-0 group-hover:opacity-100 transition" />
            </div>
          ))}
        </div>
      </div>

      {/* Recently Played Row (Lightweight localStorage History) */}
      {recentlyPlayed.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm sm:text-base font-black text-white tracking-tight flex items-center gap-2">
              <Clock size={16} className="text-rose-500" />
              <span>Recently Played</span>
            </h3>
            <span className="text-xs text-gray-500">{recentlyPlayed.length} tracks</span>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-2 custom-scrollbar">
            {recentlyPlayed.slice(0, 12).map((song) => {
              const isPlayingThis = currentSong?.id === song.id && isPlaying;
              return (
                <div
                  key={`recent-${song.id}-${song.youtubeId}`}
                  onClick={() => playSong(song, recentlyPlayed)}
                  className="group w-36 sm:w-40 flex-shrink-0 bg-[#14141c] hover:bg-[#1c1c28] border border-white/5 hover:border-rose-500/30 p-2.5 rounded-2xl cursor-pointer transition"
                >
                  <div className="relative aspect-square rounded-xl overflow-hidden mb-2 bg-[#222230]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={song.cover} alt={song.title} loading="lazy" className="w-full h-full object-cover" />
                    <div
                      className={`absolute inset-0 bg-black/45 flex items-center justify-center transition ${
                        isPlayingThis ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                      }`}
                    >
                      <div className="w-9 h-9 rounded-full bg-rose-600 text-white flex items-center justify-center shadow-lg">
                        <Play size={14} fill="currentColor" className="ml-0.5" />
                      </div>
                    </div>
                  </div>
                  <p className={`text-xs font-semibold truncate ${isPlayingThis ? 'text-rose-400' : 'text-white'}`}>
                    {song.title}
                  </p>
                  <p className="text-[11px] text-gray-400 truncate">{song.artist}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* =========================================================================
          🔥 DAILY TRENDING TOP 25 CAROUSEL / SHELF
         ========================================================================= */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-rose-600 to-amber-500 flex items-center justify-center text-white shadow-md shadow-rose-600/30">
              <Flame size={16} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm sm:text-base font-black text-white tracking-tight">
                  Daily Trending Top 25
                </h3>
                <span className="px-2 py-0.5 text-[9px] font-extrabold uppercase bg-rose-500/20 text-rose-400 border border-rose-500/30 rounded-full animate-pulse">
                  Updated Today
                </span>
              </div>
              <p className="text-[11px] text-gray-400">
                Fresh viral hits trending across India & global charts today
              </p>
            </div>
          </div>

          {dailyTop25.length > 0 && (
            <button
              onClick={() => {
                playSong(dailyTop25[0], dailyTop25);
                showToast('Streaming Daily Top 25 Non-Stop 🔥');
              }}
              className="flex items-center gap-1.5 px-3.5 py-1.5 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold rounded-full shadow-lg shadow-rose-600/30 transition active:scale-95 flex-shrink-0"
            >
              <Play size={13} fill="currentColor" />
              <span>Play All 25</span>
            </button>
          )}
        </div>

        {/* Horizontal Scrollable Carousel Cards */}
        <div className="flex gap-3 overflow-x-auto pb-2 pt-1 custom-scrollbar -mx-2 px-2 scroll-smooth">
          {(dailyTop25.length > 0 ? dailyTop25 : CURATED_SONGS.slice(0, 25)).map((song, index) => {
            const isPlayingThis = currentSong?.id === song.id && isPlaying;
            const isLiked = isSongLiked(song.id);
            const rank = index + 1;

            return (
              <div
                key={song.id}
                onClick={() => {
                  const targetList = dailyTop25.length > 0 ? dailyTop25 : CURATED_SONGS.slice(0, 25);
                  playSong(song, targetList);
                  showToast(`Playing #${rank} ${song.title}`);
                }}
                className="group relative flex-shrink-0 w-36 sm:w-44 p-2.5 sm:p-3 rounded-2xl bg-[#14141c]/90 hover:bg-[#1a1a24] border border-white/5 hover:border-white/15 cursor-pointer transition-all duration-300 shadow-lg hover:shadow-xl hover:-translate-y-1 flex flex-col justify-between select-none"
              >
                {/* Cover Art with Rank Badge */}
                <div className="relative aspect-square w-full rounded-xl overflow-hidden mb-2.5 bg-[#20202a]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={song.cover}
                    alt={song.title}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />

                  {/* Rank Badge */}
                  <div
                    className={`absolute top-2 left-2 px-2 py-0.5 rounded-md text-[10px] font-black text-white shadow-md backdrop-blur-md ${
                      rank === 1
                        ? 'bg-amber-500 text-black'
                        : rank === 2
                        ? 'bg-slate-300 text-black'
                        : rank === 3
                        ? 'bg-amber-700 text-white'
                        : 'bg-black/60 text-white'
                    }`}
                  >
                    #{rank}
                  </div>

                  {/* Hover Play Circle or Live Equalizer */}
                  <div
                    className={`absolute inset-0 bg-black/40 flex items-center justify-center transition-opacity ${
                      isPlayingThis ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                    }`}
                  >
                    {isPlayingThis ? (
                      <div className="w-10 h-10 rounded-full bg-rose-600 text-white flex items-center justify-center shadow-lg">
                        <div className="flex items-center gap-0.5">
                          <span className="w-1 bg-white rounded-full animate-eq-1" />
                          <span className="w-1 bg-white rounded-full animate-eq-2" />
                          <span className="w-1 bg-white rounded-full animate-eq-3" />
                        </div>
                      </div>
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-rose-600 text-white flex items-center justify-center shadow-lg transform group-hover:scale-110 transition">
                        <Play size={18} fill="currentColor" className="ml-0.5" />
                      </div>
                    )}
                  </div>
                </div>

                {/* Song Meta */}
                <div className="space-y-0.5">
                  <h4
                    className={`text-xs font-bold truncate ${
                      isPlayingThis ? 'text-rose-400' : 'text-white group-hover:text-rose-300'
                    }`}
                    title={song.title}
                  >
                    {song.title}
                  </h4>
                  <p className="text-[11px] text-gray-400 truncate" title={song.artist}>
                    {song.artist}
                  </p>
                </div>

                {/* Bottom Row: Duration, Add to Playlist & Like */}
                <div className="flex items-center justify-between mt-2 pt-2 border-t border-white/5 text-[10px] text-gray-400">
                  <span className="font-mono">{song.durationFormatted || '3:30'}</span>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setAddToPlaylistSong(song);
                      }}
                      aria-label={`Add ${song.title} to playlist`}
                      title="Add to playlist"
                      className="p-1 rounded-full hover:bg-white/10 text-gray-400 hover:text-white transition"
                    >
                      <ListPlus size={13} />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleLikeSong(song.id, song);
                        showToast(isLiked ? 'Removed from Liked' : 'Saved to Liked ❤️');
                      }}
                      aria-label={isLiked ? `Unlike ${song.title}` : `Like ${song.title}`}
                      aria-pressed={isLiked}
                      className={`p-1 rounded-full hover:bg-white/10 transition ${
                        isLiked ? 'text-rose-500' : 'text-gray-400 hover:text-white'
                      }`}
                    >
                      <Heart size={13} fill={isLiked ? 'currentColor' : 'none'} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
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
      <div className="space-y-3.5 rounded-2xl p-4 sm:p-5 shadow-lg" style={{ background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.06)' }}>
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

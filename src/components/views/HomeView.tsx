'use client';

import React, { useState } from 'react';
import { usePlayer } from '@/context/PlayerContext';
import { useMusic } from '@/context/MusicContext';
import { CURATED_SONGS, MOODS, TOP_ARTISTS } from '@/data/mockData';
import {
  Play,
  Plus,
  Heart,
  ChevronRight,
  Sparkles,
  Flame,
  Disc3,
  Headphones,
  Activity,
  Users,
  Film,
  Music,
  Coffee,
} from 'lucide-react';
import { Song, Playlist } from '@/types/music';
import VinylShowcase from '@/components/ui/VinylShowcase';
import TiltCard from '@/components/ui/TiltCard';

export default function HomeView() {
  const { playSong, playDirectYouTubePlaylist, currentSong, isPlaying } = usePlayer();
  const {
    setCurrentView,
    isSongLiked,
    toggleLikeSong,
    addSongToPlaylist,
    playlists,
    setSelectedPlaylistId,
    setSelectedArtistId,
    likedSongIds,
    allSongs,
  } = useMusic();

  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const activeSong = currentSong || CURATED_SONGS[0];

  // Dynamic Mood Filter
  const filteredByMood = selectedMood
    ? CURATED_SONGS.filter((s) => s.mood?.includes(selectedMood))
    : null;

  // Spotify Category Filter for Playlists
  const displayedPlaylists =
    selectedCategory === 'All'
      ? playlists
      : playlists.filter(
          (pl) =>
            pl.title.toLowerCase().includes(selectedCategory.toLowerCase()) ||
            pl.description.toLowerCase().includes(selectedCategory.toLowerCase())
        );

  // Smart Context-Aware Recommendation Engine
  const recommendedSongs = CURATED_SONGS.filter(
    (s) =>
      s.id !== activeSong.id &&
      (s.genre.toLowerCase() === activeSong.genre.toLowerCase() ||
        s.artist.toLowerCase().includes(activeSong.artist.split(',')[0].trim().toLowerCase()) ||
        s.mood?.some((m) => activeSong.mood?.includes(m)))
  ).slice(0, 6);

  // Deep Curated Genre & Mood Shelves (Endless Catalog)
  const haryanviHits = CURATED_SONGS.filter((s) => s.genre === 'Haryanvi').slice(0, 12);
  const bollywoodHits = CURATED_SONGS.filter((s) => s.genre === 'Bollywood').slice(0, 12);
  const punjabiHits = CURATED_SONGS.filter((s) => s.genre === 'Punjabi').slice(0, 12);
  const romanticHits = CURATED_SONGS.filter((s) => s.mood?.includes('Romantic')).slice(0, 12);
  const indieHits = CURATED_SONGS.filter((s) => s.genre === 'Indie').slice(0, 12);

  const handleMoodSelect = (moodId: string, moodName: string) => {
    if (selectedMood === moodId) {
      setSelectedMood(null);
    } else {
      setSelectedMood(moodId);
      const matched = CURATED_SONGS.filter((s) => s.mood?.includes(moodId));
      if (matched.length > 0) {
        playSong(matched[0], matched);
        showToast(`Playing ${moodName} Vibe Mix 🎵`);
      }
    }
  };

  const handlePlayPlaylist = (e: React.MouseEvent, pl: Playlist) => {
    e.stopPropagation();
    if (pl.youtubePlaylistId) {
      playDirectYouTubePlaylist(pl.youtubePlaylistId, pl.title);
      showToast(`Streaming YouTube Playlist: ${pl.title} 🔴`);
      return;
    }
    if (pl.songs.length > 0) {
      playSong(pl.songs[0], pl.songs);
      showToast(`Playing Playlist: ${pl.title} 🎶`);
    }
  };

  const handlePlaySongWithFeedback = (song: Song, list?: Song[]) => {
    playSong(song, list);
    showToast(`Now Streaming: ${song.title} • ${song.artist}`);
  };

  return (
    <div className="w-full px-6 md:px-8 py-6 space-y-12 pb-56 animate-fade-in relative">
      {/* Sleek Floating Toast Notification */}
      {toastMessage && (
        <div className="fixed top-20 right-8 z-50 bg-[#1e1e28]/95 backdrop-blur-md border border-rose-500/40 text-white text-xs font-semibold px-4 py-2.5 rounded-2xl shadow-2xl shadow-rose-600/20 flex items-center gap-2 animate-bounce">
          <Sparkles size={14} className="text-rose-500" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 🟢 Spotify-Style Dynamic Greeting & 6 Quick-Access Cards */}
      <div className="space-y-4">
        {/* Dynamic Greeting & Category Filter Pills */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl md:text-3xl font-black text-white tracking-tight flex items-center gap-2">
              <span>{getGreeting()}</span>
              <span className="text-rose-500 text-xl md:text-2xl">✨</span>
            </h2>
            <p className="text-xs text-gray-400 mt-0.5">
              Welcome to ByteBeats • Your personal soundtrack, unlimited & direct
            </p>
          </div>

          {/* Quick Filter Pills (Spotify Chips) */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 custom-scrollbar">
            {['All', 'Bollywood', 'Punjabi', 'Romantic', 'Chill', 'Workout'].map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category === selectedCategory ? 'All' : category)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all duration-200 cursor-pointer ${
                  selectedCategory === category
                    ? 'bg-rose-600 text-white shadow-md shadow-rose-600/30 scale-105'
                    : 'bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white border border-white/5'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        {/* 6 Quick-Access Cards (Spotify Signature Grid) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {/* Liked Songs Quick Card */}
          <div
            onClick={() => setCurrentView('liked')}
            className="group flex items-center justify-between bg-[#181822]/90 hover:bg-[#252533] rounded-xl overflow-hidden cursor-pointer transition-all duration-300 border border-white/5 shadow-md pr-4"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-16 h-16 bg-gradient-to-br from-rose-600 to-pink-600 flex items-center justify-center flex-shrink-0 shadow-lg shadow-rose-600/30">
                <Heart size={24} fill="white" className="text-white drop-shadow" />
              </div>
              <div className="min-w-0">
                <h4 className="text-sm font-bold text-white truncate">Liked Songs</h4>
                <p className="text-[11px] text-gray-400 font-mono">{likedSongIds.length} songs</p>
              </div>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                const likedList = allSongs.filter((s) => likedSongIds.includes(s.id));
                if (likedList.length > 0) {
                  playSong(likedList[0], likedList);
                  showToast('Playing Liked Songs ❤️');
                } else {
                  showToast('Save songs with ❤️ first!');
                }
              }}
              className="w-10 h-10 rounded-full bg-rose-600 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 shadow-xl shadow-rose-600/50 hover:scale-105 active:scale-95 flex-shrink-0"
              title="Play Liked Songs"
            >
              <Play size={16} fill="currentColor" className="ml-0.5" />
            </button>
          </div>

          {/* 5 Top Blockbuster Playlists */}
          {playlists.slice(0, 5).map((pl) => (
            <div
              key={pl.id}
              onClick={() => {
                setSelectedPlaylistId(pl.id);
                setCurrentView('playlist-detail');
              }}
              className="group flex items-center justify-between bg-[#181822]/90 hover:bg-[#252533] rounded-xl overflow-hidden cursor-pointer transition-all duration-300 border border-white/5 shadow-md pr-4"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-16 h-16 rounded-none overflow-hidden flex-shrink-0 bg-[#242430]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={pl.cover}
                    alt={pl.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="min-w-0">
                  <h4 className="text-sm font-bold text-white truncate">{pl.title}</h4>
                  <p className="text-[11px] text-gray-400 font-mono">{pl.songs.length} tracks</p>
                </div>
              </div>
              <button
                onClick={(e) => handlePlayPlaylist(e, pl)}
                className="w-10 h-10 rounded-full bg-rose-600 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 shadow-xl shadow-rose-600/50 hover:scale-105 active:scale-95 flex-shrink-0"
                title={`Play ${pl.title}`}
              >
                <Play size={16} fill="currentColor" className="ml-0.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* 🌟 3D Master Vinyl & Kinetic Turntable Showcase (Motion Referral Feature) */}
      <VinylShowcase />

      {/* "Dil Ki Baat / Mood Radar" Interactive Emotional Bar */}
      <div className="bg-gradient-to-r from-[#17141f] via-[#1a1420] to-[#14141c] border border-white/10 rounded-3xl p-5 md:p-6 shadow-xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/20 text-rose-400 text-xs font-bold uppercase tracking-wider mb-1">
              <Activity size={13} className="animate-pulse" />
              <span>Dil Ki Baat • Instant Vibe Matcher</span>
            </div>
            <h2 className="text-xl md:text-2xl font-black text-white tracking-tight">
              Aapka Mood Kaisa Hai Aaj?
            </h2>
            <p className="text-xs text-gray-400">
              Apne dil ki feeling select karein — ByteBeats turant us vibe ka perfect soundtrack chala dega
            </p>
          </div>

          {selectedMood && (
            <button
              onClick={() => setSelectedMood(null)}
              className="text-xs font-semibold text-rose-400 hover:text-rose-300 self-start md:self-auto bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded-full transition"
            >
              Reset Vibe
            </button>
          )}
        </div>

        {/* Mood Chips Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-2.5">
          {MOODS.map((m) => {
            const isSelected = selectedMood === m.id;
            return (
              <button
                key={m.id}
                onClick={() => handleMoodSelect(m.id, m.name)}
                className={`flex flex-col p-3 rounded-2xl border transition-all text-left group active:scale-95 ${
                  isSelected
                    ? 'bg-rose-600 text-white border-rose-500 shadow-lg shadow-rose-600/40 scale-[1.03]'
                    : 'bg-[#15151e]/80 hover:bg-[#1f1f2b] text-gray-300 hover:text-white border-white/5 hover:border-white/10'
                }`}
              >
                <span className="text-xs font-bold truncate">{m.name}</span>
                <span className="text-[10px] text-gray-400 group-hover:text-gray-300 line-clamp-1 mt-0.5">
                  {m.tagline}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Mood Filter Results (If selected) */}
      {filteredByMood && (
        <div className="space-y-4 bg-[#14141c]/60 border border-rose-500/30 p-5 rounded-3xl">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Sparkles size={18} className="text-rose-500" />
                <span>{selectedMood} Special Vibe Mix</span>
              </h3>
              <p className="text-xs text-gray-400">Matched {filteredByMood.length} perfect songs for your mood</p>
            </div>
            <button
              onClick={() => handlePlaySongWithFeedback(filteredByMood[0], filteredByMood)}
              className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold rounded-full shadow-md shadow-rose-600/30 flex items-center gap-2"
            >
              <Play size={14} fill="currentColor" />
              <span>Play All Vibe</span>
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {filteredByMood.map((song) => (
              <TiltCard
                key={song.id}
                onClick={() => handlePlaySongWithFeedback(song, filteredByMood)}
                className="group bg-[#171722] hover:bg-[#20202e] border border-white/5 hover:border-rose-500/40 p-3 rounded-2xl cursor-pointer transition shadow-md flex flex-col"
              >
                <div className="relative aspect-square rounded-xl overflow-hidden mb-3 bg-[#242430]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={song.cover} alt={song.title} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition">
                    <div className="w-10 h-10 rounded-full bg-rose-600 text-white flex items-center justify-center shadow-lg shadow-rose-600/40">
                      <Play size={16} fill="currentColor" className="ml-0.5" />
                    </div>
                  </div>
                </div>
                <h4 className="text-xs font-semibold text-white truncate group-hover:text-rose-400 transition">{song.title}</h4>
                <p className="text-[11px] text-gray-400 truncate mt-0.5">{song.artist}</p>
              </TiltCard>
            ))}
          </div>
        </div>
      )}

      {/* 🎵 Spotify-Grade Curated Playlists */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Disc3 size={18} className="text-rose-500" />
              <span>Made For You • Spotify-Grade Playlists</span>
            </h3>
            <p className="text-xs text-gray-400 mt-0.5">
              Top 50 India, Hot Hits Hindi, Punjabi 101, 3 AM Drives & Lo-Fi Beats
            </p>
          </div>
          <button
            onClick={() => setCurrentView('playlists')}
            className="text-xs font-semibold text-gray-400 hover:text-white flex items-center gap-1 transition"
          >
            <span>View All ({playlists.length})</span>
            <ChevronRight size={14} />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {displayedPlaylists.map((pl) => (
            <TiltCard
              key={pl.id}
              onClick={() => {
                setSelectedPlaylistId(pl.id);
                setCurrentView('playlist-detail');
              }}
              className="group bg-[#15151d] hover:bg-[#1e1e29] border border-white/5 hover:border-rose-500/40 p-3 rounded-2xl cursor-pointer shadow-lg hover:shadow-2xl transition duration-300"
            >
              <div className="relative aspect-square rounded-xl overflow-hidden mb-3 bg-[#242430] shadow-md">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={pl.cover}
                  alt={pl.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                {(pl.songs.length > 0 || pl.youtubePlaylistId) && (
                  <button
                    onClick={(e) => handlePlayPlaylist(e, pl)}
                    className="absolute bottom-2.5 right-2.5 w-10 h-10 rounded-full bg-rose-600 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 shadow-xl shadow-rose-600/50 hover:scale-110 active:scale-95 z-10"
                    title="Play Playlist"
                  >
                    <Play size={16} fill="currentColor" className="ml-0.5" />
                  </button>
                )}

                <div className="absolute top-2 left-2 px-2 py-0.5 bg-black/70 backdrop-blur-md rounded-md text-[9px] font-bold text-white/90 flex items-center gap-1">
                  {pl.youtubePlaylistId ? (
                    <>
                      <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping" />
                      <span className="text-red-400">YT Live</span>
                    </>
                  ) : (
                    <span>{pl.songs.length} Tracks</span>
                  )}
                </div>
              </div>

              <h4 className="text-xs font-bold text-white truncate group-hover:text-rose-400 transition">
                {pl.title}
              </h4>
              <p className="text-[11px] text-gray-400 line-clamp-2 mt-1 leading-snug">
                {pl.description}
              </p>
            </TiltCard>
          ))}
        </div>
      </div>

      {/* Smart AI Suggestions ("Because You Loved [Active Song]") with 3D Tilt Cards */}
      {recommendedSongs.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <Headphones size={17} className="text-rose-500" />
                <h3 className="text-lg font-bold text-white tracking-tight">
                  Because You Love "{activeSong.title}"
                </h3>
              </div>
              <p className="text-xs text-gray-400 mt-0.5">
                AI Vibe Matcher: Similar acoustic texture, mood, and rhythm to keep the feeling going
              </p>
            </div>
            <button
              onClick={() => handlePlaySongWithFeedback(recommendedSongs[0], recommendedSongs)}
              className="text-xs font-semibold text-rose-400 hover:text-rose-300 flex items-center gap-1 transition"
            >
              <span>Play Smart Mix</span>
              <ChevronRight size={14} />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {recommendedSongs.map((song) => {
              const isPlayingThis = currentSong?.id === song.id && isPlaying;
              const isLiked = isSongLiked(song.id);

              return (
                <TiltCard
                  key={song.id}
                  onClick={() => handlePlaySongWithFeedback(song, recommendedSongs)}
                  className="group bg-[#15151c] hover:bg-[#1d1d27] border border-white/5 hover:border-white/10 p-3 rounded-2xl cursor-pointer shadow-md"
                >
                  <div className="relative w-full aspect-square rounded-xl overflow-hidden mb-3 bg-[#242430]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={song.cover}
                      alt={song.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />

                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition">
                      <div className="w-10 h-10 rounded-full bg-rose-600 text-white flex items-center justify-center shadow-lg shadow-rose-600/40">
                        <Play size={16} fill="currentColor" className="ml-0.5" />
                      </div>
                    </div>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleLikeSong(song.id);
                        showToast(isLiked ? 'Removed from Liked' : 'Saved to Liked Songs ❤️');
                      }}
                      className={`absolute top-2.5 right-2.5 p-1.5 rounded-full bg-black/60 backdrop-blur-md transition ${
                        isLiked ? 'text-rose-500' : 'text-white/70 opacity-0 group-hover:opacity-100 hover:text-white'
                      }`}
                    >
                      <Heart size={14} fill={isLiked ? 'currentColor' : 'none'} />
                    </button>
                  </div>

                  <h4 className="text-xs font-semibold text-white truncate group-hover:text-rose-400 transition">
                    {song.title}
                  </h4>
                  <p className="text-[11px] text-gray-400 truncate mt-0.5">{song.artist}</p>
                </TiltCard>
              );
            })}
          </div>
        </div>
      )}

      {/* Trending Songs In India */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Flame size={18} className="text-rose-500" />
              <span>Trending Songs In India</span>
            </h3>
            <p className="text-xs text-gray-400 mt-0.5">Most streamed chartbusters this week</p>
          </div>
          <button
            onClick={() => setCurrentView('trending')}
            className="text-xs font-semibold text-gray-400 hover:text-white flex items-center gap-1 transition"
          >
            <span>See All</span>
            <ChevronRight size={14} />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {CURATED_SONGS.slice(0, 12).map((song) => {
            const isPlayingThis = currentSong?.id === song.id && isPlaying;
            const isLiked = isSongLiked(song.id);

            return (
              <TiltCard
                key={song.id}
                onClick={() => handlePlaySongWithFeedback(song, CURATED_SONGS)}
                className="group bg-[#15151c] hover:bg-[#1e1e27] border border-white/5 hover:border-white/10 p-3 rounded-2xl cursor-pointer shadow-md"
              >
                <div className="relative w-full aspect-square rounded-xl overflow-hidden mb-3 bg-[#242430]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={song.cover}
                    alt={song.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />

                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition">
                    <div className="w-10 h-10 rounded-full bg-rose-600 text-white flex items-center justify-center shadow-lg shadow-rose-600/40">
                      <Play size={16} fill="currentColor" className="ml-0.5" />
                    </div>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleLikeSong(song.id);
                      showToast(isLiked ? 'Removed from Liked' : 'Saved to Liked Songs ❤️');
                    }}
                    className={`absolute top-2.5 right-2.5 p-1.5 rounded-full bg-black/60 backdrop-blur-md transition ${
                      isLiked ? 'text-rose-500' : 'text-white/70 opacity-0 group-hover:opacity-100 hover:text-white'
                    }`}
                  >
                    <Heart size={14} fill={isLiked ? 'currentColor' : 'none'} />
                  </button>
                </div>

                <h4 className="text-xs font-semibold text-white truncate group-hover:text-rose-400 transition">
                  {song.title}
                </h4>
                <p className="text-[11px] text-gray-400 truncate mt-0.5">{song.artist}</p>
              </TiltCard>
            );
          })}
        </div>
      </div>

      {/* Top Artists Spotlight with 3D Tilt */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Users size={18} className="text-rose-500" />
              <span>Popular Artists • Sangeet Ke Sitare</span>
            </h3>
            <p className="text-xs text-gray-400 mt-0.5">Explore discography, albums & top hits of your favorite artists</p>
          </div>
          <button
            onClick={() => setCurrentView('artists')}
            className="text-xs font-semibold text-gray-400 hover:text-white flex items-center gap-1 transition"
          >
            <span>See All (10+)</span>
            <ChevronRight size={14} />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
          {TOP_ARTISTS.map((artist) => (
            <TiltCard
              key={artist.id}
              onClick={() => {
                setSelectedArtistId(artist.id);
                setCurrentView('artist');
              }}
              className="bg-[#15151c] hover:bg-[#1d1d26] border border-white/5 hover:border-rose-500/30 p-4 rounded-2xl flex flex-col items-center text-center cursor-pointer group shadow-md"
            >
              <div className="w-20 h-20 rounded-full overflow-hidden mb-3 border-2 border-white/10 group-hover:border-rose-500/50 group-hover:scale-105 transition duration-300 shadow-xl">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={artist.avatar} alt={artist.name} className="w-full h-full object-cover" />
              </div>
              <h4 className="text-xs font-bold text-white truncate group-hover:text-rose-400 transition w-full">
                {artist.name}
              </h4>
              <p className="text-[10px] text-gray-400 truncate mt-0.5 w-full">{artist.role}</p>
              <p className="text-[10px] text-rose-500/80 font-mono mt-1">{artist.followers}</p>
            </TiltCard>
          ))}
        </div>
      </div>

      {/* 💃 Haryanvi & Desi Viral Hits Shelf */}
      {haryanviHits.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Music size={18} className="text-rose-500" />
                <span>Haryanvi & Desi Viral Hits • Dhol & Bass</span>
              </h3>
              <p className="text-xs text-gray-400 mt-0.5">Uncha Nicha Rasta, 52 Gaj Ka Daman, Gypsy & regional bangers</p>
            </div>
            <button
              onClick={() => handlePlaySongWithFeedback(haryanviHits[0], haryanviHits)}
              className="text-xs font-semibold text-rose-400 hover:text-rose-300 flex items-center gap-1 transition"
            >
              <span>Play All</span>
              <ChevronRight size={14} />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4">
            {haryanviHits.map((song) => {
              const isPlayingThis = currentSong?.id === song.id && isPlaying;
              const isLiked = isSongLiked(song.id);

              return (
                <TiltCard
                  key={song.id}
                  onClick={() => handlePlaySongWithFeedback(song, haryanviHits)}
                  className="group bg-[#15151c] hover:bg-[#1e1e27] border border-white/5 hover:border-white/10 p-3 rounded-2xl cursor-pointer shadow-md transition"
                >
                  <div className="relative w-full aspect-square rounded-xl overflow-hidden mb-2.5 bg-[#242430]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={song.cover} alt={song.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition">
                      <div className="w-10 h-10 rounded-full bg-rose-600 text-white flex items-center justify-center shadow-lg shadow-rose-600/40">
                        <Play size={16} fill="currentColor" className="ml-0.5" />
                      </div>
                    </div>
                  </div>

                  <h4 className={`text-xs font-semibold truncate ${isPlayingThis ? 'text-rose-400' : 'text-white'}`}>
                    {song.title}
                  </h4>
                  <p className="text-[11px] text-gray-400 truncate mt-0.5">{song.artist}</p>
                </TiltCard>
              );
            })}
          </div>
        </div>
      )}

      {/* 🎬 1. Bollywood Blockbusters Shelf */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Film size={18} className="text-rose-500" />
              <span>Bollywood Blockbusters • Cinema Ke Superhits</span>
            </h3>
            <p className="text-xs text-gray-400 mt-0.5">Animal, Brahmāstra, Kabir Singh, YJHD & Dilwale classics</p>
          </div>
          <button
            onClick={() => handlePlaySongWithFeedback(bollywoodHits[0], bollywoodHits)}
            className="text-xs font-semibold text-rose-400 hover:text-rose-300 flex items-center gap-1 transition"
          >
            <span>Play All</span>
            <ChevronRight size={14} />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4">
          {bollywoodHits.map((song) => {
            const isPlayingThis = currentSong?.id === song.id && isPlaying;
            const isLiked = isSongLiked(song.id);

            return (
              <TiltCard
                key={song.id}
                onClick={() => handlePlaySongWithFeedback(song, bollywoodHits)}
                className="group bg-[#15151c] hover:bg-[#1e1e27] border border-white/5 hover:border-white/10 p-3 rounded-2xl cursor-pointer shadow-md transition"
              >
                <div className="relative w-full aspect-square rounded-xl overflow-hidden mb-2.5 bg-[#242430]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={song.cover} alt={song.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition">
                    <div className="w-10 h-10 rounded-full bg-rose-600 text-white flex items-center justify-center shadow-lg shadow-rose-600/40">
                      <Play size={16} fill="currentColor" className="ml-0.5" />
                    </div>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleLikeSong(song.id);
                      showToast(isLiked ? 'Removed from Liked' : 'Saved to Liked Songs ❤️');
                    }}
                    className={`absolute top-2 right-2 p-1.5 rounded-full bg-black/60 backdrop-blur-md transition ${
                      isLiked ? 'text-rose-500' : 'text-white/70 opacity-0 group-hover:opacity-100 hover:text-white'
                    }`}
                  >
                    <Heart size={13} fill={isLiked ? 'currentColor' : 'none'} />
                  </button>
                </div>
                <h4 className="text-xs font-semibold text-white truncate group-hover:text-rose-400 transition">{song.title}</h4>
                <p className="text-[11px] text-gray-400 truncate mt-0.5">{song.artist}</p>
              </TiltCard>
            );
          })}
        </div>
      </div>

      {/* 🚜 2. Punjabi Powerhouse & Club Bangers Shelf */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Flame size={18} className="text-orange-500" />
              <span>Punjabi Powerhouse • Non-Stop Bangers</span>
            </h3>
            <p className="text-xs text-gray-400 mt-0.5">Diljit Dosanjh, Karan Aujla, AP Dhillon & high-voltage bass</p>
          </div>
          <button
            onClick={() => handlePlaySongWithFeedback(punjabiHits[0], punjabiHits)}
            className="text-xs font-semibold text-rose-400 hover:text-rose-300 flex items-center gap-1 transition"
          >
            <span>Play All</span>
            <ChevronRight size={14} />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4">
          {punjabiHits.map((song) => {
            const isPlayingThis = currentSong?.id === song.id && isPlaying;
            const isLiked = isSongLiked(song.id);

            return (
              <TiltCard
                key={song.id}
                onClick={() => handlePlaySongWithFeedback(song, punjabiHits)}
                className="group bg-[#15151c] hover:bg-[#1e1e27] border border-white/5 hover:border-white/10 p-3 rounded-2xl cursor-pointer shadow-md transition"
              >
                <div className="relative w-full aspect-square rounded-xl overflow-hidden mb-2.5 bg-[#242430]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={song.cover} alt={song.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition">
                    <div className="w-10 h-10 rounded-full bg-rose-600 text-white flex items-center justify-center shadow-lg shadow-rose-600/40">
                      <Play size={16} fill="currentColor" className="ml-0.5" />
                    </div>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleLikeSong(song.id);
                      showToast(isLiked ? 'Removed from Liked' : 'Saved to Liked Songs ❤️');
                    }}
                    className={`absolute top-2 right-2 p-1.5 rounded-full bg-black/60 backdrop-blur-md transition ${
                      isLiked ? 'text-rose-500' : 'text-white/70 opacity-0 group-hover:opacity-100 hover:text-white'
                    }`}
                  >
                    <Heart size={13} fill={isLiked ? 'currentColor' : 'none'} />
                  </button>
                </div>
                <h4 className="text-xs font-semibold text-white truncate group-hover:text-rose-400 transition">{song.title}</h4>
                <p className="text-[11px] text-gray-400 truncate mt-0.5">{song.artist}</p>
              </TiltCard>
            );
          })}
        </div>
      </div>

      {/* ❤️ 3. Romantic Melodies & Late Night Long Drive Shelf */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Heart size={18} className="text-rose-500" fill="currentColor" />
              <span>Late Night Long Drive • Dil Ke Afsaane</span>
            </h3>
            <p className="text-xs text-gray-400 mt-0.5">Tum Hi Ho, Channa Mereya, O Maahi, Satranga & soul-stirring ballads</p>
          </div>
          <button
            onClick={() => handlePlaySongWithFeedback(romanticHits[0], romanticHits)}
            className="text-xs font-semibold text-rose-400 hover:text-rose-300 flex items-center gap-1 transition"
          >
            <span>Play All</span>
            <ChevronRight size={14} />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4">
          {romanticHits.map((song) => {
            const isPlayingThis = currentSong?.id === song.id && isPlaying;
            const isLiked = isSongLiked(song.id);

            return (
              <TiltCard
                key={song.id}
                onClick={() => handlePlaySongWithFeedback(song, romanticHits)}
                className="group bg-[#15151c] hover:bg-[#1e1e27] border border-white/5 hover:border-white/10 p-3 rounded-2xl cursor-pointer shadow-md transition"
              >
                <div className="relative w-full aspect-square rounded-xl overflow-hidden mb-2.5 bg-[#242430]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={song.cover} alt={song.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition">
                    <div className="w-10 h-10 rounded-full bg-rose-600 text-white flex items-center justify-center shadow-lg shadow-rose-600/40">
                      <Play size={16} fill="currentColor" className="ml-0.5" />
                    </div>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleLikeSong(song.id);
                      showToast(isLiked ? 'Removed from Liked' : 'Saved to Liked Songs ❤️');
                    }}
                    className={`absolute top-2 right-2 p-1.5 rounded-full bg-black/60 backdrop-blur-md transition ${
                      isLiked ? 'text-rose-500' : 'text-white/70 opacity-0 group-hover:opacity-100 hover:text-white'
                    }`}
                  >
                    <Heart size={13} fill={isLiked ? 'currentColor' : 'none'} />
                  </button>
                </div>
                <h4 className="text-xs font-semibold text-white truncate group-hover:text-rose-400 transition">{song.title}</h4>
                <p className="text-[11px] text-gray-400 truncate mt-0.5">{song.artist}</p>
              </TiltCard>
            );
          })}
        </div>
      </div>

      {/* ☕ 4. Acoustic Indie & Midnight Lo-Fi Shelf */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Coffee size={18} className="text-amber-500" />
              <span>Acoustic Indie & 3 AM Lo-Fi • Peaceful Coffee Vibe</span>
            </h3>
            <p className="text-xs text-gray-400 mt-0.5">Anuv Jain, Prateek Kuhad, acoustic guitars & gentle rain ambiance</p>
          </div>
          <button
            onClick={() => handlePlaySongWithFeedback(indieHits[0], indieHits)}
            className="text-xs font-semibold text-rose-400 hover:text-rose-300 flex items-center gap-1 transition"
          >
            <span>Play All</span>
            <ChevronRight size={14} />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4">
          {indieHits.map((song) => {
            const isPlayingThis = currentSong?.id === song.id && isPlaying;
            const isLiked = isSongLiked(song.id);

            return (
              <TiltCard
                key={song.id}
                onClick={() => handlePlaySongWithFeedback(song, indieHits)}
                className="group bg-[#15151c] hover:bg-[#1e1e27] border border-white/5 hover:border-white/10 p-3 rounded-2xl cursor-pointer shadow-md transition"
              >
                <div className="relative w-full aspect-square rounded-xl overflow-hidden mb-2.5 bg-[#242430]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={song.cover} alt={song.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition">
                    <div className="w-10 h-10 rounded-full bg-rose-600 text-white flex items-center justify-center shadow-lg shadow-rose-600/40">
                      <Play size={16} fill="currentColor" className="ml-0.5" />
                    </div>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleLikeSong(song.id);
                      showToast(isLiked ? 'Removed from Liked' : 'Saved to Liked Songs ❤️');
                    }}
                    className={`absolute top-2 right-2 p-1.5 rounded-full bg-black/60 backdrop-blur-md transition ${
                      isLiked ? 'text-rose-500' : 'text-white/70 opacity-0 group-hover:opacity-100 hover:text-white'
                    }`}
                  >
                    <Heart size={13} fill={isLiked ? 'currentColor' : 'none'} />
                  </button>
                </div>
                <h4 className="text-xs font-semibold text-white truncate group-hover:text-rose-400 transition">{song.title}</h4>
                <p className="text-[11px] text-gray-400 truncate mt-0.5">{song.artist}</p>
              </TiltCard>
            );
          })}
        </div>
      </div>
    </div>
  );
}

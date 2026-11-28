'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useMusic } from '@/context/MusicContext';
import { usePlayer } from '@/context/PlayerContext';
import { CURATED_SONGS } from '@/data/mockData';
import { Song } from '@/types/music';
import { Search, Play, Heart, Sparkles, Video, Loader2, Music2, TrendingUp } from 'lucide-react';
import TiltCard from '@/components/ui/TiltCard';

const POPULAR_SEARCH_TAGS = [
  'Arijit Singh',
  'Animal',
  'Diljit Dosanjh',
  'Kabir Singh',
  'AP Dhillon',
  'Anuv Jain',
  'Kesariya',
  'Pasoori',
  'Lo-Fi Hindi',
  'Yeh Jawaani Hai Deewani',
  'The Weeknd',
];

export default function SearchView() {
  const {
    searchQuery,
    setSearchQuery,
    isSongLiked,
    toggleLikeSong,
    allArtists,
    setSelectedArtistId,
    setCurrentView,
  } = useMusic();
  const { playSong, currentSong, isPlaying } = usePlayer();

  const [activeTab, setActiveTab] = useState<'all' | 'songs' | 'artists' | 'albums'>('all');
  const [liveResults, setLiveResults] = useState<Song[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [searchLimit, setSearchLimit] = useState<number>(10);

  // Filter artists
  const matchingArtists = useMemo(() => {
    if (!searchQuery.trim()) return allArtists.slice(0, 8);
    const q = searchQuery.toLowerCase().trim();
    return allArtists.filter(
      (a) => a.name.toLowerCase().includes(q) || a.role.toLowerCase().includes(q)
    );
  }, [searchQuery, allArtists]);

  // Group & filter albums
  const matchingAlbums = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    const map = new Map<string, { album: string; artist: string; cover: string; songs: Song[] }>();
    CURATED_SONGS.forEach((s) => {
      if (!map.has(s.album)) {
        map.set(s.album, { album: s.album, artist: s.artist, cover: s.cover, songs: [] });
      }
      map.get(s.album)!.songs.push(s);
    });
    const albums = Array.from(map.values());
    if (!q) return albums.slice(0, 8);
    return albums.filter(
      (a) =>
        a.album.toLowerCase().includes(q) || a.artist.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  // Filter local songs
  const localMatches = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.toLowerCase().trim();
    return CURATED_SONGS.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.artist.toLowerCase().includes(q) ||
        s.album.toLowerCase().includes(q) ||
        s.genre.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  // Fetch YouTube live search if query has content
  useEffect(() => {
    if (!searchQuery.trim()) {
      setLiveResults([]);
      setIsLoading(false);
      return;
    }

    const timer = setTimeout(async () => {
      setIsLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(searchQuery)}`);
        if (res.ok) {
          const data = await res.json();
          if (data && data.results) {
            setLiveResults(data.results);
          }
        }
      } catch (err) {
        console.warn('Search fetch error', err);
      } finally {
        setIsLoading(false);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const allResults = liveResults.length > 0 ? liveResults : localMatches;
  const topResult = allResults[0] || CURATED_SONGS[0];

  const [liveRelated, setLiveRelated] = useState<Song[]>([]);

  // Fetch live contextual recommendations for the search query/top result
  useEffect(() => {
    if (!topResult) return;
    const controller = new AbortController();
    fetch(
      `/api/related?id=${encodeURIComponent(topResult.youtubeId)}&title=${encodeURIComponent(
        topResult.title
      )}&artist=${encodeURIComponent(topResult.artist)}`,
      { signal: controller.signal }
    )
      .then((res) => res.json())
      .then((data) => {
        if (data && data.results && data.results.length > 0) {
          setLiveRelated(data.results);
        }
      })
      .catch(() => {});

    return () => controller.abort();
  }, [topResult?.youtubeId, topResult?.title]);

  // Fallback Dynamic Contextual Recommendations based on search query
  const fallbackRecommendations = useMemo(() => {
    if (!topResult) return CURATED_SONGS.slice(0, 12);
    const primaryArtist = topResult.artist.split(',')[0].trim().toLowerCase();

    // Songs by same artist or same genre
    const sameArtist = CURATED_SONGS.filter(
      (s) => s.artist.toLowerCase().includes(primaryArtist) && s.id !== topResult.id
    );
    const sameGenre = CURATED_SONGS.filter(
      (s) => s.genre === topResult.genre && s.id !== topResult.id && !sameArtist.some((a) => a.id === s.id)
    );
    const others = CURATED_SONGS.filter(
      (s) => s.id !== topResult.id && !sameArtist.some((a) => a.id === s.id) && !sameGenre.some((g) => g.id === s.id)
    );

    return [...sameArtist, ...sameGenre, ...others].slice(0, 12);
  }, [topResult]);

  const relatedRecommendations = liveRelated.length > 0 ? liveRelated : fallbackRecommendations;

  return (
    <div className="p-4 sm:p-6 md:p-8 space-y-8 pb-56 animate-fade-in">
      {/* 07 Quick Filter Tags / Tabs */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 custom-scrollbar">
          {(['all', 'songs', 'artists', 'albums'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`capitalize px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition ${
                activeTab === tab
                  ? 'bg-rose-600 text-white shadow-md shadow-rose-600/30'
                  : 'bg-white/5 text-gray-400 hover:text-white hover:bg-white/10'
              }`}
            >
              {tab}
            </button>
          ))}

          {isLoading && (
            <div className="ml-auto flex items-center gap-1.5 text-xs text-rose-400 whitespace-nowrap pl-2">
              <Loader2 size={14} className="animate-spin" />
              <span>Searching live music...</span>
            </div>
          )}
        </div>

        {/* Quick Search Tags for One-Click Discovery */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 custom-scrollbar">
          <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1 mr-1 flex-shrink-0">
            <TrendingUp size={12} className="text-rose-500" />
            <span>Popular:</span>
          </span>
          {POPULAR_SEARCH_TAGS.map((tag) => (
            <button
              key={tag}
              onClick={() => setSearchQuery(tag)}
              className="px-3 py-1 rounded-full text-[11px] font-medium bg-[#161622] hover:bg-rose-600/20 text-gray-300 hover:text-rose-400 border border-white/5 hover:border-rose-500/30 whitespace-nowrap transition active:scale-95 flex-shrink-0"
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      {/* Shimmer Search Loading Skeleton */}
      {isLoading && allResults.length === 0 && (
        <div className="space-y-4 animate-pulse pt-2">
          <div className="h-4 w-40 bg-white/10 rounded" />
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="p-3 bg-white/5 rounded-2xl border border-white/5 space-y-2.5">
                <div className="aspect-square bg-white/10 rounded-xl" />
                <div className="h-3.5 w-3/4 bg-white/10 rounded" />
                <div className="h-2.5 w-1/2 bg-white/5 rounded" />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* No Results Friendly State */}
      {!isLoading && searchQuery.trim() && allResults.length === 0 && (
        <div className="p-8 text-center bg-white/5 rounded-2xl border border-white/5 space-y-3">
          <div className="text-3xl">🎵</div>
          <h3 className="text-base font-bold text-white">No exact matches for &quot;{searchQuery}&quot;</h3>
          <p className="text-xs text-gray-400 max-w-md mx-auto">
            You can play any song or playlist directly using a YouTube link or explore top trending tracks below:
          </p>
          <div className="flex justify-center gap-2 pt-2">
            <button
              onClick={() => playSong(CURATED_SONGS[0], CURATED_SONGS)}
              className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-xs font-semibold text-white shadow-lg shadow-rose-600/30 transition"
            >
              Play Top Trending Hits
            </button>
          </div>
        </div>
      )}

      {/* Artists Tab Content */}
      {activeTab === 'artists' && (
        <div className="space-y-4">
          <h3 className="text-base font-bold text-white">Matching Artists ({matchingArtists.length})</h3>
          {matchingArtists.length === 0 ? (
            <p className="text-xs text-gray-400">No artists matching &quot;{searchQuery}&quot;</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {matchingArtists.map((artist) => (
                <div
                  key={artist.id}
                  onClick={() => {
                    setSelectedArtistId(artist.id);
                    setCurrentView('artist');
                  }}
                  className="group bg-[#15151d] hover:bg-[#1e1e29] border border-white/5 hover:border-rose-500/40 p-4 rounded-3xl flex flex-col items-center text-center cursor-pointer shadow-lg hover:shadow-2xl transition duration-300 relative"
                >
                  <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden mb-3 border-2 border-white/10 group-hover:border-rose-500/60 shadow-xl group-hover:scale-105 transition-transform duration-300 bg-[#222]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={artist.avatar} alt={artist.name} className="w-full h-full object-cover" />
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (artist.popularSongs.length > 0) {
                          playSong(artist.popularSongs[0], artist.popularSongs);
                        }
                      }}
                      className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition shadow-lg"
                      title={`Play Top Songs by ${artist.name}`}
                    >
                      <div className="w-10 h-10 rounded-full bg-rose-600 text-white flex items-center justify-center shadow-lg shadow-rose-600/50 hover:scale-110 active:scale-95 transition">
                        <Play size={16} fill="currentColor" className="ml-0.5" />
                      </div>
                    </button>
                  </div>
                  <h4 className="text-sm font-bold text-white truncate group-hover:text-rose-400 transition">
                    {artist.name}
                  </h4>
                  <p className="text-[11px] text-gray-400 truncate mt-0.5">{artist.role}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Albums Tab Content */}
      {activeTab === 'albums' && (
        <div className="space-y-4">
          <h3 className="text-base font-bold text-white">Matching Albums ({matchingAlbums.length})</h3>
          {matchingAlbums.length === 0 ? (
            <p className="text-xs text-gray-400">No albums matching &quot;{searchQuery}&quot;</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {matchingAlbums.map((album) => (
                <div
                  key={album.album}
                  onClick={() => {
                    if (album.songs.length > 0) {
                      playSong(album.songs[0], album.songs);
                    }
                  }}
                  className="group bg-[#15151c] hover:bg-[#1e1e27] border border-white/5 hover:border-white/10 p-3 rounded-2xl cursor-pointer shadow-md transition"
                >
                  <div className="relative w-full aspect-square rounded-xl overflow-hidden mb-2.5 bg-[#242430]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={album.cover} alt={album.album} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition">
                      <div className="w-10 h-10 rounded-full bg-rose-600 text-white flex items-center justify-center shadow-lg shadow-rose-600/40">
                        <Play size={16} fill="currentColor" className="ml-0.5" />
                      </div>
                    </div>
                  </div>
                  <h4 className="text-xs font-semibold text-white truncate group-hover:text-rose-400 transition">
                    {album.album}
                  </h4>
                  <p className="text-[11px] text-gray-400 truncate mt-0.5">{album.artist}</p>
                  <span className="text-[10px] text-rose-500/80 font-mono mt-1 inline-block">
                    {album.songs.length} Tracks
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Main Results Grid (for 'all' or 'songs' tab) */}
      {(activeTab === 'all' || activeTab === 'songs') && allResults.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Top Result Card */}
          <div className="lg:col-span-5 space-y-3">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Sparkles size={16} className="text-rose-500" />
              <span>Top Result</span>
            </h3>

            <div
              onClick={() => playSong(topResult, allResults)}
              className="group bg-[#16161d] hover:bg-[#1d1d26] border border-white/5 hover:border-white/10 p-5 rounded-2xl cursor-pointer transition shadow-xl relative"
            >
              <div className="relative w-24 h-24 rounded-xl overflow-hidden mb-4 shadow-lg bg-[#242430]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={topResult.cover} alt={topResult.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              </div>

              <h4 className="text-xl font-bold text-white tracking-tight group-hover:text-rose-400 transition line-clamp-1">
                {topResult.title}
              </h4>
              <p className="text-xs text-gray-400 mt-1 line-clamp-1">{topResult.artist}</p>

              <div className="mt-3 flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-full bg-rose-500/20 text-rose-400 text-[10px] font-bold uppercase tracking-wider">
                  Song
                </span>
                <span className="text-[11px] text-gray-400 font-mono">{topResult.durationFormatted}</span>
                {topResult.genre && (
                  <span className="text-[11px] text-gray-500">• {topResult.genre}</span>
                )}
              </div>

              {/* Play Button */}
              <div className="absolute bottom-5 right-5 w-12 h-12 rounded-full bg-rose-600 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition shadow-lg shadow-rose-600/40 hover:scale-105 active:scale-95">
                <Play size={20} fill="currentColor" className="ml-0.5" />
              </div>
            </div>
          </div>

          {/* Matching Songs List (10 at a time) */}
          <div className="lg:col-span-7 space-y-3">
            <h3 className="text-base font-bold text-white">Matching Songs ({allResults.length})</h3>

            <div className="bg-[#141419] border border-white/5 rounded-2xl overflow-hidden divide-y divide-white/5 shadow-md">
              {allResults.slice(0, searchLimit).map((song) => {
                const isPlayingThis = currentSong?.id === song.id && isPlaying;
                const isLiked = isSongLiked(song.id);

                return (
                  <div
                    key={song.id}
                    onClick={() => playSong(song, allResults)}
                    className={`group flex items-center gap-3 px-4 py-2.5 hover:bg-white/5 cursor-pointer transition ${
                      isPlayingThis ? 'bg-rose-500/10' : ''
                    }`}
                  >
                    <div className="relative w-10 h-10 rounded-lg overflow-hidden flex-shrink-0 bg-[#242430]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={song.cover} alt={song.title} loading="lazy" className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition">
                        <Play size={14} fill="white" className="text-white ml-0.5" />
                      </div>
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className={`text-xs font-semibold truncate ${isPlayingThis ? 'text-rose-400' : 'text-white'}`}>
                        {song.title}
                      </p>
                      <p className="text-[11px] text-gray-400 truncate">{song.artist}</p>
                    </div>

                    <span className="text-xs text-gray-500 font-mono hidden sm:inline">{song.durationFormatted}</span>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleLikeSong(song.id, song);
                      }}
                      className={`p-1.5 transition ${isLiked ? 'text-rose-500' : 'text-gray-500 hover:text-white'}`}
                      title={isLiked ? 'Liked' : 'Like'}
                    >
                      <Heart size={14} fill={isLiked ? 'currentColor' : 'none'} />
                    </button>
                  </div>
                );
              })}

              {/* Load Next 10 Results Button */}
              {allResults.length > searchLimit && (
                <div className="flex justify-center p-3 bg-white/[0.01]">
                  <button
                    onClick={() => setSearchLimit((prev) => prev + 10)}
                    className="px-5 py-1.5 rounded-full bg-white/5 hover:bg-white/10 text-xs font-semibold text-white border border-white/10 transition active:scale-95"
                  >
                    Load Next 10 Songs (+10)
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 🎵 Contextual Continuous Related Songs Shelf */}
      <div className="space-y-4 pt-2">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Music2 size={18} className="text-rose-500" />
              <span>Recommended Related Tracks</span>
            </h3>
            <p className="text-xs text-gray-400 mt-0.5">
              Similar artists, moods & matching vibe so your music never stops
            </p>
          </div>
          <button
            onClick={() => playSong(relatedRecommendations[0], relatedRecommendations)}
            className="px-4 py-1.5 bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold rounded-full shadow-md shadow-rose-600/30 transition flex items-center gap-1.5 active:scale-95"
          >
            <Play size={13} fill="currentColor" />
            <span>Play Related Radio</span>
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4">
          {relatedRecommendations.map((song) => {
            const isPlayingThis = currentSong?.id === song.id && isPlaying;
            const isLiked = isSongLiked(song.id);

            return (
              <TiltCard
                key={song.id}
                onClick={() => playSong(song, relatedRecommendations)}
                className="group bg-[#15151c] hover:bg-[#1e1e27] border border-white/5 hover:border-white/10 p-3 rounded-2xl cursor-pointer shadow-md transition"
              >
                <div className="relative w-full aspect-square rounded-xl overflow-hidden mb-2.5 bg-[#242430]">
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
                      toggleLikeSong(song.id, song);
                    }}
                    className={`absolute top-2 right-2 p-1.5 rounded-full bg-black/60 backdrop-blur-md transition ${
                      isLiked ? 'text-rose-500' : 'text-white/70 opacity-0 group-hover:opacity-100 hover:text-white'
                    }`}
                  >
                    <Heart size={13} fill={isLiked ? 'currentColor' : 'none'} />
                  </button>
                </div>

                <h4 className="text-xs font-semibold text-white truncate group-hover:text-rose-400 transition">
                  {song.title}
                </h4>
                <p className="text-[11px] text-gray-400 truncate mt-0.5">{song.artist}</p>
                <span className="text-[10px] text-rose-500/80 font-mono mt-1 inline-block">
                  {song.genre}
                </span>
              </TiltCard>
            );
          })}
        </div>
      </div>
    </div>
  );
}

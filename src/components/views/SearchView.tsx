'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useMusic } from '@/context/MusicContext';
import { usePlayer } from '@/context/PlayerContext';
import { CURATED_SONGS } from '@/data/mockData';
import { Song } from '@/types/music';
import { Search, Play, Heart, Sparkles, Video, Music2, TrendingUp, ListPlus } from 'lucide-react';
import TiltCard from '@/components/ui/TiltCard';
import ByteBeatsLoader from '@/components/ui/ByteBeatsLoader';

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
    setSelectedAlbum,
    setCurrentView,
    setAddToPlaylistSong,
  } = useMusic();
  const { playSong, currentSong, isPlaying } = usePlayer();
  const [liveTags, setLiveTags] = useState<string[]>(POPULAR_SEARCH_TAGS);

  useEffect(() => {
    const q = searchQuery.trim();
    const suggestQuery = q || 'trending hindi songs';
    const controller = new AbortController();

    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/suggest?q=${encodeURIComponent(suggestQuery)}`, {
          signal: controller.signal,
        });
        if (!res.ok) return;
        const data = await res.json();
        if (Array.isArray(data?.suggestions) && data.suggestions.length > 0) {
          setLiveTags(data.suggestions);
        }
      } catch {
        // Keep existing/fallback tags on error
      }
    }, q ? 180 : 0);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [searchQuery]);

  const [activeTab, setActiveTab] = useState<'all' | 'songs' | 'artists' | 'albums'>('all');
  const [liveResults, setLiveResults] = useState<Song[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [searchLimit, setSearchLimit] = useState<number>(10);
  const loadMoreRef = useRef<HTMLDivElement>(null);
  const searchRequestIdRef = useRef<number>(0);

  // Infinite scroll: auto-load more songs when user scrolls to bottom
  useEffect(() => {
    const el = loadMoreRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setSearchLimit((prev) => prev + 10);
        }
      },
      { rootMargin: '120px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [searchLimit, searchQuery]);

  // Filter artists (local + live YouTube results, normalized & deduplicated by individual artist identity)
  const matchingArtists = useMemo(() => {
    if (!searchQuery.trim()) return allArtists.slice(0, 8);
    if (isLoading) return allArtists.filter((a) => a.name.toLowerCase().includes(searchQuery.toLowerCase().trim()) || a.role.toLowerCase().includes(searchQuery.toLowerCase().trim()));
    const q = searchQuery.toLowerCase().trim();
    const local = allArtists.filter(
      (a) => a.name.toLowerCase().includes(q) || a.role.toLowerCase().includes(q)
    );

    const seen = new Set(local.map((a) => a.name.toLowerCase()));
    const liveArtistCards: typeof allArtists = [];

    for (const s of liveResults) {
      if (!s.artist) continue;
      // Split collaboration strings into individual canonical artist names
      const parts = s.artist
        .split(/[,&•|]|(?:\b(?:ft\.?|feat\.?|x)\b)/i)
        .map((p) => p.trim())
        .filter((p) => p.length > 1);

      for (const artistName of parts) {
        const key = artistName.toLowerCase();
        if (seen.has(key)) continue;
        // Check if this individual name matches a known canonical artist
        const knownMatch = allArtists.find((a) => a.name.toLowerCase() === key);
        if (knownMatch) {
          seen.add(key);
          if (!local.some((l) => l.id === knownMatch.id)) {
            local.push(knownMatch);
          }
          continue;
        }
        seen.add(key);
        liveArtistCards.push({
          id: `yt-artist-${encodeURIComponent(artistName)}`,
          name: artistName,
          role: 'YouTube Artist',
          avatar: s.cover,
          banner: s.cover,
          followers: 'Live',
          monthlyListeners: 'Live',
          bio: `${artistName} on YouTube Music`,
          popularSongs: [s],
          albums: [],
        });
      }
    }

    return [...local, ...liveArtistCards].slice(0, 12);
  }, [searchQuery, allArtists, liveResults, isLoading]);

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
    const trimmed = searchQuery.trim();
    const reqId = ++searchRequestIdRef.current;

    if (!trimmed) {
      setLiveResults([]);
      setLiveRelated([]);
      setIsLoading(false);
      return;
    }

    // Immediately clear stale results from previous query & show loading state
    setLiveResults([]);
    setLiveRelated([]);
    setSearchLimit(10);
    setIsLoading(true);

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(trimmed)}`, {
          signal: controller.signal,
        });
        if (res.ok) {
          const data = await res.json();
          if (reqId === searchRequestIdRef.current && data && Array.isArray(data.results)) {
            setLiveResults(data.results);
          }
        }
      } catch (err: any) {
        if (err?.name !== 'AbortError') {
          console.warn('Search fetch error', err);
        }
      } finally {
        if (reqId === searchRequestIdRef.current) {
          setIsLoading(false);
        }
      }
    }, 350);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [searchQuery]);

  const allResults = isLoading ? [] : (liveResults.length > 0 ? liveResults : localMatches);
  const topResult = allResults[0] || currentSong || CURATED_SONGS[0];
  const relatedSeed = searchQuery.trim() ? (allResults[0] || null) : (currentSong || CURATED_SONGS[0]);

  const [liveRelated, setLiveRelated] = useState<Song[]>([]);

  // Fetch live contextual recommendations for the currently playing song or settled top search result
  useEffect(() => {
    if (isLoading || !relatedSeed) return;
    const controller = new AbortController();

    const loadRelated = async () => {
      try {
        const res = await fetch(
          `/api/related?id=${encodeURIComponent(relatedSeed.youtubeId)}&title=${encodeURIComponent(
            relatedSeed.title
          )}&artist=${encodeURIComponent(relatedSeed.artist)}`,
          { signal: controller.signal }
        );
        const data = await res.json();
        if (data?.results?.length > 0) {
          setLiveRelated(data.results);
          return;
        }

        // If /api/related returned empty, fallback to live YouTube search for the current song/artist
        const fallbackQuery = relatedSeed.artist && relatedSeed.artist !== 'YouTube Music'
          ? `${relatedSeed.artist} songs`
          : relatedSeed.title;
        const searchRes = await fetch(`/api/search?q=${encodeURIComponent(fallbackQuery)}`, {
          signal: controller.signal,
        });
        const searchData = await searchRes.json();
        if (searchData?.results?.length > 0) {
          setLiveRelated(
            searchData.results.filter((s: Song) => s.youtubeId !== relatedSeed.youtubeId).slice(0, 12)
          );
        }
      } catch {
        // Ignore abort / network errors
      }
    };

    loadRelated();
    return () => controller.abort();
  }, [relatedSeed?.youtubeId, relatedSeed?.title, relatedSeed?.artist, isLoading]);

  // Fallback Dynamic Contextual Recommendations based on search query
  const fallbackRecommendations = useMemo(() => {
    if (isLoading || !relatedSeed) return CURATED_SONGS.slice(0, 12);
    const primaryArtist = relatedSeed.artist.split(',')[0].trim().toLowerCase();

    // Songs by same artist or same genre
    const sameArtist = CURATED_SONGS.filter(
      (s) => s.artist.toLowerCase().includes(primaryArtist) && s.id !== relatedSeed.id
    );
    const sameGenre = CURATED_SONGS.filter(
      (s) => s.genre === relatedSeed.genre && s.id !== relatedSeed.id && !sameArtist.some((a) => a.id === s.id)
    );
    const others = CURATED_SONGS.filter(
      (s) => s.id !== relatedSeed.id && !sameArtist.some((a) => a.id === s.id) && !sameGenre.some((g) => g.id === s.id)
    );

    return [...sameArtist, ...sameGenre, ...others].slice(0, 12);
  }, [relatedSeed, isLoading]);

  const isUsingFallbackRecommendations = !isLoading && liveRelated.length === 0;
  const relatedRecommendations = !isLoading && liveRelated.length > 0 ? liveRelated : fallbackRecommendations;

  return (
    <div className="p-4 sm:p-6 md:p-8 space-y-8 pb-56 animate-fade-in relative">
      {/* 07 Quick Filter Tags / Tabs */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 custom-scrollbar" role="group" aria-label="Search result filters">
          {(['all', 'songs', 'artists', 'albums'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              aria-pressed={activeTab === tab}
              className={`capitalize px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition ${
                activeTab === tab
                  ? 'bg-rose-600 text-white shadow-md shadow-rose-600/30'
                  : 'bg-white/5 text-gray-400 hover:text-white hover:bg-white/10'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Quick Search Tags for One-Click Discovery */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 custom-scrollbar">
          <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1 mr-1 flex-shrink-0">
            <TrendingUp size={12} className="text-rose-500" />
            <span>{searchQuery.trim() ? 'Suggestions:' : 'Trending:'}</span>
          </span>
          {liveTags.map((tag) => (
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

      {/* ByteBeats Music Loader when fetching results */}
      {isLoading && (
        <ByteBeatsLoader label="Searching YouTube music..." />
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
                  role="button"
                  tabIndex={0}
                  onClick={() => {
                    setSelectedAlbum(album.album);
                    setCurrentView('album');
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedAlbum(album.album);
                      setCurrentView('album');
                    }
                  }}
                  className="group bg-[#15151c] hover:bg-[#1e1e27] border border-white/5 hover:border-white/10 p-3 rounded-2xl cursor-pointer shadow-md transition focus:outline-none focus:ring-2 focus:ring-rose-500"
                >
                  <div className="relative w-full aspect-square rounded-xl overflow-hidden mb-2.5 bg-[#242430]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={album.cover} alt={album.album} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (album.songs.length > 0) {
                          playSong(album.songs[0], album.songs);
                        }
                      }}
                      aria-label={`Play album ${album.album}`}
                      title={`Play album ${album.album}`}
                      className="absolute bottom-2 right-2 w-10 h-10 rounded-full bg-rose-600 hover:bg-rose-500 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 focus:opacity-100 transition shadow-lg shadow-rose-600/40"
                    >
                      <Play size={16} fill="currentColor" className="ml-0.5" />
                    </button>
                  </div>
                  <h4 className="text-xs font-semibold text-white truncate group-hover:text-rose-400 transition">
                    {album.album}
                  </h4>
                  <p className="text-[11px] text-gray-400 truncate mt-0.5">{album.artist}</p>
                  <span className="text-[10px] text-rose-500/80 font-mono mt-1 inline-block">
                    {album.songs.length} {album.songs.length === 1 ? 'Track' : 'Tracks'}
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
              role="button"
              tabIndex={0}
              onClick={() => playSong(topResult)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  playSong(topResult);
                }
              }}
              className="group bg-[#16161d] hover:bg-[#1d1d26] border border-white/5 hover:border-white/10 p-5 rounded-2xl cursor-pointer transition shadow-xl relative focus:outline-none focus:ring-2 focus:ring-rose-500"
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
                    role="button"
                    tabIndex={0}
                    onClick={() => playSong(song)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        playSong(song);
                      }
                    }}
                    className={`group flex items-center gap-3 px-4 py-2.5 hover:bg-white/5 cursor-pointer transition focus:outline-none focus:bg-white/10 ${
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
                        setAddToPlaylistSong(song);
                      }}
                      aria-label={`Add ${song.title} to playlist`}
                      className="p-1.5 text-gray-400 hover:text-white transition"
                      title="Add to playlist"
                    >
                      <ListPlus size={14} />
                    </button>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleLikeSong(song.id, song);
                      }}
                      aria-label={isLiked ? `Unlike ${song.title}` : `Like ${song.title}`}
                      aria-pressed={isLiked}
                      className={`p-1.5 transition ${isLiked ? 'text-rose-500' : 'text-gray-500 hover:text-white'}`}
                      title={isLiked ? 'Liked' : 'Like'}
                    >
                      <Heart size={14} fill={isLiked ? 'currentColor' : 'none'} />
                    </button>
                  </div>
                );
              })}

              {/* Infinite Scroll Loader */}
              {allResults.length > searchLimit && (
                <div ref={loadMoreRef} className="bg-white/[0.01]">
                  <ByteBeatsLoader label="Loading more songs..." />
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 🎵 Contextual Continuous Related Songs Shelf */}
      {!isLoading && (
      <div className="space-y-4 pt-2">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Music2 size={18} className="text-rose-500" />
              <span>
                {isUsingFallbackRecommendations
                  ? 'Popular Recommendations (Fallback)'
                  : 'Recommended Related Tracks'}
              </span>
            </h3>
            <p className="text-xs text-gray-400 mt-0.5">
              {isUsingFallbackRecommendations
                ? 'Generic popular picks while no specific related tracks are available'
                : 'Similar artists, moods & matching vibe so your music never stops'}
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
                    aria-label={isLiked ? `Unlike ${song.title}` : `Like ${song.title}`}
                    aria-pressed={isLiked}
                    className={`absolute top-2 right-2 p-1.5 rounded-full bg-black/60 backdrop-blur-md transition ${
                      isLiked ? 'text-rose-500' : 'text-white/70 opacity-0 group-hover:opacity-100 focus:opacity-100 hover:text-white'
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
      )}
    </div>
  );
}

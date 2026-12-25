'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Song, Playlist, Artist, RadioStation, UserProfile, ViewType } from '@/types/music';
import { CURATED_SONGS, INITIAL_PLAYLISTS, ALL_ARTISTS } from '@/data/mockData';

interface MusicContextType {
  currentView: ViewType;
  setCurrentView: (view: ViewType) => void;
  selectedPlaylistId: string | null;
  setSelectedPlaylistId: (id: string | null) => void;
  selectedArtistId: string | null;
  setSelectedArtistId: (id: string | null) => void;
  selectedAlbum: string | null;
  setSelectedAlbum: (album: string | null) => void;
  selectedGenreId: string | null;
  setSelectedGenreId: (genre: string | null) => void;
  isStorageHydrated: boolean;
  joinedRoomId: string | null;
  roomError: string | null;
  joinRoom: (roomId: string) => void;
  leaveRoom: () => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  likedSongIds: string[];
  likedSongs: Song[];
  toggleLikeSong: (songId: string, songObj?: Song) => void;
  isSongLiked: (songId: string) => boolean;
  playlists: Playlist[];
  createPlaylist: (title: string, description?: string, cover?: string) => Playlist;
  importYouTubePlaylist: (urlOrId: string, customTitle?: string, customDescription?: string) => Playlist | null;
  updatePlaylist: (id: string, updates: { title?: string; description?: string }) => void;
  deletePlaylist: (id: string) => void;
  addSongToPlaylist: (playlistId: string, song: Song) => void;
  removeSongFromPlaylist: (playlistId: string, songId: string) => void;
  addToPlaylistSong: Song | null;
  setAddToPlaylistSong: (song: Song | null) => void;
  history: Song[];
  addToHistory: (song: Song) => void;
  userProfile: UserProfile;
  updateUserProfile: (updates: Partial<UserProfile>) => void;
  isCreatePlaylistOpen: boolean;
  setCreatePlaylistOpen: (open: boolean) => void;
  isDirectYTOpen: boolean;
  setDirectYTOpen: (open: boolean) => void;
  isMobileMenuOpen: boolean;
  setMobileMenuOpen: (open: boolean | ((prev: boolean) => boolean)) => void;
  isLyricsOpen: boolean;
  setLyricsOpen: (open: boolean) => void;
  isVinylVisualizerOpen: boolean;
  setVinylVisualizerOpen: (open: boolean) => void;
  isListenTogetherOpen: boolean;
  setListenTogetherOpen: (open: boolean) => void;
  isShareStoryOpen: boolean;
  setShareStoryOpen: (open: boolean) => void;
  isShortcutsOpen: boolean;
  setShortcutsOpen: (open: boolean) => void;
  isDownloadAppOpen: boolean;
  setDownloadAppOpen: (open: boolean) => void;
  navigateBack: () => void;
  canNavigateBack: boolean;
  allSongs: Song[];
  allArtists: Artist[];
}

const DEFAULT_PROFILE: UserProfile = {
  name: 'Music Explorer',
  tagline: 'Vibing with ByteBeats Direct',
  avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&auto=format&fit=crop&q=80',
  audioQuality: 'Ultra HD (320kbps)',
  equalizer: 'Bass Boost',
  accentColor: '#ff385c',
};

const MusicContext = createContext<MusicContextType | undefined>(undefined);

export function MusicProvider({ children }: { children: React.ReactNode }) {
  const [currentView, setCurrentViewState] = useState<ViewType>('home');
  const [viewHistory, setViewHistory] = useState<ViewType[]>(['home']);
  const [selectedPlaylistId, setSelectedPlaylistIdState] = useState<string | null>(null);
  const [selectedArtistId, setSelectedArtistIdState] = useState<string | null>('arijit-singh');
  const [selectedAlbum, setSelectedAlbumState] = useState<string | null>(null);
  const [selectedGenreId, setSelectedGenreId] = useState<string | null>(null);
  const [isStorageHydrated, setIsStorageHydrated] = useState<boolean>(false);
  const [joinedRoomId, setJoinedRoomId] = useState<string | null>(null);
  const [roomError, setRoomError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isMobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  const selectedPlaylistIdRef = React.useRef<string | null>(null);
  const selectedArtistIdRef = React.useRef<string | null>('arijit-singh');
  const selectedAlbumRef = React.useRef<string | null>(null);
  const joinedRoomIdRef = React.useRef<string | null>(null);

  const setSelectedPlaylistId = useCallback((id: string | null) => {
    selectedPlaylistIdRef.current = id;
    setSelectedPlaylistIdState(id);
  }, []);

  const setSelectedArtistId = useCallback((id: string | null) => {
    selectedArtistIdRef.current = id;
    setSelectedArtistIdState(id);
  }, []);

  const setSelectedAlbum = useCallback((album: string | null) => {
    selectedAlbumRef.current = album;
    setSelectedAlbumState(album);
  }, []);

  const [likedSongIds, setLikedSongIds] = useState<string[]>(['song-satranga', 'song-heeriye', 'song-apna-bana-le']);
  const [likedSongEntities, setLikedSongEntities] = useState<Record<string, Song>>({});
  const [playlists, setPlaylists] = useState<Playlist[]>(INITIAL_PLAYLISTS);
  const [history, setHistory] = useState<Song[]>([CURATED_SONGS[0], CURATED_SONGS[1]]);
  const [userProfile, setUserProfile] = useState<UserProfile>(DEFAULT_PROFILE);

  const [isCreatePlaylistOpen, setCreatePlaylistOpen] = useState<boolean>(false);
  const [isDirectYTOpen, setDirectYTOpen] = useState<boolean>(false);
  const [isLyricsOpen, setLyricsOpen] = useState<boolean>(false);
  const [isVinylVisualizerOpen, setVinylVisualizerOpen] = useState<boolean>(false);
  const [isListenTogetherOpen, setListenTogetherOpen] = useState<boolean>(false);
  const [isShareStoryOpen, setShareStoryOpen] = useState<boolean>(false);
  const [isShortcutsOpen, setShortcutsOpen] = useState<boolean>(false);
  const [isDownloadAppOpen, setDownloadAppOpen] = useState<boolean>(false);
  const [addToPlaylistSong, setAddToPlaylistSong] = useState<Song | null>(null);

  // Load from localStorage on mount (Direct flow, no login needed!)
  useEffect(() => {
    try {
      const savedLikes = localStorage.getItem('bytebeats_liked_songs');
      if (savedLikes) setLikedSongIds(JSON.parse(savedLikes));

      const savedEntities = localStorage.getItem('bytebeats_liked_entities');
      if (savedEntities) setLikedSongEntities(JSON.parse(savedEntities));

      const savedPlaylists = localStorage.getItem('bytebeats_playlists');
      if (savedPlaylists) {
        const parsed: Playlist[] = JSON.parse(savedPlaylists);
        const userCreated = parsed.filter((p) => p.isUserCreated);
        const merged = [
          ...INITIAL_PLAYLISTS,
          ...userCreated.filter((up) => !INITIAL_PLAYLISTS.some((ip) => ip.id === up.id)),
        ];
        setPlaylists(merged);
      } else {
        setPlaylists(INITIAL_PLAYLISTS);
      }

      const savedHistory = localStorage.getItem('bytebeats_history');
      if (savedHistory) setHistory(JSON.parse(savedHistory));

      const savedProfile = localStorage.getItem('bytebeats_profile');
      if (savedProfile) setUserProfile(JSON.parse(savedProfile));
    } catch (e) {
      console.warn('Could not read from localStorage', e);
    } finally {
      setIsStorageHydrated(true);
    }

    // Hydrate default playlists with live YouTube songs
    const ytPlaylistQueries = [
      { id: 'yt-bollywood-hits', title: 'Bollywood Hits (YouTube)', desc: 'Top trending Bollywood songs live from YouTube', q: 'latest bollywood hits' },
      { id: 'yt-punjabi-bangers', title: 'Punjabi Bangers (YouTube)', desc: 'High-energy Punjabi tracks live from YouTube', q: 'latest punjabi hits' },
      { id: 'yt-hindi-romantic', title: 'Hindi Romantic (YouTube)', desc: 'Soulful Hindi love songs live from YouTube', q: 'hindi romantic hits' },
      { id: 'yt-lofi-chill', title: 'Lo-Fi & Chill (YouTube)', desc: 'Relaxing late night beats live from YouTube', q: 'hindi lofi chill songs' },
    ];

    Promise.all(
      ytPlaylistQueries.map((item) =>
        fetch(`/api/search?q=${encodeURIComponent(item.q)}`)
          .then((r) => r.json())
          .then((data) => ({ item, songs: (data?.results || []) as Song[] }))
          .catch(() => ({ item, songs: [] as Song[] }))
      )
    ).then((results) => {
      const livePlaylists: Playlist[] = results
        .filter((r) => r.songs.length > 0)
        .map(({ item, songs }) => ({
          id: item.id,
          title: item.title,
          description: item.desc,
          cover: songs[0].cover,
          songs: songs.slice(0, 15),
          isUserCreated: false,
        }));

      if (livePlaylists.length > 0) {
        setPlaylists((prev) => {
          const userCreated = prev.filter((p) => p.isUserCreated);
          const staticPlaylists = INITIAL_PLAYLISTS.filter(
            (ip) => !livePlaylists.some((lp) => lp.id === ip.id)
          );
          return [...userCreated, ...livePlaylists, ...staticPlaylists];
        });
      }
    });
  }, []);

  // Save to localStorage when state updates
  useEffect(() => {
    try {
      localStorage.setItem('bytebeats_liked_songs', JSON.stringify(likedSongIds));
    } catch (e) {}
  }, [likedSongIds]);

  useEffect(() => {
    try {
      localStorage.setItem('bytebeats_liked_entities', JSON.stringify(likedSongEntities));
    } catch (e) {}
  }, [likedSongEntities]);

  useEffect(() => {
    try {
      localStorage.setItem('bytebeats_playlists', JSON.stringify(playlists));
    } catch (e) {}
  }, [playlists]);

  useEffect(() => {
    try {
      localStorage.setItem('bytebeats_history', JSON.stringify(history));
    } catch (e) {}
  }, [history]);

  useEffect(() => {
    try {
      localStorage.setItem('bytebeats_profile', JSON.stringify(userProfile));
    } catch (e) {}
  }, [userProfile]);

  const buildUrlForView = useCallback(
    (
      view: ViewType,
      opts?: { playlistId?: string | null; artistId?: string | null; album?: string | null; room?: string | null }
    ) => {
      const params = new URLSearchParams();
      if (view !== 'home') {
        params.set('view', view);
      }
      const plId = opts?.playlistId !== undefined ? opts.playlistId : selectedPlaylistIdRef.current;
      const artId = opts?.artistId !== undefined ? opts.artistId : selectedArtistIdRef.current;
      const alb = opts?.album !== undefined ? opts.album : selectedAlbumRef.current;
      const rm = opts?.room !== undefined ? opts.room : joinedRoomIdRef.current;

      if (view === 'playlist-detail' && plId) {
        params.set('playlistId', plId);
      } else if (view === 'artist' && artId) {
        params.set('artistId', artId);
      } else if (view === 'album' && alb) {
        params.set('album', alb);
      }
      if (rm) {
        params.set('room', rm);
      }
      const qs = params.toString();
      return qs ? `?${qs}` : '/';
    },
    []
  );

  const joinRoom = useCallback(
    (rawRoomId: string) => {
      const trimmed = rawRoomId.trim().toUpperCase();
      if (!/^[A-Z0-9-]{3,24}$/.test(trimmed)) {
        setRoomError(`Invalid or unsupported room code "${rawRoomId}".`);
        setJoinedRoomId(null);
        joinedRoomIdRef.current = null;
        setListenTogetherOpen(true);
        return;
      }
      setRoomError(null);
      setJoinedRoomId(trimmed);
      joinedRoomIdRef.current = trimmed;
      setListenTogetherOpen(true);
      if (typeof window !== 'undefined') {
        try {
          const nextUrl = buildUrlForView(currentView, { room: trimmed });
          window.history.replaceState(
            {
              view: currentView,
              playlistId: selectedPlaylistIdRef.current,
              artistId: selectedArtistIdRef.current,
              album: selectedAlbumRef.current,
              room: trimmed,
            },
            '',
            nextUrl
          );
        } catch {}
      }
    },
    [buildUrlForView, currentView]
  );

  const leaveRoom = useCallback(() => {
    setJoinedRoomId(null);
    setRoomError(null);
    joinedRoomIdRef.current = null;
    if (typeof window !== 'undefined') {
      try {
        const nextUrl = buildUrlForView(currentView, { room: null });
        window.history.replaceState(
          {
            view: currentView,
            playlistId: selectedPlaylistIdRef.current,
            artistId: selectedArtistIdRef.current,
            album: selectedAlbumRef.current,
            room: null,
          },
          '',
          nextUrl
        );
      } catch {}
    }
  }, [buildUrlForView, currentView]);

  // Support Browser & Android physical Back / Forward buttons via popstate + URL view sync
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const validViews: ViewType[] = [
      'home', 'browse', 'trending', 'album', 'artist', 'artists',
      'playlists', 'playlist-detail', 'search', 'radio', 'liked', 'profile',
    ];

    try {
      const params = new URLSearchParams(window.location.search);
      const urlView = params.get('view') as ViewType | null;
      const urlPlaylistId = params.get('playlistId');
      const urlArtistId = params.get('artistId');
      const urlAlbum = params.get('album');
      const urlRoom = params.get('room');

      if (urlPlaylistId) {
        selectedPlaylistIdRef.current = urlPlaylistId;
        setSelectedPlaylistIdState(urlPlaylistId);
      }
      if (urlArtistId) {
        selectedArtistIdRef.current = urlArtistId;
        setSelectedArtistIdState(urlArtistId);
      }
      if (urlAlbum) {
        selectedAlbumRef.current = urlAlbum;
        setSelectedAlbumState(urlAlbum);
      }

      let initialView: ViewType = urlView && validViews.includes(urlView) ? urlView : 'home';
      if (urlPlaylistId && !urlView) {
        initialView = 'playlist-detail';
      }

      if (initialView !== 'home') {
        setCurrentViewState(initialView);
        setViewHistory([initialView]);
      }

      if (urlRoom !== null) {
        const trimmedRoom = urlRoom.trim().toUpperCase();
        if (/^[A-Z0-9-]{3,24}$/.test(trimmedRoom)) {
          joinedRoomIdRef.current = trimmedRoom;
          setJoinedRoomId(trimmedRoom);
          setRoomError(null);
        } else {
          setRoomError(`Invalid or unsupported room invite "${urlRoom}".`);
        }
        setListenTogetherOpen(true);
      }

      if (!window.history.state || !window.history.state.view) {
        window.history.replaceState(
          {
            view: initialView,
            playlistId: selectedPlaylistIdRef.current,
            artistId: selectedArtistIdRef.current,
            album: selectedAlbumRef.current,
            room: joinedRoomIdRef.current,
          },
          '',
          window.location.search || '/'
        );
      }
    } catch (e) {}

    const handlePopState = (e: PopStateEvent) => {
      const params = new URLSearchParams(window.location.search);
      const targetView: ViewType = e.state?.view || (params.get('view') as ViewType) || 'home';
      const plId = e.state?.playlistId ?? params.get('playlistId');
      const artId = e.state?.artistId ?? params.get('artistId');
      const alb = e.state?.album ?? params.get('album');

      if (plId !== undefined) {
        selectedPlaylistIdRef.current = plId;
        setSelectedPlaylistIdState(plId);
      }
      if (artId !== undefined) {
        selectedArtistIdRef.current = artId;
        setSelectedArtistIdState(artId);
      }
      if (alb !== undefined) {
        selectedAlbumRef.current = alb;
        setSelectedAlbumState(alb);
      }

      setCurrentViewState(targetView);
      setViewHistory((prev) => {
        if (prev.length > 1) {
          const updated = [...prev];
          updated.pop();
          return updated;
        }
        return [targetView];
      });
      setMobileMenuOpen(false);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const setCurrentView = (view: ViewType) => {
    const isSameDetail =
      view === currentView &&
      view !== 'playlist-detail' &&
      view !== 'artist' &&
      view !== 'album';
    if (isSameDetail) return;

    setCurrentViewState(view);
    setViewHistory((prev) => [...prev, view]);
    setMobileMenuOpen(false); // Close mobile drawer when route changes

    if (typeof window !== 'undefined') {
      try {
        const nextUrl = buildUrlForView(view);
        window.history.pushState(
          {
            view,
            playlistId: selectedPlaylistIdRef.current,
            artistId: selectedArtistIdRef.current,
            album: selectedAlbumRef.current,
            room: joinedRoomIdRef.current,
          },
          '',
          nextUrl
        );
      } catch (e) {}
    }
  };

  const navigateBack = () => {
    if (typeof window !== 'undefined' && viewHistory.length > 1) {
      window.history.back();
    } else if (viewHistory.length > 1) {
      const newHist = [...viewHistory];
      newHist.pop(); // remove current
      const prevView = newHist[newHist.length - 1];
      setViewHistory(newHist);
      setCurrentViewState(prevView);
    }
  };

  const toggleLikeSong = (songId: string, songObj?: Song) => {
    setLikedSongIds((prev) => {
      if (prev.includes(songId)) {
        return prev.filter((id) => id !== songId);
      } else {
        return [...prev, songId];
      }
    });

    if (songObj) {
      setLikedSongEntities((prev) => ({
        ...prev,
        [songId]: songObj,
      }));
    }
  };

  const isSongLiked = (songId: string) => {
    return likedSongIds.includes(songId);
  };

  const likedSongs = React.useMemo(() => {
    return likedSongIds
      .map((id) => likedSongEntities[id] || CURATED_SONGS.find((s) => s.id === id))
      .filter(Boolean) as Song[];
  }, [likedSongIds, likedSongEntities]);

  const createPlaylist = (title: string, description?: string, cover?: string) => {
    const newPlaylist: Playlist = {
      id: `pl-${Date.now()}`,
      title: title.trim(),
      description: description || 'Created with ByteBeats Direct',
      cover: cover || 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=600&auto=format&fit=crop&q=80',
      songs: [],
      isUserCreated: true,
      createdAt: new Date().toLocaleDateString(),
    };

    setPlaylists((prev) => [newPlaylist, ...prev]);
    return newPlaylist;
  };

  const importYouTubePlaylist = (urlOrId: string, customTitle?: string, customDescription?: string): Playlist | null => {
    const trimmed = urlOrId.trim();
    let plId: string | null = null;
    
    // Check if directly a playlist ID
    if (/^(PL|RD|OLAK5uy_)[a-zA-Z0-9_-]{8,}$/i.test(trimmed)) {
      plId = trimmed;
    } else {
      const match = trimmed.match(/[?&]list=([a-zA-Z0-9_-]+)/i);
      if (match && match[1]) {
        plId = match[1];
      }
    }

    if (!plId) return null;

    // Check if already in playlists
    const existing = playlists.find((p) => p.youtubePlaylistId === plId);
    if (existing) {
      return existing;
    }

    const newPlaylist: Playlist = {
      id: `yt-pl-${plId}`,
      title: customTitle?.trim() || `YouTube Playlist (${plId.slice(0, 10)})`,
      description: customDescription?.trim() || 'Direct Imported YouTube Playlist • Continuous Autoplay',
      cover: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=600&auto=format&fit=crop&q=80',
      songs: [],
      youtubePlaylistId: plId,
      isUserCreated: true,
      createdAt: new Date().toLocaleDateString(),
    };

    setPlaylists((prev) => [newPlaylist, ...prev]);
    return newPlaylist;
  };

  const updatePlaylist = (id: string, updates: { title?: string; description?: string }) => {
    setPlaylists((prev) =>
      prev.map((pl) => {
        if (pl.id !== id) return pl;
        return {
          ...pl,
          title: updates.title !== undefined ? updates.title.trim() || pl.title : pl.title,
          description: updates.description !== undefined ? updates.description.trim() : pl.description,
        };
      })
    );
  };

  const deletePlaylist = (id: string) => {
    setPlaylists((prev) => prev.filter((pl) => pl.id !== id));
    if (selectedPlaylistId === id) {
      setSelectedPlaylistId(null);
      setCurrentView('playlists');
    }
  };

  const addSongToPlaylist = (playlistId: string, song: Song) => {
    setPlaylists((prev) =>
      prev.map((pl) => {
        if (pl.id === playlistId) {
          const exists = pl.songs.some((s) => s.id === song.id || s.youtubeId === song.youtubeId);
          if (exists) return pl;
          return { ...pl, songs: [...pl.songs, song] };
        }
        return pl;
      })
    );
  };

  const removeSongFromPlaylist = (playlistId: string, songId: string) => {
    setPlaylists((prev) =>
      prev.map((pl) => {
        if (pl.id === playlistId) {
          return { ...pl, songs: pl.songs.filter((s) => s.id !== songId) };
        }
        return pl;
      })
    );
  };

  const addToHistory = (song: Song) => {
    setHistory((prev) => {
      const filtered = prev.filter((s) => s.id !== song.id && s.youtubeId !== song.youtubeId);
      return [song, ...filtered].slice(0, 30);
    });
  };

  const updateUserProfile = (updates: Partial<UserProfile>) => {
    setUserProfile((prev) => ({ ...prev, ...updates }));
  };

  return (
    <MusicContext.Provider
      value={{
        currentView,
        setCurrentView,
        selectedPlaylistId,
        setSelectedPlaylistId,
        selectedArtistId,
        setSelectedArtistId,
        selectedAlbum,
        setSelectedAlbum,
        selectedGenreId,
        setSelectedGenreId,
        isStorageHydrated,
        joinedRoomId,
        roomError,
        joinRoom,
        leaveRoom,
        searchQuery,
        setSearchQuery,
        likedSongIds,
        likedSongs,
        toggleLikeSong,
        isSongLiked,
        playlists,
        createPlaylist,
        importYouTubePlaylist,
        updatePlaylist,
        deletePlaylist,
        addSongToPlaylist,
        removeSongFromPlaylist,
        addToPlaylistSong,
        setAddToPlaylistSong,
        history,
        addToHistory,
        userProfile,
        updateUserProfile,
        isCreatePlaylistOpen,
        setCreatePlaylistOpen,
        isDirectYTOpen,
        setDirectYTOpen,
        isMobileMenuOpen,
        setMobileMenuOpen,
        isLyricsOpen,
        setLyricsOpen,
        isVinylVisualizerOpen,
        setVinylVisualizerOpen,
        isListenTogetherOpen,
        setListenTogetherOpen,
        isShareStoryOpen,
        setShareStoryOpen,
        isShortcutsOpen,
        setShortcutsOpen,
        isDownloadAppOpen,
        setDownloadAppOpen,
        navigateBack,
        canNavigateBack: viewHistory.length > 1,
        allSongs: CURATED_SONGS,
        allArtists: ALL_ARTISTS,
      }}
    >
      {children}
    </MusicContext.Provider>
  );
}

export function useMusic() {
  const context = useContext(MusicContext);
  if (!context) {
    throw new Error('useMusic must be used within MusicProvider');
  }
  return context;
}

'use client';

import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { Song } from '@/types/music';
import { CURATED_SONGS } from '@/data/mockData';

declare global {
  interface Window {
    YT: any;
    onYouTubeIframeAPIReady: () => void;
  }
}

export type RepeatMode = 'off' | 'all' | 'one';

interface PlayerContextType {
  currentSong: Song | null;
  isPlaying: boolean;
  isBuffering: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  playbackRate: number;
  repeatMode: RepeatMode;
  isShuffle: boolean;
  queue: Song[];
  queueIndex: number;
  isVideoVisible: boolean;
  isPlayerReady: boolean;
  isQueueDrawerOpen: boolean;
  isSeeking: boolean;
  playbackAlert: string | null;
  clearPlaybackAlert: () => void;
  playbackError: string | null;
  clearPlaybackError: () => void;
  retryPlayback: () => void;
  setIsSeeking: (seeking: boolean) => void;
  playSong: (song: Song, newQueue?: Song[], preserveQueue?: boolean) => void;
  togglePlay: () => void;
  pause: () => void;
  play: () => void;
  seekTo: (seconds: number) => void;
  setVolume: (volume: number) => void;
  toggleMute: () => void;
  setPlaybackRate: (rate: number) => void;
  toggleRepeat: () => void;
  toggleShuffle: () => void;
  playNext: () => void;
  playPrev: () => void;
  addToQueue: (song: Song) => void;
  removeFromQueue: (index: number) => void;
  clearQueue: () => void;
  setVideoVisible: (visible: boolean | ((prev: boolean) => boolean)) => void;
  setQueueDrawerOpen: (open: boolean | ((prev: boolean) => boolean)) => void;
  playDirectYouTubeId: (youtubeId: string, title?: string, artist?: string) => void;
  playDirectYouTubePlaylist: (playlistId: string, title?: string) => void;
  recentlyPlayed: Song[];
}

const PlayerContext = createContext<PlayerContextType | undefined>(undefined);

const dedupeSongs = (songs: Song[]): Song[] => {
  const seen = new Set<string>();
  return songs.filter((s) => {
    const key = s.youtubeId || `${s.title.toLowerCase()}::${(s.album || '').toLowerCase()}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

export function PlayerProvider({ children }: { children: React.ReactNode }) {
  const initialQueue = React.useMemo(() => dedupeSongs(CURATED_SONGS), []);
  const [currentSong, setCurrentSong] = useState<Song | null>(initialQueue[0]);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isBuffering, setIsBuffering] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(initialQueue[0].duration || 228);
  const [volume, setVolumeState] = useState<number>(80);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [playbackRate, setPlaybackRateState] = useState<number>(1);
  const [repeatMode, setRepeatMode] = useState<RepeatMode>('off');
  const [isShuffle, setIsShuffle] = useState<boolean>(false);
  const [queue, setQueue] = useState<Song[]>(initialQueue);
  const [queueIndex, setQueueIndex] = useState<number>(0);
  const [isVideoVisible, setIsVideoVisible] = useState<boolean>(false);
  const [isPlayerReady, setIsPlayerReady] = useState<boolean>(false);
  const [isQueueDrawerOpen, setIsQueueDrawerOpen] = useState<boolean>(false);
  const [isSeeking, setIsSeekingState] = useState<boolean>(false);
  const [playbackAlert, setPlaybackAlert] = useState<string | null>(null);
  const [playbackError, setPlaybackError] = useState<string | null>(null);
  const [recentlyPlayed, setRecentlyPlayed] = useState<Song[]>([]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('bytebeats_recently_played');
      if (saved) setRecentlyPlayed(JSON.parse(saved));
    } catch {}
  }, []);

  const playerRef = useRef<any>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const isSeekingRef = useRef<boolean>(false);
  const silentAudioRef = useRef<HTMLAudioElement | null>(null);
  const pendingSongRef = useRef<Song | null>(null);
  const alertTimerRef = useRef<NodeJS.Timeout | null>(null);

  const errorSkipCountRef = useRef<number>(0);
  const consecutiveErrorTimerRef = useRef<NodeJS.Timeout | null>(null);
  const playNextRef = useRef<() => void>(() => {});
  const hasUserInteractedRef = useRef<boolean>(false);
  const bufferingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const clearPlaybackAlert = useCallback(() => {
    if (alertTimerRef.current) clearTimeout(alertTimerRef.current);
    setPlaybackAlert(null);
  }, []);

  const clearPlaybackError = useCallback(() => {
    setPlaybackError(null);
  }, []);

  const triggerAlert = useCallback((msg: string, durationMs = 4000) => {
    if (alertTimerRef.current) clearTimeout(alertTimerRef.current);
    setPlaybackAlert(msg);
    alertTimerRef.current = setTimeout(() => {
      setPlaybackAlert(null);
    }, durationMs);
  }, []);

  const setIsSeeking = useCallback((seeking: boolean) => {
    isSeekingRef.current = seeking;
    setIsSeekingState(seeking);
  }, []);

  // Setup Background Audio Carrier to ensure playback continues when screen is locked/turned off
  useEffect(() => {
    if (typeof window === 'undefined') return;

    try {
      // 1-second silent WAV base64 loop to hold native audio focus on mobile devices
      const audio = new Audio(
        'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA'
      );
      audio.loop = true;
      audio.volume = 0.001;
      silentAudioRef.current = audio;
    } catch (e) {
      console.warn('Background audio carrier init error:', e);
    }

    return () => {
      if (silentAudioRef.current) {
        silentAudioRef.current.pause();
        silentAudioRef.current = null;
      }
    };
  }, []);

  // Sync silent background audio carrier with isPlaying state
  useEffect(() => {
    if (isPlaying) {
      silentAudioRef.current?.play().catch(() => {});
    } else {
      silentAudioRef.current?.pause();
    }
  }, [isPlaying]);

  // Initialize YouTube Iframe API
  useEffect(() => {
    // If YT API is already loaded
    if (window.YT && window.YT.Player) {
      initPlayer();
      return;
    }

    // Load YT API script
    const tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    const firstScriptTag = document.getElementsByTagName('script')[0];
    if (firstScriptTag && firstScriptTag.parentNode) {
      firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);
    } else {
      document.head.appendChild(tag);
    }

    window.onYouTubeIframeAPIReady = () => {
      initPlayer();
    };

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const initPlayer = () => {
    if (playerRef.current) return;

    try {
      playerRef.current = new window.YT.Player('bytebeats-yt-iframe', {
        height: '100%',
        width: '100%',
        host: 'https://www.youtube.com',
        videoId: CURATED_SONGS[0].youtubeId,
        playerVars: {
          autoplay: 0,
          controls: 0,
          disablekb: 1,
          fs: 0,
          modestbranding: 1,
          rel: 0,
          iv_load_policy: 3,
          enablejsapi: 1,
          origin: window.location.origin,
        },
        events: {
          onReady: (event: any) => {
            setIsPlayerReady(true);
            setIsBuffering(false);
            event.target.setVolume(80);
            const dur = event.target.getDuration();
            if (dur && dur > 0) {
              setDuration(dur);
              const mins = Math.floor(dur / 60);
              const secs = Math.floor(dur % 60);
              const formatted = `${mins}:${secs.toString().padStart(2, '0')}`;
              setCurrentSong((prev) =>
                prev && Math.abs((prev.duration || 0) - dur) > 2
                  ? { ...prev, duration: Math.round(dur), durationFormatted: formatted }
                  : prev
              );
            }

            try {
              const frameElem = event.target.getIframe ? event.target.getIframe() : null;
              if (frameElem) {
                frameElem.setAttribute('disablepictureinpicture', 'true');
                frameElem.setAttribute('disableremoteplayback', 'true');
                frameElem.style.pointerEvents = 'none';
              }
            } catch (e) {}

            // If a song was requested to play before YouTube API finished initialization
            if (pendingSongRef.current) {
              const pending = pendingSongRef.current;
              pendingSongRef.current = null;
              event.target.loadVideoById(pending.youtubeId);
              setIsPlaying(true);
            }
          },
          onStateChange: (event: any) => {
            // YT.PlayerState: -1 (unstarted), 0 (ended), 1 (playing), 2 (paused), 3 (buffering), 5 (cued)
            const state = event.data;
            if (state === 1) {
              if (bufferingTimeoutRef.current) clearTimeout(bufferingTimeoutRef.current);
              setIsPlaying(true);
              setIsBuffering(false);
              const dur = event.target.getDuration();
              if (dur && dur > 0) {
                setDuration(dur);
                const mins = Math.floor(dur / 60);
                const secs = Math.floor(dur % 60);
                const formatted = `${mins}:${secs.toString().padStart(2, '0')}`;
                setQueue((prev) =>
                  prev.map((item) =>
                    currentSong && item.youtubeId === currentSong.youtubeId && Math.abs((item.duration || 0) - dur) > 2
                      ? { ...item, duration: Math.round(dur), durationFormatted: formatted }
                      : item
                  )
                );
              }

              // If playing a playlist or YouTube track, dynamically update the song metadata
              try {
                if (typeof event.target.getVideoData === 'function') {
                  const data = event.target.getVideoData();
                  setCurrentSong((prev) => {
                    if (!prev) return prev;
                    const updated: Song = { ...prev };
                    if (dur && dur > 0 && Math.abs((prev.duration || 0) - dur) > 2) {
                      const mins = Math.floor(dur / 60);
                      const secs = Math.floor(dur % 60);
                      updated.duration = Math.round(dur);
                      updated.durationFormatted = `${mins}:${secs.toString().padStart(2, '0')}`;
                    }
                    if (data && data.title && prev.title !== data.title) {
                      updated.title = data.title;
                      updated.artist = data.author || prev.artist;
                      updated.cover = data.video_id ? `https://img.youtube.com/vi/${data.video_id}/hqdefault.jpg` : prev.cover;
                      updated.youtubeId = data.video_id || prev.youtubeId;
                    }
                    return updated;
                  });
                }
              } catch (e) {}
            } else if (state === 2) {
              if (bufferingTimeoutRef.current) clearTimeout(bufferingTimeoutRef.current);
              setIsPlaying(false);
              setIsBuffering(false);
            } else if (state === 3) {
              setIsBuffering(true);
            } else if (state === 5) {
              if (bufferingTimeoutRef.current) clearTimeout(bufferingTimeoutRef.current);
              setIsBuffering(false);
              // Video cued — only auto-play if user initiated playback
              if (hasUserInteractedRef.current) {
                try {
                  event.target.playVideo();
                } catch {}
              }
            } else if (state === -1) {
              setIsBuffering(false);
            } else if (state === 0) {
              if (bufferingTimeoutRef.current) clearTimeout(bufferingTimeoutRef.current);
              setIsBuffering(false);
              // Video ended
              handleTrackEnded();
            }
          },
          onError: (event: any) => {
            console.warn('YouTube Player Warning/Error:', event.data);
            if (bufferingTimeoutRef.current) clearTimeout(bufferingTimeoutRef.current);
            setIsBuffering(false);

            const errorMsg = `Track unavailable for embedded playback (Error ${event.data}).`;
            setPlaybackError(errorMsg);

            // If user has not initiated playback yet (initial idle load), stay cleanly idle
            if (!hasUserInteractedRef.current && !pendingSongRef.current) {
              setIsPlaying(false);
              return;
            }

            errorSkipCountRef.current += 1;
            if (consecutiveErrorTimerRef.current) clearTimeout(consecutiveErrorTimerRef.current);
            consecutiveErrorTimerRef.current = setTimeout(() => {
              errorSkipCountRef.current = 0;
            }, 6000);

            // Guard against infinite skipping storm
            if (errorSkipCountRef.current > 3) {
              setIsPlaying(false);
              setIsBuffering(false);
              errorSkipCountRef.current = 0;
              triggerAlert('Track unavailable for embedded playback. Use Retry or Skip.');
              return;
            }

            setIsPlaying(false);
            triggerAlert(errorMsg);
          },
        },
      });
    } catch (err) {
      console.error('Error creating YouTube player:', err);
    }
  };

  // Live timer for tracking currentTime
  useEffect(() => {
    if (isPlaying) {
      timerRef.current = setInterval(() => {
        if (playerRef.current && typeof playerRef.current.getCurrentTime === 'function' && !isSeekingRef.current) {
          const curr = playerRef.current.getCurrentTime();
          setCurrentTime(curr || 0);
          const dur = playerRef.current.getDuration();
          if (dur && dur > 0) setDuration(dur);
        }
      }, 250);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying]);

  const handleTrackEnded = () => {
    if (repeatMode === 'one') {
      if (playerRef.current && typeof playerRef.current.seekTo === 'function') {
        playerRef.current.seekTo(0, true);
        playerRef.current.playVideo();
      }
      return;
    }
    playNextRef.current();
  };

  const playSong = useCallback((song: Song, newQueue?: Song[], preserveQueue = false) => {
    hasUserInteractedRef.current = true;
    setPlaybackError(null);
    setCurrentSong(song);
    setCurrentTime(0);
    setDuration(song.duration || 0);
    setIsBuffering(true);
    if (bufferingTimeoutRef.current) clearTimeout(bufferingTimeoutRef.current);
    bufferingTimeoutRef.current = setTimeout(() => {
      setIsBuffering(false);
    }, 6000);

    if (typeof window !== 'undefined' && (window as any).ByteBeatsAudio) {
      if (playerRef.current && typeof playerRef.current.pauseVideo === 'function') {
        playerRef.current.pauseVideo();
      }
      (window as any).ByteBeatsAudio.postMessage(
        JSON.stringify({
          action: 'play',
          youtubeId: song.youtubeId,
          title: song.title,
          artist: song.artist,
          cover: song.cover,
        })
      );
      setIsPlaying(true);
    }

    // Save to Recently Played (max 15, lightweight localStorage)
    setRecentlyPlayed((prev) => {
      const updated = [song, ...prev.filter((s) => s.youtubeId !== song.youtubeId)].slice(0, 15);
      try {
        localStorage.setItem('bytebeats_recently_played', JSON.stringify(updated));
      } catch {}
      return updated;
    });

    // If starting a new playlist or multi-track queue, clear stuck repeat-one mode
    if (newQueue && newQueue.length > 1 && repeatMode === 'one') {
      setRepeatMode('off');
    }

    if (preserveQueue && queue.length > 0) {
      const idx = queue.findIndex((s) => s.id === song.id || s.youtubeId === song.youtubeId);
      setQueueIndex(idx !== -1 ? idx : 0);
    } else {
      let finalQueue: Song[] = [];
      if (newQueue && newQueue.length > 1) {
        // If user explicitly provided a queue (e.g. from search results, album, or playlist), USE IT ENTIRELY!
        // Do NOT replace it with old curated mock songs!
        finalQueue = newQueue;
      } else {
        const baseQueue = newQueue && newQueue.length > 0 ? newQueue : [song];

        // Only fallback to curated songs if it was a standalone play and not a live YouTube searched song
        const isLiveSearchedSong = song.id.startsWith('yt-') || song.youtubeId.length === 11;

        if (isLiveSearchedSong) {
          // For dynamic searched songs, keep the base song and let the live related engine fill the queue
          finalQueue = baseQueue;
        } else {
          // Curated fallback only for built-in catalog
          const primaryArtist = song.artist.split(',')[0].trim().toLowerCase();

          const sameArtist = CURATED_SONGS.filter(
            (s) =>
              s.id !== song.id &&
              s.artist.toLowerCase().includes(primaryArtist) &&
              !baseQueue.some((b) => b.id === s.id)
          );

          const sameGenre = CURATED_SONGS.filter(
            (s) =>
              s.id !== song.id &&
              s.genre.toLowerCase() === song.genre.toLowerCase() &&
              !baseQueue.some((b) => b.id === s.id) &&
              !sameArtist.some((a) => a.id === s.id)
          );

          finalQueue = [...baseQueue, ...sameArtist, ...sameGenre];
        }
      }

      const dedupedQueue = dedupeSongs(finalQueue);
      setQueue(dedupedQueue);
      const idx = dedupedQueue.findIndex((s) => s.id === song.id || s.youtubeId === song.youtubeId);
      setQueueIndex(idx !== -1 ? idx : 0);

      // Concurrently fetch live related tracks to make queue endless and matching
      fetch(
        `/api/related?id=${encodeURIComponent(song.youtubeId)}&title=${encodeURIComponent(
          song.title
        )}&artist=${encodeURIComponent(song.artist)}&genre=${encodeURIComponent(song.genre || '')}`
      )
        .then((res) => res.json())
        .then((data) => {
          if (data && data.results && data.results.length > 0) {
            setQueue((prevQueue) => {
              // Insert related songs right after the currently playing song (YouTube-style Up Next)
              const currentIdx = prevQueue.findIndex(
                (p) => p.id === song.id || p.youtubeId === song.youtubeId
              );
              const newItems = (data.results as Song[]).filter(
                (r) => !prevQueue.some((p) => p.id === r.id || p.youtubeId === r.youtubeId)
              );
              if (newItems.length === 0) return prevQueue;
              if (currentIdx === -1) return [...prevQueue, ...newItems];
              return [
                ...prevQueue.slice(0, currentIdx + 1),
                ...newItems,
                ...prevQueue.slice(currentIdx + 1),
              ];
            });
          }
        })
        .catch((err) => console.warn('Could not load related tracks', err));
    }

    if (isPlayerReady && playerRef.current && typeof playerRef.current.loadVideoById === 'function') {
      try {
        playerRef.current.loadVideoById(song.youtubeId);
        setIsPlaying(true);
      } catch (err) {
        console.warn('Error loading video by ID:', err);
        pendingSongRef.current = song;
      }
    } else {
      // Store song to immediately play when YouTube API onReady triggers
      pendingSongRef.current = song;
    }
  }, [queue, isPlayerReady]);

  const playDirectYouTubeId = useCallback((youtubeId: string, title?: string, artist?: string) => {
    const cleanId = youtubeId.trim();
    const directSong: Song = {
      id: `yt-${cleanId}`,
      title: title || `YouTube Stream (${cleanId})`,
      artist: artist || 'YouTube Audio',
      album: 'YouTube Web Stream',
      duration: 240,
      durationFormatted: '4:00',
      cover: `https://img.youtube.com/vi/${cleanId}/hqdefault.jpg`,
      youtubeId: cleanId,
      genre: 'Direct Stream',
      releaseYear: 2024,
    };
    playSong(directSong);
  }, [playSong]);

  const playDirectYouTubePlaylist = useCallback((playlistId: string, title?: string) => {
    const cleanId = playlistId.trim();
    const plSong: Song = {
      id: `yt-pl-${cleanId}`,
      title: title || `YouTube Live Playlist`,
      artist: 'Official YouTube Stream',
      album: 'YouTube Playlist',
      duration: 300,
      durationFormatted: 'Live',
      cover: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=500&auto=format&fit=crop&q=80',
      youtubeId: cleanId,
      genre: 'YouTube Playlist',
      releaseYear: 2024,
    };
    setCurrentSong(plSong);
    setCurrentTime(0);
    setIsBuffering(true);

    if (playerRef.current && typeof playerRef.current.loadPlaylist === 'function') {
      try {
        playerRef.current.loadPlaylist({
          list: cleanId,
          listType: 'playlist',
          index: 0,
          startSeconds: 0,
        });
        setIsPlaying(true);
      } catch (e) {
        console.warn('Error loading YouTube playlist:', e);
      }
    }
  }, []);

  const togglePlay = () => {
    hasUserInteractedRef.current = true;
    if (typeof window !== 'undefined' && (window as any).ByteBeatsAudio) {
      (window as any).ByteBeatsAudio.postMessage(
        JSON.stringify({ action: isPlaying ? 'pause' : 'resume' })
      );
      setIsPlaying(!isPlaying);
      setIsBuffering(false);
      return;
    }
    if (!playerRef.current) {
      if (currentSong) playSong(currentSong, queue, true);
      return;
    }
    if (isPlaying) {
      playerRef.current.pauseVideo?.();
      setIsPlaying(false);
      setIsBuffering(false);
    } else {
      playerRef.current.playVideo?.();
      setIsPlaying(true);
      setIsBuffering(false);
    }
  };

  const pause = () => {
    if (bufferingTimeoutRef.current) clearTimeout(bufferingTimeoutRef.current);
    setIsBuffering(false);
    if (typeof window !== 'undefined' && (window as any).ByteBeatsAudio) {
      (window as any).ByteBeatsAudio.postMessage(JSON.stringify({ action: 'pause' }));
      setIsPlaying(false);
      return;
    }
    if (playerRef.current && typeof playerRef.current.pauseVideo === 'function') {
      playerRef.current.pauseVideo();
      setIsPlaying(false);
    }
  };

  const play = () => {
    hasUserInteractedRef.current = true;
    if (typeof window !== 'undefined' && (window as any).ByteBeatsAudio) {
      (window as any).ByteBeatsAudio.postMessage(JSON.stringify({ action: 'resume' }));
      setIsPlaying(true);
      return;
    }
    if (playerRef.current && typeof playerRef.current.playVideo === 'function') {
      playerRef.current.playVideo();
      setIsPlaying(true);
      setIsBuffering(false);
    }
  };

  const seekTo = (seconds: number) => {
    setCurrentTime(seconds);
    if (typeof window !== 'undefined' && (window as any).ByteBeatsAudio) {
      (window as any).ByteBeatsAudio.postMessage(JSON.stringify({ action: 'seek', seconds }));
      return;
    }
    if (playerRef.current && typeof playerRef.current.seekTo === 'function') {
      playerRef.current.seekTo(seconds, true);
    }
  };

  const setVolume = (vol: number) => {
    setVolumeState(vol);
    if (typeof window !== 'undefined' && (window as any).ByteBeatsAudio) {
      (window as any).ByteBeatsAudio.postMessage(JSON.stringify({ action: 'setVolume', volume: vol }));
    }
    if (playerRef.current && typeof playerRef.current.setVolume === 'function') {
      playerRef.current.setVolume(vol);
    }
    if (vol > 0 && isMuted) {
      setIsMuted(false);
      if (playerRef.current && typeof playerRef.current.unMute === 'function') {
        playerRef.current.unMute();
      }
    }
  };

  const toggleMute = () => {
    if (!playerRef.current) return;
    if (isMuted) {
      playerRef.current.unMute();
      setIsMuted(false);
      playerRef.current.setVolume(volume || 80);
    } else {
      playerRef.current.mute();
      setIsMuted(true);
    }
  };

  const setPlaybackRate = (rate: number) => {
    setPlaybackRateState(rate);
    if (playerRef.current && typeof playerRef.current.setPlaybackRate === 'function') {
      playerRef.current.setPlaybackRate(rate);
    }
  };

  const toggleRepeat = () => {
    setRepeatMode((prev) => {
      if (prev === 'off') return 'all';
      if (prev === 'all') return 'one';
      return 'off';
    });
  };

  const toggleShuffle = () => {
    setIsShuffle((prev) => !prev);
  };

  const playNext = useCallback(() => {
    // If YouTube Player is actively streaming a YouTube Playlist, use its internal nextVideo()
    if (playerRef.current && typeof playerRef.current.getPlaylist === 'function') {
      const ytList = playerRef.current.getPlaylist();
      if (ytList && Array.isArray(ytList) && ytList.length > 0 && typeof playerRef.current.nextVideo === 'function') {
        playerRef.current.nextVideo();
        return;
      }
    }

    if (queue.length === 0) return;

    if (isShuffle) {
      if (queue.length > 1) {
        let randomIndex = Math.floor(Math.random() * queue.length);
        if (randomIndex === queueIndex) {
          randomIndex = (randomIndex + 1) % queue.length;
        }
        setQueueIndex(randomIndex);
        playSong(queue[randomIndex], undefined, true);
      } else if (queue.length === 1) {
        playSong(queue[0], undefined, true);
      }
      return;
    }

    let nextIndex = queueIndex + 1;
    if (nextIndex >= queue.length) {
      if (repeatMode === 'all') {
        nextIndex = 0;
        setQueueIndex(0);
        if (queue.length > 0) {
          playSong(queue[0], undefined, true);
        }
        return;
      } else {
        // Automatically fetch more continuous recommendations so music never stops
        const lastSong = queue[queue.length - 1];
        if (lastSong) {
          fetch(
            `/api/related?id=${encodeURIComponent(lastSong.youtubeId)}&title=${encodeURIComponent(
              lastSong.title
            )}&artist=${encodeURIComponent(lastSong.artist)}`
          )
            .then((res) => res.json())
            .then((data) => {
              if (data && data.results && data.results.length > 0) {
                const uniqueNew = (data.results as Song[]).filter(
                  (r) => !queue.some((q) => q.id === r.id || q.youtubeId === r.youtubeId)
                );
                if (uniqueNew.length > 0) {
                  setQueue((prev) => [...prev, ...uniqueNew]);
                  setQueueIndex(nextIndex);
                  playSong(uniqueNew[0], undefined, true);
                  return;
                }
              }
              setIsPlaying(false);
            })
            .catch(() => setIsPlaying(false));
          return;
        }
        setIsPlaying(false);
        return;
      }
    }

    setQueueIndex(nextIndex);
    playSong(queue[nextIndex], undefined, true);
  }, [queue, queueIndex, isShuffle, repeatMode, playSong]);

  useEffect(() => {
    playNextRef.current = playNext;
  }, [playNext]);

  // Global Keyboard Shortcuts (Space: Play/Pause, M: Mute, Left/Right: -10s/+10s)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        togglePlay();
      } else if (e.key === 'm' || e.key === 'M') {
        toggleMute();
      } else if (e.key === 'ArrowRight') {
        seekTo(Math.min(duration, currentTime + 10));
      } else if (e.key === 'ArrowLeft') {
        seekTo(Math.max(0, currentTime - 10));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPlaying, isMuted, currentTime, duration]);

  // Mobile Lock-Screen / Background Tab Auto-Resume + Silent Audio Keep-Alive
  useEffect(() => {
    if (typeof window === 'undefined') return;

    if (!silentAudioRef.current) {
      // Tiny 0.5s silent WAV data URI to keep mobile browser audio session alive
      const silentWav =
        'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';
      const audio = new Audio(silentWav);
      audio.loop = true;
      audio.volume = 0.01;
      silentAudioRef.current = audio;
    }

    if (isPlaying) {
      silentAudioRef.current.play().catch(() => {});
    } else {
      silentAudioRef.current.pause();
    }

    const handleVisibility = () => {
      if (document.visibilityState === 'hidden' && isPlaying && playerRef.current) {
        setTimeout(() => {
          try {
            if (typeof playerRef.current?.playVideo === 'function') {
              playerRef.current.playVideo();
            }
          } catch {}
        }, 250);
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);

    // Keep mobile screen awake while music is playing (prevents auto-lock)
    let wakeLock: any = null;
    if (isPlaying && 'wakeLock' in navigator) {
      (navigator as any).wakeLock.request('screen').then((wl: any) => {
        wakeLock = wl;
      }).catch(() => {});
    }

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      if (wakeLock) {
        wakeLock.release().catch(() => {});
      }
    };
  }, [isPlaying]);

  // Browser Media Session API (Lock-screen & OS media key controls)
  useEffect(() => {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator) || !currentSong) return;

    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: currentSong.title,
        artist: currentSong.artist,
        album: currentSong.album || 'ByteBeats',
        artwork: currentSong.cover
          ? [{ src: currentSong.cover, sizes: '512x512', type: 'image/jpeg' }]
          : [],
      });

      navigator.mediaSession.playbackState = isPlaying ? 'playing' : 'paused';
      navigator.mediaSession.setActionHandler('play', () => play());
      navigator.mediaSession.setActionHandler('pause', () => pause());
      navigator.mediaSession.setActionHandler('nexttrack', () => playNextRef.current());
      navigator.mediaSession.setActionHandler('previoustrack', () => playPrev());
    } catch {}
  }, [currentSong, isPlaying]);

  const playPrev = useCallback(() => {
    if (currentTime > 4) {
      seekTo(0);
      return;
    }

    // If YouTube Player is actively streaming a YouTube Playlist, use its internal previousVideo()
    if (playerRef.current && typeof playerRef.current.getPlaylist === 'function') {
      const ytList = playerRef.current.getPlaylist();
      if (ytList && Array.isArray(ytList) && ytList.length > 0 && typeof playerRef.current.previousVideo === 'function') {
        playerRef.current.previousVideo();
        return;
      }
    }

    if (queue.length === 0) return;

    let prevIndex = queueIndex - 1;
    if (prevIndex < 0) {
      prevIndex = queue.length - 1;
    }

    setQueueIndex(prevIndex);
    playSong(queue[prevIndex], undefined, true);
  }, [queue, queueIndex, currentTime, playSong]);

  const retryPlayback = useCallback(() => {
    if (!currentSong) return;
    setPlaybackError(null);
    playSong(currentSong, queue, true);
  }, [currentSong, queue, playSong]);

  const addToQueue = (song: Song) => {
    setQueue((prev) => {
      if (prev.some((s) => s.id === song.id || s.youtubeId === song.youtubeId)) {
        return prev;
      }
      return [...prev, song];
    });
  };

  const removeFromQueue = (index: number) => {
    setQueue((prev) => prev.filter((_, i) => i !== index));
    if (index === queueIndex && queue.length > 1) {
      playNext();
    } else if (index < queueIndex) {
      // Fix index shift when removing a song above the currently playing song
      setQueueIndex((prev) => Math.max(0, prev - 1));
    }
  };

  const clearQueue = () => {
    if (currentSong) {
      setQueue([currentSong]);
      setQueueIndex(0);
    } else {
      setQueue([]);
      setQueueIndex(0);
    }
  };

  // Setup MediaSession API (Lock Screen Controller & Notification Bar Player)
  useEffect(() => {
    if (typeof window === 'undefined' || !('mediaSession' in navigator) || !currentSong) return;

    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: currentSong.title,
        artist: currentSong.artist,
        album: currentSong.album || 'ByteBeats Direct Stream',
        artwork: [
          { src: currentSong.cover, sizes: '96x96', type: 'image/jpeg' },
          { src: currentSong.cover, sizes: '128x128', type: 'image/jpeg' },
          { src: currentSong.cover, sizes: '256x256', type: 'image/jpeg' },
          { src: currentSong.cover, sizes: '512x512', type: 'image/jpeg' },
        ],
      });

      navigator.mediaSession.playbackState = isPlaying ? 'playing' : 'paused';

      if ('setPositionState' in navigator.mediaSession && duration > 0) {
        try {
          navigator.mediaSession.setPositionState({
            duration: Math.max(1, duration),
            playbackRate: playbackRate || 1,
            position: Math.min(Math.max(0, currentTime), duration),
          });
        } catch (e) {}
      }
    } catch (err) {
      console.warn('MediaSession metadata error', err);
    }
  }, [currentSong, isPlaying, duration, playbackRate]);

  // Register Phone Lock Screen & Earphone Control Action Handlers
  useEffect(() => {
    if (typeof window === 'undefined' || !('mediaSession' in navigator)) return;

    try {
      navigator.mediaSession.setActionHandler('play', () => {
        play();
      });
      navigator.mediaSession.setActionHandler('pause', () => {
        pause();
      });
      navigator.mediaSession.setActionHandler('previoustrack', () => {
        playPrev();
      });
      navigator.mediaSession.setActionHandler('nexttrack', () => {
        playNext();
      });
      navigator.mediaSession.setActionHandler('seekto', (details) => {
        if (details.seekTime !== undefined) {
          seekTo(details.seekTime);
        }
      });
      navigator.mediaSession.setActionHandler('seekbackward', (details) => {
        const offset = details.seekOffset || 10;
        seekTo(Math.max(0, currentTime - offset));
      });
      navigator.mediaSession.setActionHandler('seekforward', (details) => {
        const offset = details.seekOffset || 10;
        seekTo(Math.min(duration, currentTime + offset));
      });
      navigator.mediaSession.setActionHandler('stop', () => {
        pause();
      });
    } catch (err) {
      console.warn('MediaSession handler registration error', err);
    }
  }, [play, pause, playPrev, playNext, seekTo, currentTime, duration]);

  // Headphone / Bluetooth disconnect auto-pause listener (Prevents loudspeaker embarrassment)
  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Detect when audio output device changes or disconnects
    const handleDeviceChange = () => {
      if (isPlaying) {
        pause();
        triggerAlert('Headphones disconnected. Playback paused.', 3000);
      }
    };

    if (navigator.mediaDevices && typeof navigator.mediaDevices.addEventListener === 'function') {
      navigator.mediaDevices.addEventListener('devicechange', handleDeviceChange);
    }

    return () => {
      if (navigator.mediaDevices && typeof navigator.mediaDevices.removeEventListener === 'function') {
        navigator.mediaDevices.removeEventListener('devicechange', handleDeviceChange);
      }
    };
  }, [isPlaying, pause, triggerAlert]);

  return (
    <PlayerContext.Provider
      value={{
        currentSong,
        isPlaying,
        isBuffering,
        currentTime,
        duration,
        volume,
        isMuted,
        playbackRate,
        repeatMode,
        isShuffle,
        queue,
        queueIndex,
        isVideoVisible,
        isPlayerReady,
        isQueueDrawerOpen,
        isSeeking,
        playbackAlert,
        clearPlaybackAlert,
        playbackError,
        clearPlaybackError,
        retryPlayback,
        setIsSeeking,
        playSong,
        togglePlay,
        pause,
        play,
        seekTo,
        setVolume,
        toggleMute,
        setPlaybackRate,
        toggleRepeat,
        toggleShuffle,
        playNext,
        playPrev,
        addToQueue,
        removeFromQueue,
        clearQueue,
        setVideoVisible: setIsVideoVisible,
        setQueueDrawerOpen: setIsQueueDrawerOpen,
        playDirectYouTubeId,
        playDirectYouTubePlaylist,
        recentlyPlayed,
      }}
    >
      {children}
    </PlayerContext.Provider>
  );
}

export function usePlayer() {
  const context = useContext(PlayerContext);
  if (!context) {
    throw new Error('usePlayer must be used within PlayerProvider');
  }
  return context;
}

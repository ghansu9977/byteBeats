'use client';

import React, { useEffect } from 'react';
import { usePlayer } from '@/context/PlayerContext';
import { useMusic } from '@/context/MusicContext';

export default function KeyboardShortcutsListener() {
  const {
    isPlaying,
    togglePlay,
    playNext,
    playPrev,
    currentTime,
    duration,
    seekTo,
    volume,
    setVolume,
    toggleMute,
    currentSong,
  } = usePlayer();

  const {
    isSongLiked,
    toggleLikeSong,
    isShortcutsOpen,
    setShortcutsOpen,
    setLyricsOpen,
    setVinylVisualizerOpen,
  } = useMusic();

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if user is currently typing in an input, textarea, contentEditable, or inside a form/search box
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable ||
          target.closest('input') ||
          target.closest('textarea') ||
          target.getAttribute('role') === 'searchbox')
      ) {
        return;
      }

      switch (e.code) {
        case 'Space':
          e.preventDefault();
          togglePlay();
          break;

        case 'ArrowRight':
          e.preventDefault();
          seekTo(Math.min(duration, currentTime + 10));
          break;

        case 'ArrowLeft':
          e.preventDefault();
          seekTo(Math.max(0, currentTime - 10));
          break;

        case 'ArrowUp':
          e.preventDefault();
          setVolume(Math.min(100, volume + 10));
          break;

        case 'ArrowDown':
          e.preventDefault();
          setVolume(Math.max(0, volume - 10));
          break;

        case 'KeyM':
          e.preventDefault();
          toggleMute();
          break;

        case 'KeyL':
          if (currentSong) {
            e.preventDefault();
            toggleLikeSong(currentSong.id, currentSong);
          }
          break;

        case 'KeyN':
          e.preventDefault();
          playNext();
          break;

        case 'KeyP':
          e.preventDefault();
          playPrev();
          break;

        case 'Slash':
          if (e.shiftKey) {
            // '?' pressed
            e.preventDefault();
            setShortcutsOpen(!isShortcutsOpen);
          }
          break;

        case 'Escape':
          setShortcutsOpen(false);
          setLyricsOpen(false);
          setVinylVisualizerOpen(false);
          break;

        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    isPlaying,
    togglePlay,
    playNext,
    playPrev,
    currentTime,
    duration,
    seekTo,
    volume,
    setVolume,
    toggleMute,
    currentSong,
    isSongLiked,
    toggleLikeSong,
    isShortcutsOpen,
    setShortcutsOpen,
    setLyricsOpen,
    setVinylVisualizerOpen,
  ]);

  return null;
}

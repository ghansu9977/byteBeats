'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useMusic } from '@/context/MusicContext';
import { usePlayer } from '@/context/PlayerContext';
import { X, Sparkles, ListMusic, Video, Play, Plus } from 'lucide-react';

export default function CreatePlaylistModal() {
  const {
    isCreatePlaylistOpen,
    setCreatePlaylistOpen,
    createPlaylist,
    importYouTubePlaylist,
    addSongToPlaylist,
    setSelectedPlaylistId,
    setCurrentView,
  } = useMusic();
  const { playDirectYouTubePlaylist } = usePlayer();

  const [mode, setMode] = useState<'custom' | 'youtube'>('custom');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [ytUrl, setYtUrl] = useState('');
  const [error, setError] = useState('');
  const [isImporting, setIsImporting] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const prevFocusRef = useRef<HTMLElement | null>(null);

  const isValidYouTubePlaylistInput = (url: string): boolean => {
    const trimmed = url.trim();
    return /^(PL|RD|OLAK5uy_)[a-zA-Z0-9_-]{8,}$/i.test(trimmed) || /[?&]list=([a-zA-Z0-9_-]+)/i.test(trimmed);
  };

  const handleClose = () => {
    setTitle('');
    setDescription('');
    setYtUrl('');
    setError('');
    setMode('custom');
    setCreatePlaylistOpen(false);
    const opener = prevFocusRef.current;
    if (opener) {
      requestAnimationFrame(() => {
        opener.focus?.();
      });
    }
  };

  useEffect(() => {
    if (!isCreatePlaylistOpen) return;
    prevFocusRef.current = document.activeElement as HTMLElement | null;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        handleClose();
        return;
      }
      if (e.key === 'Tab' && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [isCreatePlaylistOpen]);

  if (!isCreatePlaylistOpen) return null;

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const pl = createPlaylist(title.trim(), description.trim());
    resetAndClose(pl.id);
  };

  const handleYouTubeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsImporting(true);

    try {
      const res = await fetch(`/api/youtube-playlist?list=${encodeURIComponent(ytUrl)}`);
      const data = await res.json();

      if (!res.ok || !data.listId) {
        setError(data.error || 'Please enter a valid YouTube playlist URL containing "?list=..." or a playlist ID.');
        setIsImporting(false);
        return;
      }

      const finalTitle = title.trim() || data.title || 'YouTube Playlist';
      const pl = importYouTubePlaylist(ytUrl, finalTitle, description.trim() || undefined);
      if (!pl) {
        setError('Could not import this playlist. Please check the URL.');
        setIsImporting(false);
        return;
      }

      if (Array.isArray(data.songs)) {
        for (const song of data.songs) {
          addSongToPlaylist(pl.id, song);
        }
      }

      if (pl.youtubePlaylistId && (!data.songs || data.songs.length === 0)) {
        playDirectYouTubePlaylist(pl.youtubePlaylistId, pl.title);
      }
      resetAndClose(pl.id);
    } catch {
      setError('Failed to fetch YouTube playlist. Please try again.');
    } finally {
      setIsImporting(false);
    }
  };

  const resetAndClose = (playlistId: string) => {
    setTitle('');
    setDescription('');
    setYtUrl('');
    setError('');
    setCreatePlaylistOpen(false);
    setSelectedPlaylistId(playlistId);
    setCurrentView('playlist-detail');
  };

  const isYtPlaylistValid = isValidYouTubePlaylistInput(ytUrl);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fade-in"
      onClick={handleClose}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-playlist-modal-title"
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-[#16161d] border border-white/10 rounded-2xl p-6 shadow-2xl relative focus:outline-none"
      >
        <button
          onClick={handleClose}
          aria-label="Close Create Playlist dialog"
          className="absolute top-4 right-4 text-gray-400 hover:text-white p-1 rounded-lg transition"
        >
          <X size={20} />
        </button>

        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-lg bg-rose-500/20 text-rose-500 flex items-center justify-center">
            <Sparkles size={18} />
          </div>
          <h3 id="create-playlist-modal-title" className="text-lg font-bold text-white">Create / Import Playlist</h3>
        </div>

        {/* Tab switch */}
        <div className="grid grid-cols-2 p-1 bg-[#101015] rounded-xl mb-4 border border-white/5">
          <button
            type="button"
            onClick={() => setMode('custom')}
            className={`py-2 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition ${
              mode === 'custom'
                ? 'bg-rose-600 text-white shadow-md'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <Plus size={14} />
            <span>Custom Playlist</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('youtube')}
            className={`py-2 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition ${
              mode === 'youtube'
                ? 'bg-rose-600 text-white shadow-md'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <Video size={14} />
            <span>Import from YouTube</span>
          </button>
        </div>

        {mode === 'custom' ? (
          <form onSubmit={handleCustomSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-400 mb-1.5 uppercase">
                Playlist Title
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Late Night Drives, Gym Energy"
                className="w-full bg-[#101015] border border-white/10 focus:border-rose-500 rounded-xl px-4 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none transition"
                autoFocus
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-400 mb-1.5 uppercase">
                Description (Optional)
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Give your playlist a cool description..."
                className="w-full bg-[#101015] border border-white/10 focus:border-rose-500 rounded-xl px-4 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none transition resize-none"
              />
            </div>

            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setCreatePlaylistOpen(false)}
                className="px-4 py-2 text-xs text-gray-400 hover:text-white transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!title.trim()}
                className="px-5 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-500 disabled:opacity-50 rounded-xl shadow-lg shadow-rose-600/30 transition-all active:scale-95"
              >
                Create Playlist
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleYouTubeSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-400 mb-1.5 uppercase">
                YouTube Playlist Link or ID
              </label>
              <input
                type="text"
                required
                value={ytUrl}
                onChange={(e) => {
                  setYtUrl(e.target.value);
                  if (error) setError('');
                }}
                placeholder="https://www.youtube.com/playlist?list=PL... or PL..."
                className="w-full bg-[#101015] border border-white/10 focus:border-rose-500 rounded-xl px-4 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none transition font-mono"
                autoFocus
              />
              <p className="text-[11px] text-gray-400 mt-1">
                Directly imports any public YouTube music playlist into your ByteBeats library.
              </p>
              {ytUrl.trim() && !isYtPlaylistValid && (
                <p className="text-[11px] text-amber-400 mt-1">
                  Enter a valid YouTube playlist URL (with ?list=...) or playlist ID starting with PL, RD, or OLAK5uy_.
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-400 mb-1.5 uppercase">
                Custom Name (Optional)
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. My Favorite YouTube Mix"
                className="w-full bg-[#101015] border border-white/10 focus:border-rose-500 rounded-xl px-4 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none transition"
              />
            </div>

            {error && (
              <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-xs text-red-400">
                {error}
              </div>
            )}

            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={handleClose}
                className="px-4 py-2 text-xs text-gray-400 hover:text-white transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!isYtPlaylistValid || isImporting}
                className="px-5 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl shadow-lg shadow-rose-600/30 transition-all active:scale-95 flex items-center gap-1.5"
              >
                <Plus size={14} />
                <span>Import & Save</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useMusic } from '@/context/MusicContext';
import { usePlayer } from '@/context/PlayerContext';
import { X, Play, Video, ListMusic, Sparkles, AlertCircle, Plus, Check } from 'lucide-react';

const FEATURED_YT_PLAYLISTS = [
  {
    title: 'Top Bollywood Romantic Hits',
    id: 'PL4fGSIFgk80D8k-K_pM0t0b_Z_TjW4vF_',
    desc: 'Evergreen Bollywood love songs & chartbusters',
  },
  {
    title: 'Punjabi Non-Stop Party Blast',
    id: 'PL9bw4s5AgErVj8u_6H5qLw1Z3-7_xV9-O',
    desc: 'High-energy beats from Diljit, AP Dhillon & Karan Aujla',
  },
  {
    title: 'Late Night Hindi Lofi & Chill',
    id: 'PL15B1E77BB5708555',
    desc: 'Soothing rain and acoustic Hindi midnight vibes',
  },
  {
    title: '90s Hindi Cassette Nostalgia',
    id: 'PL9bw4s5AgErU5j3m_6H5qLw1Z3-7_xV9-O',
    desc: 'Kumar Sanu, Alka Yagnik & Udit Narayan classics',
  },
];

export default function DirectYouTubeModal() {
  const { isDirectYTOpen, setDirectYTOpen, importYouTubePlaylist, setSelectedPlaylistId, setCurrentView } = useMusic();
  const { playDirectYouTubeId, playDirectYouTubePlaylist } = usePlayer();

  const [activeTab, setActiveTab] = useState<'song' | 'playlist'>('song');
  const [inputUrl, setInputUrl] = useState('');
  const [customTitle, setCustomTitle] = useState('');
  const [error, setError] = useState('');
  const [copiedSuccess, setCopiedSuccess] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);

  const handleClose = () => {
    setInputUrl('');
    setCustomTitle('');
    setError('');
    setActiveTab('song');
    setDirectYTOpen(false);
  };

  useEffect(() => {
    if (!isDirectYTOpen) return;
    const prevFocus = document.activeElement as HTMLElement | null;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      prevFocus?.focus?.();
    };
  }, [isDirectYTOpen]);

  if (!isDirectYTOpen) return null;

  const extractYouTubeId = (url: string): string | null => {
    const trimmed = url.trim();
    if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
      return trimmed;
    }
    const regExp = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/;
    const match = trimmed.match(regExp);
    return match ? match[1] : null;
  };

  const extractPlaylistId = (url: string): string | null => {
    const trimmed = url.trim();
    if (/^(PL|RD|OLAK5uy_)[a-zA-Z0-9_-]{8,}$/i.test(trimmed)) {
      return trimmed;
    }
    const match = trimmed.match(/[?&]list=([a-zA-Z0-9_-]+)/i);
    return match ? match[1] : null;
  };

  const handleInputChange = (val: string) => {
    setInputUrl(val);
    if (error) setError('');
    // Auto switch to playlist tab if user pastes a playlist link
    if (val.includes('list=') || val.startsWith('PL') || val.startsWith('OLAK5uy_')) {
      setActiveTab('playlist');
    }
  };

  const handlePlaySong = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const ytId = extractYouTubeId(inputUrl);
    if (!ytId) {
      setError('Please enter a valid YouTube video link or 11-character video ID.');
      return;
    }

    playDirectYouTubeId(ytId, customTitle.trim() || undefined);
    handleClose();
  };

  const handlePlayPlaylist = (saveToLibrary = false) => {
    setError('');
    const plId = extractPlaylistId(inputUrl);
    if (!plId) {
      setError('Please enter a valid YouTube Playlist link (containing ?list=...) or playlist ID.');
      return;
    }

    const title = customTitle.trim() || 'YouTube Live Playlist';
    
    // Play immediately in YouTube player
    playDirectYouTubePlaylist(plId, title);

    // Save to user's playlist collection if requested
    if (saveToLibrary) {
      const pl = importYouTubePlaylist(plId, title);
      if (pl) {
        setSelectedPlaylistId(pl.id);
        setCurrentView('playlists');
      }
    }

    handleClose();
  };

  const handleSelectFeatured = (pl: typeof FEATURED_YT_PLAYLISTS[0]) => {
    playDirectYouTubePlaylist(pl.id, pl.title);
    importYouTubePlaylist(pl.id, pl.title, pl.desc);
    handleClose();
  };

  const isSongInputValid = Boolean(extractYouTubeId(inputUrl));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fade-in"
      onClick={handleClose}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="direct-yt-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-[#16161d] border border-white/10 rounded-2xl p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto"
      >
        <button
          onClick={handleClose}
          aria-label="Close YouTube stream dialog"
          className="absolute top-4 right-4 text-gray-400 hover:text-white p-1 rounded-lg transition"
        >
          <X size={20} />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-xl bg-rose-600/20 text-rose-500 flex items-center justify-center">
            {activeTab === 'song' ? <Video size={22} /> : <ListMusic size={22} />}
          </div>
          <div>
            <h3 id="direct-yt-modal-title" className="text-base font-bold text-white flex items-center gap-2">
              <span>Stream Any YouTube Music</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-red-600/20 text-red-400 border border-red-500/30">
                Direct API
              </span>
            </h3>
            <p className="text-xs text-gray-400">Continuous playback, zero ads, unlimited tracks</p>
          </div>
        </div>

        {/* Tab switcher */}
        <div className="grid grid-cols-2 p-1 bg-[#101015] rounded-xl mb-4 border border-white/5">
          <button
            type="button"
            onClick={() => setActiveTab('song')}
            className={`py-2 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition ${
              activeTab === 'song'
                ? 'bg-rose-600 text-white shadow-md'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <Video size={14} />
            <span>Single Video / Track</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('playlist')}
            className={`py-2 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition ${
              activeTab === 'playlist'
                ? 'bg-rose-600 text-white shadow-md'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <ListMusic size={14} />
            <span>Full YouTube Playlist</span>
          </button>
        </div>

        {/* Tab 1: Single Song */}
        {activeTab === 'song' && (
          <form onSubmit={handlePlaySong} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-400 mb-1.5 uppercase">
                YouTube Video URL or ID
              </label>
              <input
                id="yt-song-url-input"
                type="text"
                required
                value={inputUrl}
                onChange={(e) => handleInputChange(e.target.value)}
                placeholder="e.g. https://www.youtube.com/watch?v=... or ID"
                className="w-full bg-[#101015] border border-white/10 focus:border-rose-500 rounded-xl px-4 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none transition font-mono"
                autoFocus
              />
              {inputUrl.trim() && !isSongInputValid && (
                <p className="text-[11px] text-amber-400 mt-1">
                  Enter a valid YouTube video URL (youtube.com/watch?v=..., youtu.be/...) or 11-character ID.
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-400 mb-1.5 uppercase">
                Custom Song Title (Optional)
              </label>
              <input
                type="text"
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                placeholder="e.g. Favorite Live Acoustic Session"
                className="w-full bg-[#101015] border border-white/10 focus:border-rose-500 rounded-xl px-4 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none transition"
              />
            </div>

            {error && (
              <div className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-xs text-red-400">
                <AlertCircle size={15} />
                <span>{error}</span>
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
                disabled={!isSongInputValid}
                className="px-5 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl shadow-lg shadow-rose-600/30 transition-all flex items-center gap-2 active:scale-95"
              >
                <Play size={14} fill="currentColor" />
                <span>Stream Now</span>
              </button>
            </div>
          </form>
        )}

        {/* Tab 2: Full YouTube Playlist */}
        {activeTab === 'playlist' && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-400 mb-1.5 uppercase">
                YouTube Playlist Link or ID
              </label>
              <input
                type="text"
                required
                value={inputUrl}
                onChange={(e) => handleInputChange(e.target.value)}
                placeholder="e.g. https://www.youtube.com/playlist?list=PL4fGSI... or PL..."
                className="w-full bg-[#101015] border border-white/10 focus:border-rose-500 rounded-xl px-4 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none transition font-mono"
                autoFocus
              />
              <p className="text-[11px] text-gray-400 mt-1">
                Tip: Copy any YouTube music playlist URL from your browser or app!
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-400 mb-1.5 uppercase">
                Custom Playlist Name (Optional)
              </label>
              <input
                type="text"
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                placeholder="e.g. My Favorite YouTube Workout Beats"
                className="w-full bg-[#101015] border border-white/10 focus:border-rose-500 rounded-xl px-4 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none transition"
              />
            </div>

            {error && (
              <div className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-xs text-red-400">
                <AlertCircle size={15} />
                <span>{error}</span>
              </div>
            )}

            <div className="pt-2 flex flex-wrap items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDirectYTOpen(false)}
                className="px-4 py-2 text-xs text-gray-400 hover:text-white transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handlePlayPlaylist(false)}
                className="px-4 py-2 text-xs font-semibold text-white bg-white/10 hover:bg-white/20 rounded-xl transition flex items-center gap-1.5 active:scale-95"
              >
                <Play size={13} fill="currentColor" />
                <span>Stream Now</span>
              </button>
              <button
                type="button"
                onClick={() => handlePlayPlaylist(true)}
                className="px-5 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-500 rounded-xl shadow-lg shadow-rose-600/30 transition-all flex items-center gap-1.5 active:scale-95"
              >
                <Plus size={14} />
                <span>Save to Library & Play</span>
              </button>
            </div>

            {/* Quick Pick Viral YouTube Playlists */}
            <div className="pt-4 border-t border-white/5 space-y-2">
              <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles size={13} className="text-yellow-400" />
                <span>Or Pick an Instant Viral YouTube Mix</span>
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {FEATURED_YT_PLAYLISTS.map((pl, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSelectFeatured(pl)}
                    className="p-2.5 rounded-xl bg-[#101015] hover:bg-rose-950/20 border border-white/5 hover:border-rose-500/30 text-left transition flex items-center justify-between group"
                  >
                    <div className="truncate pr-2">
                      <p className="text-xs font-semibold text-white group-hover:text-rose-400 transition truncate">
                        {pl.title}
                      </p>
                      <p className="text-[10px] text-gray-400 truncate">{pl.desc}</p>
                    </div>
                    <div className="w-7 h-7 rounded-lg bg-white/5 group-hover:bg-rose-600 text-gray-300 group-hover:text-white flex items-center justify-center flex-shrink-0 transition">
                      <Play size={12} fill="currentColor" />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

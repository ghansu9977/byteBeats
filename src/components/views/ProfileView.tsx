'use client';

import React, { useState } from 'react';
import { useMusic } from '@/context/MusicContext';
import {
  User,
  Sliders,
  Sparkles,
  Volume2,
  Palette,
  HardDrive,
  Check,
  Download,
  Trash2,
  RefreshCw,
  ShieldCheck
} from 'lucide-react';
import { UserProfile } from '@/types/music';

export default function ProfileView() {
  const { userProfile, updateUserProfile, likedSongIds, playlists } = useMusic();
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(userProfile.name);
  const [tagline, setTagline] = useState(userProfile.tagline);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const avatarOptions = [
    'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=200&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200&auto=format&fit=crop&q=80',
  ];

  const audioQualities: UserProfile['audioQuality'][] = [
    'Normal (128kbps)',
    'High (256kbps)',
    'Ultra HD (320kbps)',
  ];

  const equalizerPresets: UserProfile['equalizer'][] = [
    'Flat',
    'Bass Boost',
    'Vocal Boost',
    'Treble',
    'Acoustic',
  ];

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setProfileError('Display Name cannot be empty or whitespace.');
      return;
    }
    setProfileError(null);
    updateUserProfile({ name: trimmedName, tagline: tagline.trim() });
    setIsEditing(false);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  const handleToggleEdit = () => {
    if (isEditing) {
      setName(userProfile.name);
      setTagline(userProfile.tagline);
      setProfileError(null);
      setIsEditing(false);
    } else {
      setName(userProfile.name);
      setTagline(userProfile.tagline);
      setProfileError(null);
      setIsEditing(true);
    }
  };

  const exportBackup = () => {
    const data = {
      userProfile,
      likedSongIds,
      playlists,
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bytebeats_backup_${Date.now()}.json`;
    a.click();
  };

  const handleClearCache = () => {
    if (confirm('Clear ByteBeats cached history and preferences? (Your liked songs and playlists will stay safe)')) {
      localStorage.removeItem('bytebeats_history');
      window.location.reload();
    }
  };

  return (
    <div className="p-6 md:p-8 space-y-8 max-w-4xl pb-56">
      {/* 10 User Profile Header */}
      <div className="bg-[#141419] border border-white/5 rounded-3xl p-6 md:p-8 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-rose-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row items-center gap-6">
          <div className="relative group">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={userProfile.avatar}
              alt={userProfile.name}
              className="w-24 h-24 md:w-28 md:h-28 rounded-full object-cover border-4 border-rose-500/30 shadow-2xl"
            />
          </div>

          <div className="flex-1 text-center md:text-left space-y-1">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-400 text-xs font-semibold mb-1">
              <ShieldCheck size={14} />
              <span>Direct Flow Mode (No Login Required)</span>
            </div>
            <h2 className="text-2xl md:text-3xl font-black text-white">{userProfile.name}</h2>
            <p className="text-xs text-gray-400">{userProfile.tagline}</p>
            <p className="text-[11px] text-gray-500 font-mono pt-1">
              {likedSongIds.length} Liked Tracks • {playlists.length} Playlists
            </p>
          </div>

          <button
            onClick={handleToggleEdit}
            className="px-5 py-2.5 rounded-full text-xs font-semibold bg-white/10 hover:bg-white/15 text-white border border-white/10 transition active:scale-95"
          >
            {isEditing ? 'Cancel' : 'Edit Profile'}
          </button>
        </div>

        {/* Edit Form */}
        {isEditing && (
          <form onSubmit={handleSaveProfile} className="mt-6 pt-6 border-t border-white/10 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="profile-display-name" className="block text-xs font-semibold text-gray-400 mb-1 uppercase">Display Name</label>
                <input
                  id="profile-display-name"
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (profileError) setProfileError(null);
                  }}
                  className="w-full bg-[#1c1c24] border border-white/10 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-rose-500"
                />
                {profileError && (
                  <p className="text-xs text-red-400 mt-1.5">{profileError}</p>
                )}
              </div>
              <div>
                <label htmlFor="profile-vibe-tagline" className="block text-xs font-semibold text-gray-400 mb-1 uppercase">Vibe Tagline</label>
                <input
                  id="profile-vibe-tagline"
                  type="text"
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  className="w-full bg-[#1c1c24] border border-white/10 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-rose-500"
                />
              </div>
            </div>

            <div>
              <span className="block text-xs font-semibold text-gray-400 mb-2 uppercase">Choose Avatar</span>
              <div className="flex items-center gap-3" role="group" aria-label="Choose Avatar">
                {avatarOptions.map((av, idx) => (
                  <button
                    key={idx}
                    type="button"
                    aria-label={`Choose avatar ${idx + 1}`}
                    aria-pressed={userProfile.avatar === av}
                    onClick={() => updateUserProfile({ avatar: av })}
                    className={`w-12 h-12 rounded-full overflow-hidden border-2 transition ${
                      userProfile.avatar === av ? 'border-rose-500 scale-105 ring-2 ring-rose-500/40' : 'border-transparent opacity-60 hover:opacity-100'
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={av} alt="avatar option" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="submit"
                className="px-6 py-2 bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold rounded-xl shadow-lg shadow-rose-600/30 transition active:scale-95"
              >
                Save Changes
              </button>
            </div>
          </form>
        )}

        {savedSuccess && (
          <div className="mt-4 p-3 bg-emerald-500/15 border border-emerald-500/30 rounded-xl text-xs text-emerald-400 flex items-center gap-2">
            <Check size={16} />
            <span>Profile preferences updated successfully!</span>
          </div>
        )}
      </div>

      {/* Settings Sections */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <Sliders size={18} className="text-rose-500" />
          <span>Playback & Audio Quality</span>
        </h3>

        {/* Audio Quality */}
        <div className="bg-[#141419] border border-white/5 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-sm font-semibold text-white">Streaming Bitrate Preference</h4>
              <p className="text-xs text-gray-400">Adaptive HD streaming via YouTube DASH engine ensures maximum fidelity without stuttering</p>
            </div>
            <span className="hidden sm:inline-block px-2.5 py-1 rounded-full text-[10px] font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
              Adaptive High-Res
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2" role="group" aria-label="Streaming Bitrate Preference">
            {audioQualities.map((quality) => (
              <button
                key={quality}
                aria-pressed={userProfile.audioQuality === quality}
                onClick={() => updateUserProfile({ audioQuality: quality })}
                className={`px-4 py-2.5 rounded-xl text-xs font-semibold border transition text-left flex items-center justify-between ${
                  userProfile.audioQuality === quality
                    ? 'bg-rose-500/15 text-rose-400 border-rose-500/40'
                    : 'bg-white/5 text-gray-300 border-white/5 hover:bg-white/10'
                }`}
              >
                <span>{quality}</span>
                {userProfile.audioQuality === quality && <Check size={14} />}
              </button>
            ))}
          </div>
        </div>

        {/* Equalizer Presets */}
        <div className="bg-[#141419] border border-white/5 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-sm font-semibold text-white">Soundscape & Ambiance DSP Profile</h4>
              <p className="text-xs text-gray-400">Acoustic EQ filters applied to Rain, White Noise, and Focus generator engines</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2.5 pt-2" role="group" aria-label="Equalizer Presets">
            {equalizerPresets.map((eq) => (
              <button
                key={eq}
                aria-pressed={userProfile.equalizer === eq}
                onClick={() => updateUserProfile({ equalizer: eq })}
                className={`px-4 py-2 rounded-xl text-xs font-semibold border transition flex items-center gap-2 ${
                  userProfile.equalizer === eq
                    ? 'bg-rose-500 text-white border-rose-500 shadow-md shadow-rose-600/30'
                    : 'bg-white/5 text-gray-300 border-white/5 hover:bg-white/10'
                }`}
              >
                <span>{eq}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Storage & Backup */}
        <h3 className="text-lg font-bold text-white flex items-center gap-2 pt-4">
          <HardDrive size={18} className="text-rose-500" />
          <span>Data & Storage</span>
        </h3>

        <div className="bg-[#141419] border border-white/5 rounded-2xl p-5 divide-y divide-white/5">
          <div className="flex items-center justify-between py-3">
            <div>
              <h4 className="text-sm font-semibold text-white">Export Library Backup</h4>
              <p className="text-xs text-gray-400">Download your playlists and liked songs in portable JSON</p>
            </div>
            <button
              onClick={exportBackup}
              className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/15 text-white rounded-xl text-xs font-semibold border border-white/10 transition"
            >
              <Download size={14} />
              <span>Export</span>
            </button>
          </div>

          <div className="flex items-center justify-between py-3">
            <div>
              <h4 className="text-sm font-semibold text-white">Clear History & Cache</h4>
              <p className="text-xs text-gray-400">Refresh application state and clear local play history</p>
            </div>
            <button
              onClick={handleClearCache}
              className="flex items-center gap-2 px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-xl text-xs font-semibold border border-red-500/20 transition"
            >
              <Trash2 size={14} />
              <span>Clear Cache</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

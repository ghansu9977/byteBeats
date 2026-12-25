'use client';

import React from 'react';
import { Heart, ListPlus } from 'lucide-react';
import { Song } from '@/types/music';
import { useMusic } from '@/context/MusicContext';

interface SongActionsProps {
  song: Song;
  onAfterLike?: (isNowLiked: boolean) => void;
  iconSize?: number;
  className?: string;
}

export default function SongActions({
  song,
  onAfterLike,
  iconSize = 14,
  className = '',
}: SongActionsProps) {
  const { isSongLiked, toggleLikeSong, setAddToPlaylistSong } = useMusic();
  const isLiked = isSongLiked(song.id);

  return (
    <div className={`flex items-center gap-1 flex-shrink-0 ${className}`}>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setAddToPlaylistSong(song);
        }}
        aria-label={`Add ${song.title} to playlist`}
        title="Add to playlist"
        className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition"
      >
        <ListPlus size={iconSize} />
      </button>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          toggleLikeSong(song.id, song);
          onAfterLike?.(!isLiked);
        }}
        aria-label={isLiked ? `Unlike ${song.title}` : `Like ${song.title}`}
        aria-pressed={isLiked}
        title={isLiked ? 'Remove from Liked Songs' : 'Save to Liked Songs'}
        className={`p-1.5 rounded-lg hover:bg-white/10 transition ${
          isLiked ? 'text-rose-500' : 'text-gray-400 hover:text-white'
        }`}
      >
        <Heart size={iconSize} fill={isLiked ? 'currentColor' : 'none'} />
      </button>
    </div>
  );
}

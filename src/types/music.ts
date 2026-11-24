export interface Song {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: number; // in seconds
  durationFormatted: string;
  cover: string;
  youtubeId: string;
  genre: string;
  mood?: string[];
  plays?: string;
  releaseYear?: number;
  lyrics?: string;
}

export interface Playlist {
  id: string;
  title: string;
  description: string;
  cover: string;
  songs: Song[];
  isUserCreated?: boolean;
  createdAt?: string;
  youtubePlaylistId?: string;
}

export interface Artist {
  id: string;
  name: string;
  role: string;
  avatar: string;
  banner: string;
  followers: string;
  monthlyListeners: string;
  bio: string;
  popularSongs: Song[];
  albums: {
    id: string;
    title: string;
    year: number;
    cover: string;
    songCount: number;
  }[];
}

export interface RadioStation {
  id: string;
  name: string;
  tagline: string;
  color: string;
  cover: string;
  songs: Song[];
}

export interface UserProfile {
  name: string;
  tagline: string;
  avatar: string;
  audioQuality: 'Normal (128kbps)' | 'High (256kbps)' | 'Ultra HD (320kbps)';
  equalizer: 'Flat' | 'Bass Boost' | 'Vocal Boost' | 'Treble' | 'Acoustic';
  accentColor: string;
}

export type ViewType =
  | 'home'
  | 'browse'
  | 'trending'
  | 'album'
  | 'artists'
  | 'artist'
  | 'playlists'
  | 'playlist-detail'
  | 'search'
  | 'radio'
  | 'liked'
  | 'profile';

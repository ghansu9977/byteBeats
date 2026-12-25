'use client';

import React from 'react';
import { PlayerProvider } from '@/context/PlayerContext';
import { MusicProvider, useMusic } from '@/context/MusicContext';
import { RainProvider } from '@/context/RainContext';
import { FocusProvider } from '@/context/FocusContext';
import RainCanvas from '@/components/ui/RainCanvas';
import Sidebar from '@/components/sidebar/Sidebar';
import Header from '@/components/header/Header';
import BottomPlayer from '@/components/player/BottomPlayer';
import MobileBottomBar from '@/components/navigation/MobileBottomBar';
import YouTubeIframePlayer from '@/components/player/YouTubeIframePlayer';
import QueueDrawer from '@/components/player/QueueDrawer';
import CreatePlaylistModal from '@/components/modals/CreatePlaylistModal';
import AddToPlaylistModal from '@/components/modals/AddToPlaylistModal';
import DirectYouTubeModal from '@/components/modals/DirectYouTubeModal';
import FocusSleepModal from '@/components/modals/FocusSleepModal';
import LyricsModal from '@/components/modals/LyricsModal';
import VinylVisualizerModal from '@/components/modals/VinylVisualizerModal';
import ListenTogetherModal from '@/components/modals/ListenTogetherModal';
import ShareStoryModal from '@/components/modals/ShareStoryModal';
import KeyboardShortcutsModal from '@/components/modals/KeyboardShortcutsModal';
import DownloadAppModal from '@/components/modals/DownloadAppModal';
import KeyboardShortcutsListener from '@/components/navigation/KeyboardShortcutsListener';
import SmartNotificationManager from '@/components/notifications/SmartNotificationManager';
import AppLoader from '@/components/ui/AppLoader';

import HomeView from '@/components/views/HomeView';
import BrowseView from '@/components/views/BrowseView';
import TrendingView from '@/components/views/TrendingView';
import AlbumView from '@/components/views/AlbumView';
import ArtistView from '@/components/views/ArtistView';
import PlaylistsView from '@/components/views/PlaylistsView';
import PlaylistDetailView from '@/components/views/PlaylistDetailView';
import SearchView from '@/components/views/SearchView';
import RadioView from '@/components/views/RadioView';
import LikedSongsView from '@/components/views/LikedSongsView';
import ProfileView from '@/components/views/ProfileView';
import AllArtistsView from '@/components/views/AllArtistsView';

function MainAppShell() {
  const { currentView } = useMusic();
  const scrollContainerRef = React.useRef<HTMLElement | null>(null);

  // Always reset scroll to top whenever the user switches views
  React.useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  }, [currentView]);

  const renderActiveView = () => {
    switch (currentView) {
      case 'home':
        return <HomeView />;
      case 'browse':
        return <BrowseView />;
      case 'trending':
        return <TrendingView />;
      case 'album':
        return <AlbumView />;
      case 'artist':
        return <ArtistView />;
      case 'playlists':
        return <PlaylistsView />;
      case 'playlist-detail':
        return <PlaylistDetailView />;
      case 'search':
        return <SearchView />;
      case 'radio':
        return <RadioView />;
      case 'liked':
        return <LikedSongsView />;
      case 'profile':
        return <ProfileView />;
      case 'artists':
        return <AllArtistsView />;
      default:
        return <HomeView />;
    }
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden text-white relative" style={{ background: '#09090d' }}>
      {/* Ambient rose glow — extremely subtle, top-center */}
      <div
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[200px] rounded-full opacity-[0.07] blur-3xl"
        style={{ background: 'radial-gradient(ellipse, #ff2d55 0%, transparent 70%)' }}
        aria-hidden="true"
      />
      {/* App Loader & Screen Transitions */}
      <AppLoader />

      {/* Navigation Sidebar */}
      <Sidebar />

      {/* Main View Area */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden" style={{ background: 'linear-gradient(135deg, #0d0d12 0%, #0a0a0f 100%)' }}>
        <Header />

        {/* Scrollable View Content with clean flex boundaries */}
        <main
          ref={scrollContainerRef}
          id="main-scroll-container"
          className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden custom-scrollbar overscroll-contain pb-40 lg:pb-28"
        >
          {renderActiveView()}
        </main>
      </div>

      {/* Persistent Bottom Music Player */}
      <BottomPlayer />

      {/* Mobile Custom Bottom Navigation Bar */}
      <MobileBottomBar />

      {/* Up Next Queue Side Drawer */}
      <QueueDrawer />

      {/* YouTube IFrame Player (Audio / Floating PiP Video) */}
      <YouTubeIframePlayer />

      {/* Modals */}
      <CreatePlaylistModal />
      <AddToPlaylistModal />
      <DirectYouTubeModal />
      <FocusSleepModal />
      <LyricsModal />
      <VinylVisualizerModal />
      <ListenTogetherModal />
      <ShareStoryModal />
      <KeyboardShortcutsModal />
      <DownloadAppModal />

      {/* Global Desktop Keyboard Shortcuts Listener */}
      <KeyboardShortcutsListener />

      {/* Smart Daily Routine & Chai Music Notifications */}
      <SmartNotificationManager />

      {/* Atmospheric Rain & Lightning Canvas Overlay */}
      <RainCanvas />
    </div>
  );
}

export default function Page() {
  return (
    <PlayerProvider>
      <MusicProvider>
        <RainProvider>
          <FocusProvider>
            <MainAppShell />
          </FocusProvider>
        </RainProvider>
      </MusicProvider>
    </PlayerProvider>
  );
}

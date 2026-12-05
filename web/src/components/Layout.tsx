import React from 'react';
import Sidebar from './Sidebar';
import PlayerBar from './PlayerBar';
import TopBar from './TopBar';
import NowPlayingOverlay from './NowPlayingOverlay';
import PWAInstallBanner from './PWAInstallBanner';
import { usePlayer } from '../context/PlayerContext';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { showNowPlaying } = usePlayer();

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-dark-base text-white">
      <PWAInstallBanner />
      <div className="flex flex-1 overflow-hidden">
        
        {/* Main Navigation Sidebar */}
        <Sidebar />

        {/* Content Viewer viewport */}
        <div className="flex-1 flex flex-col overflow-hidden bg-dark-surface">
          <TopBar />
          
          <main
            id="main-content"
            className="flex-1 overflow-y-auto bg-gradient-to-b from-neutral-900/40 via-dark-surface to-dark-surface"
          >
            <div className="p-6 pb-24">
              {children}
            </div>
          </main>
        </div>
      </div>

      {/* Main play bar control strip */}
      <PlayerBar />

      {/* Now playing slide-up view panel */}
      {showNowPlaying && <NowPlayingOverlay />}
    </div>
  );
};

export default Layout;

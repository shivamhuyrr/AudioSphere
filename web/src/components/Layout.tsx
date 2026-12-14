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
  const { showNowPlaying, currentTrack, isPlaying } = usePlayer();

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-dark-base text-white relative">
      {/* Track-reactive ambient background aura */}
      <div
        className={`pointer-events-none fixed -top-32 left-1/4 w-[640px] h-[360px] rounded-full blur-[140px] transition-all duration-1000 z-0 ${
          isPlaying ? 'opacity-25 scale-105' : 'opacity-15 scale-100'
        }`}
        style={{
          background: currentTrack?.coverGradient || 'linear-gradient(135deg, #10b981, #7c3aed)',
        }}
      />

      <PWAInstallBanner />
      <div className="flex flex-1 overflow-hidden relative z-10">
        
        {/* Main Navigation Sidebar */}
        <Sidebar />

        {/* Content Viewer viewport */}
        <div className="flex-1 flex flex-col overflow-hidden bg-dark-surface/75 backdrop-blur-md">
          <TopBar />
          
          <main
            id="main-content"
            className="flex-1 overflow-y-auto bg-gradient-to-b from-white/[0.02] via-transparent to-black/30"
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

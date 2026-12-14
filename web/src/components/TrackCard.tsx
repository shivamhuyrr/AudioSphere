import React, { useState } from 'react';
import { Play, Pause, MoreHorizontal } from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';
import type { Track } from '../data/mockData';
import TrackContextMenu from './TrackContextMenu';

interface TrackCardProps {
  track:      Track;
  queue?:     Track[];
  playlistId?: string; // if inside a playlist, enables "Remove" option
}

const TrackCard: React.FC<TrackCardProps> = ({ track, queue = [], playlistId }) => {
  const { playTrack, currentTrack, isPlaying, togglePlay } = usePlayer();

  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);

  const isActive = currentTrack?.id === track.id;

  const handlePlay = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isActive) {
      togglePlay();
    } else {
      playTrack(track, queue.length > 0 ? queue : [track]);
    }
  };

  const openMenu = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    setMenu({ x: e.clientX, y: e.clientY });
  };

  return (
    <>
      <div
        className={`group bg-white/[0.03] hover:bg-white/[0.07] border transition-all duration-300 rounded-xl p-3.5 cursor-pointer w-[170px] shrink-0 select-none relative hover:-translate-y-1 hover:shadow-2xl ${
          isActive
            ? 'border-brand-green/40 bg-brand-green/[0.06]'
            : 'border-white/[0.05] hover:border-white/[0.12]'
        }`}
        onClick={handlePlay}
        onContextMenu={openMenu}
        role="button"
        tabIndex={0}
        aria-label={`Play ${track.title} by ${track.artist}`}
      >
        {/* Cover Artwork Container */}
        <div className="relative w-full aspect-square rounded-md mb-3 shadow-card-glow overflow-hidden bg-neutral-900 border border-white/[0.03]">
          {/* Dynamic Gradient */}
          <div
            className="w-full h-full transition-transform duration-500 group-hover:scale-105"
            style={{ background: track.coverGradient }}
          />
          {track.artworkUrl && (
            <img
              src={track.artworkUrl}
              alt={track.title}
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              onError={e => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
            />
          )}

          {/* Active equalizer indicator */}
          {isActive && isPlaying && (
            <div className="absolute bottom-3 left-3 bg-black/40 backdrop-blur-sm px-1.5 py-1 rounded">
              <div className="eq-bars">
                <span /><span /><span />
              </div>
            </div>
          )}

          {/* ⋯ menu button — appears on hover */}
          <button
            onClick={openMenu}
            className="absolute top-2 right-2 p-1.5 rounded-full bg-black/60 backdrop-blur-sm text-white/70 hover:text-white hover:bg-black/80 opacity-0 group-hover:opacity-100 transition-all duration-150 z-10"
            aria-label={`More options for ${track.title}`}
          >
            <MoreHorizontal size={14} />
          </button>

          {/* Float play/pause button */}
          <button
            onClick={handlePlay}
            className={`
              absolute bottom-3 right-3
              bg-brand-green text-black rounded-full p-3 shadow-brand-glow
              transition-all duration-200 hover:scale-110 active:scale-95
              ${isActive ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0'}
            `}
            aria-label={isActive && isPlaying ? `Pause ${track.title}` : `Play ${track.title}`}
          >
            {isActive && isPlaying ? (
              <Pause size={16} fill="currentColor" color="currentColor" />
            ) : (
              <Play size={16} fill="currentColor" color="currentColor" className="ml-0.5" />
            )}
          </button>
        </div>

        {/* Metadata */}
        <h4
          className={`font-bold text-xs truncate mb-1 transition-colors leading-snug ${
            isActive ? 'text-brand-green' : 'text-white'
          }`}
        >
          {track.title}
        </h4>
        <p className="text-[10px] text-dark-muted truncate font-medium">{track.artist}</p>
      </div>

      {menu && (
        <TrackContextMenu
          track={track}
          x={menu.x}
          y={menu.y}
          playlistId={playlistId}
          onClose={() => setMenu(null)}
        />
      )}
    </>
  );
};

export default TrackCard;

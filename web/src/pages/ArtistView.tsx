import React from 'react';
import { ChevronLeft, Play, Clock, MoreHorizontal } from 'lucide-react';
import { mockTracks } from '../data/mockData';
import { usePlayer } from '../context/PlayerContext';
import TrackContextMenu from '../components/TrackContextMenu';

interface ArtistViewProps {
  artistName: string;
  onBack: () => void;
}

const ArtistView: React.FC<ArtistViewProps> = ({ artistName, onBack }) => {
  const { playTrack, currentTrack, isPlaying, allTracks } = usePlayer();
  const [menuPos, setMenuPos] = React.useState<{ track: any; x: number; y: number } | null>(null);

  const catalog = allTracks.length > 0 ? allTracks : mockTracks;
  const artistTracks = catalog.filter(t => t.artist === artistName);

  return (
    <div className="space-y-6 select-none text-white animate-fade-in pb-12">
      <div className="flex items-center gap-4">
        <button
          onClick={onBack}
          className="w-8 h-8 rounded-full bg-dark-hover flex items-center justify-center text-dark-muted hover:text-white transition-colors"
        >
          <ChevronLeft size={20} />
        </button>
        <div>
          <h1 className="text-4xl font-black tracking-tight text-gradient">
            {artistName}
          </h1>
          <p className="text-dark-muted font-medium mt-1">
            {artistTracks.length} tracks
          </p>
        </div>
      </div>

      <div className="bg-dark-card border border-dark-border rounded-md overflow-hidden p-1 shadow-sm">
        <div className="grid grid-cols-[16px_4fr_3fr_40px_1fr] gap-4 px-4 py-2 text-[10px] font-bold text-dark-muted uppercase tracking-widest border-b border-dark-border select-none">
          <span>#</span>
          <span>Title</span>
          <span>Album</span>
          <span></span>
          <span className="flex justify-end pr-1">
            <Clock size={12} />
          </span>
        </div>

        <div className="divide-y divide-dark-border/40">
          {artistTracks.map((track, idx) => {
            const isActive = currentTrack?.id === track.id;
            return (
              <div
                key={track.id}
                onClick={() => playTrack(track, artistTracks)}
                onContextMenu={(e) => {
                  e.preventDefault();
                  setMenuPos({ track, x: e.clientX, y: e.clientY });
                }}
                className="grid grid-cols-[16px_4fr_3fr_40px_1fr] gap-4 px-4 py-2.5 items-center cursor-pointer group hover:bg-dark-hover transition-colors rounded relative"
              >
                <div className="text-center">
                  {isActive && isPlaying ? (
                    <div className="eq-bars justify-center">
                      <span /><span /><span />
                    </div>
                  ) : (
                    <span className={`text-xs font-semibold tabular-nums ${isActive ? 'text-brand-green' : 'text-dark-muted'} group-hover:hidden`}>
                      {idx + 1}
                    </span>
                  )}
                  <button className="hidden group-hover:flex items-center justify-center mx-auto text-white">
                    <Play size={12} fill="currentColor" color="currentColor" className="ml-0.5" />
                  </button>
                </div>

                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="w-10 h-10 rounded shrink-0 border border-white/5"
                    style={{ background: track.coverGradient }}
                  />
                  <div className="min-w-0">
                    <p className={`text-xs font-bold truncate leading-tight ${isActive ? 'text-brand-green' : 'text-white'}`}>
                      {track.title}
                    </p>
                  </div>
                </div>

                <p className="text-xs text-dark-muted font-medium truncate">
                  {track.album}
                </p>

                <button 
                  className="opacity-0 group-hover:opacity-100 text-dark-muted hover:text-white transition-opacity flex justify-center"
                  onClick={(e) => {
                    e.stopPropagation();
                    setMenuPos({ track, x: e.clientX, y: e.clientY });
                  }}
                >
                  <MoreHorizontal size={16} />
                </button>

                <p className="text-xs text-dark-muted font-semibold text-right tabular-nums pr-1">
                  {track.duration}
                </p>
              </div>
            );
          })}
        </div>
      </div>
      
      {menuPos && (
        <TrackContextMenu
          track={menuPos.track}
          x={menuPos.x}
          y={menuPos.y}
          onClose={() => setMenuPos(null)}
        />
      )}
    </div>
  );
};

export default ArtistView;

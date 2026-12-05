import React, { useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Play, Pause, Clock, MoreHorizontal, Shuffle } from 'lucide-react';
import { mockTracks } from '../data/mockData';
import { usePlayer } from '../context/PlayerContext';
import TrackContextMenu from '../components/TrackContextMenu';

const AlbumView: React.FC = () => {
  const { name }   = useParams<{ name: string }>();
  const navigate   = useNavigate();
  const albumName  = decodeURIComponent(name ?? '');

  const {
    playTrack, currentTrack, isPlaying, togglePlay, toggleShuffle, allTracks,
  } = usePlayer();

  const [menu, setMenu] = React.useState<{ track: typeof mockTracks[0]; x: number; y: number } | null>(null);

  const tracks = useMemo(() => {
    const list = allTracks.length > 0 ? allTracks : mockTracks;
    return list.filter(t => t.album === albumName);
  }, [albumName, allTracks]);

  // Derive album-level metadata from first track
  const firstTrack = tracks[0];

  if (!firstTrack) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-dark-muted">
        <p className="text-sm font-semibold">Album not found</p>
        <button onClick={() => navigate(-1)} className="mt-3 text-xs text-brand-green hover:underline">
          Go back
        </button>
      </div>
    );
  }

  const isAlbumPlaying = currentTrack && tracks.some(t => t.id === currentTrack.id) && isPlaying;

  const totalSecs = tracks.reduce((a, t) => a + t.durationSecs, 0);
  const totalMin  = Math.floor(totalSecs / 60);

  const handlePlay = () => {
    if (isAlbumPlaying) {
      togglePlay();
    } else {
      playTrack(tracks[0], tracks);
    }
  };

  const handleShuffle = () => {
    toggleShuffle();
    const rand = tracks[Math.floor(Math.random() * tracks.length)];
    playTrack(rand, tracks);
  };

  return (
    <div className="flex flex-col h-full overflow-y-auto pb-6 animate-fade-in">

      {/* Header */}
      <div className="relative px-6 pt-6 pb-8 flex items-end gap-6 shrink-0">
        {/* Ambient bleed */}
        <div
          className="absolute inset-0 opacity-20 blur-[80px] pointer-events-none"
          style={{ background: firstTrack.coverGradient }}
        />

        <button
          onClick={() => navigate(-1)}
          className="absolute top-4 left-4 z-10 text-dark-muted hover:text-white transition-colors"
          aria-label="Go back"
        >
          <ArrowLeft size={20} />
        </button>

        {/* Cover */}
        <div
          className="relative w-44 h-44 rounded-xl shrink-0 shadow-card-glow border border-white/[0.06] z-10"
          style={{ background: firstTrack.coverGradient }}
        />

        {/* Info */}
        <div className="relative z-10 flex-1 min-w-0">
          <p className="text-[10px] font-bold text-dark-muted uppercase tracking-widest mb-2">Album</p>
          <h1 className="text-3xl font-black text-white truncate mb-1">{albumName}</h1>
          <p className="text-sm text-dark-muted font-semibold mb-1">{firstTrack.artist}</p>
          <p className="text-xs text-dark-subtle">
            {tracks.length} {tracks.length === 1 ? 'track' : 'tracks'} · {totalMin} min
          </p>

          <div className="flex items-center gap-3 mt-5">
            <button
              onClick={handlePlay}
              className="flex items-center gap-2 px-6 py-2.5 bg-white text-black text-xs font-bold rounded-full hover:scale-105 active:scale-95 transition-transform shadow-card-glow"
            >
              {isAlbumPlaying
                ? <><Pause size={14} fill="currentColor" /> Pause</>
                : <><Play  size={14} fill="currentColor" className="ml-0.5" /> Play</>
              }
            </button>

            <button
              onClick={handleShuffle}
              className="flex items-center gap-2 px-4 py-2.5 bg-dark-card border border-dark-border text-dark-muted hover:text-white text-xs font-bold rounded-full hover:border-dark-subtle transition-all"
            >
              <Shuffle size={14} /> Shuffle
            </button>
          </div>
        </div>
      </div>

      {/* Track list */}
      <div className="px-6">
        {/* Header row */}
        <div className="grid grid-cols-[auto_1fr_auto] gap-4 px-3 pb-2 border-b border-dark-border text-[10px] font-bold text-dark-muted uppercase tracking-widest">
          <span className="w-6 text-center">#</span>
          <span>Title</span>
          <Clock size={12} />
        </div>

        <div className="mt-1 space-y-0.5">
          {tracks.map((track, idx) => {
            const isActive = currentTrack?.id === track.id;
            return (
              <div
                key={track.id}
                onClick={() => isActive ? togglePlay() : playTrack(track, tracks)}
                onContextMenu={e => { e.preventDefault(); setMenu({ track, x: e.clientX, y: e.clientY }); }}
                className={`grid grid-cols-[auto_1fr_auto] gap-4 items-center px-3 py-2.5 rounded-md cursor-pointer group transition-colors ${
                  isActive ? 'bg-white/5' : 'hover:bg-white/[0.03]'
                }`}
              >
                <div className="w-6 text-center shrink-0">
                  {isActive && isPlaying ? (
                    <div className="eq-bars mx-auto"><span /><span /><span /></div>
                  ) : (
                    <span className={`text-xs font-bold group-hover:hidden ${isActive ? 'text-brand-green' : 'text-dark-muted'}`}>
                      {idx + 1}
                    </span>
                  )}
                  <Play size={12} fill="currentColor" className={`text-white mx-auto hidden group-hover:block ${isActive && isPlaying ? '!hidden' : ''}`} />
                </div>

                <div className="min-w-0">
                  <p className={`text-xs font-semibold truncate ${isActive ? 'text-brand-green' : 'text-white'}`}>
                    {track.title}
                  </p>
                  <p className="text-[10px] text-dark-muted truncate">{track.artist}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={e => { e.stopPropagation(); setMenu({ track, x: e.clientX, y: e.clientY }); }}
                    className="p-1 text-dark-muted hover:text-white opacity-0 group-hover:opacity-100 transition-all"
                    aria-label={`More options for ${track.title}`}
                  >
                    <MoreHorizontal size={15} />
                  </button>
                  <span className="text-[10px] text-dark-muted w-10 text-right">{track.duration}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {menu && (
        <TrackContextMenu
          track={menu.track}
          x={menu.x}
          y={menu.y}
          onClose={() => setMenu(null)}
        />
      )}
    </div>
  );
};

export default AlbumView;

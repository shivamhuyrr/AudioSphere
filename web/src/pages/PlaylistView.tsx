import React, { useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Play, Pause, Shuffle, ArrowLeft, Clock, Music, Trash2, MoreHorizontal } from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';
import TrackContextMenu from '../components/TrackContextMenu';
import EmptyState from '../components/EmptyState';

const PlaylistView: React.FC = () => {
  const { id }       = useParams<{ id: string }>();
  const navigate     = useNavigate();
  const {
    userPlaylists, deletePlaylist, getPlaylistTracks,
    playTrack, currentTrack, isPlaying, togglePlay, toggleShuffle,
  } = usePlayer();

  const [menu, setMenu] = React.useState<{ track: any; x: number; y: number } | null>(null);

  const playlist = userPlaylists.find(pl => pl.id === id);

  // Resolve track objects from trackIds / embedded tracks
  const tracks = useMemo(() => {
    if (!playlist) return [];
    return getPlaylistTracks(playlist.id);
  }, [playlist, getPlaylistTracks]);

  if (!playlist) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-dark-muted">
        <Music size={48} className="mb-4 opacity-30" />
        <p className="text-sm font-semibold">Playlist not found</p>
        <button
          onClick={() => navigate('/library')}
          className="mt-4 text-xs text-brand-green hover:underline"
        >
          Back to Library
        </button>
      </div>
    );
  }

  const isPlaylistPlaying =
    currentTrack && tracks.some(t => t.id === currentTrack.id) && isPlaying;

  const handlePlayAll = () => {
    if (tracks.length === 0) return;
    if (isPlaylistPlaying) {
      togglePlay();
    } else {
      playTrack(tracks[0], tracks);
    }
  };

  const handleShuffle = () => {
    if (tracks.length === 0) return;
    toggleShuffle();
    const rand = tracks[Math.floor(Math.random() * tracks.length)];
    playTrack(rand, tracks);
  };

  const totalDuration = tracks.reduce((acc, t) => acc + (t.durationSecs ?? 0), 0);
  const formatTotal   = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return m > 60
      ? `${Math.floor(m / 60)} hr ${m % 60} min`
      : `${m} min ${s} sec`;
  };

  return (
    <div className="flex flex-col h-full overflow-y-auto pb-6">

      {/* Header */}
      <div className="relative px-6 pt-6 pb-8 flex items-end gap-6 shrink-0">
        {/* Ambient gradient */}
        <div
          className="absolute inset-0 opacity-20 blur-[80px] pointer-events-none"
          style={{ background: tracks[0]?.coverGradient ?? '#1a1a1d' }}
        />

        {/* Back button */}
        <button
          onClick={() => navigate(-1)}
          className="absolute top-4 left-4 text-dark-muted hover:text-white transition-colors z-10"
          aria-label="Go back"
        >
          <ArrowLeft size={20} />
        </button>

        {/* Playlist cover (mosaic of track gradients) */}
        <div className="relative w-40 h-40 rounded-lg overflow-hidden shrink-0 shadow-card-glow border border-white/[0.06] z-10">
          {tracks.slice(0, 4).length >= 4 ? (
            <div className="grid grid-cols-2 h-full">
              {tracks.slice(0, 4).map((t, i) => (
                <div key={i} style={{ background: t.coverGradient }} />
              ))}
            </div>
          ) : tracks[0] ? (
            <div className="w-full h-full" style={{ background: tracks[0].coverGradient }} />
          ) : (
            <div className="w-full h-full bg-dark-card flex items-center justify-center">
              <Music size={32} className="text-dark-subtle" />
            </div>
          )}
        </div>

        {/* Info */}
        <div className="relative z-10 flex-1 min-w-0">
          <p className="text-[10px] font-bold text-dark-muted uppercase tracking-widest mb-2">Playlist</p>
          <h1 className="text-2xl font-black text-white truncate mb-2">{playlist.name}</h1>
          <p className="text-xs text-dark-muted font-medium">
            {tracks.length} {tracks.length === 1 ? 'track' : 'tracks'}
            {tracks.length > 0 && ` · ${formatTotal(totalDuration)}`}
          </p>

          {/* Action buttons */}
          <div className="flex items-center gap-3 mt-5">
            <button
              onClick={handlePlayAll}
              disabled={tracks.length === 0}
              className="flex items-center gap-2 px-5 py-2.5 bg-white text-black text-xs font-bold rounded-full hover:scale-105 active:scale-95 transition-transform shadow-card-glow disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {isPlaylistPlaying ? <Pause size={14} fill="currentColor" /> : <Play size={14} fill="currentColor" className="ml-0.5" />}
              {isPlaylistPlaying ? 'Pause' : 'Play all'}
            </button>

            <button
              onClick={handleShuffle}
              disabled={tracks.length === 0}
              className="flex items-center gap-2 px-4 py-2.5 bg-dark-card border border-dark-border text-dark-muted hover:text-white text-xs font-bold rounded-full hover:border-dark-subtle transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Shuffle size={14} />
              Shuffle
            </button>

            <button
              onClick={() => { if (window.confirm(`Delete "${playlist.name}"?`)) { deletePlaylist(playlist.id); navigate('/library'); } }}
              className="p-2.5 text-dark-muted hover:text-red-400 transition-colors rounded-full hover:bg-red-950/20"
              aria-label="Delete playlist"
            >
              <Trash2 size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Track list */}
      <div className="px-6">
        {tracks.length === 0 ? (
          <EmptyState variant="playlist" />
        ) : (
          <>
            {/* List header */}
            <div className="grid grid-cols-[auto_1fr_auto] gap-4 px-3 pb-2 border-b border-dark-border text-[10px] font-bold text-dark-muted uppercase tracking-widest">
              <span className="w-6 text-center">#</span>
              <span>Title</span>
              <Clock size={12} />
            </div>

            <div className="mt-1 space-y-1">
              {tracks.map((track, idx) => {
                const isActive = currentTrack?.id === track.id;
                return (
                  <div
                    key={track.id}
                    onContextMenu={e => { e.preventDefault(); setMenu({ track, x: e.clientX, y: e.clientY }); }}
                    className={`grid grid-cols-[auto_1fr_auto] gap-4 items-center px-3 py-2.5 rounded-md group cursor-pointer transition-colors ${
                      isActive ? 'bg-white/5' : 'hover:bg-white/[0.03]'
                    }`}
                    onClick={() => isActive ? togglePlay() : playTrack(track, tracks)}
                  >
                    {/* Index / playing indicator */}
                    <div className="w-6 text-center shrink-0">
                      {isActive && isPlaying ? (
                        <div className="eq-bars mx-auto"><span /><span /><span /></div>
                      ) : (
                        <span className={`text-xs font-bold group-hover:hidden ${isActive ? 'text-brand-green' : 'text-dark-muted'}`}>
                          {idx + 1}
                        </span>
                      )}
                      <Play size={13} fill="currentColor" className={`text-white mx-auto hidden group-hover:block ${isActive && isPlaying ? '!hidden' : ''}`} />
                    </div>

                    {/* Track info */}
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className="w-9 h-9 rounded shrink-0 border border-white/[0.06]"
                        style={{ background: track.coverGradient }}
                      />
                      <div className="min-w-0">
                        <p className={`text-xs font-semibold truncate ${isActive ? 'text-brand-green' : 'text-white'}`}>
                          {track.title}
                        </p>
                        <p className="text-[10px] text-dark-muted truncate">{track.artist}</p>
                      </div>
                    </div>

                    {/* Duration + more */}
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={e => { e.stopPropagation(); setMenu({ track, x: e.clientX, y: e.clientY }); }}
                        className="p-1 rounded text-dark-muted hover:text-white opacity-0 group-hover:opacity-100 transition-all"
                        aria-label={`More options for ${track.title}`}
                      >
                        <MoreHorizontal size={15} />
                      </button>
                      <span className="text-[10px] text-dark-muted font-medium w-10 text-right">{track.duration}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Context menu */}
      {menu && (
        <TrackContextMenu
          track={menu.track}
          x={menu.x}
          y={menu.y}
          playlistId={playlist.id}
          onClose={() => setMenu(null)}
        />
      )}
    </div>
  );
};

export default PlaylistView;

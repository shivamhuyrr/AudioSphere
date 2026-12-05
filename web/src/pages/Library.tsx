import { useState, useMemo } from 'react';
import { Plus, Play, Heart, ChevronLeft, Clock, MoreHorizontal, Download, ListMusic } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { mockPlaylists, mockTracks } from '../data/mockData';
import { usePlayer } from '../context/PlayerContext';
import ArtistView from './ArtistView';
import TrackContextMenu from '../components/TrackContextMenu';
import EmptyState from '../components/EmptyState';

type Tab = 'playlists' | 'albums' | 'artists';

const Library: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('playlists');
  const [selectedArtist, setSelectedArtist] = useState<string | null>(null);
  const [showLikedSongs, setShowLikedSongs] = useState(false);
  const [menuPos, setMenuPos] = useState<{ track: any; x: number; y: number } | null>(null);
  const { playTrack, likedSongs, likedTrackItems, currentTrack, isPlaying, allTracks, userPlaylists, getPlaylistTracks, createPlaylist } = usePlayer();
  const navigate = useNavigate();

  const handleExport = (playlist: any) => {
    const tracks = getPlaylistTracks(playlist.id);
    const data = JSON.stringify({ name: playlist.name, tracks }, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = `${playlist.name.replace(/\s+/g, '_')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Use API tracks if loaded, fall back to local mock
  const catalog = allTracks.length > 0 ? allTracks : mockTracks;

  const albums = useMemo(() => {
    const seen = new Set();
    const list: typeof mockTracks = [];
    for (const track of catalog) {
      if (!seen.has(track.album)) {
        seen.add(track.album);
        list.push(track);
      }
    }
    return list;
  }, [catalog]);

  const likedCount = likedSongs.size;
  
  if (selectedArtist) {
    return <ArtistView artistName={selectedArtist} onBack={() => setSelectedArtist(null)} />;
  }

  if (showLikedSongs) {
    const likedTracks = likedTrackItems.length > 0
      ? likedTrackItems
      : catalog.filter(t => likedSongs.has(t.id));
    return (
      <div className="space-y-6 select-none text-white animate-fade-in pb-12">
        <div className="flex items-center gap-4">
          <button
            onClick={() => setShowLikedSongs(false)}
            className="w-8 h-8 rounded-full bg-dark-hover flex items-center justify-center text-dark-muted hover:text-white transition-colors"
          >
            <ChevronLeft size={20} />
          </button>
          <div>
            <h1 className="text-4xl font-black tracking-tight text-gradient">
              Liked Songs
            </h1>
            <p className="text-dark-muted font-medium mt-1">
              {likedTracks.length} tracks
            </p>
          </div>
        </div>

        {likedTracks.length === 0 ? (
          <EmptyState variant="liked" />
        ) : (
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
              {likedTracks.map((track, idx) => {
                const isActive = currentTrack?.id === track.id;
                return (
                  <div
                    key={track.id}
                    onClick={() => playTrack(track, likedTracks)}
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
                        <p className="text-[10px] text-dark-muted font-medium truncate mt-1">
                          {track.artist}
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
        )}
        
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
  }

  return (
    <div className="space-y-6 select-none text-white animate-fade-in">
      
      {/* Page Title & Tab Selector bar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-black tracking-tight">Your Library</h1>
        
        {/* Flat dark pill selector tabs */}
        <div className="flex gap-1.5 bg-dark-card border border-dark-border p-1 rounded-md self-start">
          {(['playlists', 'albums', 'artists'] as Tab[]).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-1.5 rounded text-xs font-bold capitalize transition-all ${
                activeTab === tab
                  ? 'bg-white text-black shadow-sm'
                  : 'text-dark-muted hover:text-white'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* ── Playlists Tab Content ── */}
      {activeTab === 'playlists' && (
        <div className="space-y-3">
          {/* Quick playlist creator button */}
          <button
            onClick={() => {
              const name = window.prompt('Playlist name:');
              if (!name?.trim()) return;
              const pl = createPlaylist(name.trim());
              navigate(`/playlist/${pl.id}`);
            }}
            className="flex items-center gap-4 w-full p-3 rounded bg-dark-card border border-dark-border hover:bg-dark-hover hover:border-white/[0.03] transition-all text-left group"
          >
            <div className="w-12 h-12 rounded bg-dark-hover group-hover:bg-white flex items-center justify-center shrink-0 border border-dashed border-dark-subtle group-hover:border-solid transition-all">
              <Plus size={20} className="text-dark-muted group-hover:text-black transition-colors" />
            </div>
            <div>
              <p className="font-bold text-xs text-white">Create playlist</p>
              <p className="text-[10px] text-dark-muted font-medium mt-1">Start a fresh listening queue.</p>
            </div>
          </button>

          {/* Liked Songs Playlist */}
          <button
            className="flex items-center gap-4 w-full p-3 rounded bg-dark-card border border-dark-border hover:bg-dark-hover hover:border-white/[0.03] transition-all text-left group"
            onClick={() => setShowLikedSongs(true)}
          >
            <div className="w-12 h-12 rounded bg-gradient-to-br from-indigo-700 to-purple-400 flex items-center justify-center shrink-0 shadow-md">
              <Heart size={16} fill="white" className="text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-bold text-xs text-white">Liked Songs</p>
              <p className="text-[10px] text-dark-muted font-medium mt-1">
                Playlist · {likedCount} {likedCount === 1 ? 'track' : 'tracks'}
              </p>
            </div>
            
            {/* Play trigger button */}
            <div className="opacity-0 group-hover:opacity-100 transition-opacity pr-2 shrink-0">
              <div className="w-8 h-8 rounded-full bg-brand-green text-black flex items-center justify-center shadow hover:scale-105 active:scale-95 shadow-brand-glow/20">
                <Play size={14} fill="currentColor" color="currentColor" className="ml-0.5" />
              </div>
            </div>
          </button>

          {/* Playlists grid mapping */}
          {mockPlaylists.map(pl => (
            <button
              key={pl.id}
              className="flex items-center gap-4 w-full p-3 rounded bg-dark-card border border-dark-border hover:bg-dark-hover hover:border-white/[0.03] transition-all text-left group"
            >
              <div
                className="w-12 h-12 rounded shrink-0 border border-white/5"
                style={{ background: pl.coverGradient }}
              />
              <div className="flex-1 min-w-0">
                <p className="font-bold text-xs text-white truncate">{pl.name}</p>
                <p className="text-[10px] text-dark-muted font-medium mt-1 truncate">
                  Playlist · {pl.owner} · {pl.trackCount} tracks
                </p>
              </div>
              
              {/* Play trigger button */}
              <div className="opacity-0 group-hover:opacity-100 transition-opacity pr-2 shrink-0 flex items-center gap-2">
                <button
                  onClick={e => {
                    e.stopPropagation();
                    handleExport(pl);
                  }}
                  className="w-8 h-8 rounded-full bg-dark-hover text-white flex items-center justify-center shadow hover:scale-105 transition-transform"
                  aria-label="Export playlist"
                >
                  <Download size={14} />
                </button>
                <div
                  className="w-8 h-8 rounded-full bg-brand-green text-black flex items-center justify-center shadow hover:scale-105 active:scale-95 shadow-brand-glow/20"
                  onClick={e => {
                    e.stopPropagation();
                    playTrack(catalog[0], catalog);
                  }}
                >
                  <Play size={14} fill="currentColor" color="currentColor" className="ml-0.5" />
                </div>
              </div>
            </button>
          ))}

          {/* User Playlists mapping */}
          {userPlaylists.map(pl => (
            <button
              key={pl.id}
              className="flex items-center gap-4 w-full p-3 rounded bg-dark-card border border-dark-border hover:bg-dark-hover hover:border-white/[0.03] transition-all text-left group"
            >
              <div
                className="w-12 h-12 rounded shrink-0 border border-white/5 bg-gradient-to-br from-gray-700 to-gray-900 flex items-center justify-center"
              >
                <ListMusic size={20} className="text-white/50" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-xs text-white truncate">{pl.name}</p>
                <p className="text-[10px] text-dark-muted font-medium mt-1 truncate">
                  Playlist · {pl.trackIds.length} tracks
                </p>
              </div>
              
              {/* Export & Play buttons */}
              <div className="opacity-0 group-hover:opacity-100 transition-opacity pr-2 shrink-0 flex items-center gap-2">
                <button
                  onClick={e => {
                    e.stopPropagation();
                    handleExport(pl);
                  }}
                  className="w-8 h-8 rounded-full bg-dark-hover text-white flex items-center justify-center shadow hover:scale-105 transition-transform"
                  aria-label="Export playlist"
                >
                  <Download size={14} />
                </button>
                <div
                  className="w-8 h-8 rounded-full bg-brand-green text-black flex items-center justify-center shadow hover:scale-105 active:scale-95 shadow-brand-glow/20"
                  onClick={e => {
                    e.stopPropagation();
                    const tracks = getPlaylistTracks(pl.id);
                    if (tracks.length > 0) playTrack(tracks[0], tracks);
                  }}
                >
                  <Play size={14} fill="currentColor" color="currentColor" className="ml-0.5" />
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* ── Albums Tab Content ── */}
      {activeTab === 'albums' && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {albums.map(track => (
            <div
              key={track.album}
              className="group bg-dark-card border border-dark-border hover:bg-dark-hover hover:border-white/[0.03] transition-all rounded-md p-3 cursor-pointer select-none"
              onClick={() => navigate(`/album/${encodeURIComponent(track.album)}`)}
            >
              <div
                className="w-full aspect-square rounded mb-3 shadow relative border border-white/5 overflow-hidden"
                style={{ background: track.coverGradient }}
              >
                <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-end p-2">
                  <div className="w-8 h-8 rounded-full bg-brand-green text-black flex items-center justify-center shadow-brand-glow">
                    <Play size={14} fill="currentColor" color="currentColor" className="ml-0.5" />
                  </div>
                </div>
              </div>
              <p className="font-bold text-xs text-white truncate leading-snug">{track.album}</p>
              <p className="text-[10px] text-dark-muted font-medium truncate mt-1">{track.artist}</p>
            </div>
          ))}
        </div>
      )}

      {/* ── Artists Tab Content ── */}
      {activeTab === 'artists' && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {Array.from(new Map(catalog.map(t => [t.artist, t])).values()).map(track => (
            <div
              key={track.artist}
              onClick={() => setSelectedArtist(track.artist)}
              className="group flex flex-col items-center text-center cursor-pointer p-4 rounded bg-dark-card border border-dark-border hover:bg-dark-hover transition-colors"
            >
              <div
                className="w-20 h-20 rounded-full mb-3 shadow-md border border-white/5 overflow-hidden"
                style={{ background: track.coverGradient }}
              />
              <p className="font-bold text-xs text-white truncate max-w-full leading-tight">{track.artist}</p>
              <p className="text-[10px] text-dark-muted font-medium mt-1">Artist</p>
            </div>
          ))}
        </div>
      )}

    </div>
  );
};

export default Library;

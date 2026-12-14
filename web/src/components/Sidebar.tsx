import React, { useState } from 'react';
import { Home, Search, Library, Plus, Heart, Music, Upload } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { mockPlaylists } from '../data/mockData';
import { usePlayer } from '../context/PlayerContext';
import UploadModal from './UploadModal';

const Sidebar: React.FC = () => {
  const location  = useLocation();
  const navigate  = useNavigate();
  const isActive  = (path: string) => location.pathname === path;
  const { userPlaylists, createPlaylist, playTrack, allTracks, isPlaying } = usePlayer();
  const [showUpload, setShowUpload] = useState(false);

  const handleCreatePlaylist = () => {
    const name = window.prompt('Playlist name:');
    if (!name?.trim()) return;
    const pl = createPlaylist(name.trim());
    navigate(`/playlist/${pl.id}`);
  };

  return (
    <aside className="w-60 bg-black/75 backdrop-blur-xl border-r border-white/[0.06] flex flex-col h-full shrink-0 select-none">

      {/* Brand logo */}
      <div className="px-6 py-6">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className={`w-8 h-8 rounded-full bg-brand-green flex items-center justify-center transition-all duration-300 group-hover:scale-105 shadow-brand-glow ${
            isPlaying ? 'ring-2 ring-brand-green/40 ring-offset-2 ring-offset-black' : ''
          }`}>
            <Music size={16} className="text-black" strokeWidth={2.5} />
          </div>
          <span className="font-display text-lg font-extrabold text-white tracking-tight">
            Audio<span className="text-gradient">Sphere</span>
          </span>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="px-2.5 space-y-1">
        {[
          { to: '/',        icon: Home,    label: 'Home'         },
          { to: '/search',  icon: Search,  label: 'Search'       },
          { to: '/library', icon: Library, label: 'Your Library' },
        ].map(({ to, icon: Icon, label }) => (
          <Link
            key={to}
            to={to}
            className={`relative flex items-center gap-4 px-4 py-2.5 text-sm font-semibold rounded-lg transition-all duration-200 ${
              isActive(to)
                ? 'text-white bg-white/[0.08] shadow-inner border border-white/[0.06]'
                : 'text-dark-muted hover:text-white hover:bg-white/[0.04]'
            }`}
          >
            {isActive(to) && (
              <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 rounded-r-full bg-brand-green shadow-brand-glow" />
            )}
            <Icon size={18} strokeWidth={isActive(to) ? 2.5 : 2} className={isActive(to) ? 'text-brand-green' : ''} />
            {label}
          </Link>
        ))}
      </nav>

      <div className="mx-4 my-4 border-t border-dark-border" />

      {/* Quick actions */}
      <div className="px-2.5 space-y-1">
        <button
          onClick={handleCreatePlaylist}
          className="flex items-center gap-4 px-4 py-2.5 text-sm font-semibold text-dark-muted hover:text-white transition-colors w-full rounded-md group"
        >
          <div className="w-6 h-6 rounded-md bg-dark-hover group-hover:bg-white flex items-center justify-center transition-colors shrink-0">
            <Plus size={14} className="text-dark-muted group-hover:text-black transition-colors" strokeWidth={3} />
          </div>
          <span>Create Playlist</span>
        </button>

        <Link
          to="/library"
          className="flex items-center gap-4 px-4 py-2.5 text-sm font-semibold text-dark-muted hover:text-white transition-colors w-full rounded-md group"
        >
          <div className="w-6 h-6 rounded-md bg-gradient-to-br from-indigo-700 to-purple-400 flex items-center justify-center shrink-0 shadow-sm">
            <Heart size={10} fill="white" className="text-white" />
          </div>
          <span>Liked Songs</span>
        </Link>

        <button
          onClick={() => setShowUpload(true)}
          className="flex items-center gap-4 px-4 py-2.5 text-sm font-semibold text-dark-muted hover:text-white transition-colors w-full rounded-md group"
        >
          <div className="w-6 h-6 rounded-md bg-brand-green/20 border border-brand-green/40 group-hover:bg-brand-green flex items-center justify-center shrink-0 transition-colors">
            <Upload size={12} className="text-brand-green group-hover:text-black transition-colors" />
          </div>
          <span>Upload MP3</span>
        </button>
      </div>

      <div className="mx-4 my-4 border-t border-dark-border" />

      {/* Playlist list */}
      <div className="flex-1 overflow-y-auto px-2.5 pb-6">
        <p className="px-4 text-[10px] font-bold text-dark-subtle uppercase tracking-widest mb-3">
          Playlists
        </p>

        <div className="space-y-1">
          {/* Preset playlists (mock) */}
          {mockPlaylists.map((pl, idx) => (
            <button
              key={pl.id}
              onClick={() => {
                if (allTracks.length > 0) {
                  playTrack(allTracks[idx % allTracks.length], allTracks);
                }
                navigate('/library');
              }}
              className="flex items-center gap-3 px-4 py-2 text-dark-muted hover:text-white hover:bg-dark-hover/40 rounded-md transition-colors w-full text-left group"
            >
              <div
                className="w-7 h-7 rounded shrink-0 border border-white/5"
                style={{ background: pl.coverGradient }}
              />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold truncate leading-tight">{pl.name}</p>
                <p className="text-[10px] text-dark-subtle truncate mt-0.5">
                  {pl.owner} · {pl.trackCount} tracks
                </p>
              </div>
            </button>
          ))}

          {/* User-created playlists */}
          {userPlaylists.length > 0 && (
            <>
              {mockPlaylists.length > 0 && (
                <div className="mx-1 my-2 border-t border-dark-border/60" />
              )}
              {userPlaylists.map(pl => (
                <Link
                  key={pl.id}
                  to={`/playlist/${pl.id}`}
                  className={`flex items-center gap-3 px-4 py-2 rounded-md transition-colors w-full group ${
                    location.pathname === `/playlist/${pl.id}`
                      ? 'text-white bg-dark-hover'
                      : 'text-dark-muted hover:text-white hover:bg-dark-hover/60'
                  }`}
                >
                  {/* Gradient cover from first track or default */}
                  <div className="w-7 h-7 rounded shrink-0 bg-dark-card border border-white/5 flex items-center justify-center">
                    <Music size={12} className="text-dark-subtle" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold truncate leading-tight">{pl.name}</p>
                    <p className="text-[10px] text-dark-subtle truncate mt-0.5">
                      {pl.trackIds.length} {pl.trackIds.length === 1 ? 'track' : 'tracks'}
                    </p>
                  </div>
                </Link>
              ))}
            </>
          )}
        </div>
      </div>

      {showUpload && <UploadModal onClose={() => setShowUpload(false)} />}
    </aside>
  );
};

export default Sidebar;

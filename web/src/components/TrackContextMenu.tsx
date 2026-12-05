import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { PlusCircle, ListPlus, Trash2, Heart, Play } from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';
import type { Track } from '../data/mockData';

interface TrackContextMenuProps {
  track:    Track;
  x:        number;
  y:        number;
  onClose:  () => void;
  /** If set, show a "Remove from playlist" option */
  playlistId?: string;
}

const TrackContextMenu: React.FC<TrackContextMenuProps> = ({
  track, x, y, onClose, playlistId,
}) => {
  const {
    userPlaylists, createPlaylist, addTrackToPlaylist,
    removeTrackFromPlaylist, toggleLike, isLiked, playTrack,
  } = usePlayer();

  const [showPlaylists, setShowPlaylists] = useState(false);
  const [newName,       setNewName]       = useState('');
  const [creating,      setCreating]      = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const liked = isLiked(track.id);

  // Close on outside click or Escape
  useEffect(() => {
    const handleKey  = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    const handleClick = (e: MouseEvent)   => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) onClose();
    };
    document.addEventListener('keydown',    handleKey);
    document.addEventListener('mousedown',  handleClick);
    return () => {
      document.removeEventListener('keydown',   handleKey);
      document.removeEventListener('mousedown', handleClick);
    };
  }, [onClose]);

  // Adjust position so menu stays inside viewport
  const adjustedY = Math.min(y, window.innerHeight - 320);
  const adjustedX = Math.min(x, window.innerWidth  - 240);

  const handleAddToPlaylist = (plId: string) => {
    addTrackToPlaylist(plId, track);
    onClose();
  };

  const handleCreateAndAdd = () => {
    if (!newName.trim()) return;
    const pl = createPlaylist(newName.trim());
    addTrackToPlaylist(pl.id, track);
    setNewName('');
    setCreating(false);
    onClose();
  };

  return createPortal(
    <div
      ref={menuRef}
      className="fixed z-[200] w-56 bg-[#1a1a1d] border border-white/10 rounded-lg shadow-2xl overflow-hidden animate-fade-in"
      style={{ top: adjustedY, left: adjustedX }}
    >
      {/* Track header */}
      <div className="px-3 py-2.5 border-b border-white/5">
        <p className="text-xs font-bold text-white truncate">{track.title}</p>
        <p className="text-[10px] text-dark-muted truncate">{track.artist}</p>
      </div>

      <div className="py-1">
        {/* Play now */}
        <button
          onClick={() => { playTrack(track, [track]); onClose(); }}
          className="flex items-center gap-3 w-full px-3 py-2 text-xs text-dark-muted hover:text-white hover:bg-white/5 transition-colors"
        >
          <Play size={14} />
          Play now
        </button>

        {/* Like / Unlike */}
        <button
          onClick={() => { toggleLike(track.id); onClose(); }}
          className={`flex items-center gap-3 w-full px-3 py-2 text-xs transition-colors ${
            liked
              ? 'text-brand-green hover:bg-white/5'
              : 'text-dark-muted hover:text-white hover:bg-white/5'
          }`}
        >
          <Heart size={14} fill={liked ? 'currentColor' : 'none'} />
          {liked ? 'Remove from Liked Songs' : 'Add to Liked Songs'}
        </button>

        {/* Add to playlist */}
        <button
          onClick={() => setShowPlaylists(prev => !prev)}
          className="flex items-center gap-3 w-full px-3 py-2 text-xs text-dark-muted hover:text-white hover:bg-white/5 transition-colors"
        >
          <ListPlus size={14} />
          Add to playlist
        </button>

        {/* Playlist submenu */}
        {showPlaylists && (
          <div className="border-t border-white/5 bg-black/20">
            {/* Create new */}
            {creating ? (
              <div className="px-3 py-2 flex gap-2">
                <input
                  autoFocus
                  value={newName}
                  onChange={e => setNewName(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') handleCreateAndAdd(); if (e.key === 'Escape') setCreating(false); }}
                  placeholder="Playlist name…"
                  className="flex-1 bg-dark-card border border-dark-border text-white text-[11px] rounded px-2 py-1 outline-none focus:border-brand-green/50"
                />
                <button
                  onClick={handleCreateAndAdd}
                  className="text-[10px] bg-white text-black font-bold px-2 rounded"
                >
                  OK
                </button>
              </div>
            ) : (
              <button
                onClick={() => setCreating(true)}
                className="flex items-center gap-2 w-full px-4 py-2 text-[11px] text-brand-green hover:bg-white/5 transition-colors"
              >
                <PlusCircle size={13} />
                New playlist
              </button>
            )}

            {/* Existing playlists */}
            <div className="max-h-36 overflow-y-auto">
              {userPlaylists.length === 0 && !creating && (
                <p className="px-4 py-2 text-[11px] text-dark-subtle italic">No playlists yet</p>
              )}
              {userPlaylists.map(pl => (
                <button
                  key={pl.id}
                  onClick={() => handleAddToPlaylist(pl.id)}
                  className="flex items-center gap-2 w-full px-4 py-2 text-[11px] text-dark-muted hover:text-white hover:bg-white/5 transition-colors text-left"
                >
                  <span className="truncate">{pl.name}</span>
                  <span className="ml-auto text-dark-subtle shrink-0">{pl.trackIds.length}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Remove from playlist (contextual) */}
        {playlistId && (
          <>
            <div className="border-t border-white/5 my-1" />
            <button
              onClick={() => { removeTrackFromPlaylist(playlistId, track.id); onClose(); }}
              className="flex items-center gap-3 w-full px-3 py-2 text-xs text-red-400 hover:bg-red-950/20 transition-colors"
            >
              <Trash2 size={14} />
              Remove from playlist
            </button>
          </>
        )}
      </div>
    </div>,
    document.body,
  );
};

export default TrackContextMenu;

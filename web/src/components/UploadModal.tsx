import React, { useState, useRef } from 'react';
import { X, Upload, Music, AlertCircle, CheckCircle2, FileAudio } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { usePlayer } from '../context/PlayerContext';
import { useToast } from '../context/ToastContext';
import LoginModal from './LoginModal';
import { apiUrl } from '../lib/api';

interface UploadModalProps {
  onClose: () => void;
}

const UploadModal: React.FC<UploadModalProps> = ({ onClose }) => {
  const { isLoggedIn, token } = useAuth();
  const { addUploadedTrack, playTrack, allTracks } = usePlayer();
  const { success } = useToast();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [artist, setArtist] = useState('');
  const [album, setAlbum] = useState('Personal Library');
  const [genre, setGenre] = useState('Upload');
  const [durationSecs, setDurationSecs] = useState(180);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [showLogin, setShowLogin] = useState(false);

  const handleFileSelect = (selected: File | null) => {
    if (!selected) return;
    setError('');
    setFile(selected);

    const baseName = selected.name.replace(/\.[^/.]+$/, '');
    const parts = baseName.split(' - ');
    if (parts.length >= 2) {
      setArtist(parts[0].trim());
      setTitle(parts.slice(1).join(' - ').trim());
    } else {
      setTitle(baseName);
    }

    // Read actual audio duration from the local file before upload
    const objUrl = URL.createObjectURL(selected);
    const probe = new Audio(objUrl);
    probe.addEventListener('loadedmetadata', () => {
      if (probe.duration && !isNaN(probe.duration) && isFinite(probe.duration)) {
        setDurationSecs(Math.max(1, Math.round(probe.duration)));
      }
      URL.revokeObjectURL(objUrl);
    });
    probe.addEventListener('error', () => URL.revokeObjectURL(objUrl));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoggedIn || !token) {
      setShowLogin(true);
      return;
    }
    if (!file) {
      setError('Please choose an audio file (MP3, WAV, OGG, M4A, FLAC).');
      return;
    }

    setUploading(true);
    setError('');
    try {
      const formData = new FormData();
      formData.append('audio', file);
      formData.append('title', title.trim() || file.name);
      formData.append('artist', artist.trim() || 'My Upload');
      formData.append('album', album.trim() || 'Personal Library');
      formData.append('genre', genre.trim() || 'Upload');
      formData.append('durationSecs', String(durationSecs));

      const res = await fetch(apiUrl('/api/tracks/upload'), {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Upload failed');
        return;
      }

      addUploadedTrack(data);
      success(`Uploaded "${data.title}" to your cloud library`);
      playTrack(data, [data, ...allTracks]);
      onClose();
    } catch {
      setError('Network error while uploading — is the backend running?');
    } finally {
      setUploading(false);
    }
  };

  if (showLogin) {
    return <LoginModal initialMode="login" onClose={() => setShowLogin(false)} />;
  }

  return (
    <div
      className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="bg-[#121215] border border-dark-border rounded-xl p-6 w-full max-w-[440px] shadow-card-glow animate-scale-in select-none relative"
        onClick={e => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-dark-muted hover:text-white transition-colors p-1 rounded-full hover:bg-dark-hover"
          aria-label="Close upload modal"
        >
          <X size={18} />
        </button>

        <div className="flex items-center gap-2.5 mb-4">
          <div className="w-8 h-8 rounded-full bg-brand-green flex items-center justify-center shadow-brand-glow">
            <Upload size={15} className="text-black" strokeWidth={2.5} />
          </div>
          <div>
            <h2 className="text-base font-black text-white leading-tight">Upload Personal MP3</h2>
            <p className="text-[11px] text-dark-muted">Synced to your AudioSphere account</p>
          </div>
        </div>

        {!isLoggedIn ? (
          <div className="bg-dark-card border border-dark-border rounded-lg p-5 text-center space-y-3 my-4">
            <Music size={28} className="mx-auto text-brand-green" />
            <p className="text-xs text-white font-semibold">Sign in to upload and sync your MP3 library</p>
            <p className="text-[11px] text-dark-muted">
              Uploaded tracks are stored privately under your account so you can stream them anytime.
            </p>
            <button
              onClick={() => setShowLogin(true)}
              className="px-6 py-2 bg-brand-green text-black text-xs font-bold rounded-full hover:bg-brand-green-hover transition-all"
            >
              Log in / Sign up
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div
              onClick={() => fileInputRef.current?.click()}
              onDragOver={e => e.preventDefault()}
              onDrop={e => {
                e.preventDefault();
                handleFileSelect(e.dataTransfer.files?.[0] ?? null);
              }}
              className="border-2 border-dashed border-dark-border hover:border-brand-green/60 rounded-lg p-4 text-center cursor-pointer bg-dark-card/60 transition-colors"
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="audio/*,.mp3,.wav,.ogg,.m4a,.flac"
                className="hidden"
                onChange={e => handleFileSelect(e.target.files?.[0] ?? null)}
              />
              {file ? (
                <div className="flex items-center justify-center gap-2 text-brand-green text-xs font-semibold">
                  <CheckCircle2 size={16} />
                  <span className="truncate max-w-[300px]">{file.name}</span>
                </div>
              ) : (
                <div className="space-y-1 text-dark-muted">
                  <FileAudio size={24} className="mx-auto text-dark-subtle" />
                  <p className="text-xs font-semibold text-white">Click or drop an audio file</p>
                  <p className="text-[10px]">MP3, WAV, OGG, M4A, FLAC up to 50 MB</p>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-bold text-dark-muted uppercase tracking-wider mb-1">
                  Track Title
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="Song title"
                  className="w-full bg-dark-card border border-dark-border text-white text-xs rounded px-3 py-2 focus:outline-none focus:border-brand-green/50"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-dark-muted uppercase tracking-wider mb-1">
                  Artist
                </label>
                <input
                  type="text"
                  value={artist}
                  onChange={e => setArtist(e.target.value)}
                  placeholder="Artist name"
                  className="w-full bg-dark-card border border-dark-border text-white text-xs rounded px-3 py-2 focus:outline-none focus:border-brand-green/50"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-bold text-dark-muted uppercase tracking-wider mb-1">
                  Album
                </label>
                <input
                  type="text"
                  value={album}
                  onChange={e => setAlbum(e.target.value)}
                  className="w-full bg-dark-card border border-dark-border text-white text-xs rounded px-3 py-2 focus:outline-none focus:border-brand-green/50"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-dark-muted uppercase tracking-wider mb-1">
                  Genre
                </label>
                <input
                  type="text"
                  value={genre}
                  onChange={e => setGenre(e.target.value)}
                  className="w-full bg-dark-card border border-dark-border text-white text-xs rounded px-3 py-2 focus:outline-none focus:border-brand-green/50"
                />
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 text-red-400 text-xs bg-red-950/20 border border-red-500/10 p-2 rounded">
                <AlertCircle size={14} className="shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={uploading || !file}
              className="w-full py-2.5 bg-brand-green text-black font-bold rounded-lg hover:bg-brand-green-hover transition-all text-xs disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {uploading ? 'Uploading...' : 'Upload & Play'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default UploadModal;

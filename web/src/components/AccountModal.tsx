import React, { useState, useEffect } from 'react';
import { X, User as UserIcon, CreditCard, Settings, Heart, ListMusic, Upload, Clock, ShieldCheck, Check, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { usePlayer } from '../context/PlayerContext';
import { useToast } from '../context/ToastContext';

export type AccountTab = 'profile' | 'account' | 'settings';

interface AccountModalProps {
  initialTab: AccountTab;
  onClose: () => void;
  onOpenAdmin?: () => void;
}

const EQ_PRESETS = ['Normal', 'Bass Boost', 'Treble', 'Vocal', 'Classical', 'Rock', 'Electronic'];
const SPEED_OPTIONS = [0.5, 0.75, 1, 1.25, 1.5, 2];

const AccountModal: React.FC<AccountModalProps> = ({ initialTab, onClose, onOpenAdmin }) => {
  const { user, updateProfile, changePassword, logout } = useAuth();
  const {
    likedSongs, userPlaylists, allTracks, recentlyPlayed,
    eqPreset, setEqPreset, playbackSpeed, setPlaybackSpeed,
    crossfadeDuration, setCrossfadeDuration,
  } = usePlayer();
  const { success } = useToast();

  const [tab, setTab] = useState<AccountTab>(initialTab);
  const [nameInput, setNameInput] = useState(user?.name ?? '');
  const [nameError, setNameError] = useState('');
  const [savingName, setSavingName] = useState(false);

  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [pwMsg, setPwMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [savingPw, setSavingPw] = useState(false);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose]);

  const uploadedCount = allTracks.filter(t => t.source === 'upload').length;

  const handleSaveName = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameInput.trim()) return;
    setNameError('');
    setSavingName(true);
    const res = await updateProfile(nameInput.trim());
    setSavingName(false);
    if (res.ok) {
      success('Profile name updated');
    } else {
      setNameError(res.error ?? 'Failed to update profile name');
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwMsg(null);
    if (newPw.length < 6) {
      setPwMsg({ type: 'err', text: 'New password must be at least 6 characters' });
      return;
    }
    setSavingPw(true);
    const res = await changePassword(currentPw, newPw);
    setSavingPw(false);
    if (res.ok) {
      setPwMsg({ type: 'ok', text: 'Password updated successfully' });
      setCurrentPw('');
      setNewPw('');
    } else {
      setPwMsg({ type: 'err', text: res.error ?? 'Failed to update password' });
    }
  };

  const tabs: { id: AccountTab; label: string; icon: React.ComponentType<any> }[] = [
    { id: 'profile', label: 'Profile', icon: UserIcon },
    { id: 'account', label: 'Account', icon: CreditCard },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div
      className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="bg-[#121215] border border-dark-border rounded-xl w-full max-w-[540px] shadow-card-glow animate-scale-in select-none overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        {/* Header & Tabs */}
        <div className="flex items-center justify-between px-6 pt-5 pb-3 border-b border-dark-border">
          <div className="flex items-center gap-2">
            {tabs.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setTab(id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
                  tab === id
                    ? 'bg-white text-black'
                    : 'text-dark-muted hover:text-white hover:bg-dark-hover'
                }`}
              >
                <Icon size={13} />
                <span>{label}</span>
              </button>
            ))}
          </div>
          <button
            onClick={onClose}
            className="text-dark-muted hover:text-white p-1 rounded-full hover:bg-dark-hover transition-colors"
            aria-label="Close account modal"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 max-h-[75vh] overflow-y-auto space-y-5">
          {tab === 'profile' && (
            <>
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-brand-green text-black flex items-center justify-center text-xl font-black shadow-brand-glow shrink-0">
                  {user?.initials ?? 'U'}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-black text-white truncate">{user?.name}</h2>
                    {user?.isAdmin && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-brand-green/15 text-brand-green text-[10px] font-bold">
                        <ShieldCheck size={11} /> Admin
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-dark-muted truncate">{user?.email}</p>
                </div>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {[
                  { label: 'Liked Songs', value: likedSongs.size, icon: Heart },
                  { label: 'Playlists', value: userPlaylists.length, icon: ListMusic },
                  { label: 'Uploads', value: uploadedCount, icon: Upload },
                  { label: 'Recent Plays', value: recentlyPlayed.length, icon: Clock },
                ].map(({ label, value, icon: Icon }) => (
                  <div key={label} className="bg-dark-card border border-dark-border rounded-lg p-3">
                    <Icon size={14} className="text-brand-green mb-1.5" />
                    <p className="text-lg font-black text-white">{value}</p>
                    <p className="text-[10px] text-dark-muted font-medium">{label}</p>
                  </div>
                ))}
              </div>

              {/* Edit Profile Name */}
              <form onSubmit={handleSaveName} className="space-y-2 pt-2 border-t border-dark-border">
                <label className="block text-[10px] font-bold text-dark-muted uppercase tracking-wider">
                  Display Name
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={nameInput}
                    onChange={e => setNameInput(e.target.value)}
                    className="flex-1 bg-dark-card border border-dark-border text-white text-xs rounded px-3 py-2 focus:outline-none focus:border-brand-green/50"
                  />
                  <button
                    type="submit"
                    disabled={savingName || !nameInput.trim() || nameInput.trim() === user?.name}
                    className="px-4 py-2 bg-brand-green text-black text-xs font-bold rounded hover:bg-brand-green-hover disabled:opacity-50"
                  >
                    {savingName ? 'Saving...' : 'Save'}
                  </button>
                </div>
                {nameError && (
                  <p className="text-xs text-red-400">{nameError}</p>
                )}
              </form>
            </>
          )}

          {tab === 'account' && (
            <div className="space-y-5">
              <div className="bg-dark-card border border-dark-border rounded-lg p-4 space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-dark-muted">Email</span>
                  <span className="text-white font-semibold">{user?.email}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-dark-muted">Cloud Sync</span>
                  <span className="text-brand-green font-semibold">MongoDB Atlas Active</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-dark-muted">Role</span>
                  <span className="text-white font-semibold capitalize">{user?.isAdmin ? 'Admin' : 'Member'}</span>
                </div>
              </div>

              {user?.isAdmin && onOpenAdmin && (
                <button
                  onClick={() => { onClose(); onOpenAdmin(); }}
                  className="w-full py-2.5 bg-brand-green/15 border border-brand-green/30 text-brand-green rounded-lg text-xs font-bold hover:bg-brand-green/25 transition-colors flex items-center justify-center gap-2"
                >
                  <ShieldCheck size={15} />
                  Open Admin Analytics Dashboard
                </button>
              )}

              <form onSubmit={handlePasswordChange} className="space-y-3 pt-2 border-t border-dark-border">
                <p className="text-xs font-bold text-white">Change Password</p>
                <input
                  type="password"
                  placeholder="Current password"
                  value={currentPw}
                  onChange={e => setCurrentPw(e.target.value)}
                  className="w-full bg-dark-card border border-dark-border text-white text-xs rounded px-3 py-2 focus:outline-none focus:border-brand-green/50"
                />
                <input
                  type="password"
                  placeholder="New password (min 6 characters)"
                  value={newPw}
                  onChange={e => setNewPw(e.target.value)}
                  className="w-full bg-dark-card border border-dark-border text-white text-xs rounded px-3 py-2 focus:outline-none focus:border-brand-green/50"
                />
                {pwMsg && (
                  <div className={`flex items-center gap-2 text-xs p-2 rounded ${
                    pwMsg.type === 'ok'
                      ? 'text-brand-green bg-brand-green/10'
                      : 'text-red-400 bg-red-950/20'
                  }`}>
                    {pwMsg.type === 'ok' ? <Check size={14} /> : <AlertCircle size={14} />}
                    <span>{pwMsg.text}</span>
                  </div>
                )}
                <button
                  type="submit"
                  disabled={savingPw || !currentPw || !newPw}
                  className="px-4 py-2 bg-white text-black text-xs font-bold rounded hover:bg-neutral-200 disabled:opacity-50"
                >
                  {savingPw ? 'Updating...' : 'Update Password'}
                </button>
              </form>

              <div className="pt-2 border-t border-dark-border flex justify-end">
                <button
                  onClick={() => { logout(); onClose(); }}
                  className="px-4 py-2 text-xs font-bold text-red-400 hover:text-red-300 hover:bg-red-950/20 rounded transition-colors"
                >
                  Log out
                </button>
              </div>
            </div>
          )}

          {tab === 'settings' && (
            <div className="space-y-5">
              {/* Equalizer Preset */}
              <div>
                <p className="text-xs font-bold text-white mb-2">Equalizer Preset</p>
                <div className="flex flex-wrap gap-1.5">
                  {EQ_PRESETS.map(preset => (
                    <button
                      key={preset}
                      onClick={() => setEqPreset(preset)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                        eqPreset === preset
                          ? 'bg-brand-green text-black'
                          : 'bg-dark-card border border-dark-border text-dark-muted hover:text-white'
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              {/* Playback Speed */}
              <div>
                <p className="text-xs font-bold text-white mb-2">Default Playback Speed</p>
                <div className="flex flex-wrap gap-1.5">
                  {SPEED_OPTIONS.map(sp => (
                    <button
                      key={sp}
                      onClick={() => setPlaybackSpeed(sp)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                        playbackSpeed === sp
                          ? 'bg-white text-black'
                          : 'bg-dark-card border border-dark-border text-dark-muted hover:text-white'
                      }`}
                    >
                      {sp}×
                    </button>
                  ))}
                </div>
              </div>

              {/* Crossfade */}
              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="font-bold text-white">Crossfade Duration</span>
                  <span className="text-brand-green font-bold">{crossfadeDuration}s</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={12}
                  step={1}
                  value={crossfadeDuration}
                  onChange={e => setCrossfadeDuration(Number(e.target.value))}
                  className="w-full accent-[#1db954]"
                />
                <p className="text-[10px] text-dark-muted mt-1">
                  Smoothly fades between tracks when skipping (0s = off).
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AccountModal;

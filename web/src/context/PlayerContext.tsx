import React, {
  createContext, useContext, useState, useCallback,
  useRef, useEffect,
} from 'react';
import type { Track, UserPlaylist } from '../data/mockData';
import { mockTracks } from '../data/mockData';
import { useToast } from './ToastContext';
import { useAuth } from './AuthContext';
import { apiUrl } from '../lib/api';

export type RepeatMode = 'none' | 'all' | 'one';

// ── EQ preset gain values (Bass dB, Mid dB, Treble dB) ──────────────────────
const EQ_GAINS: Record<string, [number, number, number]> = {
  'Normal':     [0,   0,  0],
  'Bass Boost': [8,   0, -2],
  'Treble':     [-3,  0,  8],
  'Vocal':      [-2,  6,  1],
  'Classical':  [4,  -2,  4],
  'Rock':       [5,  -1,  6],
  'Electronic': [6,   2,  4],
};


// ── Context type ─────────────────────────────────────────────────────────────
interface PlayerContextType {
  currentTrack:     Track | null;
  queue:            Track[];
  isPlaying:        boolean;
  progress:         number;   // 0–100
  volume:           number;   // 0–100
  isShuffled:       boolean;
  repeatMode:       RepeatMode;
  showNowPlaying:   boolean;
  likedSongs:       Set<string>;
  playbackSpeed:    number;
  eqPreset:         string;
  userPlaylists:    UserPlaylist[];
  analyserNode:     AnalyserNode | null;
  allTracks:        Track[];
  audiusTracks:     Track[];
  likedTrackItems:  Track[];
  crossfadeDuration:number;
  recentlyPlayed:   Track[];

  // Playback
  playTrack:        (track: Track, queue?: Track[]) => void;
  togglePlay:       () => void;
  setProgress:      (p: number) => void;
  setVolume:        (v: number) => void;
  setShowNowPlaying:(show: boolean) => void;
  toggleShuffle:    () => void;
  cycleRepeat:      () => void;
  nextTrack:        () => void;
  prevTrack:        () => void;
  toggleLike:       (trackId: string) => void;
  isLiked:          (trackId: string) => boolean;
  setPlaybackSpeed: (speed: number) => void;
  setEqPreset:      (preset: string) => void;
  setCrossfadeDuration: (sec: number) => void;
  reorderQueue:     (from: number, to: number) => void;
  removeFromQueue:  (index: number) => void;
  addUploadedTrack: (track: Track) => void;

  // Playlist management
  createPlaylist:            (name: string) => UserPlaylist;
  addTrackToPlaylist:        (playlistId: string, track: Track) => void;
  removeTrackFromPlaylist:   (playlistId: string, trackId: string) => void;
  deletePlaylist:            (playlistId: string) => void;
  renamePlaylist:            (playlistId: string, name: string) => void;
  togglePlaylistPublic:      (playlistId: string) => void;
  getPlaylistTracks:         (playlistId: string) => Track[];
}

const PlayerContext = createContext<PlayerContextType | null>(null);

// ── Load/save helpers ─────────────────────────────────────────────────────────
const LS_KEY = 'audiosphere_playlists';
const LS_LIKED_ITEMS_KEY = 'audiosphere_liked_items';
const loadPlaylists = (): UserPlaylist[] => {
  try { return JSON.parse(localStorage.getItem(LS_KEY) ?? '[]'); }
  catch { return []; }
};
const savePlaylists = (pl: UserPlaylist[]) =>
  localStorage.setItem(LS_KEY, JSON.stringify(pl));
const loadLikedItems = (): Track[] => {
  try { return JSON.parse(localStorage.getItem(LS_LIKED_ITEMS_KEY) ?? '[]'); }
  catch { return []; }
};
const saveLikedItems = (items: Track[]) => {
  localStorage.setItem(LS_LIKED_ITEMS_KEY, JSON.stringify(items));
  localStorage.setItem('audiosphere_liked', JSON.stringify(items.map(t => t.id)));
};

// ── Provider ──────────────────────────────────────────────────────────────────
export const PlayerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentTrack,   setCurrentTrack]   = useState<Track | null>(null);
  const [queue,          setQueue]           = useState<Track[]>([]);

  const reorderQueue = useCallback((from: number, to: number) => {
    setQueue(q => {
      const next = [...q];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return next;
    });
  }, []);

  const removeFromQueue = useCallback((index: number) => {
    setQueue(q => q.filter((_, i) => i !== index));
  }, []);
  const [isPlaying,      setIsPlaying]       = useState(false);
  const [progress,       _setProgress]       = useState(0);
  const [volume,         _setVolume]         = useState(80);
  const [isShuffled,     setIsShuffled]      = useState(false);
  const [repeatMode,     setRepeatMode]      = useState<RepeatMode>('none');
  const [showNowPlaying, setShowNowPlaying]  = useState(false);
  const [likedTrackItems, setLikedTrackItems] = useState<Track[]>(loadLikedItems);
  const likedSongs = React.useMemo(
    () => new Set(likedTrackItems.map(t => t.id)),
    [likedTrackItems]
  );
  const loadLocalPrefs = () => {
    try { return JSON.parse(localStorage.getItem('audiosphere_prefs') ?? '{}'); }
    catch { return {}; }
  };
  const [playbackSpeed,  _setPlaybackSpeed]  = useState<number>(() => loadLocalPrefs().playbackSpeed ?? 1);
  const [eqPreset,       _setEqPreset]       = useState<string>(() => loadLocalPrefs().eqPreset ?? 'Normal');
  const [userPlaylists,  setUserPlaylists]   = useState<UserPlaylist[]>(loadPlaylists);
  const [analyserNode,   setAnalyserNode]    = useState<AnalyserNode | null>(null);
  const [allTracks,      setAllTracks]       = useState<Track[]>([]);
  const [audiusTracks,   setAudiusTracks]    = useState<Track[]>([]);
  const [crossfadeDuration, _setCrossfadeDuration] = useState<number>(() => loadLocalPrefs().crossfadeDuration ?? 3);
  const [recentlyPlayed, setRecentlyPlayed]  = useState<Track[]>(() => {
    try { return JSON.parse(localStorage.getItem('audiosphere_recent') ?? '[]'); }
    catch { return []; }
  });

  const { token, user, updatePreferences } = useAuth();
  const cloudIdMapRef = useRef<Map<string, string>>(new Map());
  const pendingCreateRef = useRef<Map<string, Promise<string | null>>>(new Map());

  // Fetch all tracks from API (includes user's personal uploads when logged in)
  useEffect(() => {
    const headers: Record<string, string> = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;
    fetch(apiUrl('/api/tracks'), { headers })
      .then(res => {
        if (!res.ok) throw new Error('API request failed');
        return res.json();
      })
      .then(data => setAllTracks(data))
      .catch(() => setAllTracks(mockTracks));
  }, [token]);

  // Fetch live Audius trending catalog
  useEffect(() => {
    fetch(apiUrl('/api/audius/trending?limit=12'))
      .then(res => (res.ok ? res.json() : []))
      .then(data => {
        if (Array.isArray(data)) setAudiusTracks(data);
      })
      .catch(() => {});
  }, []);

  // Cloud sync user's liked songs and playlists when logged in
  useEffect(() => {
    if (!token) {
      setLikedTrackItems(loadLikedItems());
      setUserPlaylists(loadPlaylists());
      return;
    }
    fetch(apiUrl('/api/library'), { headers: { Authorization: `Bearer ${token}` } })
      .then(res => (res.ok ? res.json() : null))
      .then(data => {
        if (!data) return;
        if (Array.isArray(data.likedTracks)) {
          setLikedTrackItems(data.likedTracks);
        }
        if (Array.isArray(data.playlists)) {
          setUserPlaylists(data.playlists);
        }
      })
      .catch(() => {});
  }, [token]);

  const addUploadedTrack = useCallback((track: Track) => {
    setAllTracks(prev => [track, ...prev]);
  }, []);

  // ── Audio refs ────────────────────────────────────────────────────────────
  const audioRef      = useRef<HTMLAudioElement | null>(null);
  const audioCtxRef   = useRef<AudioContext | null>(null);
  const sourceNodeRef = useRef<MediaElementAudioSourceNode | null>(null);
  const bassRef       = useRef<BiquadFilterNode | null>(null);
  const midRef        = useRef<BiquadFilterNode | null>(null);
  const trebleRef     = useRef<BiquadFilterNode | null>(null);
  const analyserRef   = useRef<AnalyserNode | null>(null);
  const repeatModeRef = useRef<RepeatMode>(repeatMode);
  useEffect(() => { repeatModeRef.current = repeatMode; }, [repeatMode]);

  // ── Bootstrap audio element once ─────────────────────────────────────────
  useEffect(() => {
    const audio = new Audio();
    audio.crossOrigin = 'anonymous';
    audio.preload = 'auto';
    audioRef.current = audio;

    // Progress tracking
    const onTimeUpdate = () => {
      if (!audio.duration || isNaN(audio.duration)) return;
      _setProgress((audio.currentTime / audio.duration) * 100);
    };

    // Auto-advance
    const onEnded = () => {
      setIsPlaying(false);
      // repeat-one: restart
      if (repeatModeRef.current === 'one') {
        audio.currentTime = 0;
        audio.play().then(() => setIsPlaying(true)).catch(() => {});
        return;
      }
      // advance queue using snapshot
      setQueue(prevQueue => {
        setCurrentTrack(prevTrack => {
          if (!prevTrack) return prevTrack;
          const idx = prevQueue.findIndex(t => t.id === prevTrack.id);
          const hasNext = idx < prevQueue.length - 1;
          const next = hasNext ? prevQueue[idx + 1] : repeatModeRef.current === 'all' ? prevQueue[0] : null;
          if (next) {
            audio.src = apiUrl(next.audioUrl);
            audio.play().then(() => setIsPlaying(true)).catch(() => {});
            _setProgress(0);
            return next;
          }
          return prevTrack;
        });
        return prevQueue;
      });
    };

    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('ended',      onEnded);

    return () => {
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('ended',      onEnded);
      audio.pause();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Set up Web Audio API chain on first play ──────────────────────────────
  const ensureAudioContext = useCallback(() => {
    if (audioCtxRef.current || !audioRef.current) return;

    const ctx = new AudioContext();
    audioCtxRef.current = ctx;

    // Source
    const source = ctx.createMediaElementSource(audioRef.current);
    sourceNodeRef.current = source;

    // 3-band EQ
    const bass   = ctx.createBiquadFilter(); bass.type   = 'lowshelf';  bass.frequency.value   = 100;
    const mid    = ctx.createBiquadFilter(); mid.type    = 'peaking';   mid.frequency.value    = 1000; mid.Q.value = 1;
    const treble = ctx.createBiquadFilter(); treble.type = 'highshelf'; treble.frequency.value = 10000;
    bassRef.current   = bass;
    midRef.current    = mid;
    trebleRef.current = treble;

    // Analyser for visualizer
    const analyser      = ctx.createAnalyser();
    analyser.fftSize    = 256;
    analyserRef.current = analyser;
    setAnalyserNode(analyser);

    // Chain: source → bass → mid → treble → analyser → destination
    source.connect(bass);
    bass.connect(mid);
    mid.connect(treble);
    treble.connect(analyser);
    analyser.connect(ctx.destination);
  }, []);

  // ── Apply EQ preset ──────────────────────────────────────────────────────
  const applyEqGains = useCallback((preset: string) => {
    const gains = EQ_GAINS[preset] ?? EQ_GAINS['Normal'];
    if (bassRef.current)   bassRef.current.gain.value   = gains[0];
    if (midRef.current)    midRef.current.gain.value    = gains[1];
    if (trebleRef.current) trebleRef.current.gain.value = gains[2];
  }, []);

  // ── Volume sync ──────────────────────────────────────────────────────────
  const setVolume = useCallback((v: number) => {
    const clamped = Math.min(100, Math.max(0, v));
    _setVolume(clamped);
    if (audioRef.current) audioRef.current.volume = clamped / 100;
  }, []);

  const saveLocalPref = useCallback((patch: Record<string, unknown>) => {
    try {
      const prev = JSON.parse(localStorage.getItem('audiosphere_prefs') ?? '{}');
      localStorage.setItem('audiosphere_prefs', JSON.stringify({ ...prev, ...patch }));
    } catch {}
  }, []);

  // Sync player preferences from cloud user profile on login/session restore
  useEffect(() => {
    const prefs = user?.preferences;
    if (!prefs) return;
    _setPlaybackSpeed(prefs.playbackSpeed);
    if (audioRef.current) audioRef.current.playbackRate = prefs.playbackSpeed;
    _setEqPreset(prefs.eqPreset);
    applyEqGains(prefs.eqPreset);
    _setCrossfadeDuration(prefs.crossfadeDuration);
    saveLocalPref(prefs as unknown as Record<string, unknown>);
  }, [user?.id, user?.preferences?.eqPreset, user?.preferences?.playbackSpeed, user?.preferences?.crossfadeDuration, applyEqGains, saveLocalPref]);

  // ── Speed sync ───────────────────────────────────────────────────────────
  const setPlaybackSpeed = useCallback((speed: number) => {
    _setPlaybackSpeed(speed);
    if (audioRef.current) audioRef.current.playbackRate = speed;
    saveLocalPref({ playbackSpeed: speed });
    if (token) updatePreferences({ playbackSpeed: speed });
  }, [token, updatePreferences, saveLocalPref]);

  // ── EQ preset change ─────────────────────────────────────────────────────
  const setEqPreset = useCallback((preset: string) => {
    _setEqPreset(preset);
    applyEqGains(preset);
    saveLocalPref({ eqPreset: preset });
    if (token) updatePreferences({ eqPreset: preset });
  }, [applyEqGains, token, updatePreferences, saveLocalPref]);

  // ── Crossfade duration change ────────────────────────────────────────────
  const setCrossfadeDuration = useCallback((sec: number) => {
    _setCrossfadeDuration(sec);
    saveLocalPref({ crossfadeDuration: sec });
    if (token) updatePreferences({ crossfadeDuration: sec });
  }, [token, updatePreferences, saveLocalPref]);

  // ── Play a track ─────────────────────────────────────────────────────────
  const playTrack = useCallback((track: Track, newQueue?: Track[]) => {
    const audio = audioRef.current;
    if (!audio) return;

    ensureAudioContext();

    // Resume suspended AudioContext (browser policy)
    if (audioCtxRef.current?.state === 'suspended') {
      audioCtxRef.current.resume();
    }

    setCurrentTrack(track);
    _setProgress(0);
    if (newQueue) setQueue(newQueue);

    audio.src = apiUrl(track.audioUrl);
    audio.playbackRate = playbackSpeed;
    audio.volume       = volume / 100;
    audio.play()
      .then(() => {
        setIsPlaying(true);
        applyEqGains(eqPreset);
        // Update recently played (newest first, no duplicates, max 20)
        setRecentlyPlayed(prev => {
          const filtered = prev.filter(t => t.id !== track.id);
          const next = [track, ...filtered].slice(0, 20);
          localStorage.setItem('audiosphere_recent', JSON.stringify(next));
          return next;
        });
        // Log play history (fire-and-forget)
        const token = localStorage.getItem('audiosphere_token');
        const headers: Record<string, string> = { 'Content-Type': 'application/json' };
        if (token) headers['Authorization'] = `Bearer ${token}`;
        fetch(apiUrl('/api/history'), {
          method: 'POST',
          headers,
          body: JSON.stringify({ trackId: track.id, title: track.title, artist: track.artist }),
        }).catch(() => {}); // silent — never block playback
      })
      .catch(err => console.warn('Playback error:', err));
  }, [ensureAudioContext, playbackSpeed, volume, eqPreset, applyEqGains]);

  const crossfadeAndPlay = useCallback((nextT: Track, q: Track[]) => {
    const audio = audioRef.current;
    if (!audio || crossfadeDuration === 0) {
      playTrack(nextT, q);
      return;
    }
    
    const steps = 20;
    const stepMs = (crossfadeDuration * 1000) / steps;
    const startVol = audio.volume;
    let step = 0;
    
    const fadeOut = setInterval(() => {
      step++;
      audio.volume = Math.max(0, startVol * (1 - step / steps));
      if (step >= steps) {
        clearInterval(fadeOut);
        // Now play next track with fade in
        playTrack(nextT, q);
        audio.volume = 0;
        let stepIn = 0;
        const fadeIn = setInterval(() => {
          stepIn++;
          audio.volume = Math.min(startVol, startVol * (stepIn / steps));
          if (stepIn >= steps) clearInterval(fadeIn);
        }, stepMs);
      }
    }, stepMs);
  }, [crossfadeDuration, playTrack]);

  // ── Toggle play/pause ────────────────────────────────────────────────────
  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (audioCtxRef.current?.state === 'suspended') {
      audioCtxRef.current.resume();
    }

    if (audio.paused) {
      audio.play().then(() => setIsPlaying(true)).catch(() => {});
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  }, []);

  // ── Seek ────────────────────────────────────────────────────────────────
  const setProgress = useCallback((p: number) => {
    const clamped = Math.min(100, Math.max(0, p));
    _setProgress(clamped);
    const audio = audioRef.current;
    if (audio && audio.duration && !isNaN(audio.duration)) {
      audio.currentTime = (clamped / 100) * audio.duration;
    }
  }, []);

  // ── Navigation ──────────────────────────────────────────────────────────
  const toggleShuffle = useCallback(() => setIsShuffled(prev => !prev), []);
  const cycleRepeat   = useCallback(() =>
    setRepeatMode(prev => prev === 'none' ? 'all' : prev === 'all' ? 'one' : 'none'), []);

  const nextTrack = useCallback(() => {
    if (!currentTrack || queue.length === 0) return;
    const idx  = queue.findIndex(t => t.id === currentTrack.id);
    const next = isShuffled
      ? queue[Math.floor(Math.random() * queue.length)]
      : idx < queue.length - 1
        ? queue[idx + 1]
        : repeatMode === 'all' ? queue[0] : null;
    if (next) crossfadeAndPlay(next, queue);
  }, [currentTrack, queue, isShuffled, repeatMode, crossfadeAndPlay]);

  const prevTrack = useCallback(() => {
    const audio = audioRef.current;
    if (!currentTrack || queue.length === 0) return;
    // If >3 s elapsed, restart current track
    if (audio && audio.currentTime > 3) {
      audio.currentTime = 0;
      _setProgress(0);
      return;
    }
    const idx = queue.findIndex(t => t.id === currentTrack.id);
    if (idx > 0) playTrack(queue[idx - 1], queue);
  }, [currentTrack, queue, playTrack]);
  const { success, info } = useToast();

  // ── Liked songs ──────────────────────────────────────────────────────────
  const toggleLike = useCallback((trackId: string) => {
    const pool = [
      ...allTracks,
      ...audiusTracks,
      ...likedTrackItems,
      ...mockTracks,
      ...(currentTrack ? [currentTrack] : []),
    ];
    const track = pool.find(t => t.id === trackId);
    const title = track?.title || 'Song';

    setLikedTrackItems(prev => {
      const exists = prev.some(t => t.id === trackId);
      let next: Track[];
      if (exists) {
        next = prev.filter(t => t.id !== trackId);
        info(`Removed "${title}" from Liked Songs`);
      } else {
        const entry: Track = track ?? {
          id: trackId,
          title,
          artist: 'Unknown Artist',
          album: 'Unknown Album',
          duration: '3:00',
          durationSecs: 180,
          coverGradient: 'linear-gradient(135deg, #1f1c2c, #928dab)',
          genre: 'General',
          audioUrl: '',
        };
        next = [entry, ...prev];
        success(`Added "${title}" to Liked Songs`);
      }
      if (!token) saveLikedItems(next);
      return next;
    });

    if (token && track?.audioUrl) {
      fetch(apiUrl('/api/library/likes/toggle'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ track }),
      }).catch(() => {});
    }
  }, [allTracks, audiusTracks, likedTrackItems, currentTrack, token, info, success]);

  const isLiked = useCallback((trackId: string) => likedSongs.has(trackId), [likedSongs]);

  const resolveCloudPlaylistId = useCallback(async (playlistId: string): Promise<string> => {
    if (cloudIdMapRef.current.has(playlistId)) {
      return cloudIdMapRef.current.get(playlistId)!;
    }
    const pending = pendingCreateRef.current.get(playlistId);
    if (pending) {
      const resolved = await pending;
      if (resolved) return resolved;
    }
    return playlistId;
  }, []);

  const createPlaylist = useCallback((name: string): UserPlaylist => {
    const plName = name.trim() || 'My Playlist';
    const clientId = `up_${Date.now()}`;
    const pl: UserPlaylist = {
      id:          clientId,
      name:        plName,
      description: '',
      trackIds:    [],
      tracks:      [],
      createdAt:   Date.now(),
    };
    setUserPlaylists(prev => {
      const next = [pl, ...prev];
      if (!token) savePlaylists(next);
      return next;
    });
    success(`Playlist "${plName}" created`);

    if (token) {
      const createPromise = fetch(apiUrl('/api/library/playlists'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name: plName }),
      })
        .then(r => (r.ok ? r.json() : null))
        .then(serverPl => {
          if (serverPl?.id) {
            cloudIdMapRef.current.set(clientId, serverPl.id);
            return serverPl.id as string;
          }
          return null;
        })
        .catch(() => null);
      pendingCreateRef.current.set(clientId, createPromise);
    }

    return pl;
  }, [token, success]);

  const addTrackToPlaylist = useCallback((playlistId: string, track: Track) => {
    let added = false;
    setUserPlaylists(prev => {
      const next = prev.map(pl => {
        if (pl.id === playlistId) {
          if (pl.trackIds.includes(track.id)) {
            info(`"${track.title}" is already in "${pl.name}"`);
            return pl;
          }
          added = true;
          success(`Added "${track.title}" to "${pl.name}"`);
          return {
            ...pl,
            trackIds: [...pl.trackIds, track.id],
            tracks: [...(pl.tracks ?? []), track],
          };
        }
        return pl;
      });
      if (!token) savePlaylists(next);
      return next;
    });

    if (token) {
      resolveCloudPlaylistId(playlistId).then(targetId => {
        if (!added && targetId.startsWith('up_')) return;
        fetch(apiUrl(`/api/library/playlists/${targetId}`), {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ addTrack: track }),
        }).catch(() => {});
      });
    }
  }, [token, resolveCloudPlaylistId, success, info]);

  const removeTrackFromPlaylist = useCallback((playlistId: string, trackId: string) => {
    const pool = [...allTracks, ...audiusTracks, ...likedTrackItems, ...mockTracks];
    const track = pool.find(t => t.id === trackId);
    const title = track?.title || 'Song';
    setUserPlaylists(prev => {
      const targetPl = prev.find(p => p.id === playlistId);
      const next = prev.map(pl =>
        pl.id === playlistId
          ? {
              ...pl,
              trackIds: pl.trackIds.filter(id => id !== trackId),
              tracks: (pl.tracks ?? []).filter(t => t.id !== trackId),
            }
          : pl
      );
      if (!token) savePlaylists(next);
      if (targetPl) {
        info(`Removed "${title}" from "${targetPl.name}"`);
      }
      return next;
    });

    if (token) {
      resolveCloudPlaylistId(playlistId).then(targetId => {
        fetch(apiUrl(`/api/library/playlists/${targetId}`), {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ removeTrackId: trackId }),
        }).catch(() => {});
      });
    }
  }, [allTracks, audiusTracks, likedTrackItems, token, resolveCloudPlaylistId, info]);

  const deletePlaylist = useCallback((playlistId: string) => {
    setUserPlaylists(prev => {
      const targetPl = prev.find(p => p.id === playlistId);
      const next = prev.filter(pl => pl.id !== playlistId);
      if (!token) savePlaylists(next);
      if (targetPl) {
        info(`Deleted playlist "${targetPl.name}"`);
      }
      return next;
    });

    if (token) {
      resolveCloudPlaylistId(playlistId).then(targetId => {
        fetch(apiUrl(`/api/library/playlists/${targetId}`), {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        }).catch(() => {});
      });
    }
  }, [token, resolveCloudPlaylistId, info]);

  const renamePlaylist = useCallback((playlistId: string, name: string) => {
    const newName = name.trim();
    if (!newName) return;
    setUserPlaylists(prev => {
      const next = prev.map(pl =>
        pl.id === playlistId ? { ...pl, name: newName } : pl
      );
      if (!token) savePlaylists(next);
      success(`Renamed playlist to "${newName}"`);
      return next;
    });

    if (token) {
      resolveCloudPlaylistId(playlistId).then(targetId => {
        fetch(apiUrl(`/api/library/playlists/${targetId}`), {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ name: newName }),
        }).catch(() => {});
      });
    }
  }, [token, resolveCloudPlaylistId, success]);

  const togglePlaylistPublic = useCallback((playlistId: string) => {
    let nextPublic = false;
    setUserPlaylists(prev => {
      const next = prev.map(pl => {
        if (pl.id !== playlistId) return pl;
        nextPublic = !pl.isPublic;
        return { ...pl, isPublic: nextPublic };
      });
      if (!token) savePlaylists(next);
      success(nextPublic ? 'Playlist is now public & shareable' : 'Playlist set to private');
      return next;
    });

    if (token) {
      resolveCloudPlaylistId(playlistId).then(targetId => {
        fetch(apiUrl(`/api/library/playlists/${targetId}`), {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ isPublic: nextPublic }),
        }).catch(() => {});
      });
    }
  }, [token, resolveCloudPlaylistId, success]);

  const getPlaylistTracks = useCallback((playlistId: string): Track[] => {
    const pl = userPlaylists.find(p => p.id === playlistId);
    if (!pl) return [];
    const pool = [...allTracks, ...audiusTracks, ...likedTrackItems, ...mockTracks];
    const embedded = pl.tracks ?? [];
    return pl.trackIds
      .map(id => embedded.find(t => t.id === id) || pool.find(t => t.id === id))
      .filter(Boolean) as Track[];
  }, [userPlaylists, allTracks, audiusTracks, likedTrackItems]);


  // ─────────────────────────────────────────────────────────────────────────
  return (
    <PlayerContext.Provider value={{
      currentTrack, queue, isPlaying, progress, volume, isShuffled, repeatMode,
      showNowPlaying, likedSongs, likedTrackItems, playbackSpeed, eqPreset,
      userPlaylists, analyserNode, allTracks, audiusTracks, crossfadeDuration, recentlyPlayed,
      playTrack, togglePlay, setProgress, setVolume, setShowNowPlaying,
      toggleShuffle, cycleRepeat, nextTrack, prevTrack, toggleLike, isLiked,
      setPlaybackSpeed, setEqPreset, setCrossfadeDuration,
      createPlaylist, addTrackToPlaylist, removeTrackFromPlaylist,
      deletePlaylist, renamePlaylist, togglePlaylistPublic, getPlaylistTracks,
      reorderQueue, removeFromQueue, addUploadedTrack
    }}>
      {children}
    </PlayerContext.Provider>
  );
};

export const usePlayer = (): PlayerContextType => {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error('usePlayer must be used within PlayerProvider');
  return ctx;
};

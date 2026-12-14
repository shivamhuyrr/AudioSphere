import { useState } from 'react';
import {
  ChevronDown, Heart, Play, Pause, SkipBack, SkipForward,
  Shuffle, Repeat, Repeat1, ListMusic, Share2, Volume2, VolumeX, Volume1, X, AlignLeft, Disc3
} from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';
import Visualizer from './Visualizer';
import { mockLyrics } from '../data/mockLyrics';
import EmptyState from './EmptyState';

const SPEED_OPTIONS = [0.5, 0.75, 1, 1.25, 1.5, 2];
const EQ_PRESETS    = ['Normal', 'Bass Boost', 'Treble', 'Vocal', 'Classical', 'Rock', 'Electronic'];

const NowPlayingOverlay: React.FC = () => {
  const {
    currentTrack, isPlaying, progress, volume, queue,
    isShuffled, repeatMode, playbackSpeed, eqPreset,
    togglePlay, setProgress, setVolume, setShowNowPlaying,
    toggleShuffle, cycleRepeat, nextTrack, prevTrack,
    toggleLike, isLiked, setPlaybackSpeed, setEqPreset, playTrack,
    crossfadeDuration, setCrossfadeDuration,
    reorderQueue, removeFromQueue
  } = usePlayer();

  const [activePanel, setActivePanel] = useState<'queue' | 'lyrics' | null>(null);
  const [vinylMode, setVinylMode] = useState(false);
  const [dragOver, setDragOver] = useState<number | null>(null);
  const [dragging, setDragging] = useState<number | null>(null);
  const [isClosing, setIsClosing] = useState(false);

  if (!currentTrack) return null;

  const liked = isLiked(currentTrack.id);

  const formatTime = (percent: number, totalSecs: number) => {
    const elapsed = Math.round((percent / 100) * totalSecs);
    const mins = Math.floor(elapsed / 60);
    const secs = elapsed % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(() => {
      setIsClosing(false);
      setShowNowPlaying(false);
    }, 280);
  };

  const handleShare = async () => {
    const text = `🎵 Listening to ${currentTrack.title} by ${currentTrack.artist} on AudioSphere`;
    if (navigator.share) {
      await navigator.share({ title: currentTrack.title, text }).catch(() => {});
    } else {
      await navigator.clipboard.writeText(text).catch(() => {});
    }
  };

  const getVolumeIcon = () => {
    if (volume === 0) return <VolumeX size={20} className="text-dark-muted" />;
    if (volume < 50)  return <Volume1 size={20} className="text-dark-muted" />;
    return <Volume2 size={20} className="text-dark-muted" />;
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col bg-dark-base select-none ${
        isClosing ? 'animate-slide-down' : 'animate-slide-up'
      }`}
    >
      {/* Ambient background bleed */}
      <div
        className={`absolute -top-20 left-1/2 -translate-x-1/2 w-[720px] h-[460px] rounded-full blur-[140px] pointer-events-none transition-opacity duration-700 ${
          isPlaying ? 'opacity-30' : 'opacity-15'
        }`}
        style={{ background: currentTrack.coverGradient }}
      />
      <div
        className="absolute bottom-0 right-0 w-[420px] h-[320px] rounded-full opacity-15 blur-[130px] pointer-events-none"
        style={{ background: 'linear-gradient(135deg, #10b981, #7c3aed)' }}
      />

      <div className="relative flex flex-col h-full overflow-y-auto">

        {/* ── Top Bar ── */}
        <div className="flex items-center justify-between px-6 py-4 shrink-0 border-b border-white/[0.03]">
          <button
            onClick={handleClose}
            className="text-dark-muted hover:text-white transition-colors p-1"
            aria-label="Minimize full screen player"
          >
            <ChevronDown size={28} />
          </button>

          <div className="text-center">
            <span className="text-[10px] font-bold text-dark-muted uppercase tracking-widest">
              Now Playing
            </span>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => setVinylMode(v => !v)}
              className={`p-1 transition-colors ${vinylMode ? 'text-brand-green' : 'text-dark-muted hover:text-white'}`}
              aria-label="Toggle vinyl mode"
              title="Toggle Vinyl / Cover view"
            >
              <Disc3 size={22} />
            </button>
            <button
              onClick={() => setActivePanel(activePanel === 'lyrics' ? null : 'lyrics')}
              className={`p-1 transition-colors ${activePanel === 'lyrics' ? 'text-brand-green' : 'text-dark-muted hover:text-white'}`}
              aria-label="Toggle lyrics"
            >
              <AlignLeft size={22} />
            </button>
            <button
              onClick={() => setActivePanel(activePanel === 'queue' ? null : 'queue')}
              className={`p-1 transition-colors ${activePanel === 'queue' ? 'text-brand-green' : 'text-dark-muted hover:text-white'}`}
              aria-label="Toggle playlist queue"
            >
              <ListMusic size={22} />
            </button>
          </div>
        </div>

        {/* ── Main Layout ── */}
        <div className="flex-1 flex flex-col md:flex-row max-w-5xl mx-auto w-full px-6 py-8 gap-8 items-stretch justify-center">

          {/* LEFT: Cover + Playback */}
          <div className="flex-1 flex flex-col justify-center max-w-[420px] mx-auto w-full">

            {/* Cover / Vinyl Disc */}
            <div className="flex justify-center mb-6 shrink-0">
              {vinylMode ? (
                <div className="relative w-72 h-72 md:w-80 md:h-80 flex items-center justify-center">
                  {/* Outer glowing halo */}
                  <div
                    className={`absolute inset-2 rounded-full blur-2xl transition-opacity duration-500 ${
                      isPlaying ? 'opacity-45' : 'opacity-15'
                    }`}
                    style={{ background: currentTrack.coverGradient }}
                  />
                  {/* Spinning vinyl record */}
                  <div
                    className={`relative w-full h-full rounded-full bg-[#0b0b0e] border border-white/10 shadow-2xl flex items-center justify-center animate-vinyl ${
                      isPlaying ? '' : 'vinyl-paused'
                    }`}
                    style={{
                      backgroundImage:
                        'repeating-radial-gradient(circle at center, rgba(255,255,255,0.03) 0px, rgba(255,255,255,0.03) 1px, transparent 2px, transparent 6px)',
                    }}
                  >
                    {/* Center artwork label */}
                    <div
                      className="w-32 h-32 md:w-36 md:h-36 rounded-full overflow-hidden border-4 border-[#15151a] shadow-lg relative"
                      style={{ background: currentTrack.coverGradient }}
                    >
                      {currentTrack.artworkUrl && (
                        <img
                          src={currentTrack.artworkUrl}
                          alt={currentTrack.title}
                          className="w-full h-full object-cover"
                          onError={e => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
                        />
                      )}
                    </div>
                    {/* Center spindle */}
                    <div className="absolute w-4 h-4 rounded-full bg-dark-base border border-white/25 shadow-inner" />
                  </div>
                </div>
              ) : (
                <div
                  className="w-72 h-72 md:w-80 md:h-80 rounded-2xl shadow-card-glow border border-white/[0.08] overflow-hidden relative"
                  style={{ background: currentTrack.coverGradient }}
                >
                  {currentTrack.artworkUrl && (
                    <img
                      src={currentTrack.artworkUrl}
                      alt={currentTrack.title}
                      className="w-full h-full object-cover"
                      onError={e => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
                    />
                  )}
                </div>
              )}
            </div>

            {/* Live Visualizer */}
            <div className="mb-5 h-14 flex items-end px-1">
              <Visualizer height={56} barCount={40} className="opacity-80" />
            </div>

            {/* Title & Like */}
            <div className="flex items-start justify-between mb-5">
              <div className="min-w-0 flex-1 pr-4">
                <h2 className="text-xl font-black text-white truncate leading-tight">
                  {currentTrack.title}
                </h2>
                <p className="text-dark-muted text-xs font-semibold mt-1.5 truncate">
                  {currentTrack.artist} · {currentTrack.album}
                </p>
              </div>

              <button
                onClick={() => toggleLike(currentTrack.id)}
                className={`transition-all duration-200 hover:scale-110 shrink-0 ${
                  liked ? 'text-brand-green' : 'text-dark-muted hover:text-white'
                }`}
                aria-label={liked ? 'Unlike track' : 'Like track'}
              >
                <Heart size={22} fill={liked ? 'currentColor' : 'none'} />
              </button>
            </div>

            {/* Seeker */}
            <div className="mb-5">
              <div className="relative w-full h-1.5 rounded-full bg-dark-hover slider-container group">
                <div
                  className="h-full rounded-full bg-white group-hover:bg-brand-green transition-colors"
                  style={{ width: `${progress}%` }}
                />
                <input
                  type="range" min={0} max={100} value={progress}
                  onChange={e => setProgress(Number(e.target.value))}
                  className="absolute inset-0 opacity-0 cursor-pointer w-full"
                  aria-label="Seek track timeline"
                />
              </div>
              <div className="flex justify-between text-[10px] font-bold text-dark-muted mt-2">
                <span>{formatTime(progress, currentTrack.durationSecs)}</span>
                <span>{currentTrack.duration}</span>
              </div>
            </div>

            {/* Controls */}
            <div className="flex items-center justify-between mb-5 shrink-0">
              <button
                onClick={toggleShuffle}
                className={`transition-all hover:scale-110 ${isShuffled ? 'text-brand-green' : 'text-dark-muted hover:text-white'}`}
                aria-label="Shuffle playback"
              >
                <Shuffle size={20} />
              </button>

              <button onClick={prevTrack} className="text-white hover:text-dark-muted transition-colors" aria-label="Previous song">
                <SkipBack size={26} fill="currentColor" />
              </button>

              <button
                onClick={togglePlay}
                className="w-16 h-16 bg-white text-black rounded-full flex items-center justify-center hover:scale-105 active:scale-95 shadow-card-glow"
                aria-label={isPlaying ? 'Pause song' : 'Play song'}
              >
                {isPlaying ? (
                  <Pause size={24} fill="currentColor" color="currentColor" />
                ) : (
                  <Play size={24} fill="currentColor" color="currentColor" className="ml-1" />
                )}
              </button>

              <button onClick={nextTrack} className="text-white hover:text-dark-muted transition-colors" aria-label="Next song">
                <SkipForward size={26} fill="currentColor" />
              </button>

              <button
                onClick={cycleRepeat}
                className={`transition-all hover:scale-110 ${repeatMode !== 'none' ? 'text-brand-green' : 'text-dark-muted hover:text-white'}`}
                aria-label="Repeat mode toggle"
              >
                {repeatMode === 'one' ? <Repeat1 size={20} /> : <Repeat size={20} />}
              </button>
            </div>

            {/* Volume */}
            <div className="flex items-center gap-3">
              <button onClick={() => setVolume(volume === 0 ? 70 : 0)} aria-label="Toggle mute state">
                {getVolumeIcon()}
              </button>
              <div className="relative flex-1 h-1 rounded-full bg-dark-hover slider-container group">
                <div
                  className="h-full rounded-full bg-white group-hover:bg-brand-green transition-colors"
                  style={{ width: `${volume}%` }}
                />
                <input
                  type="range" min={0} max={100} value={volume}
                  onChange={e => setVolume(Number(e.target.value))}
                  className="absolute inset-0 opacity-0 cursor-pointer w-full"
                  aria-label="Volume slider"
                />
              </div>
            </div>

          </div>

          {/* RIGHT: EQ, Speed, Queue */}
          <div className="flex-1 flex flex-col justify-center max-w-[380px] mx-auto w-full md:border-l md:border-dark-border md:pl-8">

            {/* Playback Speed */}
            <div className="mb-7">
              <p className="text-[10px] font-bold text-dark-muted uppercase tracking-widest mb-3">
                Playback Speed
              </p>
              <div className="grid grid-cols-3 gap-2">
                {SPEED_OPTIONS.map(speed => (
                  <button
                    key={speed}
                    onClick={() => setPlaybackSpeed(speed)}
                    className={`py-2 rounded text-xs font-semibold border transition-all ${
                      playbackSpeed === speed
                        ? 'bg-white text-black border-white shadow-sm'
                        : 'bg-dark-card border-dark-border text-dark-muted hover:text-white hover:border-dark-subtle'
                    }`}
                  >
                    {speed === 1 ? '1.0× Normal' : `${speed}×`}
                  </button>
                ))}
              </div>
            </div>

            {/* EQ Presets */}
            <div className="mb-7">
              <p className="text-[10px] font-bold text-dark-muted uppercase tracking-widest mb-3">
                Equalizer Preset
              </p>
              <div className="grid grid-cols-2 gap-2">
                {EQ_PRESETS.map(preset => (
                  <button
                    key={preset}
                    onClick={() => setEqPreset(preset)}
                    className={`py-2 px-3 rounded text-xs font-semibold border text-left truncate transition-all ${
                      eqPreset === preset
                        ? 'bg-white text-black border-white shadow-sm'
                        : 'bg-dark-card border-dark-border text-dark-muted hover:text-white hover:border-dark-subtle'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            {/* Crossfade */}
            <div className="mb-7">
              <div className="flex items-center justify-between mb-3">
                <p className="text-[10px] font-bold text-dark-muted uppercase tracking-widest">Crossfade</p>
                <span className="text-xs font-bold text-white">{crossfadeDuration}s</span>
              </div>
              <div className="slider-container relative h-1 rounded-full bg-dark-hover group">
                <div
                  className="h-full rounded-full bg-brand-green"
                  style={{ width: `${(crossfadeDuration / 10) * 100}%` }}
                />
                <input
                  type="range" min={0} max={10} step={1} value={crossfadeDuration}
                  onChange={e => setCrossfadeDuration(Number(e.target.value))}
                  className="absolute inset-0 opacity-0 cursor-pointer w-full"
                  aria-label="Crossfade duration"
                />
              </div>
              <div className="flex justify-between text-[9px] text-dark-subtle mt-1">
                <span>Off</span><span>10s</span>
              </div>
            </div>

            {/* Queue / Lyrics panel */}
            {activePanel === 'queue' && (
              <div className="bg-dark-card border border-dark-border rounded-md p-4 animate-fade-in overflow-y-auto max-h-64">
                <h3 className="font-bold text-xs uppercase tracking-widest text-white mb-3 border-b border-dark-border pb-2">
                  Up Next · {queue.length} tracks
                </h3>
                {queue.length === 0 ? (
                  <EmptyState variant="queue" />
                ) : (
                  <div className="space-y-1">
                    {queue.map((t, idx) => {
                      const isCurrent = t.id === currentTrack.id;
                      return (
                        <div
                          key={t.id + idx}
                          draggable
                          onDragStart={() => setDragging(idx)}
                          onDragOver={e => { e.preventDefault(); setDragOver(idx); }}
                          onDrop={() => { if (dragging !== null) { reorderQueue(dragging, idx); setDragging(null); setDragOver(null); } }}
                          onDragEnd={() => { setDragging(null); setDragOver(null); }}
                          className={`flex items-center gap-3 p-2 rounded-lg cursor-grab transition-all group ${
                            dragOver === idx ? 'border-2 border-brand-green/40 bg-brand-green/5' : 'hover:bg-dark-hover'
                          } ${isCurrent ? 'bg-white/5' : ''}`}
                        >
                          <span className="text-[10px] text-dark-muted w-4 text-center shrink-0">{idx + 1}</span>
                          <div
                            className="w-8 h-8 rounded shrink-0 border border-white/[0.06] cursor-pointer"
                            style={{ background: t.coverGradient }}
                            onClick={() => playTrack(t, queue)}
                          />
                          <div className="flex-1 min-w-0 cursor-pointer" onClick={() => playTrack(t, queue)}>
                            <p className={`text-[11px] font-semibold truncate ${isCurrent ? 'text-brand-green' : 'text-white/80'}`}>
                              {t.title}
                            </p>
                            <p className="text-[10px] text-dark-muted truncate">{t.artist}</p>
                          </div>
                          <button
                            onClick={() => removeFromQueue(idx)}
                            className="opacity-0 group-hover:opacity-100 text-dark-muted hover:text-white transition-opacity p-1 shrink-0"
                            aria-label="Remove from queue"
                          >
                            <X size={14} />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
            
            {activePanel === 'lyrics' && (
              <div className="bg-dark-card border border-dark-border rounded-md p-4 animate-fade-in">
                <h3 className="font-bold text-xs uppercase tracking-widest text-white mb-3 border-b border-dark-border pb-2">
                  Lyrics
                </h3>
                <div className="h-64 overflow-y-auto px-2 space-y-2 text-center">
                  {(() => {
                    const lines = mockLyrics[currentTrack?.id ?? ''] ?? mockLyrics.default;
                    const activeLine = Math.floor((progress / 100) * lines.length);
                    return lines.map((line, i) => (
                      <p
                        key={i}
                        className={`text-sm leading-relaxed transition-all duration-500 ${
                          line === '' ? 'h-4' :
                          i === activeLine ? 'text-white font-bold scale-105' :
                          'text-dark-muted'
                        }`}
                      >
                        {line}
                      </p>
                    ));
                  })()}
                </div>
              </div>
            )}

            {/* Share */}
            <div className="flex items-center justify-center border-t border-dark-border pt-6 mt-auto">
              <button
                onClick={handleShare}
                className="flex items-center gap-2 text-dark-muted hover:text-white transition-colors text-xs font-bold uppercase tracking-wider"
                aria-label="Share song link"
              >
                <Share2 size={14} />
                <span>Share song link</span>
              </button>
            </div>

          </div>

        </div>
      </div>
    </div>
  );
};

export default NowPlayingOverlay;

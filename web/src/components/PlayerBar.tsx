import React from 'react';
import { Play, Pause, SkipBack, SkipForward, Repeat, Repeat1, Shuffle, Volume2, VolumeX, Volume1, Heart } from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';
import Visualizer from '../components/Visualizer';
import SleepTimer from './SleepTimer';

const PlayerBar: React.FC = () => {
  const {
    currentTrack, isPlaying, progress, volume,
    isShuffled, repeatMode,
    togglePlay, setProgress, setVolume, setShowNowPlaying,
    toggleShuffle, cycleRepeat, nextTrack, prevTrack,
    toggleLike, isLiked,
  } = usePlayer();

  const liked = currentTrack ? isLiked(currentTrack.id) : false;

  const formatTime = (percent: number, totalSecs: number) => {
    const elapsed = Math.round((percent / 100) * totalSecs);
    const mins = Math.floor(elapsed / 60);
    const secs = elapsed % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getVolumeIcon = () => {
    if (volume === 0) return <VolumeX size={18} className="text-dark-muted" />;
    if (volume < 50) return <Volume1 size={18} className="text-dark-muted hover:text-white transition-colors" />;
    return <Volume2 size={18} className="text-dark-muted hover:text-white transition-colors" />;
  };

  return (
    <footer className="h-[90px] glass-dock flex items-center justify-between px-6 z-20 select-none relative">
      {isPlaying && (
        <div className="pointer-events-none absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-brand-green/50 to-transparent" />
      )}
      
      {/* ── Left Side: Album Details & Like ── */}
      <div className="flex items-center gap-4 w-[30%] min-w-[200px]">
        {currentTrack ? (
          <>
            <button
              onClick={() => setShowNowPlaying(true)}
              className="relative group shrink-0"
              aria-label="Open full screen player"
            >
              <div
                className="w-14 h-14 rounded-md shadow-card-glow transition-transform group-hover:scale-105 overflow-hidden relative"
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
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity rounded-md flex items-center justify-center">
                <span className="text-white text-xs font-bold">EXPAND</span>
              </div>
            </button>

            {isPlaying && (
              <div className="w-12 opacity-60 shrink-0 mx-2">
                <Visualizer height={24} barCount={16} />
              </div>
            )}

            <div className="flex flex-col justify-center min-w-0">
              <button
                onClick={() => setShowNowPlaying(true)}
                className="text-white text-sm font-semibold hover:underline truncate text-left leading-tight"
              >
                {currentTrack.title}
              </button>
              <span className="text-dark-muted text-xs truncate mt-1">
                {currentTrack.artist}
              </span>
            </div>

            <button
              onClick={() => toggleLike(currentTrack.id)}
              className={`ml-2 shrink-0 transition-all duration-200 hover:scale-110 ${
                liked ? 'text-brand-green' : 'text-dark-muted hover:text-white'
              }`}
              aria-label={liked ? 'Remove from favorites' : 'Add to favorites'}
            >
              <Heart size={16} fill={liked ? 'currentColor' : 'none'} />
            </button>
          </>
        ) : (
          <div className="text-dark-subtle text-sm font-medium">No active track</div>
        )}
      </div>

      {/* ── Center: Controls & Playback Slider ── */}
      <div className="flex flex-col items-center w-[40%] max-w-[680px]">
        
        {/* Buttons */}
        <div className="flex items-center gap-5 mb-2.5">
          <button
            onClick={toggleShuffle}
            className={`transition-all hover:scale-110 ${
              isShuffled ? 'text-brand-green drop-shadow-brand-glow' : 'text-dark-muted hover:text-white'
            }`}
            aria-label="Shuffle"
          >
            <Shuffle size={16} />
          </button>

          <button
            onClick={prevTrack}
            className="text-dark-muted hover:text-white transition-all hover:scale-110"
            aria-label="Previous track"
          >
            <SkipBack size={18} fill="currentColor" />
          </button>

          <button
            onClick={togglePlay}
            className="w-9 h-9 rounded-full bg-white text-black flex items-center justify-center transition-all hover:scale-105 hover:shadow-brand-glow active:scale-95 shadow-md"
            aria-label={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? (
              <Pause size={14} fill="currentColor" color="currentColor" />
            ) : (
              <Play size={14} fill="currentColor" color="currentColor" className="ml-0.5" />
            )}
          </button>

          <button
            onClick={nextTrack}
            className="text-dark-muted hover:text-white transition-all hover:scale-110"
            aria-label="Next track"
          >
            <SkipForward size={18} fill="currentColor" />
          </button>

          <button
            onClick={cycleRepeat}
            className={`transition-all hover:scale-110 ${
              repeatMode !== 'none' ? 'text-brand-green' : 'text-dark-muted hover:text-white'
            }`}
            aria-label="Repeat mode"
          >
            {repeatMode === 'one' ? <Repeat1 size={16} /> : <Repeat size={16} />}
          </button>
        </div>

        {/* Progress Slider (Spotify-Like Custom Range) */}
        <div className="w-full flex items-center gap-3 text-xs text-dark-muted">
          <span className="w-9 text-right font-medium tabular-nums">
            {currentTrack ? formatTime(progress, currentTrack.durationSecs) : '0:00'}
          </span>

          <div 
            className="relative flex-1 h-1.5 rounded-full bg-dark-hover slider-container group"
            title={currentTrack ? formatTime(progress, currentTrack.durationSecs) : '0:00'}
          >
            <div
              className="h-full rounded-full bg-white group-hover:bg-brand-green transition-colors"
              style={{ width: `${progress}%` }}
            />
            <input
              type="range"
              min={0}
              max={100}
              value={progress}
              onChange={e => setProgress(Number(e.target.value))}
              className="absolute inset-0 opacity-0 cursor-pointer w-full"
              aria-label="Playback seeker"
            />
          </div>

          <span className="w-9 font-medium tabular-nums">
            {currentTrack?.duration ?? '0:00'}
          </span>
        </div>
      </div>

      {/* ── Right Side: Extra Settings & Volume ── */}
      <div className="flex items-center justify-end gap-3 w-[30%] min-w-[200px]">
        <SleepTimer />
        <button
          onClick={() => setVolume(volume === 0 ? 70 : 0)}
          aria-label={volume === 0 ? 'Unmute volume' : 'Mute volume'}
        >
          {getVolumeIcon()}
        </button>

        <div className="relative w-24 h-1.5 rounded-full bg-dark-hover slider-container group">
          <div
            className="h-full rounded-full bg-white group-hover:bg-brand-green transition-colors"
            style={{ width: `${volume}%` }}
          />
          <input
            type="range"
            min={0}
            max={100}
            value={volume}
            onChange={e => setVolume(Number(e.target.value))}
            className="absolute inset-0 opacity-0 cursor-pointer w-full"
            aria-label="Volume controller"
          />
        </div>
      </div>
    </footer>
  );
};

export default PlayerBar;

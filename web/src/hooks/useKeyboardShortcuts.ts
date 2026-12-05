import { useEffect } from 'react';
import { usePlayer } from '../context/PlayerContext';

/**
 * Global keyboard shortcuts for AudioSphere:
 *   Space       — play / pause
 *   Shift+→     — next track
 *   Shift+←     — previous track
 *   M           — toggle mute
 *   L           — like / unlike current track
 *   S           — toggle shuffle
 *   R           — cycle repeat mode
 *   Shift+↑     — volume +10
 *   Shift+↓     — volume -10
 *   F           — open / close Now Playing overlay
 *   ?           — show keyboard shortcut cheatsheet
 */
export const useKeyboardShortcuts = (onShowCheatsheet?: () => void) => {
  const {
    currentTrack, isPlaying, volume,
    togglePlay, nextTrack, prevTrack,
    setVolume, toggleLike, isLiked,
    showNowPlaying, setShowNowPlaying,
    toggleShuffle, cycleRepeat,
  } = usePlayer();

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      // Don't intercept when typing in inputs / textareas / contenteditable
      const tag = (e.target as HTMLElement).tagName;
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) return;
      if ((e.target as HTMLElement).isContentEditable)    return;

      switch (e.key) {
        case ' ':
          e.preventDefault();
          if (currentTrack) togglePlay();
          break;

        case 'ArrowRight':
          if (e.shiftKey) { e.preventDefault(); nextTrack(); }
          break;

        case 'ArrowLeft':
          if (e.shiftKey) { e.preventDefault(); prevTrack(); }
          break;

        case 'm':
        case 'M':
          setVolume(volume === 0 ? 70 : 0);
          break;

        case 'ArrowUp':
          if (e.shiftKey) { e.preventDefault(); setVolume(Math.min(100, volume + 10)); }
          break;

        case 'ArrowDown':
          if (e.shiftKey) { e.preventDefault(); setVolume(Math.max(0, volume - 10)); }
          break;

        case 'l':
        case 'L':
          if (currentTrack) toggleLike(currentTrack.id);
          break;

        case 's':
        case 'S':
          toggleShuffle();
          break;

        case 'r':
        case 'R':
          cycleRepeat();
          break;

        case 'f':
        case 'F':
          if (currentTrack) setShowNowPlaying(!showNowPlaying);
          break;

        case '?':
          e.preventDefault();
          onShowCheatsheet?.();
          break;
      }
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [
    currentTrack, isPlaying, volume, showNowPlaying,
    togglePlay, nextTrack, prevTrack, setVolume,
    toggleLike, isLiked, setShowNowPlaying,
    toggleShuffle, cycleRepeat, onShowCheatsheet,
  ]);
};

export default useKeyboardShortcuts;

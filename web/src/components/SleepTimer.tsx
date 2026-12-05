import { useState, useEffect } from 'react';
import { Timer, X } from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';

const OPTIONS = [
  { label: '5 min',  mins: 5  },
  { label: '10 min', mins: 10 },
  { label: '15 min', mins: 15 },
  { label: '30 min', mins: 30 },
  { label: '45 min', mins: 45 },
  { label: '60 min', mins: 60 },
];

const SleepTimer: React.FC = () => {
  const { togglePlay, isPlaying } = usePlayer();
  const [open,      setOpen]      = useState(false);
  const [endTime,   setEndTime]   = useState<number | null>(null);
  const [remaining, setRemaining] = useState<number>(0);

  // Tick countdown
  useEffect(() => {
    if (!endTime) return;
    const interval = setInterval(() => {
      const left = Math.max(0, endTime - Date.now());
      setRemaining(left);
      if (left === 0) {
        clearInterval(interval);
        setEndTime(null);
        if (isPlaying) togglePlay();
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [endTime, isPlaying, togglePlay]);

  const startTimer = (mins: number) => {
    setEndTime(Date.now() + mins * 60 * 1000);
    setRemaining(mins * 60 * 1000);
    setOpen(false);
  };

  const cancelTimer = () => {
    setEndTime(null);
    setRemaining(0);
  };

  const formatRemaining = (ms: number) => {
    const totalSecs = Math.ceil(ms / 1000);
    const m = Math.floor(totalSecs / 60);
    const s = totalSecs % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className={`flex items-center gap-1.5 text-xs font-semibold transition-colors ${
          endTime ? 'text-brand-green' : 'text-dark-muted hover:text-white'
        }`}
        aria-label="Sleep timer"
        title="Sleep timer"
      >
        <Timer size={16} />
        {endTime && <span className="tabular-nums">{formatRemaining(remaining)}</span>}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute bottom-full mb-3 right-0 w-52 bg-[#1c1c1f] border border-dark-border rounded-xl shadow-card-glow z-50 p-4 animate-scale-in">
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-bold text-white uppercase tracking-widest">Sleep Timer</p>
              <button onClick={() => setOpen(false)} className="text-dark-muted hover:text-white">
                <X size={14} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 mb-3">
              {OPTIONS.map(opt => (
                <button
                  key={opt.mins}
                  onClick={() => startTimer(opt.mins)}
                  className="py-2 text-xs font-semibold rounded-lg bg-dark-card border border-dark-border text-dark-muted hover:text-white hover:border-dark-subtle transition-all"
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {endTime && (
              <button
                onClick={cancelTimer}
                className="w-full py-2 text-xs font-bold text-red-400 hover:text-red-300 border border-red-400/30 rounded-lg transition-colors"
              >
                Cancel ({formatRemaining(remaining)})
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default SleepTimer;

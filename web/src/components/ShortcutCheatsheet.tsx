import { useEffect } from 'react';
import { X, Keyboard } from 'lucide-react';

interface ShortcutCheatsheetProps {
  onClose: () => void;
}

const SHORTCUTS = [
  { keys: ['Space'],         description: 'Play / Pause'          },
  { keys: ['Shift', '→'],   description: 'Next track'             },
  { keys: ['Shift', '←'],   description: 'Previous track'         },
  { keys: ['M'],             description: 'Mute / Unmute'          },
  { keys: ['L'],             description: 'Like / Unlike track'    },
  { keys: ['S'],             description: 'Toggle shuffle'         },
  { keys: ['R'],             description: 'Cycle repeat mode'      },
  { keys: ['F'],             description: 'Open Now Playing'       },
  { keys: ['↑'],             description: 'Volume up'              },
  { keys: ['↓'],             description: 'Volume down'            },
  { keys: ['Esc'],           description: 'Close overlay / dismiss'},
  { keys: ['?'],             description: 'Show this cheatsheet'   },
];

const ShortcutCheatsheet: React.FC<ShortcutCheatsheetProps> = ({ onClose }) => {
  // Close on Escape or ?
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === '?') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative w-full max-w-md bg-[#1c1c1f] border border-dark-border rounded-2xl shadow-2xl animate-scale-in overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-dark-border">
          <div className="flex items-center gap-2">
            <Keyboard size={16} className="text-brand-green" />
            <h2 className="text-sm font-bold text-white tracking-tight">Keyboard Shortcuts</h2>
          </div>
          <button
            onClick={onClose}
            className="text-dark-muted hover:text-white transition-colors"
            aria-label="Close"
          >
            <X size={16} />
          </button>
        </div>

        {/* Shortcut list */}
        <div className="px-6 py-4 space-y-1 max-h-[70vh] overflow-y-auto">
          {SHORTCUTS.map(({ keys, description }) => (
            <div
              key={description}
              className="flex items-center justify-between py-2 border-b border-dark-border/40 last:border-0"
            >
              <span className="text-xs text-dark-muted">{description}</span>
              <div className="flex items-center gap-1">
                {keys.map((key, i) => (
                  <span key={i} className="flex items-center gap-1">
                    <kbd className="px-2 py-0.5 text-[10px] font-bold text-white bg-dark-hover border border-dark-border rounded font-mono min-w-[28px] text-center">
                      {key}
                    </kbd>
                    {i < keys.length - 1 && (
                      <span className="text-[10px] text-dark-subtle">+</span>
                    )}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Footer hint */}
        <div className="px-6 py-3 border-t border-dark-border bg-dark-card/50">
          <p className="text-[10px] text-dark-subtle text-center">
            Press <kbd className="px-1 py-0.5 bg-dark-hover border border-dark-border rounded text-[10px] font-mono">?</kbd> or <kbd className="px-1 py-0.5 bg-dark-hover border border-dark-border rounded text-[10px] font-mono">Esc</kbd> to close
          </p>
        </div>
      </div>
    </div>
  );
};

export default ShortcutCheatsheet;

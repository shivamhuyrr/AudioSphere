import React, { createContext, useContext, useState, useCallback, useRef } from 'react';
import { CheckCircle, AlertCircle, Info, X } from 'lucide-react';

// ── Types ─────────────────────────────────────────────────────────────────────
type ToastType = 'success' | 'error' | 'info';

interface Toast {
  id:      string;
  message: string;
  type:    ToastType;
}

interface ToastContextType {
  toast:   (message: string, type?: ToastType) => void;
  success: (message: string) => void;
  error:   (message: string) => void;
  info:    (message: string) => void;
}

// ── Context ───────────────────────────────────────────────────────────────────
const ToastContext = createContext<ToastContextType | null>(null);

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
};

// ── Individual Toast ──────────────────────────────────────────────────────────
const icons: Record<ToastType, React.ReactNode> = {
  success: <CheckCircle size={15} className="text-brand-green shrink-0" />,
  error:   <AlertCircle size={15} className="text-red-400 shrink-0" />,
  info:    <Info        size={15} className="text-blue-400 shrink-0" />,
};

const bars: Record<ToastType, string> = {
  success: 'bg-brand-green',
  error:   'bg-red-400',
  info:    'bg-blue-400',
};

const ToastItem: React.FC<{ toast: Toast; onRemove: (id: string) => void }> = ({ toast, onRemove }) => (
  <div
    className="flex items-center gap-3 bg-[#1c1c1f] border border-white/10 rounded-lg px-4 py-3 shadow-2xl min-w-[260px] max-w-[360px] animate-scale-in relative overflow-hidden"
    role="alert"
  >
    {/* Accent bar */}
    <div className={`absolute left-0 top-0 bottom-0 w-0.5 ${bars[toast.type]}`} />

    {icons[toast.type]}

    <p className="text-white text-xs font-semibold flex-1 leading-snug">{toast.message}</p>

    <button
      onClick={() => onRemove(toast.id)}
      className="text-dark-muted hover:text-white transition-colors shrink-0"
      aria-label="Dismiss"
    >
      <X size={13} />
    </button>
  </div>
);

// ── Provider + Container ──────────────────────────────────────────────────────
export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const timers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  const remove = useCallback((id: string) => {
    clearTimeout(timers.current[id]);
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const add = useCallback((message: string, type: ToastType = 'info') => {
    const id = `toast_${Date.now()}_${Math.random()}`;
    setToasts(prev => [...prev.slice(-4), { id, message, type }]); // max 5 at once
    timers.current[id] = setTimeout(() => remove(id), 3500);
  }, [remove]);

  const ctx: ToastContextType = {
    toast:   add,
    success: (m) => add(m, 'success'),
    error:   (m) => add(m, 'error'),
    info:    (m) => add(m, 'info'),
  };

  return (
    <ToastContext.Provider value={ctx}>
      {children}
      {/* Toast container — bottom-right */}
      <div className="fixed bottom-28 right-4 z-[300] flex flex-col gap-2 items-end pointer-events-none">
        {toasts.map(t => (
          <div key={t.id} className="pointer-events-auto">
            <ToastItem toast={t} onRemove={remove} />
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export default ToastProvider;

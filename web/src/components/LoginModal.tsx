import { useState, useEffect } from 'react';
import { X, Music, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface LoginModalProps {
  onClose: () => void;
  initialMode?: 'login' | 'signup';
}

const LoginModal: React.FC<LoginModalProps> = ({ onClose, initialMode = 'login' }) => {
  const { login, register, isLoading } = useAuth();
  const [mode,     setMode]     = useState<'login' | 'signup'>(initialMode);
  const [name,     setName]     = useState('');
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [error,    setError]    = useState('');

  // Close on Escape key
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password.trim()) { setError('Please fill in all fields.'); return; }
    if (mode === 'signup' && !name.trim()) { setError('Please enter your name.'); return; }
    if (password.length < 6) { setError('Password must be at least 6 characters.'); return; }

    const result = mode === 'login'
      ? await login(email, password)
      : await register(name, email, password);

    if (!result.ok) {
      setError(result.error ?? 'Something went wrong');
      return;
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="bg-[#121215] border border-dark-border rounded-lg p-8 w-full max-w-[380px] shadow-card-glow animate-scale-in select-none relative"
        onClick={e => e.stopPropagation()}
      >
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-dark-muted hover:text-white transition-colors p-1 rounded-full hover:bg-dark-hover"
          aria-label="Close authentication panel"
        >
          <X size={18} />
        </button>

        {/* Brand Header */}
        <div className="flex items-center gap-2 mb-6">
          <div className="w-7 h-7 rounded-full bg-brand-green flex items-center justify-center shadow-brand-glow">
            <Music size={14} className="text-black" strokeWidth={2.5} />
          </div>
          <span className="text-sm font-black text-white tracking-wider">AudioSphere</span>
        </div>

        {/* Title */}
        <h2 className="text-xl font-black text-white mb-1.5">
          {mode === 'login' ? 'Welcome back' : 'Create account'}
        </h2>
        <p className="text-dark-muted text-xs mb-6">
          {mode === 'login' ? 'Sign in to access synced playlists.' : 'Track history and sync across devices.'}
        </p>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          
          {mode === 'signup' && (
            <div>
              <label className="block text-[10px] font-bold text-dark-muted uppercase tracking-wider mb-1.5">
                Profile Name
              </label>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="What should we call you?"
                className="w-full bg-dark-card border border-dark-border text-white text-xs placeholder:text-dark-subtle rounded px-3.5 py-2.5 focus:outline-none focus:border-dark-muted transition-colors"
              />
            </div>
          )}

          <div>
            <label className="block text-[10px] font-bold text-dark-muted uppercase tracking-wider mb-1.5">
              Email Address
            </label>
            <input
              id="auth-email"
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="name@domain.com"
              className="w-full bg-dark-card border border-dark-border text-white text-xs placeholder:text-dark-subtle rounded px-3.5 py-2.5 focus:outline-none focus:border-dark-muted transition-colors"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold text-dark-muted uppercase tracking-wider mb-1.5">
              Password
            </label>
            <input
              id="auth-password"
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-dark-card border border-dark-border text-white text-xs placeholder:text-dark-subtle rounded px-3.5 py-2.5 focus:outline-none focus:border-dark-muted transition-colors"
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 text-red-400 text-xs mt-2 bg-red-950/20 border border-red-500/10 p-2 rounded">
              <AlertCircle size={14} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <button
            id="auth-submit"
            type="submit"
            disabled={isLoading}
            className="w-full py-3 bg-brand-green text-black font-bold rounded-lg hover:bg-brand-green-hover transition-all text-sm disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <span className="w-4 h-4 border-2 border-black/40 border-t-black rounded-full animate-spin" />
            ) : null}
            {isLoading ? 'Please wait...' : (mode === 'login' ? 'Sign In' : 'Create Account')}
          </button>
        </form>

        {/* Separator line */}
        <div className="flex items-center gap-3 my-5">
          <div className="flex-1 border-t border-dark-border" />
          <span className="text-[10px] text-dark-subtle font-bold uppercase tracking-wider">or</span>
          <div className="flex-1 border-t border-dark-border" />
        </div>

        {/* Switch Auth mode */}
        <p className="text-center text-xs text-dark-muted">
          {mode === 'login' ? "Don't have an account?" : 'Already have an account?'}{' '}
          <button
            onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setError(''); }}
            className="text-white font-bold hover:underline transition-all"
          >
            {mode === 'login' ? 'Create one' : 'Sign in'}
          </button>
        </p>
        
      </div>
    </div>
  );
};

export default LoginModal;

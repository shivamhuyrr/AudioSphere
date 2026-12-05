import { useState, useEffect } from 'react';
import { Download, X } from 'lucide-react';

let deferredPrompt: any = null;

const PWAInstallBanner: React.FC = () => {
  const [canInstall, setCanInstall] = useState(false);
  const [dismissed, setDismissed] = useState(
    () => localStorage.getItem('pwa_dismissed') === 'true'
  );

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      deferredPrompt = e;
      setCanInstall(true);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  if (!canInstall || dismissed) return null;

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') setCanInstall(false);
    deferredPrompt = null;
  };

  const handleDismiss = () => {
    setDismissed(true);
    localStorage.setItem('pwa_dismissed', 'true');
  };

  return (
    <div className="flex items-center justify-between gap-4 px-6 py-2.5 bg-dark-elevated border-b border-dark-border text-xs">
      <div className="flex items-center gap-2 text-dark-muted">
        <Download size={14} className="text-brand-green shrink-0" />
        <span>Install <strong className="text-white">AudioSphere</strong> for the best experience</span>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <button
          onClick={handleInstall}
          className="px-3 py-1 bg-brand-green text-black text-xs font-bold rounded hover:bg-brand-green-hover transition-colors"
        >
          Install
        </button>
        <button onClick={handleDismiss} className="text-dark-subtle hover:text-white transition-colors">
          <X size={14} />
        </button>
      </div>
    </div>
  );
};

export default PWAInstallBanner;

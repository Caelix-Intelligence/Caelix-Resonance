import React, { useEffect, useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export const PWAInstallBanner: React.FC<{ isDarkTheme: boolean }> = ({ isDarkTheme }) => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    setIsInstalled(isStandalone);

    const userAgent = window.navigator.userAgent.toLowerCase();
    const isIOSDevice = /iphone|ipad|ipod/.test(userAgent);
    setIsIOS(isIOSDevice);

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstalled(true);
      setDeferredPrompt(null);
    }
  };

  if (isInstalled || dismissed) return null;

  return (
    <>
      <div
        id="pwa-install-banner"
        className={`fixed bottom-24 left-3 right-3 sm:left-auto sm:right-4 sm:bottom-4 z-40 max-w-md mx-auto p-3 rounded-2xl border flex items-center justify-between shadow-2xl transition-all duration-300 ${
          isDarkTheme ? 'bg-zinc-900/95 border-zinc-800 text-white' : 'bg-white/95 border-zinc-300 text-zinc-900'
        }`}
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-black border border-zinc-300 dark:border-zinc-700 flex items-center justify-center">
            <Smartphone className="w-4 h-4 text-zinc-100" />
          </div>
          <div>
            <span className="text-xs font-semibold block">Installeer als Android App</span>
            <span className="text-[10px] opacity-60 block">
              Volledig scherm, offline luisteren & Headset Quick Access
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {deferredPrompt ? (
            <button
              onClick={handleInstall}
              className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 font-semibold text-xs hover:bg-zinc-200 dark:hover:bg-zinc-800 dark:hover:bg-zinc-200 transition"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Installeer</span>
            </button>
          ) : isIOS ? (
            <button
              onClick={() => setShowIOSGuide(true)}
              className="px-2.5 py-1.5 rounded-xl border border-zinc-300 dark:border-zinc-700 text-xs font-medium"
            >
              iOS Handleiding
            </button>
          ) : (
            <button
              onClick={handleInstall}
              className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 font-semibold text-xs hover:bg-zinc-200 dark:hover:bg-zinc-800 dark:hover:bg-zinc-200 transition"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Installeer</span>
            </button>
          )}

          <button
            onClick={() => setDismissed(true)}
            className="p-1 rounded-lg opacity-50 hover:opacity-100 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {showIOSGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-5 text-zinc-950 dark:text-white shadow-2xl">
            <h4 className="font-bold text-sm">Installeer op iPhone / iPad</h4>
            <p className="text-xs opacity-75 mt-2 leading-relaxed">
              1. Tik onderaan in Safari op de <strong>Deel-knop</strong> (vierkantje met pijltje omhoog).<br />
              2. Scroll naar beneden en tik op <strong>Zet op beginscherm</strong>.<br />
              3. Open Caelix Resonance direct vanaf je thuisscherm als standalone app.
            </p>
            <button
              onClick={() => setShowIOSGuide(false)}
              className="mt-4 w-full py-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 text-xs font-bold"
            >
              Begrepen
            </button>
          </div>
        </div>
      )}
    </>
  );
};

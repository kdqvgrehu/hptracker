import { useEffect, useState } from 'react';
import { PlusSquare, Share, X } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

interface PWAInstallButtonProps {
  buttonClassName: string;
}

export function PWAInstallButton({ buttonClassName }: PWAInstallButtonProps) {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  useEffect(() => {
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    setIsInstalled(isStandalone);

    const ua = window.navigator.userAgent.toLowerCase();
    const isIOSDevice = /iphone|ipad|ipod/.test(ua);
    setIsIOS(isIOSDevice);

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      setShowIOSGuide(false);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  if (isInstalled) {
    return null;
  }

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setIsInstalled(true);
        setDeferredPrompt(null);
      }
      return;
    }
    setShowIOSGuide(true);
  };

  if (!deferredPrompt && !isIOS) {
    return null;
  }

  return (
    <>
      <button
        type="button"
        onClick={handleInstallClick}
        aria-label="Instalar en pantalla de inicio"
        title="Instalar en pantalla de inicio"
        className={`tap-press w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${buttonClassName}`}
      >
        <PlusSquare className="w-3.5 h-3.5" />
      </button>

      {showIOSGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 px-5"
          role="dialog"
          aria-modal="true"
          aria-label="Instalar en pantalla de inicio"
          onClick={() => setShowIOSGuide(false)}
        >
          <div
            className="w-full max-w-[340px] rounded-3xl bg-[#1e2127] text-[#f5f3ef] p-5 shadow-[0_24px_60px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.12)] space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-base font-semibold tracking-tight">
                  Instalar en tu iPhone
                </h2>
                <p className="text-xs text-[#b7beca] mt-0.5">
                  Funciona sin internet y guarda todo en tu dispositivo.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                aria-label="Cerrar"
                className="neu-dark-btn tap-press w-8 h-8 rounded-full flex items-center justify-center shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <ol className="space-y-2.5 text-xs text-[#e5e7ec]">
              <li className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center shrink-0 text-[11px] font-semibold">
                  1
                </span>
                <span className="flex items-center gap-1.5 flex-wrap">
                  Toca <strong className="inline-flex items-center gap-1">Compartir <Share className="w-3.5 h-3.5 text-[#6ed4f2]" /></strong> en Safari.
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center shrink-0 text-[11px] font-semibold">
                  2
                </span>
                <span>
                  Elige <strong>Agregar a pantalla de inicio</strong>.
                </span>
              </li>
            </ol>

            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="btn-pearl tap-press w-full py-2.5 rounded-2xl text-xs font-semibold"
            >
              Entendido
            </button>
          </div>
        </div>
      )}
    </>
  );
}

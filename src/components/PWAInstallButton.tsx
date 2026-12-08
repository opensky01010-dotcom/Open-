import React, { useState } from 'react';
import { Language } from '../types';
import { getTranslations } from '../data/translations';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { Download } from 'lucide-react';

interface PWAInstallButtonProps {
  language: Language;
  onFallbackOpen?: () => void;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  language,
  onFallbackOpen,
}) => {
  const t = getTranslations(language);
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        onClick={install}
        className="flex items-center space-x-1 bg-teal-500 hover:bg-teal-400 text-slate-950 px-2.5 py-0.5 rounded font-bold transition shadow-sm"
        title={t.installAppBtn}
      >
        <Download className="w-3 h-3" />
        <span>{t.installAppBtn}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          onClick={() => setShowIOSGuide(true)}
          className="flex items-center space-x-1 bg-teal-600 hover:bg-teal-700 text-white px-2.5 py-0.5 rounded font-bold transition"
        >
          <Download className="w-3 h-3" />
          <span>{t.installAppBtn} (iOS)</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 whitespace-normal">
            <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl text-slate-800">
              <h3 className="text-base font-black text-slate-900">Install Live Job on iPhone / iPad</h3>
              <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                1. Tap the <strong>Share</strong> button in Safari toolbar.<br />
                2. Scroll down and tap <strong>Add to Home Screen</strong>.
              </p>
              <button
                onClick={() => setShowIOSGuide(false)}
                className="mt-4 w-full rounded-xl bg-emerald-700 py-2 text-xs font-bold text-white hover:bg-emerald-800"
              >
                OK
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  if (onFallbackOpen) {
    return (
      <button
        onClick={onFallbackOpen}
        className="flex items-center space-x-1 hover:text-white bg-teal-600 hover:bg-teal-700 text-white px-2.5 py-0.5 rounded font-bold transition"
        title="Install Android App / APK Setup"
      >
        <Download className="w-3 h-3" />
        <span>{t.apkDownloadBtn}</span>
      </button>
    );
  }

  return null;
};

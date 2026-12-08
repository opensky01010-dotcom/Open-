import React, { useState } from 'react';
import { Language } from '../types';
import { getTranslations } from '../data/translations';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { X, Smartphone, Download, CheckCircle, ShieldCheck, Cloud, Check } from 'lucide-react';

interface ApkDownloadModalProps {
  language: Language;
  onClose: () => void;
}

export const ApkDownloadModal: React.FC<ApkDownloadModalProps> = ({ language, onClose }) => {
  const t = getTranslations(language);
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [installSuccess, setInstallSuccess] = useState(false);
  const [showManualHint, setShowManualHint] = useState(false);
  const isHindi = language === 'hi';

  const handleInstallClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (accepted) {
        setInstallSuccess(true);
      }
    } else {
      setShowManualHint(true);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden border border-slate-200 flex flex-col max-h-[90vh]">
        <div className="bg-gradient-to-r from-emerald-700 to-teal-800 p-5 text-white flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-white/20 rounded-xl">
              <Smartphone className="w-6 h-6 text-emerald-300" />
            </div>
            <div>
              <h3 className="font-black text-base">
                {isHindi ? '📱 Live Job Android App (APK / PWA)' : `📱 ${t.appName} — Android Install & APK`}
              </h3>
              <p className="text-xs text-emerald-100">
                {isHindi
                  ? 'बिना कंप्यूटर के केवल मोबाइल से मुफ्त Android APK व ऐप इंस्टॉल'
                  : '100% Free — Build Cloud APK or Install directly from Mobile'}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-white/20 rounded-full transition">
            <X className="w-5 h-5 text-white" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4 text-xs sm:text-sm text-slate-700">
          {/* Status Box */}
          <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-2xl flex items-start space-x-3">
            <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
            <div className="space-y-1">
              <strong className="text-emerald-900 font-bold block">
                {isInstalled || installSuccess
                  ? (isHindi ? 'ऐप पहले से इंस्टॉल / सक्रिय है!' : 'App is Installed in Standalone Mode!')
                  : (isHindi ? 'Cloud APK Workflow और PWA पूरी तरह तैयार है!' : 'Cloud APK Workflow & PWA Ready!')}
              </strong>
              <p className="text-xs text-emerald-800">
                {isHindi
                  ? 'प्रोजेक्ट में Capacitor Android और GitHub Actions Cloud Build (.github/workflows/build-android-apk.yml) पहले से जोड़ा गया है।'
                  : 'Capacitor Android and GitHub Actions Cloud Build (.github/workflows/build-android-apk.yml) are ready.'}
              </p>
            </div>
          </div>

          {/* Method 1: Instant Install on Mobile */}
          <div className="space-y-2.5">
            <h4 className="font-black text-slate-900 text-sm flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              {isHindi ? 'तरीका 1: मोबाइल में तुरंत इंस्टॉल करें (बिना APK के - मुफ्त)' : 'Method 1: Instant Mobile Install (Free PWA)'}
            </h4>

            {isIOS ? (
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-xs space-y-1">
                <p className="font-bold text-slate-900">iPhone / iPad Safari:</p>
                <p>1. Tap <strong>Share</strong> icon in Safari.</p>
                <p>2. Tap <strong>Add to Home Screen</strong>.</p>
              </div>
            ) : (
              <div className="flex items-start space-x-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
                <span className="w-6 h-6 rounded-full bg-emerald-700 text-white font-bold flex items-center justify-center text-xs flex-shrink-0">1</span>
                <div className="text-xs">
                  <strong className="block text-slate-900">
                    {isHindi ? 'Chrome से 1-क्लिक में इंस्टॉल करें' : 'Install in 1 click via Chrome'}
                  </strong>
                  <span className="text-slate-500">
                    {isHindi
                      ? 'ब्राउज़र के ऊपर दाईं ओर ⋮ मेनू → "Install app" या "Add to Home screen" चुनें।'
                      : 'Or open Chrome menu (⋮) → "Install app" / "Add to Home screen".'}
                  </span>
                </div>
              </div>
            )}

            {showManualHint && !isInstallable && !isInstalled && (
              <div className="bg-amber-50 border border-amber-200 p-3 rounded-xl text-xs text-amber-900">
                {isHindi
                  ? 'ब्राउज़र के ऊपर दाईं ओर ⋮ मेनू खोलें और "Add to Home screen" या "Install App" पर टैप करें।'
                  : 'Open your browser menu (⋮) in the top-right corner and select "Install App" or "Add to Home screen".'}
              </div>
            )}

            {!isInstalled && !installSuccess && (
              <button
                onClick={handleInstallClick}
                className="w-full py-3 bg-emerald-700 hover:bg-emerald-800 text-white rounded-2xl font-black text-xs sm:text-sm shadow-lg transition flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" />
                <span>
                  {isInstallable
                    ? (isHindi ? '1-क्लिक में ऐप इंस्टॉल करें' : 'Install App in 1 Click')
                    : (isHindi ? 'मोबाइल में ऐप इंस्टॉल निर्देश देखें' : t.installAppBtn)}
                </span>
              </button>
            )}

            {(isInstalled || installSuccess) && (
              <div className="w-full py-2.5 bg-emerald-100 text-emerald-900 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5">
                <Check className="w-4 h-4 text-emerald-700" />
                <span>{isHindi ? 'मोबाइल ऐप इंस्टॉल हो चुका है' : 'Installed as Mobile App'}</span>
              </div>
            )}
          </div>

          {/* Method 2: Free Mobile-Only Cloud Build via GitHub Actions */}
          <div className="bg-slate-900 text-slate-100 p-4 rounded-2xl space-y-2.5 border border-slate-700">
            <h4 className="font-black text-xs sm:text-sm flex items-center gap-1.5 text-emerald-400">
              <Cloud className="w-4 h-4" />
              {isHindi
                ? 'तरीका 2: केवल मोबाइल से मुफ्त Cloud APK बनाएँ (GitHub Actions)'
                : 'Method 2: Free Mobile-Only Cloud APK (GitHub Actions)'}
            </h4>
            <ol className="list-decimal list-inside space-y-1.5 text-[11px] text-slate-300 leading-relaxed">
              {isHindi ? (
                <>
                  <li>अपने प्रोजेक्ट को डाउनलोड करके <strong>GitHub</strong> पर एक मुफ्त Repository में अपलोड करें (फ़ोन के Chrome ब्राउज़र से)।</li>
                  <li>प्रोजेक्ट में मौजूद <strong>.github/workflows/build-android-apk.yml</strong> फ़ाइल क्लाउड में अपने आप APK बनाना शुरू कर देगी।</li>
                  <li>GitHub में <strong>Actions</strong> टैब खोलें और हरा टिक (✓) आने पर <strong>LiveJob-Android-APK</strong> डाउनलोड करके मोबाइल में Install करें।</li>
                </>
              ) : (
                <>
                  <li>Upload this project to a free <strong>GitHub</strong> repository from your mobile browser.</li>
                  <li>The included <strong>.github/workflows/build-android-apk.yml</strong> automatically runs Capacitor Android build in the cloud.</li>
                  <li>Open the <strong>Actions</strong> tab on GitHub and download <strong>LiveJob-Android-APK</strong> (.apk) directly to your phone.</li>
                </>
              )}
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
};

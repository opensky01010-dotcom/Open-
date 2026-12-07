import React from 'react';
import { UserRole, Language } from '../types';
import { TRANSLATIONS } from '../data/mockData';
import { Globe, ShieldCheck, Smartphone, MessageSquareWarning, Megaphone, HelpCircle, Download } from 'lucide-react';

interface HeaderProps {
  currentRole: UserRole;
  setRole: (role: UserRole) => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  onOpenFirebaseGuide: () => void;
  phoneFrameMode: boolean;
  setPhoneFrameMode: (val: boolean) => void;
  onOpenGrievance: () => void;
  onOpenFeedback: () => void;
  onOpenAdModal: () => void;
  onOpenApkModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentRole,
  setRole,
  language,
  setLanguage,
  onOpenFirebaseGuide,
  phoneFrameMode,
  setPhoneFrameMode,
  onOpenGrievance,
  onOpenFeedback,
  onOpenAdModal,
  onOpenApkModal,
}) => {
  const t = TRANSLATIONS[language];

  return (
    <header className="bg-emerald-700 text-white shadow-md sticky top-0 z-40">
      {/* Top Status Bar (Android Style) */}
      <div className="bg-emerald-900 px-3 py-1 text-[11px] flex justify-between items-center text-emerald-200 overflow-x-auto whitespace-nowrap gap-4">
        <div className="flex items-center space-x-2">
          <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span>Live GPS • {t.firebaseStatus}</span>
        </div>
        <div className="flex items-center space-x-3">
          <button 
            onClick={onOpenApkModal}
            className="flex items-center space-x-1 hover:text-white bg-teal-600 hover:bg-teal-700 text-white px-2.5 py-0.5 rounded font-bold"
            title="Download Android APK"
          >
            <Download className="w-3 h-3" />
            <span>{language === 'hi' ? '📥 APK डाउनलोड' : '📥 Get APK'}</span>
          </button>
          <button 
            onClick={onOpenGrievance}
            className="flex items-center space-x-1 hover:text-white bg-red-700/80 hover:bg-red-700 text-white px-2 py-0.5 rounded font-medium"
            title="Grievance / Complaint Chat"
          >
            <MessageSquareWarning className="w-3 h-3" />
            <span>{language === 'hi' ? '💬 शिकायत चैट' : '💬 Grievance'}</span>
          </button>
          <button 
            onClick={onOpenFeedback}
            className="flex items-center space-x-1 hover:text-white bg-emerald-800 hover:bg-emerald-900 px-2 py-0.5 rounded"
            title="App Feedback & Suggestions"
          >
            <HelpCircle className="w-3 h-3" />
            <span>{language === 'hi' ? '💡 ऐप सुझाव' : '💡 Feedback'}</span>
          </button>
          <button 
            onClick={onOpenAdModal}
            className="flex items-center space-x-1 hover:text-white bg-amber-600 hover:bg-amber-700 text-white px-2 py-0.5 rounded font-medium"
            title="Run Ad / Boost Profile"
          >
            <Megaphone className="w-3 h-3" />
            <span>{language === 'hi' ? '📢 विज्ञापन चलाएं' : '📢 Run Ad'}</span>
          </button>
          <button 
            onClick={() => setPhoneFrameMode(!phoneFrameMode)}
            className="flex items-center space-x-1 hover:text-white bg-emerald-800 px-2 py-0.5 rounded"
            title="Toggle Android Phone Frame"
          >
            <Smartphone className="w-3 h-3" />
            <span>{phoneFrameMode ? 'Full View' : 'Phone Frame'}</span>
          </button>
          <button 
            onClick={onOpenFirebaseGuide}
            className="hover:text-white underline"
          >
            {language === 'hi' ? 'कोटलिन गाइड' : 'Kotlin Guide'}
          </button>
        </div>
      </div>

      {/* App Bar */}
      <div className="px-4 py-3 flex flex-col sm:flex-row justify-between items-center gap-3">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-white overflow-hidden shadow-inner flex items-center justify-center border border-emerald-600">
            <img src="/assets/aistudio/IMG_20261206_101250_6fdc4b21.jpg" alt="Live Job Logo" className="w-full h-full object-cover" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-lg font-bold tracking-tight">{t.appName}</h1>
              <span className="bg-emerald-800 text-emerald-100 text-[10px] px-2 py-0.5 rounded-full font-medium flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-emerald-300" /> Verified
              </span>
            </div>
            <p className="text-xs text-emerald-100">{t.subtitle}</p>
          </div>
        </div>

        {/* Controls: Role switcher & Language Selector */}
        <div className="flex items-center space-x-2 w-full sm:w-auto justify-end flex-wrap gap-2">
          {/* Language Selector Dropdown */}
          <div className="relative flex items-center bg-emerald-800 rounded-lg border border-emerald-600 px-2 py-1">
            <Globe className="w-3.5 h-3.5 text-emerald-300 mr-1.5" />
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as Language)}
              className="bg-transparent text-white text-xs font-semibold focus:outline-none cursor-pointer"
            >
              <option value="hi" className="bg-emerald-900 text-white">🇮🇳 हिंदी (Hindi)</option>
              <option value="en" className="bg-emerald-900 text-white">🇬🇧 English</option>
              <option value="pa" className="bg-emerald-900 text-white">🇮🇳 ਪੰਜਾਬੀ (Punjabi)</option>
              <option value="bn" className="bg-emerald-900 text-white">🇮🇳 বাংলা (Bengali)</option>
              <option value="ta" className="bg-emerald-900 text-white">🇮🇳 தமிழ் (Tamil)</option>
              <option value="te" className="bg-emerald-900 text-white">🇮🇳 తెలుగు (Telugu)</option>
              <option value="mr" className="bg-emerald-900 text-white">🇮🇳 मराठी (Marathi)</option>
              <option value="gu" className="bg-emerald-900 text-white">🇮🇳 ગુજરાતી (Gujarati)</option>
              <option value="ml" className="bg-emerald-900 text-white">🇮 മലയാളം (Malayalam)</option>
              <option value="kn" className="bg-emerald-900 text-white">🇮🇳 ಕನ್ನಡ (Kannada)</option>
              <option value="or" className="bg-emerald-900 text-white">🇮🇳 ଓଡ଼ିଆ (Odia)</option>
              <option value="es" className="bg-emerald-900 text-white">🇪🇸 Español (Spanish)</option>
              <option value="fr" className="bg-emerald-900 text-white">🇫🇷 Français (French)</option>
              <option value="ar" className="bg-emerald-900 text-white">🇸🇦 العربية (Arabic)</option>
            </select>
          </div>

          {/* Role Switcher */}
          <div className="relative">
            <select
              value={currentRole}
              onChange={(e) => setRole(e.target.value as UserRole)}
              className="bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold px-3 py-1.5 rounded-lg border border-emerald-600 focus:outline-none cursor-pointer"
            >
              <option value="worker">👷 Worker (कामगार)</option>
              <option value="homeowner">🏡 Homeowner (मकान मालिक)</option>
              <option value="contractor">🔨 Contractor (ठेकेदार)</option>
              <option value="company">🏢 Company (कंपनी)</option>
              <option value="admin">🛡️ Admin (एडमिन)</option>
            </select>
          </div>
        </div>
      </div>
    </header>
  );
};

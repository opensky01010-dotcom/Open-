import React, { useState } from 'react';
import { UserRole, Language, AppNotification } from '../types';
import { LANGUAGE_REGISTRY } from '../data/languages';
import { getTranslations } from '../data/translations';
import { PWAInstallButton } from './PWAInstallButton';
import {
  Globe,
  ShieldCheck,
  Smartphone,
  MessageSquareWarning,
  Megaphone,
  HelpCircle,
  Download,
  Bell,
  X,
} from 'lucide-react';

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
  notifications?: AppNotification[];
  onMarkAllRead?: () => void;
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
  notifications = [],
  onMarkAllRead,
}) => {
  const t = getTranslations(language);
  const [showNotifs, setShowNotifs] = useState(false);

  const scheduledIndian = LANGUAGE_REGISTRY.filter((l) => l.isScheduledIndian);
  const international = LANGUAGE_REGISTRY.filter((l) => !l.isScheduledIndian);
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <header className="bg-emerald-700 text-white shadow-md sticky top-0 z-40">
      {/* Top Status Bar (Android Style) */}
      <div className="bg-emerald-900 px-3 py-1 text-[11px] flex justify-between items-center text-emerald-200 overflow-x-auto whitespace-nowrap gap-4">
        <div className="flex items-center space-x-2">
          <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span>Live GPS • {t.firebaseStatus}</span>
        </div>
        <div className="flex items-center space-x-2.5">
          <PWAInstallButton language={language} />
          <button
            onClick={onOpenApkModal}
            className="flex items-center space-x-1 hover:text-white bg-teal-600 hover:bg-teal-700 text-white px-2.5 py-0.5 rounded font-bold"
            title="Download Android APK / Install"
          >
            <Download className="w-3 h-3" />
            <span>📥 {t.apkDownloadBtn}</span>
          </button>
          <button
            onClick={onOpenGrievance}
            className="flex items-center space-x-1 hover:text-white bg-red-700/80 hover:bg-red-700 text-white px-2 py-0.5 rounded font-medium"
            title={t.grievanceChat}
          >
            <MessageSquareWarning className="w-3 h-3" />
            <span>💬 {t.grievanceShort}</span>
          </button>
          <button
            onClick={onOpenFeedback}
            className="flex items-center space-x-1 hover:text-white bg-emerald-800 hover:bg-emerald-900 px-2 py-0.5 rounded"
            title={t.appFeedback}
          >
            <HelpCircle className="w-3 h-3" />
            <span>💡 {t.feedbackShort}</span>
          </button>
          <button
            onClick={onOpenAdModal}
            className="flex items-center space-x-1 hover:text-white bg-amber-600 hover:bg-amber-700 text-white px-2 py-0.5 rounded font-medium"
            title={t.runAd}
          >
            <Megaphone className="w-3 h-3" />
            <span>📢 {t.runAdShort}</span>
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
            {t.kotlinGuideShort}
          </button>
        </div>
      </div>

      {/* App Bar */}
      <div className="px-4 py-3 flex flex-col sm:flex-row justify-between items-center gap-3">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-white overflow-hidden shadow-inner flex items-center justify-center border border-emerald-600">
            <img
              src="/assets/aistudio/IMG_20261206_101250_6fdc4b21.jpg"
              alt="Live Job Logo"
              className="w-full h-full object-cover"
            />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-lg font-bold tracking-tight">{t.appName}</h1>
              <span className="bg-emerald-800 text-emerald-100 text-[10px] px-2 py-0.5 rounded-full font-medium flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-emerald-300" /> {t.verifiedBadge}
              </span>
            </div>
            <p className="text-xs text-emerald-100">{t.subtitle}</p>
          </div>
        </div>

        {/* Controls: Notifications, 22+ Language Selector & Role Switcher */}
        <div className="flex items-center space-x-2 w-full sm:w-auto justify-end flex-wrap gap-2 relative">
          {/* Notifications Bell */}
          <button
            onClick={() => {
              const next = !showNotifs;
              setShowNotifs(next);
              if (next && onMarkAllRead) onMarkAllRead();
            }}
            className="relative p-1.5 bg-emerald-800 hover:bg-emerald-900 rounded-lg border border-emerald-600 transition"
            title={t.notificationsTitle}
          >
            <Bell className="w-4 h-4 text-emerald-200" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotifs && (
            <div className="absolute right-0 top-11 w-80 max-w-[92vw] bg-white text-slate-900 rounded-2xl shadow-2xl border border-slate-200 z-50 overflow-hidden">
              <div className="bg-emerald-800 text-white px-4 py-2.5 flex justify-between items-center">
                <span className="font-bold text-xs">{t.notificationsTitle}</span>
                <button onClick={() => setShowNotifs(false)} className="p-0.5 hover:bg-emerald-700 rounded">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="max-h-64 overflow-y-auto divide-y divide-slate-100">
                {notifications.length === 0 ? (
                  <p className="p-4 text-xs text-slate-500 text-center">{t.notifJobPosted}</p>
                ) : (
                  notifications.map((n) => (
                    <div key={n.id} className="p-3 text-xs space-y-0.5 hover:bg-slate-50">
                      <div className="font-bold text-emerald-800">
                        {n.type === 'applied'
                          ? t.notifApplied
                          : n.type === 'job_posted'
                          ? t.notifJobPosted
                          : n.type === 'language'
                          ? t.notifLangChanged
                          : t.notificationsTitle}
                      </div>
                      <p className="text-slate-600">{n.detailText}</p>
                      <span className="text-[10px] text-slate-400 block">{n.createdAt}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* 22 Scheduled Indian Languages + Global Language Selector */}
          <div className="relative flex items-center bg-emerald-800 rounded-lg border border-emerald-600 px-2 py-1">
            <Globe className="w-3.5 h-3.5 text-emerald-300 mr-1.5 flex-shrink-0" />
            <select
              aria-label={t.language}
              value={language}
              onChange={(e) => setLanguage(e.target.value as Language)}
              className="bg-transparent text-white text-xs font-semibold focus:outline-none cursor-pointer max-w-[175px]"
            >
              <optgroup label="🇮🇳 22 Scheduled Indian Languages" className="bg-emerald-950 text-emerald-200">
                {scheduledIndian.map((lang) => (
                  <option key={lang.code} value={lang.code} className="bg-emerald-900 text-white">
                    {lang.flag} {lang.nativeName} ({lang.englishName})
                  </option>
                ))}
              </optgroup>
              <optgroup label="🌐 English & International" className="bg-emerald-950 text-emerald-200">
                {international.map((lang) => (
                  <option key={lang.code} value={lang.code} className="bg-emerald-900 text-white">
                    {lang.flag} {lang.nativeName} ({lang.englishName})
                  </option>
                ))}
              </optgroup>
            </select>
          </div>

          {/* Role Switcher */}
          <div className="relative">
            <select
              aria-label={t.switchRole}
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

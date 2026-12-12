import React, { useState } from 'react';
import { Language } from '../types';
import { getTranslations } from '../data/translations';
import { Share2, Copy, Check, Smartphone, MessageCircle, Send, MessageSquare } from 'lucide-react';

interface ShareAppModalProps {
  language: Language;
  onClose: () => void;
}

export const ShareAppModal: React.FC<ShareAppModalProps> = ({ language, onClose }) => {
  const t = getTranslations(language);
  const [copied, setCopied] = useState(false);
  const isHindi = language === 'hi';

  const appName = "Live Job (लाइव जॉब)";
  const appUrl = window.location.origin + window.location.pathname;
  const shareTitle = isHindi ? "🌾 Live Job - दैनिक वेतन, रोजगार व कार्यशाला ऐप" : "🌾 Live Job - Daily Wages, Jobs & Workshops";
  const shareText = isHindi
    ? `नमस्ते! भारत का नंबर 1 लाइव जॉब और रोजगार मैप ऐप "Live Job" डाउनलोड करें। इस ऐप पर तुरंत दैनिक वेतन वाली नौकरियां, कृषि कार्य, और सत्यापित वर्कशॉप खोजें।\n\nऑफिशियल लिंक:\n${appUrl}`
    : `Hello! Check out "Live Job" - India's 1st Live Job & Recruitment Map App. Find daily wage jobs, farm work & verified workshops instantly.\n\nOfficial Link:\n${appUrl}`;

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: shareTitle,
          text: shareText,
          url: appUrl,
        });
        return;
      } catch (err) {
        // User cancelled or share failed, fallback to copy/links
      }
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(appUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  const handleWhatsApp = () => {
    const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(shareTitle + "\n\n" + shareText)}`;
    window.open(url, '_blank');
  };

  const handleTelegram = () => {
    const url = `https://t.me/share/url?url=${encodeURIComponent(appUrl)}&text=${encodeURIComponent(shareTitle)}`;
    window.open(url, '_blank');
  };

  const handleSms = () => {
    const url = `sms:?body=${encodeURIComponent(shareText)}`;
    window.open(url, '_blank');
  };

  return (
    <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden border border-slate-200 flex flex-col max-h-[90vh]">
        <div className="bg-gradient-to-r from-emerald-700 to-teal-800 p-5 text-white flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-white/20 rounded-xl">
              <Share2 className="w-6 h-6 text-emerald-300" />
            </div>
            <div>
              <h3 className="font-black text-base">
                {isHindi ? '🔗 Live Job ऐप शेयर करें' : '🔗 Share Live Job App'}
              </h3>
              <p className="text-xs text-emerald-100">
                {isHindi ? 'दोस्तों, परिवार और साथियों के साथ साझा करें' : 'Share with friends, family & workers'}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-white/20 rounded-full transition">
            <span className="text-white font-bold">✕</span>
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4 text-xs sm:text-sm text-slate-700">
          {/* App Preview Card */}
          <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-2xl flex items-center space-x-3">
            <div className="w-12 h-12 bg-white rounded-2xl shadow flex items-center justify-center border border-emerald-600 flex-shrink-0 overflow-hidden">
              <img
                src="/assets/aistudio/IMG_20261206_101250_6fdc4b21.jpg"
                alt="Live Job Logo"
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <h4 className="font-black text-emerald-900 text-sm">{appName}</h4>
              <p className="text-xs text-emerald-700">
                {isHindi ? '22+ भारतीय भाषाओं में लाइव रोजगार व वर्कशॉप मैप' : 'Live Jobs & Workshops in 22+ Indian Languages'}
              </p>
            </div>
          </div>

          {/* Native Share Button (Android Supported) */}
          {typeof navigator !== 'undefined' && navigator.share && (
            <button
              onClick={handleNativeShare}
              className="w-full py-3.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-2xl font-black text-xs sm:text-sm shadow-lg transition flex items-center justify-center gap-2"
            >
              <Share2 className="w-4 h-4" />
              <span>{isHindi ? '📲 एंड्रॉइड शेयर शीट (WhatsApp, Telegram आदि)' : '📲 Open Native Share Sheet'}</span>
            </button>
          )}

          {/* Quick Share Options */}
          <div className="grid grid-cols-3 gap-2.5">
            <button
              onClick={handleWhatsApp}
              className="py-3 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 rounded-2xl font-bold text-xs flex flex-col items-center justify-center gap-1.5 border border-emerald-200 transition"
            >
              <MessageCircle className="w-5 h-5 text-emerald-600" />
              <span>WhatsApp</span>
            </button>
            <button
              onClick={handleTelegram}
              className="py-3 bg-sky-50 hover:bg-sky-100 text-sky-900 rounded-2xl font-bold text-xs flex flex-col items-center justify-center gap-1.5 border border-sky-200 transition"
            >
              <Send className="w-5 h-5 text-sky-600" />
              <span>Telegram</span>
            </button>
            <button
              onClick={handleSms}
              className="py-3 bg-amber-50 hover:bg-amber-100 text-amber-900 rounded-2xl font-bold text-xs flex flex-col items-center justify-center gap-1.5 border border-amber-200 transition"
            >
              <MessageSquare className="w-5 h-5 text-amber-600" />
              <span>SMS / Text</span>
            </button>
          </div>

          {/* Copy Link Section */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 block">
              {isHindi ? 'या ऑफिशियल ऐप लिंक कॉपी करें:' : 'Or copy official app link:'}
            </label>
            <div className="flex items-center space-x-2">
              <input
                type="text"
                readOnly
                value={appUrl}
                className="w-full bg-slate-100 text-slate-800 px-3.5 py-2.5 rounded-xl text-xs font-mono border border-slate-200 focus:outline-none select-all"
              />
              <button
                onClick={handleCopyLink}
                className={`px-4 py-2.5 rounded-xl font-bold text-xs transition flex items-center gap-1.5 whitespace-nowrap ${
                  copied ? 'bg-emerald-600 text-white' : 'bg-slate-900 text-white hover:bg-slate-800'
                }`}
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? (isHindi ? 'कॉपी हो गया!' : 'Copied!') : (isHindi ? 'कॉपी' : 'Copy')}</span>
              </button>
            </div>
          </div>

          <p className="text-[11px] text-slate-500 text-center pt-2 border-t border-slate-100">
            {isHindi
              ? 'यह लिंक PWA और Android APK दोनों इंस्टॉलेशन का समर्थन करता है।'
              : 'This link supports both PWA and Android APK installation.'}
          </p>
        </div>
      </div>
    </div>
  );
};

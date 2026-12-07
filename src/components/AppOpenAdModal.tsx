import React, { useState, useEffect } from 'react';
import { Language } from '../types';
import { X, Megaphone, Zap, ExternalLink, Play } from 'lucide-react';

interface AppOpenAdModalProps {
  language: Language;
  onClose: () => void;
}

export const AppOpenAdModal: React.FC<AppOpenAdModalProps> = ({ language, onClose }) => {
  const [timeLeft, setTimeLeft] = useState(5);
  const [canSkip, setCanSkip] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          setCanSkip(true);
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    // Also auto close when ad finishes at 0s
    const autoClose = setTimeout(() => {
      onClose();
    }, 5500);

    return () => {
      clearInterval(timer);
      clearTimeout(autoClose);
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 bg-black z-50 flex items-center justify-center p-4 animate-fadeIn">
      <div className="bg-gradient-to-br from-slate-900 via-neutral-900 to-black rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-yellow-500/40 text-white flex flex-col p-6 space-y-6 relative h-[480px] justify-between">
        {/* Top YouTube Ad Header Bar */}
        <div className="flex justify-between items-center z-10">
          <div className="flex items-center space-x-2 bg-black/60 px-3 py-1 rounded-full border border-white/10">
            <span className="w-2 h-2 rounded-full bg-yellow-400 animate-pulse"></span>
            <span className="text-[10px] font-bold uppercase tracking-wider text-yellow-300">
              Ad • 0:05
            </span>
          </div>

          {/* YouTube Style Skip Ad Button */}
          {canSkip ? (
            <button
              onClick={onClose}
              className="bg-neutral-800 hover:bg-neutral-700 text-white px-4 py-2 rounded-lg text-xs font-bold transition flex items-center gap-1.5 border border-white/20 shadow-lg animate-bounce"
            >
              <span>{language === 'hi' ? 'विज्ञापन छोड़ें' : 'Skip Ad'}</span>
              <X className="w-4 h-4 text-yellow-400" />
            </button>
          ) : (
            <div className="bg-black/60 text-slate-300 px-3.5 py-1.5 rounded-lg text-xs font-semibold border border-white/10 flex items-center gap-2">
              <span>{language === 'hi' ? `${timeLeft} सेकंड में स्किप करें` : `Skip in ${timeLeft}s`}</span>
              <div className="w-4 h-4 rounded-full border-2 border-yellow-400 border-t-transparent animate-spin"></div>
            </div>
          )}
        </div>

        {/* YouTube Ad Visual Content */}
        <div className="text-center space-y-4 my-auto relative">
          <div className="absolute inset-0 bg-yellow-500/10 rounded-full blur-3xl pointer-events-none"></div>
          <div className="w-24 h-24 bg-gradient-to-tr from-yellow-500 to-amber-600 rounded-3xl mx-auto flex items-center justify-center shadow-2xl border-4 border-yellow-300/40 transform hover:scale-105 transition">
            <Play className="w-12 h-12 text-slate-950 fill-slate-950 ml-1" />
          </div>
          <div className="space-y-1.5 relative z-10">
            <span className="text-[10px] bg-yellow-400 text-slate-950 font-black px-2.5 py-0.5 rounded uppercase">
              Sponsored Advertisement
            </span>
            <h3 className="text-2xl font-black text-yellow-300">
              {language === 'hi' ? 'लाइव जॉब प्रीमियम रिक्रूटमेंट' : 'Live Job Premium Recruitment'}
            </h3>
            <p className="text-xs text-slate-300 max-w-sm mx-auto">
              {language === 'hi' 
                ? 'गूगल मैप्स और जीपीएस के जरिए तुरंत काम पाएं या अपनी कंपनी के लिए सर्वश्रेष्ठ कामगार नियुक्त करें।' 
                : 'Find immediate work or hire verified staff instantly via live GPS maps & video interviews.'}
            </p>
          </div>
        </div>

        {/* Bottom Ad Footer / Yellow Progress Bar */}
        <div className="space-y-3 z-10">
          <div className="w-full bg-neutral-800 h-1.5 rounded-full overflow-hidden">
            <div className="bg-yellow-400 h-full transition-all duration-1000" style={{ width: `${(5 - timeLeft) * 20}%` }}></div>
          </div>
          <a
            href="#visit"
            onClick={onClose}
            className="w-full py-3 bg-yellow-400 hover:bg-yellow-500 text-slate-950 rounded-xl font-black text-xs uppercase tracking-wider shadow-xl transition flex items-center justify-center gap-2"
          >
            <span>{language === 'hi' ? 'विज्ञापनदाता की वेबसाइट पर जाएं' : 'Visit Sponsor Website'}</span>
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </div>
    </div>
  );
};

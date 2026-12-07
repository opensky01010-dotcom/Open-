import React, { useState } from 'react';
import { Language } from '../types';
import { TRANSLATIONS } from '../data/mockData';
import { Megaphone, X, CheckCircle, Zap, TrendingUp, CreditCard } from 'lucide-react';

interface AdBoostModalProps {
  language: Language;
  onClose: () => void;
}

export const AdBoostModal: React.FC<AdBoostModalProps> = ({ language, onClose }) => {
  const t = TRANSLATIONS[language];
  const [boostType, setBoostType] = useState<'job' | 'profile' | 'company'>('job');
  const [duration, setDuration] = useState<number>(7); // days
  const [budget, setBudget] = useState<number>(499); // INR
  const [success, setSuccess] = useState(false);

  const handleRunAd = (e: React.FormEvent) => {
    e.preventDefault();
    setSuccess(true);
    setTimeout(() => {
      onClose();
    }, 2000);
  };

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden border border-slate-200">
        <div className="bg-gradient-to-r from-amber-600 to-orange-700 p-4 text-white flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <Megaphone className="w-6 h-6 text-yellow-300 animate-bounce" />
            <div>
              <h3 className="font-bold text-base">{language === 'hi' ? 'विज्ञापन चलाएं (Run Ad & Boost)' : 'Run Ad & Boost Listing'}</h3>
              <p className="text-xs text-amber-100">{language === 'hi' ? 'अपनी नौकरी या प्रोफाइल को हजारों लोगों तक तुरंत पहुंचाएं' : 'Boost your job or worker profile on top of map & feed'}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-white/20 rounded-full transition">
            <X className="w-5 h-5 text-white" />
          </button>
        </div>

        {success ? (
          <div className="p-8 text-center space-y-3">
            <CheckCircle className="w-16 h-16 text-amber-600 mx-auto animate-bounce" />
            <h4 className="font-bold text-lg text-slate-800">
              {language === 'hi' ? 'विज्ञापन सफलतापूर्वक लाइव हो गया!' : 'Ad Campaign Launched Successfully!'}
            </h4>
            <p className="text-xs text-slate-600">
              {language === 'hi' 
                ? 'आपका विज्ञापन लाइव मैप और फीड पर टॉप प्रायोरिटी पर दिखाया जा रहा है।' 
                : 'Your ad is now active and boosting visibility across the live map and feed.'}
            </p>
          </div>
        ) : (
          <form onSubmit={handleRunAd} className="p-5 space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">
                {language === 'hi' ? 'किसे प्रमोट करना है (What to Boost):' : 'Select What to Boost:'}
              </label>
              <div className="grid grid-cols-3 gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => { setBoostType('job'); setBudget(499); }}
                  className={`p-2.5 rounded-xl font-medium border text-center transition ${boostType === 'job' ? 'bg-amber-600 text-white border-amber-600 shadow' : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'}`}
                >
                  💼 {language === 'hi' ? 'नौकरी (Job)' : 'Job Post'}
                </button>
                <button
                  type="button"
                  onClick={() => { setBoostType('profile'); setBudget(399); }}
                  className={`p-2.5 rounded-xl font-medium border text-center transition ${boostType === 'profile' ? 'bg-amber-600 text-white border-amber-600 shadow' : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'}`}
                >
                  👷 {language === 'hi' ? 'प्रोफाइल (Profile)' : 'Worker Profile'}
                </button>
                <button
                  type="button"
                  onClick={() => { setBoostType('company'); setBudget(999); }}
                  className={`p-2.5 rounded-xl font-medium border text-center transition ${boostType === 'company' ? 'bg-amber-600 text-white border-amber-600 shadow' : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'}`}
                >
                  🏢 {language === 'hi' ? 'कंपनी (Brand)' : 'Company Ad'}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">
                {language === 'hi' ? 'अवधि चुनें (Duration):' : 'Select Duration:'}
              </label>
              <div className="grid grid-cols-3 gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => { setDuration(3); setBudget(249); }}
                  className={`p-2 rounded-lg border font-medium ${duration === 3 ? 'bg-amber-100 border-amber-600 text-amber-900' : 'bg-white border-slate-200 text-slate-700'}`}
                >
                  3 {language === 'hi' ? 'दिन' : 'Days'} (₹249)
                </button>
                <button
                  type="button"
                  onClick={() => { setDuration(7); setBudget(499); }}
                  className={`p-2 rounded-lg border font-medium ${duration === 7 ? 'bg-amber-100 border-amber-600 text-amber-900' : 'bg-white border-slate-200 text-slate-700'}`}
                >
                  7 {language === 'hi' ? 'दिन' : 'Days'} (₹499)
                </button>
                <button
                  type="button"
                  onClick={() => { setDuration(30); setBudget(1499); }}
                  className={`p-2 rounded-lg border font-medium ${duration === 30 ? 'bg-amber-100 border-amber-600 text-amber-900' : 'bg-white border-slate-200 text-slate-700'}`}
                >
                  30 {language === 'hi' ? 'दिन' : 'Days'} (₹1499)
                </button>
              </div>
            </div>

            <div className="bg-amber-50 p-3 rounded-xl border border-amber-200 text-xs text-amber-900 space-y-1">
              <div className="flex justify-between font-bold">
                <span>{language === 'hi' ? 'अनुमानित पहुँच (Estimated Reach):' : 'Estimated Reach:'}</span>
                <span className="text-amber-700">⚡ 5,000+ {language === 'hi' ? 'लोग / दिन' : 'Views / Day'}</span>
              </div>
              <p className="text-[11px] text-amber-800">
                {language === 'hi' ? 'आपके आस-पास के सभी स्किल्ड और अनस्किल्ड वर्कर या मालिक आपका विज्ञापन पहले देखेंगे।' : 'Your listing will be featured on top of the live map and search results.'}
              </p>
            </div>

            <button
              type="submit"
              className="w-full bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white font-bold py-3 rounded-xl shadow-lg transition flex items-center justify-center space-x-2"
            >
              <Zap className="w-4 h-4 text-yellow-300" />
              <span>{language === 'hi' ? `₹${budget} भुगतान कर विज्ञापन चलाएं` : `Pay ₹${budget} & Launch Ad`}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

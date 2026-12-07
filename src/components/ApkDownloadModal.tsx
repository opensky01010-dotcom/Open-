import React from 'react';
import { Language } from '../types';
import { X, Smartphone, Download, CheckCircle, ShieldCheck, ExternalLink } from 'lucide-react';

interface ApkDownloadModalProps {
  language: Language;
  onClose: () => void;
}

export const ApkDownloadModal: React.FC<ApkDownloadModalProps> = ({ language, onClose }) => {
  const currentUrl = window.location.href;

  const handleInstallClick = () => {
    // Trigger PWA install prompt if supported or show instructions
    alert(language === 'hi' ? 'कृपया अपने मोबाइल ब्राउज़र (Chrome) के मेनू (⋮) से "Add to Home screen" या "Install App" चुनें।' : 'Please select "Add to Home screen" or "Install App" from your mobile browser menu.');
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
                {language === 'hi' ? '📱 Live Job Android App (APK / PWA)' : '📱 Live Job Android App Installation'}
              </h3>
              <p className="text-xs text-emerald-100">
                {language === 'hi' ? 'बिना किसी पेड सर्विस के अपने मोबाइल में तुरंत इंस्टॉल करें' : 'Install instantly on your Android phone without paid services'}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-white/20 rounded-full transition">
            <X className="w-5 h-5 text-white" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5 text-xs sm:text-sm text-slate-700">
          {/* Status Box */}
          <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-2xl flex items-start space-x-3">
            <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
            <div className="space-y-1">
              <strong className="text-emerald-900 font-bold block">
                {language === 'hi' ? 'प्रोडक्शन बिल्ड (Production Build) तैयार है!' : 'Production Build is Ready!'}
              </strong>
              <p className="text-xs text-emerald-800">
                {language === 'hi' 
                  ? 'आपका मौजूदा Live Job ऐप पूरी तरह से कंपाइल और बंडल्ड है। नीचे दिए गए स्टेप्स का पालन करके इसे 1 क्लिक में एंड्रॉइड मोबाइल पर इंस्टॉल करें।' 
                  : 'Your Live Job app is fully compiled and bundled. Follow the steps below to install it on your Android phone.'}
              </p>
            </div>
          </div>

          {/* Installation Steps */}
          <div className="space-y-3">
            <h4 className="font-black text-slate-900 text-sm flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              {language === 'hi' ? 'एंड्रॉइड मोबाइल में इंस्टॉल करने की विधि:' : 'How to Install on Android Mobile:'}
            </h4>

            <div className="space-y-2.5">
              <div className="flex items-start space-x-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
                <span className="w-6 h-6 rounded-full bg-emerald-700 text-white font-bold flex items-center justify-center text-xs flex-shrink-0">1</span>
                <div>
                  <strong className="block text-slate-900 font-bold">
                    {language === 'hi' ? 'क्रोम (Chrome) ब्राउज़र में खोलें' : 'Open in Chrome Browser'}
                  </strong>
                  <span className="text-xs text-slate-500">
                    {language === 'hi' ? 'अपने एंड्रॉइड फोन पर इस ऐप के लिंक को Google Chrome में खोलें।' : 'Open this app link in Google Chrome on your Android phone.'}
                  </span>
                </div>
              </div>

              <div className="flex items-start space-x-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
                <span className="w-6 h-6 rounded-full bg-emerald-700 text-white font-bold flex items-center justify-center text-xs flex-shrink-0">2</span>
                <div>
                  <strong className="block text-slate-900 font-bold">
                    {language === 'hi' ? 'मेनू (⋮) पर क्लिक करें' : 'Tap Menu (⋮)'}
                  </strong>
                  <span className="text-xs text-slate-500">
                    {language === 'hi' ? 'ब्राउज़र के ऊपर दाईं ओर तीन बिंदुओं (⋮) वाले मेनू आइकॉन पर टैप करें।' : 'Tap the three dots (⋮) menu icon at the top right of the browser.'}
                  </span>
                </div>
              </div>

              <div className="flex items-start space-x-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
                <span className="w-6 h-6 rounded-full bg-emerald-700 text-white font-bold flex items-center justify-center text-xs flex-shrink-0">3</span>
                <div>
                  <strong className="block text-slate-900 font-bold">
                    {language === 'hi' ? '"Add to Home screen" चुनें' : 'Select "Add to Home screen"'}
                  </strong>
                  <span className="text-xs text-slate-500">
                    {language === 'hi' ? 'मेनू में से "Install App" या "Add to Home screen" विकल्प चुनें।' : 'Select "Install App" or "Add to Home screen" from the menu.'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Action Button */}
          <div className="pt-2">
            <button
              onClick={handleInstallClick}
              className="w-full py-3.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-2xl font-black text-sm shadow-xl transition flex items-center justify-center gap-2"
            >
              <Download className="w-5 h-5" />
              <span>{language === 'hi' ? 'एंड्रॉइड ऐप इंस्टॉल करें (Install App)' : 'Install Android App'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

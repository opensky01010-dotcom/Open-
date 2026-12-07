import React from 'react';
import { Language } from '../types';
import { X, BookOpen, Smartphone, CheckCircle, Code, Database, Shield } from 'lucide-react';

interface FirebaseGuideModalProps {
  language: Language;
  onClose: () => void;
}

export const FirebaseGuideModal: React.FC<FirebaseGuideModalProps> = ({
  language,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200 p-6 space-y-6">
        <div className="flex justify-between items-start border-b border-slate-100 pb-4">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-emerald-100 rounded-2xl text-emerald-700">
              <Smartphone className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-900">
                {language === 'hi' ? 'एंड्रॉइड कोटलिन और फायरबेस सेटअप गाइड' : 'Android Kotlin & Firebase Setup Guide'}
              </h2>
              <p className="text-xs text-slate-500">Step-by-step instructions for Android Studio & Jetpack Compose</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 bg-slate-100 hover:bg-slate-200 rounded-full text-slate-700">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-5 text-sm text-slate-700 leading-relaxed">
          {/* Hindi Section */}
          <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-2xl space-y-3">
            <h3 className="font-bold text-emerald-900 text-base flex items-center gap-2">
              🇮🇳 एंड्रॉइड स्टूडियो (Android Studio) में 'Live Job' ऐप कैसे बनाएं:
            </h3>
            <ol className="list-decimal list-inside space-y-2 text-xs text-emerald-900 font-medium">
              <li><strong>एंड्रॉइड स्टूडियो खोलें:</strong> File &gt; New &gt; New Project पर क्लिक करें और <strong>Empty Activity (Jetpack Compose)</strong> चुनें।</li>
              <li><strong>कोटलिन प्रोजेक्ट नाम दें:</strong> App Name में "Live Job" दर्ज करें और Min SDK API 24 या उससे ऊपर सेट करें।</li>
              <li><strong>फायरबेस कनेक्ट करें:</strong> Tools &gt; Firebase पर जाएं। 'Authentication' (Phone/Google Login) और 'Cloud Firestore' (Database) को प्रोजेक्ट से जोड़ें।</li>
              <li><strong>फायरस्टोर डेटाबेस स्कीमा:</strong> 'workers', 'jobs', 'applications' और 'chats' कलेक्शन बनाएं ताकि यूजर्स, नौकरियां और आवेदन सुरक्षित रूप से सेव हो सकें।</li>
              <li><strong>लोकेशन और मैप्स:</strong> Google Maps SDK for Android इम्पोर्ट करें ताकि GPS आधारित लाइव डिस्टेंस फ़िल्टर (1km से 50km) ठीक से काम करे।</li>
            </ol>
          </div>

          {/* English Section */}
          <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl space-y-3">
            <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
              🇬🇧 Android Studio Jetpack Compose Architecture:
            </h3>
            <ul className="space-y-2 text-xs text-slate-700">
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                <span><strong>UI Layer:</strong> Jetpack Compose `@Composable` functions for HomeScreen, SearchScreen, MapView (Google Maps Android Compose), and JobDetailScreen.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                <span><strong>State Management:</strong> ViewModel & StateFlow to handle live GPS coordinates, distance filtering, and job applications.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                <span><strong>Backend:</strong> Firebase Authentication (Phone OTP) + Cloud Firestore for real-time document sync across Workers, Homeowners, Contractors, and Companies.</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-3 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold text-sm shadow-lg transition"
          >
            Got It (समझ गए)
          </button>
        </div>
      </div>
    </div>
  );
};

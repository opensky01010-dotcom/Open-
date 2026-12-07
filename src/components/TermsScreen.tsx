import React from 'react';
import { Language } from '../types';
import { ShieldAlert, Scale, FileText, CheckCircle, AlertTriangle, Gavel } from 'lucide-react';

interface TermsScreenProps {
  language: Language;
  onAccept?: () => void;
  onClose?: () => void;
}

export const TermsScreen: React.FC<TermsScreenProps> = ({ language, onAccept, onClose }) => {
  return (
    <div className="max-w-2xl mx-auto bg-white rounded-3xl shadow-2xl border border-slate-200 p-6 sm:p-8 space-y-6 pb-20 relative">
      {onClose && (
        <button onClick={onClose} className="absolute top-4 right-4 p-2 bg-slate-100 hover:bg-slate-200 rounded-full transition">
          ✕
        </button>
      )}
      <div className="text-center space-y-2 border-b border-slate-100 pb-5">
        <div className="w-14 h-14 bg-red-100 text-red-600 rounded-2xl mx-auto flex items-center justify-center font-black shadow-inner">
          <Scale className="w-7 h-7" />
        </div>
        <h2 className="text-xl sm:text-2xl font-black text-slate-900">
          {language === 'hi' ? '📜 नियम और शर्तें (Terms, Conditions & Legal Safety)' : '📜 Terms, Conditions & Legal Safety Agreement'}
        </h2>
        <p className="text-xs text-slate-500">
          {language === 'hi' ? 'लाइव जॉब प्लेटफॉर्म के कानूनी और सुरक्षा नियम' : 'Legal & Safety Policy for Employers, Contractors & Workers'}
        </p>
      </div>

      <div className="space-y-4 text-xs sm:text-sm text-slate-700 leading-relaxed overflow-y-auto max-h-[60vh] pr-2">
        {/* Rule 1: Accident Compensation */}
        <div className="bg-rose-50 border border-rose-200 p-4 rounded-2xl space-y-1.5">
          <h4 className="font-bold text-rose-900 text-sm flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4 text-rose-600" />
            {language === 'hi' ? '1. दुर्घटना मुआवजा (Accident Liability)' : '1. Workplace Accident Compensation'}
          </h4>
          <p className="text-xs text-rose-800">
            {language === 'hi'
              ? 'काम के दौरान किसी भी प्रकार की दुर्घटना होने पर मकान मालिक, कंपनी, सरकारी ठेकेदार या ठेकेदार को कामगार के चिकित्सा खर्च और मुआवजे का भुगतान करना होगा।'
              : 'In case of any workplace accident, the employer, company, government contractor, or contractor is legally responsible for medical expenses and compensation.'}
          </p>
        </div>

        {/* Rule 2: Guaranteed Payment on Summons */}
        <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-2xl space-y-1.5">
          <h4 className="font-bold text-emerald-900 text-sm flex items-center gap-1.5">
            <CheckCircle className="w-4 h-4 text-emerald-600" />
            {language === 'hi' ? '2. बुलाने पर भुगतान की गारंटी (Guaranteed Wage on Summon)' : '2. Guaranteed Payment on Summons'}
          </h4>
          <p className="text-xs text-emerald-800">
            {language === 'hi'
              ? 'यदि नियोक्ता (मालिक या ठेकेदार) द्वारा कामगार को साइट पर बुलाया जाता है, तो काम हो या न हो, उस दिन का तय दैनिक वेतन (Daily Wage) देना अनिवार्य होगा।'
              : 'If a worker is summoned to the site by the employer, the agreed daily wage must be paid regardless of whether work takes place that day.'}
          </p>
        </div>

        {/* Rule 3: Fraud Prevention & Court Trial */}
        <div className="bg-amber-50 border border-amber-200 p-4 rounded-2xl space-y-1.5">
          <h4 className="font-bold text-amber-900 text-sm flex items-center gap-1.5">
            <Gavel className="w-4 h-4 text-amber-600" />
            {language === 'hi' ? '3. धोखाधड़ी और कानूनी कार्रवाई (Fraud & Court Prosecution)' : '3. Fraud Penalties & Court Prosecution'}
          </h4>
          <p className="text-xs text-amber-800">
            {language === 'hi'
              ? 'कंपनी, सरकारी ठेकेदार, ठेकेदार, मकान मालिक या कोई भी कुशल/अकुशल कामगार किसी भी प्रकार की धोखाधड़ी (Fraud) करने पर 3 साल तक की जेल या कोर्ट की सख्त सुनवाई के दायरे में आएंगे।'
              : 'Any fraud committed by employers, contractors, or workers (skilled/unskilled) will result in strict legal action, including up to 3 years imprisonment and court prosecution.'}
          </p>
        </div>

        {/* Rule 4: Mandatory Verification Documents */}
        <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl space-y-1.5">
          <h4 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
            <FileText className="w-4 h-4 text-slate-600" />
            {language === 'hi' ? '4. अनिवार्य दस्तावेज और पहचान (Mandatory Identification)' : '4. Mandatory Verification Records'}
          </h4>
          <p className="text-xs text-slate-600">
            {language === 'hi'
              ? 'प्रत्येक यूजर (मालिक और कामगार) के पास नाम, पूरा पता, शिक्षा, स्किल, ब्लड ग्रुप, फोटो, आधार कार्ड, पैन कार्ड, वोटर आईडी, ड्राइविंग लाइसेंस, फोन नंबर, फोन QR और वर्क ID होना अनिवार्य है।'
              : 'Every user must maintain verified records including Name, Address, Education, Skill, Blood Group, Photo, Aadhaar, PAN, Voter ID, Driving License, Phone Number, Phone QR, and Work ID.'}
          </p>
        </div>

        {/* Rule 5: Attendance & Advance Notice */}
        <div className="bg-blue-50 border border-blue-200 p-4 rounded-2xl space-y-1.5">
          <h4 className="font-bold text-blue-900 text-sm flex items-center gap-1.5">
            <ShieldAlert className="w-4 h-4 text-blue-600" />
            {language === 'hi' ? '5. अनुपस्थिति की सूचना (Advance Notice of Absence)' : '6. Advance Notice of Absence'}
          </h4>
          <p className="text-xs text-blue-800">
            {language === 'hi'
              ? 'यदि कोई कामगार किसी कारणवश काम पर आने में असमर्थ है, तो उसे नियोक्ता को उचित समय पहले सूचना देनी होगी। साथ ही सभी फ्रॉड से सतर्क रहें और दूसरों को भी सतर्क करें।'
              : 'If a worker is unable to report to work, they must provide advance notice to the employer. Stay vigilant against fraud and protect fellow workers.'}
          </p>
        </div>
      </div>

      {onAccept && (
        <button
          onClick={onAccept}
          className="w-full py-3.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-2xl font-bold text-sm shadow-lg transition flex items-center justify-center gap-2"
        >
          <CheckCircle className="w-5 h-5" /> {language === 'hi' ? 'मैं सभी नियम और शर्तों से सहमत हूँ (Accept & Continue)' : 'I Agree to Terms & Conditions'}
        </button>
      )}
    </div>
  );
};

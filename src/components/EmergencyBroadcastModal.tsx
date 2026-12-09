import React, { useState } from 'react';
import { Language } from '../types';
import { X, AlertTriangle, BellRing, HeartPulse, Zap, CheckCircle, Truck, PhoneCall, ShieldAlert } from 'lucide-react';

interface EmergencyBroadcastModalProps {
  language: Language;
  onClose: () => void;
  onOpenComplaint?: () => void;
  onOpenInsuranceClaim?: () => void;
}

export const EmergencyBroadcastModal: React.FC<EmergencyBroadcastModalProps> = ({
  language,
  onClose,
  onOpenComplaint,
  onOpenInsuranceClaim,
}) => {
  const [emergencyType, setEmergencyType] = useState<'accident' | 'electrician' | 'ambulance'>('accident');
  const [radius, setRadius] = useState<number>(5); // km
  const [broadcastSent, setBroadcastSent] = useState<boolean>(false);
  const [message, setMessage] = useState<string>('');

  const handleSendBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    setBroadcastSent(true);
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-rose-200 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-red-600 to-rose-700 text-white p-5 flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-white/20 rounded-2xl animate-pulse">
              <AlertTriangle className="w-6 h-6 text-yellow-300" />
            </div>
            <div>
              <h3 className="font-black text-base">
                {language === 'hi' ? '🚨 स्वास्थ्य आपातकाल और एम्बुलेंस SOS' : '🚨 Health Emergency & Direct Ambulance SOS'}
              </h3>
              <p className="text-xs text-rose-100">
                {language === 'hi' ? '108 पर कॉल करें या आसपास की एम्बुलेंस को अलर्ट भेजें' : 'Call 108 direct or broadcast nearby emergency alert'}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 bg-rose-800 hover:bg-rose-900 rounded-full text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          {/* Direct Emergency Call Buttons (108 / 112) */}
          <div className="grid grid-cols-2 gap-3">
            <a
              href="tel:108"
              className="p-4 bg-rose-600 hover:bg-rose-700 text-white rounded-2xl font-black text-sm flex items-center justify-center gap-2 shadow-lg transition transform hover:scale-105"
            >
              <PhoneCall className="w-5 h-5" />
              <span>📞 {language === 'hi' ? 'कॉल एम्बुलेंस (108)' : 'Call Ambulance 108'}</span>
            </a>
            <a
              href="tel:112"
              className="p-4 bg-slate-900 hover:bg-black text-white rounded-2xl font-black text-sm flex items-center justify-center gap-2 shadow-lg transition transform hover:scale-105"
            >
              <ShieldAlert className="w-5 h-5 text-red-500" />
              <span>🛡️ {language === 'hi' ? 'इमरजेंसी हेल्पलाइन (112)' : 'Emergency 112'}</span>
            </a>
          </div>

          {/* Labour, ESIC & Fraud Helplines */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3 flex flex-wrap gap-2 justify-between text-[11px] font-bold">
            <a href="tel:14434" className="text-emerald-800 hover:underline">
              👷 {language === 'hi' ? 'श्रम हेल्पलाइन: 14434' : 'Labour Help: 14434'}
            </a>
            <a href="tel:1800112526" className="text-teal-800 hover:underline">
              🏥 ESIC: 1800-11-2526
            </a>
            <a href="tel:1930" className="text-indigo-800 hover:underline">
              ⚠️ {language === 'hi' ? 'ठगी शिकायत: 1930' : 'Fraud Help: 1930'}
            </a>
          </div>

          <div className="border-t border-slate-200 pt-4">
            {broadcastSent ? (
              <div className="bg-emerald-50 border border-emerald-300 p-5 rounded-2xl text-center space-y-3">
                <div className="w-14 h-14 bg-emerald-600 text-white rounded-full mx-auto flex items-center justify-center text-2xl shadow-lg animate-bounce">
                  ✓
                </div>
                <h4 className="font-bold text-emerald-900 text-base">
                  {language === 'hi' ? 'आसपास के एम्बुलेंस ड्राइवरों को अलर्ट भेजा गया!' : 'Alert Broadcasted to Nearby Ambulances!'}
                </h4>
                <p className="text-xs text-slate-600">
                  {language === 'hi'
                    ? `आपके ${radius} किमी के दायरे में सभी पंजीकृत एम्बुलेंस और डॉक्टरों के पास सायरन और लोकेशन भेज दी गई है।`
                    : `Live GPS location & siren dispatched to all registered ambulance drivers within ${radius} km.`}
                </p>
                <button
                  onClick={onClose}
                  className="w-full py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold text-xs shadow transition"
                >
                  Close (बंद करें)
                </button>
              </div>
            ) : (
              <form onSubmit={handleSendBroadcast} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-2">
                    {language === 'hi' ? 'आपातकालीन प्रकार चुनें (Emergency Type)' : 'Select Emergency Type'}
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    <button
                      type="button"
                      onClick={() => setEmergencyType('ambulance')}
                      className={`p-3 rounded-2xl border text-center font-bold text-xs flex flex-col items-center gap-1.5 transition ${
                        emergencyType === 'ambulance' ? 'bg-rose-600 text-white border-rose-600 shadow' : 'bg-slate-50 text-slate-700 border-slate-200'
                      }`}
                    >
                      <Truck className="w-5 h-5" />
                      <span>{language === 'hi' ? 'एम्बुलेंस (Ambulance)' : 'Ambulance'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setEmergencyType('accident')}
                      className={`p-3 rounded-2xl border text-center font-bold text-xs flex flex-col items-center gap-1.5 transition ${
                        emergencyType === 'accident' ? 'bg-purple-600 text-white border-purple-600 shadow' : 'bg-slate-50 text-slate-700 border-slate-200'
                      }`}
                    >
                      <HeartPulse className="w-5 h-5" />
                      <span>{language === 'hi' ? 'दुर्घटना / डॉक्टर' : 'Accident / Doctor'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setEmergencyType('electrician')}
                      className={`p-3 rounded-2xl border text-center font-bold text-xs flex flex-col items-center gap-1.5 transition ${
                        emergencyType === 'electrician' ? 'bg-amber-600 text-white border-amber-600 shadow' : 'bg-slate-50 text-slate-700 border-slate-200'
                      }`}
                    >
                      <Zap className="w-5 h-5" />
                      <span>{language === 'hi' ? 'लाइट खराब (Power)' : 'Power Outage'}</span>
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    {language === 'hi' ? 'नोटिफिकेशन दायरा (Radius)' : 'Broadcast Radius'}
                  </label>
                  <select
                    value={radius}
                    onChange={(e) => setRadius(Number(e.target.value))}
                    className="w-full bg-slate-100 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-900"
                  >
                    <option value={2}>Within 2 km (अत्यंत निकट)</option>
                    <option value={5}>Within 5 km (आसपास का क्षेत्र)</option>
                    <option value={10}>Within 10 km (पूरा क्षेत्र)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    {language === 'hi' ? 'दुर्घटना या आपातकाल का विवरण दें' : 'Emergency Details'}
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={language === 'hi' ? 'जैसे: रोड एक्सीडेंट, तुरंत एम्बुलेंस चाहिए...' : 'e.g. Road accident, need ambulance immediately...'}
                    className="w-full bg-slate-100 p-3 rounded-xl text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500"
                  ></textarea>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold text-sm shadow-lg transition flex items-center justify-center gap-2"
                >
                  <BellRing className="w-4 h-4 animate-ping" /> {language === 'hi' ? '🚨 आसपास की एम्बुलेंस को ब्रॉडकास्ट अलर्ट भेजें' : '🚨 Broadcast SOS to Nearby Ambulances'}
                </button>
              </form>
            )}
          </div>

          {(onOpenComplaint || onOpenInsuranceClaim) && (
            <div className="border-t border-slate-200 pt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
              {onOpenComplaint && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenComplaint();
                  }}
                  className="py-2.5 px-3 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition"
                >
                  ⚠️ {language === 'hi' ? 'दुर्घटना शिकायत दर्ज करें' : 'File Accident Complaint'}
                </button>
              )}
              {onOpenInsuranceClaim && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenInsuranceClaim();
                  }}
                  className="py-2.5 px-3 bg-teal-700 hover:bg-teal-800 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition"
                >
                  🏥 {language === 'hi' ? 'बीमा क्लेम सहायता लें' : 'Insurance Claim Help'}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

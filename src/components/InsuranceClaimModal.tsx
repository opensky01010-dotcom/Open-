import React, { useState } from 'react';
import { Job, Language } from '../types';
import { getTranslations } from '../data/translations';
import {
  X,
  HeartPulse,
  ShieldCheck,
  FileText,
  PhoneCall,
  CheckCircle,
  Scale,
  AlertTriangle,
  ShieldAlert,
} from 'lucide-react';

interface ClaimRecord {
  id: string;
  workerName: string;
  phone: string;
  employerInfo: string;
  insuranceType: string;
  incidentDate: string;
  details: string;
  createdAt: string;
}

interface InsuranceClaimModalProps {
  language: Language;
  initialJob?: Job | null;
  onClose: () => void;
  onOpenEmergencyHelp?: () => void;
  onOpenComplaint?: () => void;
}

export const InsuranceClaimModal: React.FC<InsuranceClaimModalProps> = ({
  language,
  initialJob,
  onClose,
  onOpenEmergencyHelp,
  onOpenComplaint,
}) => {
  const t = getTranslations(language);
  const isHi = language === 'hi';

  const [workerName, setWorkerName] = useState('');
  const [phone, setPhone] = useState('');
  const [employerInfo, setEmployerInfo] = useState(
    initialJob ? `${initialJob.employerName} (${initialJob.location.address})` : ''
  );
  const [insuranceType, setInsuranceType] = useState<string>(
    initialJob?.accidentInsuranceAvailable
      ? 'ESIC / Employer Group Accident Policy'
      : 'PMSBY / e-Shram / No Policy'
  );
  const [incidentDate, setIncidentDate] = useState(
    new Date().toISOString().split('T')[0]
  );
  const [details, setDetails] = useState('');

  const [savedClaims, setSavedClaims] = useState<ClaimRecord[]>(() => {
    try {
      const raw = localStorage.getItem('livejob_claim_requests');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [justSubmittedId, setJustSubmittedId] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!workerName.trim() || !phone.trim() || !details.trim()) return;

    const record: ClaimRecord = {
      id: `CLM-${Math.floor(10000 + Math.random() * 90000)}`,
      workerName: workerName.trim(),
      phone: phone.trim(),
      employerInfo: employerInfo.trim() || 'Not specified',
      insuranceType,
      incidentDate,
      details: details.trim(),
      createdAt: new Date().toLocaleDateString(),
    };

    const updated = [record, ...savedClaims].slice(0, 10);
    setSavedClaims(updated);
    localStorage.setItem('livejob_claim_requests', JSON.stringify(updated));
    setJustSubmittedId(record.id);
    setDetails('');
  };

  return (
    <div
      className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={t.insuranceClaimBtn}
    >
      <div className="bg-white rounded-3xl max-w-xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-teal-200 flex flex-col my-auto">
        {/* Header */}
        <div className="bg-gradient-to-r from-teal-700 to-emerald-800 text-white p-5 sticky top-0 z-10 flex justify-between items-start gap-2">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-white/20 rounded-2xl">
              <HeartPulse className="w-6 h-6 text-teal-100" />
            </div>
            <div>
              <h3 className="font-black text-base sm:text-lg">
                🏥 {isHi ? 'दुर्घटना बीमा क्लेम सहायता केंद्र' : 'Accident Insurance Claim Assistance'}
              </h3>
              <p className="text-xs text-teal-100">
                {isHi
                  ? 'दस्तावेज़, ESIC/PMSBY क्लेम और नियोक्ता समन्वय में निःशुल्क मदद'
                  : 'Free support for ESIC, PMSBY & Employer insurance claim documentation'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="p-1.5 bg-teal-900/70 hover:bg-teal-950 rounded-full text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* Marketplace Disclaimer */}
          <div className="bg-amber-50 border border-amber-300 rounded-2xl p-3.5 text-xs text-amber-950 flex items-start gap-2.5">
            <Scale className="w-4 h-4 text-amber-700 flex-shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              {isHi
                ? 'महत्वपूर्ण स्पष्टीकरण: Live Job एक जॉब मार्केटप्लेस प्लेटफ़ॉर्म है। Live Job स्वयं बीमा कंपनी या नियोक्ता नहीं है और बिना वास्तविक बीमा व्यवस्था के मुआवज़े की गारंटी नहीं देता। हम केवल क्लेम दस्तावेज़, ESIC/PMSBY मार्गदर्शन और नियोक्ता से संपर्क में सहायता करते हैं।'
                : 'Important Clarification: Live Job is a marketplace platform, NOT an insurer or direct employer, and does not guarantee compensation without an active insurance policy. We assist with claim documentation, ESIC/PMSBY guidance, and employer coordination.'}
            </p>
          </div>

          {/* Step-by-Step Free Checklist */}
          <div className="bg-teal-50 border border-teal-200 rounded-2xl p-4 space-y-2.5">
            <h4 className="font-bold text-teal-950 text-xs sm:text-sm flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-teal-700" />
              {isHi ? 'बीमा क्लेम के लिए जरूरी कदम (Claim Checklist)' : 'Essential Steps for Accident Claim'}
            </h4>
            <ul className="text-xs text-teal-900 space-y-1.5 list-disc pl-4">
              <li>
                {isHi
                  ? 'अस्पताल में तुरंत MLC (Medico-Legal Case) / चोट रिपोर्ट बनवाएं और सभी दवाइयों व जांच के बिल सुरक्षित रखें।'
                  : 'Obtain hospital injury/MLC report immediately and preserve all medical receipts.'}
              </li>
              <li>
                {isHi
                  ? 'गंभीर दुर्घटना की स्थिति में नज़दीकी पुलिस स्टेशन में सूचना (DD/FIR) दर्ज कराएं और साइट फोटो सुरक्षित रखें।'
                  : 'For serious injuries, file a police DD/FIR report and keep site incident details.'}
              </li>
              <li>
                {isHi
                  ? 'Live Job से काम देने वाले की पहचान, संपर्क नंबर और जॉब रिकॉर्ड सुरक्षित रखें।'
                  : 'Save employer identity, contact info, and job record from Live Job.'}
              </li>
              <li>
                {isHi
                  ? 'यदि ESIC लागू है तो नजदीकी ESIC केंद्र से फॉर्म-12 (Accident Report) भरें; यदि PMSBY / e-Shram है तो 30 दिन के भीतर बैंक में क्लेम दें।'
                  : 'Submit Form-12 at ESIC if covered, or claim under PMSBY/e-Shram (₹2 Lakh govt accident cover) via your bank within 30 days.'}
              </li>
            </ul>

            <div className="flex flex-wrap gap-2 pt-1 text-[11px]">
              <a
                href="tel:1800112526"
                className="px-3 py-1.5 bg-teal-700 hover:bg-teal-800 text-white rounded-xl font-bold inline-flex items-center gap-1.5"
              >
                <PhoneCall className="w-3.5 h-3.5" /> ESIC: 1800-11-2526
              </a>
              <a
                href="tel:14434"
                className="px-3 py-1.5 bg-slate-800 hover:bg-black text-white rounded-xl font-bold inline-flex items-center gap-1.5"
              >
                <PhoneCall className="w-3.5 h-3.5" /> e-Shram: 14434
              </a>
            </div>
          </div>

          {justSubmittedId && (
            <div className="bg-emerald-50 border border-emerald-300 rounded-2xl p-4 flex items-start gap-3">
              <CheckCircle className="w-6 h-6 text-emerald-600 flex-shrink-0" />
              <div className="text-xs text-emerald-950 space-y-1">
                <p className="font-bold text-sm">
                  {isHi
                    ? `क्लेम सहायता अनुरोध दर्ज हुआ (${justSubmittedId})`
                    : `Claim Support Request Registered (${justSubmittedId})`}
                </p>
                <p>
                  {isHi
                    ? 'हमारी सपोर्ट टीम दस्तावेज़ जांच और आगे की बीमा/कानूनी प्रक्रिया समझाने के लिए आपसे संपर्क करेगी।'
                    : 'Our support team has recorded your request to guide you on documentation and contacting the insurer or employer.'}
                </p>
              </div>
            </div>
          )}

          {/* Request Form */}
          <form onSubmit={handleSubmit} className="space-y-3 bg-slate-50 border border-slate-200 rounded-2xl p-4">
            <h4 className="font-bold text-slate-900 text-xs sm:text-sm flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-700" />
              {isHi ? 'निःशुल्क क्लेम सहायता अनुरोध भेजें' : 'Request Free Claim Documentation Support'}
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  {isHi ? 'मजदूर का नाम *' : 'Worker Name *'}
                </label>
                <input
                  type="text"
                  required
                  value={workerName}
                  onChange={(e) => setWorkerName(e.target.value)}
                  placeholder={isHi ? 'पूरा नाम लिखें' : 'Full name'}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  {isHi ? 'संपर्क मोबाइल नंबर *' : 'Mobile Number *'}
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98XXXXXXXX"
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  {isHi ? 'काम देने वाले का नाम व साइट' : 'Employer & Work Site'}
                </label>
                <input
                  type="text"
                  value={employerInfo}
                  onChange={(e) => setEmployerInfo(e.target.value)}
                  placeholder={isHi ? 'कंपनी/ठेकेदार का नाम' : 'Company / Contractor name'}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  {isHi ? 'दुर्घटना की तारीख' : 'Incident Date'}
                </label>
                <input
                  type="date"
                  value={incidentDate}
                  onChange={(e) => setIncidentDate(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                {isHi ? 'उपलब्ध बीमा का प्रकार' : 'Insurance Coverage Type'}
              </label>
              <select
                value={insuranceType}
                onChange={(e) => setInsuranceType(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-900"
              >
                <option value="ESIC / Employer Group Accident Policy">
                  ESIC / Employer Group Policy (ईएसआईसी / कंपनी बीमा)
                </option>
                <option value="PMSBY / e-Shram Accident Insurance">
                  PMSBY / e-Shram Card (सरकारी दुर्घटना बीमा ₹2 लाख)
                </option>
                <option value="Personal Accident Policy">
                  Personal Insurance Policy (व्यक्तिगत बीमा)
                </option>
                <option value="PMSBY / e-Shram / No Policy">
                  {isHi
                    ? 'बीमा उपलब्ध नहीं — नियोक्ता की जिम्मेदारी सहायता'
                    : 'No Insurance Policy — Employer Liability Guidance'}
                </option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                {isHi ? 'दुर्घटना व चोट का विवरण *' : 'Incident & Injury Details *'}
              </label>
              <textarea
                rows={2}
                required
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder={
                  isHi
                    ? 'दुर्घटना कैसे हुई, अस्पताल का नाम और किस सहायता की आवश्यकता है...'
                    : 'Describe what happened, hospital name, and support needed...'
                }
                className="w-full bg-white border border-slate-200 rounded-xl p-3 text-xs text-slate-900"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-teal-700 hover:bg-teal-800 text-white rounded-xl font-bold text-xs sm:text-sm shadow transition"
            >
              🛡️ {isHi ? 'बीमा क्लेम सहायता अनुरोध सबमिट करें' : 'Submit Claim Support Request'}
            </button>
          </form>

          {/* Saved Requests History */}
          {savedClaims.length > 0 && (
            <div className="space-y-2">
              <h5 className="text-xs font-bold text-slate-700 uppercase">
                {isHi ? 'आपके दर्ज क्लेम अनुरोध' : 'Your Submitted Claim Support Requests'}
              </h5>
              <div className="space-y-2 max-h-36 overflow-y-auto">
                {savedClaims.map((c) => (
                  <div
                    key={c.id}
                    className="bg-white border border-slate-200 rounded-xl p-2.5 text-xs flex justify-between items-start gap-2"
                  >
                    <div>
                      <span className="font-bold text-teal-800">{c.id}</span> •{' '}
                      <span className="font-semibold text-slate-800">{c.workerName}</span>
                      <p className="text-[11px] text-slate-500">
                        {c.insuranceType} • {c.incidentDate}
                      </p>
                    </div>
                    <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                      Active
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Quick Links to Emergency & Complaint */}
          {(onOpenEmergencyHelp || onOpenComplaint) && (
            <div className="grid grid-cols-2 gap-2 pt-1">
              {onOpenEmergencyHelp && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenEmergencyHelp();
                  }}
                  className="py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  <AlertTriangle className="w-4 h-4" /> {t.emergencyHelpShort}
                </button>
              )}
              {onOpenComplaint && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenComplaint();
                  }}
                  className="py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  <ShieldAlert className="w-4 h-4" /> {isHi ? 'शिकायत दर्ज करें' : 'File Complaint'}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

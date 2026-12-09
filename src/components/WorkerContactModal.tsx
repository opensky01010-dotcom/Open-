import React, { useState } from 'react';
import { ContactRequest, Language, User, UserRole } from '../types';
import { getProfessionLabel, getTranslations } from '../data/translations';
import {
  canEmployerViewWorkerContact,
  getApproximateCoords,
  getPrivacyStrings,
  maskHomeAddress,
  maskPhoneNumber,
} from '../utils/locationPrivacy';
import {
  X,
  ShieldCheck,
  Lock,
  MapPin,
  PhoneCall,
  Send,
  CheckCircle2,
  XCircle,
  Clock,
  Navigation,
} from 'lucide-react';

interface WorkerContactModalProps {
  worker: User;
  viewerId: string;
  viewerName: string;
  viewerRole: UserRole;
  language: Language;
  contactRequests: ContactRequest[];
  onSendContactRequest: (payload: {
    worker: User;
    jobTitle: string;
    proposedDailyWage: number;
    workAreaApprox: string;
    message: string;
  }) => void;
  onReportFakeProfile?: (worker: User) => void;
  onClose: () => void;
}

export const WorkerContactModal: React.FC<WorkerContactModalProps> = ({
  worker,
  viewerId,
  viewerRole,
  language,
  contactRequests,
  onSendContactRequest,
  onReportFakeProfile,
  onClose,
}) => {
  const t = getTranslations(language);
  const p = getPrivacyStrings(language);
  const isHi = language === 'hi';

  const profLabel = worker.profession ? getProfessionLabel(worker.profession, language) : 'Worker';
  const approxArea = maskHomeAddress(worker.location.address, language);
  const approxCoords = getApproximateCoords(worker.location.lat, worker.location.lng, worker.id);

  const { allowed, request: existingReq } = canEmployerViewWorkerContact(
    worker.id,
    viewerId,
    contactRequests,
    viewerRole
  );

  const [jobTitle, setJobTitle] = useState(
    isHi ? `${profLabel} कार्य आवश्यकता` : `${profLabel} Work Requirement`
  );
  const [proposedDailyWage, setProposedDailyWage] = useState<number>(
    worker.expectedSalary ? Math.round(worker.expectedSalary / 30) : 700
  );
  const [workAreaApprox, setWorkAreaApprox] = useState(approxArea.split('(')[0].trim());
  const [message, setMessage] = useState(
    isHi
      ? 'नमस्ते, हमें आपके कौशल के अनुसार कार्य के लिए संपर्क करना है। कृपया सहमति दें।'
      : 'Hello, we need your skills for an upcoming job nearby. Please accept to connect.'
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!jobTitle.trim()) return;
    onSendContactRequest({
      worker,
      jobTitle: jobTitle.trim(),
      proposedDailyWage,
      workAreaApprox: workAreaApprox.trim() || approxArea,
      message: message.trim(),
    });
  };

  return (
    <div className="fixed inset-0 bg-black/70 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 backdrop-blur-sm">
      <div className="bg-white w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl shadow-2xl border border-slate-200 max-h-[92vh] overflow-y-auto animate-fadeIn">
        {/* Top Privacy Header */}
        <div className="bg-gradient-to-r from-emerald-800 to-teal-900 text-white p-4 sm:p-5 flex justify-between items-start gap-3">
          <div>
            <span className="inline-flex items-center gap-1 bg-white/15 text-emerald-100 text-[10px] font-bold px-2.5 py-0.5 rounded-full">
              <Lock className="w-3 h-3" /> {p.privacyBadge}
            </span>
            <h3 className="text-lg font-black mt-1.5 flex items-center gap-1.5">
              {worker.name}
              {worker.verified && <ShieldCheck className="w-4 h-4 text-emerald-300" />}
            </h3>
            <p className="text-xs text-emerald-200">
              {profLabel} • {worker.experienceYears || 2} {isHi ? 'वर्ष अनुभव' : 'yrs exp'} • ⭐{' '}
              {worker.rating}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 bg-white/15 hover:bg-white/25 rounded-xl text-white transition"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-5 space-y-4 text-xs">
          {/* Approximate Location & Exact Address Protection */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 space-y-2">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="font-bold text-slate-900 flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-emerald-700" />
                {isHi ? 'अनुमानित क्षेत्र (Public Approx Zone)' : 'Approximate Area Only'}
              </span>
              <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                {p.approxZoneBadge}
              </span>
            </div>
            <p className="text-slate-700 font-semibold">{approxArea}</p>
            <p className="text-[11px] text-slate-500 flex items-center gap-1">
              <Navigation className="w-3.5 h-3.5 text-blue-600" />
              Approx Zone Grid: {approxCoords.approxLat}, {approxCoords.approxLng} (±
              {approxCoords.zoneRadiusKm} km) • {p.exactHomeHiddenNote}
            </p>
          </div>

          {/* Protected Phone / Contact Gate */}
          <div
            className={`rounded-2xl p-3.5 border space-y-2 ${
              allowed
                ? 'bg-emerald-50 border-emerald-300'
                : 'bg-amber-50 border-amber-200'
            }`}
          >
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="font-bold text-slate-900 flex items-center gap-1.5">
                <PhoneCall className="w-4 h-4 text-emerald-700" />
                {isHi ? 'फोन व निजी संपर्क' : 'Phone & Private Contact'}
              </span>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  allowed
                    ? 'bg-emerald-700 text-white'
                    : 'bg-amber-200 text-amber-950'
                }`}
              >
                {allowed
                  ? p.contactApprovedBadge
                  : isHi
                  ? '🔒 अनुमति बिना छिपा है'
                  : '🔒 Hidden Without Consent'}
              </span>
            </div>

            {allowed ? (
              <div className="space-y-2">
                <p className="text-sm font-black text-emerald-950">{worker.phone}</p>
                <p className="text-[11px] text-emerald-800">
                  {isHi
                    ? 'कामगार ने आपका संपर्क अनुरोध स्वीकार किया है। घर का सटीक पता अभी भी निजी रहता है।'
                    : 'Worker accepted your contact request. Exact home address remains private.'}
                </p>
                <a
                  href={`tel:${worker.phone.replace(/\s+/g, '')}`}
                  className="w-full py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold inline-flex items-center justify-center gap-2 shadow"
                >
                  <PhoneCall className="w-4 h-4" />
                  <span>
                    {t.call} {worker.name}
                  </span>
                </a>
              </div>
            ) : (
              <div>
                <p className="font-mono font-bold text-slate-800 text-sm">
                  {maskPhoneNumber(worker.phone)}
                </p>
                <p className="text-[11px] text-amber-900 mt-1">{p.phoneProtectedNote}</p>
              </div>
            )}
          </div>

          {/* Contact Request Status or Form */}
          {existingReq && existingReq.status === 'pending' && (
            <div className="bg-blue-50 border border-blue-200 rounded-2xl p-3.5 flex items-start gap-2.5">
              <Clock className="w-5 h-5 text-blue-700 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-blue-950 text-xs">{p.requestPendingBadge}</h4>
                <p className="text-[11px] text-blue-800 mt-0.5">
                  {isHi
                    ? `अनुरोध कार्य: ${existingReq.jobTitle} (₹${existingReq.proposedDailyWage}/दिन) — कामगार द्वारा स्वीकार किए जाने पर फोन नंबर दिखेगा।`
                    : `Sent for: ${existingReq.jobTitle} (₹${existingReq.proposedDailyWage}/day). Phone unlocks after worker accepts.`}
                </p>
              </div>
            </div>
          )}

          {existingReq && (existingReq.status === 'rejected' || existingReq.status === 'revoked') && (
            <div className="bg-rose-50 border border-rose-200 rounded-2xl p-3.5 flex items-start gap-2.5">
              <XCircle className="w-5 h-5 text-rose-700 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-rose-950 text-xs">{p.requestRejectedBadge}</h4>
                <p className="text-[11px] text-rose-800 mt-0.5">
                  {isHi
                    ? 'कामगार की निजता का सम्मान करते हुए संपर्क नंबर और लोकेशन छिपाई गई है।'
                    : 'Worker declined or revoked contact permission. Private details remain hidden.'}
                </p>
              </div>
            </div>
          )}

          {existingReq && existingReq.status === 'accepted' && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3 flex items-center gap-2 text-emerald-900 font-semibold">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 flex-shrink-0" />
              <span>
                {isHi
                  ? `संपर्क स्वीकृत (${existingReq.respondedAt || 'आज'}) • कार्य: ${existingReq.jobTitle}`
                  : `Contact accepted (${existingReq.respondedAt || 'Today'}) • ${existingReq.jobTitle}`}
              </span>
            </div>
          )}

          {!allowed && existingReq?.status !== 'pending' && (
            <form onSubmit={handleSubmit} className="space-y-3 border-t border-slate-100 pt-3">
              <h4 className="font-black text-slate-900 text-sm">
                📩 {p.sendContactRequestBtn}
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">
                    {isHi ? 'काम का नाम *' : 'Work / Job Title *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={jobTitle}
                    onChange={(e) => setJobTitle(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">
                    {isHi ? 'प्रस्तावित दैनिक मजदूरी (₹) *' : 'Proposed Daily Wage (₹) *'}
                  </label>
                  <input
                    type="number"
                    required
                    min={200}
                    value={proposedDailyWage}
                    onChange={(e) => setProposedDailyWage(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold"
                  />
                </div>
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">
                  {isHi ? 'काम का क्षेत्र / इलाका' : 'Work Area / Landmark'}
                </label>
                <input
                  type="text"
                  required
                  value={workAreaApprox}
                  onChange={(e) => setWorkAreaApprox(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">
                  {isHi ? 'कामगार के लिए संदेश' : 'Message for Worker'}
                </label>
                <textarea
                  rows={2}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow"
              >
                <Send className="w-4 h-4" />
                <span>{p.sendContactRequestBtn}</span>
              </button>
            </form>
          )}

          {onReportFakeProfile && (
            <div className="pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => onReportFakeProfile(worker)}
                className="w-full py-2 bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-800 rounded-xl font-bold text-[11px] transition"
              >
                🚫 {isHi ? 'नकली प्रोफाइल / धोखाधड़ी रिपोर्ट करें' : 'Report Fake Profile / Fraud'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

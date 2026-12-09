import React, { useState } from 'react';
import {
  AdminLocationAccessRequest,
  ContactRequest,
  Language,
  WorkerPrivacySettings,
} from '../types';
import { getPrivacyStrings } from '../utils/locationPrivacy';
import {
  ShieldCheck,
  Navigation,
  Lock,
  CheckCircle2,
  XCircle,
  Ban,
  Power,
  ShieldAlert,
  EyeOff,
} from 'lucide-react';

interface PrivacySafetyPanelProps {
  language: Language;
  privacy: WorkerPrivacySettings;
  available: boolean;
  contactRequests: ContactRequest[];
  adminAccessRequests?: AdminLocationAccessRequest[];
  compact?: boolean;
  onToggleLocationConsent: (allow: boolean) => void;
  onRevokeLocationConsent: () => void;
  onToggleAutoDisableOnComplete: (val: boolean) => void;
  onToggleAdminEmergencyAccess: (val: boolean) => void;
  onRespondContactRequest: (requestId: string, action: 'accepted' | 'rejected' | 'revoked') => void;
  onRespondAdminAccessRequest?: (requestId: string, action: 'approved' | 'denied') => void;
}

export const PrivacySafetyPanel: React.FC<PrivacySafetyPanelProps> = ({
  language,
  privacy,
  available,
  contactRequests,
  adminAccessRequests = [],
  compact = false,
  onToggleLocationConsent,
  onRevokeLocationConsent,
  onToggleAutoDisableOnComplete,
  onToggleAdminEmergencyAccess,
  onRespondContactRequest,
  onRespondAdminAccessRequest,
}) => {
  const p = getPrivacyStrings(language);
  const isHi = language === 'hi';
  const [confirmEnableConsent, setConfirmEnableConsent] = useState(false);

  const pendingContactReqs = contactRequests.filter((r) => r.status === 'pending');
  const respondedContactReqs = contactRequests.filter((r) => r.status !== 'pending');
  const pendingAdminReqs = adminAccessRequests.filter((r) => r.status === 'pending');

  return (
    <div className="bg-white border border-blue-200 rounded-2xl p-4 space-y-4 shadow-sm text-xs">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-blue-100 text-blue-700 rounded-xl">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-black text-slate-900 text-sm">🛡️ {p.privacyBadge}</h4>
            <p className="text-[11px] text-slate-600">
              {privacy.locationSharingConsent
                ? `${p.locationOn} • ${p.exactHomeHiddenNote}`
                : `${p.locationOff} • ${p.phoneProtectedNote}`}
            </p>
          </div>
        </div>
        <span
          className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
            privacy.locationSharingConsent
              ? 'bg-emerald-100 text-emerald-800'
              : 'bg-rose-100 text-rose-800'
          }`}
        >
          {privacy.locationSharingConsent ? '● Location ON' : '○ Location OFF'}
        </span>
      </div>

      {/* Location ON/OFF + Explicit Consent + Instant Revoke */}
      <div className="bg-blue-50/80 border border-blue-200 rounded-2xl p-3.5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Navigation className="w-4 h-4 text-blue-700" />
            <div>
              <p className="font-bold text-blue-950">
                {isHi
                  ? 'सार्वजनिक मैप पर अनुमानित लोकेशन अनुमति'
                  : 'Public Map Approximate Location Consent'}
              </p>
              <p className="text-[11px] text-blue-800">
                {privacy.locationSharingConsent
                  ? isHi
                    ? `अंतिम अपडेट: ${privacy.consentUpdatedAt} • केवल ~1.5 km अनुमानित क्षेत्र दिखता है`
                    : `Updated: ${privacy.consentUpdatedAt} • Shows ~1.5 km approximate zone only`
                  : isHi
                  ? `लोकेशन बंद है${privacy.revokedAt ? ` (वापस लिया: ${privacy.revokedAt})` : ''} — मैप पर आपकी पिन नहीं दिखेगी`
                  : `Hidden from public map${privacy.revokedAt ? ` (Revoked: ${privacy.revokedAt})` : ''}`}
              </p>
            </div>
          </div>

          {privacy.locationSharingConsent ? (
            <button
              type="button"
              onClick={onRevokeLocationConsent}
              className="px-3.5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold inline-flex items-center gap-1.5 shadow-sm"
            >
              <Ban className="w-3.5 h-3.5" />
              <span>{p.revokeNowBtn}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmEnableConsent(true)}
              className="px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold inline-flex items-center gap-1.5 shadow-sm"
            >
              <Power className="w-3.5 h-3.5" />
              <span>{p.enableLocationBtn}</span>
            </button>
          )}
        </div>

        {/* Explicit Consent Dialog before Turning Location ON */}
        {confirmEnableConsent && !privacy.locationSharingConsent && (
          <div className="bg-white border border-emerald-300 rounded-xl p-3 space-y-2">
            <p className="font-bold text-slate-900">
              {isHi
                ? 'स्पष्ट सहमति पुष्टि: क्या आप केवल ~1.5 km अनुमानित लोकेशन मैप पर दिखाने की अनुमति देते हैं?'
                : 'Explicit Consent: Allow showing ONLY your ~1.5 km approximate zone on the public map?'}
            </p>
            <p className="text-[11px] text-slate-600">
              {isHi
                ? 'आपका घर का सटीक पता और मोबाइल नंबर कभी भी सार्वजनिक नहीं दिखाया जाएगा और आप कभी भी यह अनुमति वापस ले सकते हैं।'
                : 'Exact home address and phone number stay strictly hidden. You can revoke anytime.'}
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  onToggleLocationConsent(true);
                  setConfirmEnableConsent(false);
                }}
                className="px-3 py-1.5 bg-emerald-700 text-white rounded-lg font-bold"
              >
                {isHi ? 'हाँ, स्पष्ट अनुमति दें' : 'Yes, Give Consent'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmEnableConsent(false)}
                className="px-3 py-1.5 bg-slate-200 text-slate-800 rounded-lg font-bold"
              >
                {isHi ? 'रद्द करें' : 'Cancel'}
              </button>
            </div>
          </div>
        )}

        {/* Privacy Guarantees Chips */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px] pt-1">
          <div className="bg-white border border-blue-100 rounded-xl px-2.5 py-2 font-semibold text-slate-700 flex items-center gap-1.5">
            <EyeOff className="w-3.5 h-3.5 text-emerald-700 flex-shrink-0" />
            <span>{p.exactHomeHiddenNote}</span>
          </div>
          <div className="bg-white border border-blue-100 rounded-xl px-2.5 py-2 font-semibold text-slate-700 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-blue-700 flex-shrink-0" />
            <span>{p.approxZoneBadge}</span>
          </div>
          <div className="bg-white border border-blue-100 rounded-xl px-2.5 py-2 font-semibold text-slate-700 flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-amber-700 flex-shrink-0" />
            <span>{p.phoneProtectedNote}</span>
          </div>
        </div>
      </div>

      {/* Auto-Disable Availability Toggle + Zero-Trust Admin Emergency Permission */}
      {!compact && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-3 flex items-start justify-between gap-2">
            <div>
              <h5 className="font-bold text-emerald-950">{p.autoOffTitle}</h5>
              <p className="text-[11px] text-emerald-800 mt-0.5">
                {p.autoOffDesc} ({available ? 'Active' : 'Currently OFF'})
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                onToggleAutoDisableOnComplete(!privacy.autoDisableAvailabilityOnComplete)
              }
              className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap ${
                privacy.autoDisableAvailabilityOnComplete
                  ? 'bg-emerald-700 text-white'
                  : 'bg-slate-200 text-slate-700'
              }`}
            >
              {privacy.autoDisableAvailabilityOnComplete ? 'Auto-OFF ON' : 'OFF'}
            </button>
          </div>

          <div className="bg-amber-50/80 border border-amber-200 rounded-2xl p-3 flex items-start justify-between gap-2">
            <div>
              <h5 className="font-bold text-amber-950">
                {isHi
                  ? 'Admin आपातकालीन लोकेशन अनुमति'
                  : 'Admin Emergency Location Access'}
              </h5>
              <p className="text-[11px] text-amber-900 mt-0.5">
                {privacy.allowAdminEmergencyAccess
                  ? isHi
                    ? 'केवल वैध सुरक्षा कारण पर अनुमति दी गई'
                    : 'Allowed only with valid safety audit reason'
                  : isHi
                  ? 'बंद है — Admin भी निजी लोकेशन नहीं देख सकता'
                  : 'Blocked — Even Admin cannot see private location'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onToggleAdminEmergencyAccess(!privacy.allowAdminEmergencyAccess)}
              className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap ${
                privacy.allowAdminEmergencyAccess
                  ? 'bg-amber-700 text-white'
                  : 'bg-slate-800 text-white'
              }`}
            >
              {privacy.allowAdminEmergencyAccess ? 'Allowed' : 'Blocked 🔒'}
            </button>
          </div>
        </div>
      )}

      {/* Pending Admin Location Permission Requests */}
      {pendingAdminReqs.length > 0 && onRespondAdminAccessRequest && (
        <div className="bg-rose-50 border border-rose-300 rounded-2xl p-3.5 space-y-2.5">
          <h5 className="font-black text-rose-950 flex items-center gap-1.5">
            <ShieldAlert className="w-4 h-4 text-rose-700" />
            {isHi
              ? `Admin द्वारा लोकेशन देखने की अनुमति अनुरोध (${pendingAdminReqs.length})`
              : `Admin Location Access Requests (${pendingAdminReqs.length})`}
          </h5>
          {pendingAdminReqs.map((req) => (
            <div
              key={req.id}
              className="bg-white border border-rose-200 rounded-xl p-3 flex flex-col sm:flex-row justify-between gap-2"
            >
              <div>
                <p className="font-bold text-slate-900">
                  {req.adminName} • {req.validPurpose}
                </p>
                <p className="text-[11px] text-slate-700">{req.reasonNote}</p>
                <span className="text-[10px] text-slate-400">{req.requestedAt}</span>
              </div>
              <div className="flex gap-2 items-center">
                <button
                  type="button"
                  onClick={() => onRespondAdminAccessRequest(req.id, 'approved')}
                  className="px-3 py-1.5 bg-emerald-700 text-white rounded-lg font-bold"
                >
                  {isHi ? 'अनुमति दें' : 'Approve'}
                </button>
                <button
                  type="button"
                  onClick={() => onRespondAdminAccessRequest(req.id, 'denied')}
                  className="px-3 py-1.5 bg-rose-600 text-white rounded-lg font-bold"
                >
                  {isHi ? 'मना करें' : 'Deny'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Incoming Contact Requests Inbox */}
      <div className="space-y-2.5 border-t border-slate-100 pt-3">
        <div className="flex items-center justify-between gap-2">
          <h5 className="font-black text-slate-900">
            📩{' '}
            {isHi
              ? `संपर्क अनुरोध इनबॉक्स (${pendingContactReqs.length} नए / ${contactRequests.length} कुल)`
              : `Contact Request Inbox (${pendingContactReqs.length} Pending / ${contactRequests.length} Total)`}
          </h5>
        </div>

        {contactRequests.length === 0 ? (
          <p className="text-[11px] text-slate-500 italic bg-slate-50 p-3 rounded-xl border border-slate-200">
            {isHi
              ? 'अभी कोई नया संपर्क अनुरोध नहीं है। बिना आपकी स्वीकृति कोई भी आपका नंबर नहीं देख सकता।'
              : 'No contact requests yet. Nobody can see your phone number until you accept.'}
          </p>
        ) : (
          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {[...pendingContactReqs, ...respondedContactReqs].map((req) => (
              <div
                key={req.id}
                className={`p-3 rounded-xl border space-y-2 ${
                  req.status === 'pending'
                    ? 'bg-amber-50/70 border-amber-300'
                    : req.status === 'accepted'
                    ? 'bg-emerald-50/70 border-emerald-200'
                    : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div className="flex flex-wrap justify-between items-start gap-2">
                  <div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-bold text-slate-900">{req.employerName}</span>
                      <span className="text-[10px] bg-white border border-slate-200 px-2 py-0.5 rounded-full font-bold uppercase text-slate-700">
                        {req.employerRole}
                      </span>
                      {req.employerVerified && (
                        <span className="text-[10px] text-emerald-700 font-bold">
                          ✓ Verified
                        </span>
                      )}
                    </div>
                    <p className="font-semibold text-slate-800 mt-0.5">
                      {req.jobTitle} • ₹{req.proposedDailyWage}/{isHi ? 'दिन' : 'day'}
                    </p>
                    <p className="text-[11px] text-slate-600">
                      📍 {req.workAreaApprox} • {req.createdAt}
                    </p>
                    {req.message && (
                      <p className="text-[11px] text-slate-700 bg-white/80 px-2.5 py-1 rounded-lg border border-slate-200 mt-1">
                        "{req.message}"
                      </p>
                    )}
                  </div>

                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      req.status === 'pending'
                        ? 'bg-amber-200 text-amber-950'
                        : req.status === 'accepted'
                        ? 'bg-emerald-700 text-white'
                        : 'bg-rose-100 text-rose-800'
                    }`}
                  >
                    {req.status === 'pending'
                      ? isHi
                        ? '⏳ प्रतीक्षारत'
                        : 'Pending'
                      : req.status === 'accepted'
                      ? isHi
                        ? '✓ स्वीकृत'
                        : 'Accepted'
                      : isHi
                      ? 'अस्वीकृत / रद्द'
                      : 'Declined / Revoked'}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {req.status === 'pending' && (
                    <>
                      <button
                        type="button"
                        onClick={() => onRespondContactRequest(req.id, 'accepted')}
                        className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg font-bold inline-flex items-center gap-1"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{isHi ? 'स्वीकार करें (संपर्क साझा करें)' : 'Accept Request'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onRespondContactRequest(req.id, 'rejected')}
                        className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg font-bold inline-flex items-center gap-1"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>{isHi ? 'अस्वीकार करें' : 'Reject'}</span>
                      </button>
                    </>
                  )}
                  {req.status === 'accepted' && (
                    <button
                      type="button"
                      onClick={() => onRespondContactRequest(req.id, 'revoked')}
                      className="px-3 py-1.5 bg-white border border-rose-300 text-rose-700 hover:bg-rose-50 rounded-lg font-bold inline-flex items-center gap-1"
                    >
                      <Ban className="w-3.5 h-3.5" />
                      <span>{isHi ? 'संपर्क अनुमति रद्द करें' : 'Revoke Contact'}</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

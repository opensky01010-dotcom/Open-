import React, { useState, useEffect } from 'react';
import {
  ADMIN_BOOTSTRAP_EMAIL,
  auth,
  googleProvider,
  isAdminFirebaseUser,
  signInWithPopup,
  type FirebaseAuthUser,
} from '../firebase';
import {
  AdminAuditActionRecord,
  FraudActionType,
  FraudReportRecord,
  FraudReportStatus,
  Language,
  VerificationAccountRole,
  VerificationPublicProfile,
  VerificationRequestRecord,
} from '../types';
import { getVerificationStrings } from '../data/verificationTranslations';
import {
  adminRequestReVerification,
  adminResolveFraudReport,
  adminReviewVerificationRequest,
  adminSetAccountStatus,
  fetchAdminModerationData,
} from '../services/verificationService';
import { verifyAdminAccess } from '../services/accountabilityService';
import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Ban,
  Lock,
  RefreshCw,
  AlertTriangle,
  History,
  UserCheck,
  Filter,
  FileCheck,
} from 'lucide-react';

interface AdminVerificationPanelProps {
  language: Language;
  onSyncBlockedName?: (displayName: string, blocked: boolean) => void;
}

export const AdminVerificationPanel: React.FC<AdminVerificationPanelProps> = ({
  language,
  onSyncBlockedName,
}) => {
  const v = getVerificationStrings(language);
  const isHi = language === 'hi';

  const [authUser, setAuthUser] = useState<FirebaseAuthUser | null>(auth.currentUser);
  const [isAuthorizedAdmin, setIsAuthorizedAdmin] = useState<boolean>(() =>
    isAdminFirebaseUser(auth.currentUser)
  );
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [requests, setRequests] = useState<VerificationRequestRecord[]>([]);
  const [publicProfiles, setPublicProfiles] = useState<VerificationPublicProfile[]>([]);
  const [fraudReports, setFraudReports] = useState<FraudReportRecord[]>([]);
  const [auditLogs, setAuditLogs] = useState<AdminAuditActionRecord[]>([]);

  // Filtering
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [roleFilter, setRoleFilter] = useState<
    'all' | 'worker' | 'farmer' | 'contractor' | 'company' | 'homeowner' | 'workshop_owner'
  >('all');
  const [accountStatusFilter, setAccountStatusFilter] = useState<'all' | 'approved' | 'pending_review' | 'rejected' | 're_verification_required' | 'suspended' | 'blocked'>('all');

  const [reviewNoteMap, setReviewNoteMap] = useState<Record<string, string>>({});
  const [accountReasonMap, setAccountReasonMap] = useState<Record<string, string>>({});
  const [reportActionMap, setReportActionMap] = useState<Record<string, FraudActionType>>({});
  const [reportNoteMap, setReportNoteMap] = useState<Record<string, string>>({});
  const [subTab, setSubTab] = useState<'requests' | 'accounts' | 'fraud' | 'audit'>('requests');

  useEffect(() => {
    const unsub = auth.onAuthStateChanged((user) => {
      setAuthUser(user);
      void verifyAdminAccess(user).then((res) => setIsAuthorizedAdmin(res.isAdmin));
    });
    return unsub;
  }, []);

  const loadData = async () => {
    if (!isAuthorizedAdmin) return;
    setLoading(true);
    try {
      const data = await fetchAdminModerationData();
      setRequests(data.requests);
      setPublicProfiles(data.publicProfiles);
      setFraudReports(data.fraudReports);
      setAuditLogs(data.auditLogs);
    } catch (err) {
      setStatusMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Failed to load Admin moderation data.',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthorizedAdmin) {
      void loadData();
    }
  }, [isAuthorizedAdmin]);

  const handleReviewRequest = async (
    req: VerificationRequestRecord,
    decision: 'approved' | 'rejected'
  ) => {
    const note =
      reviewNoteMap[req.id]?.trim() ||
      (decision === 'approved' ? 'Identity & proof details reviewed and approved' : '');
    if (decision === 'rejected' && note.length < 3) {
      setStatusMsg({
        type: 'err',
        text: isHi
          ? 'अस्वीकृत (Reject) करने से पहले कारण लिखना अनिवार्य है।'
          : 'Provide a clear reason before rejecting a verification request.',
      });
      return;
    }

    try {
      await adminReviewVerificationRequest({
        request: req,
        decision,
        adminNote: note,
      });
      setStatusMsg({
        type: 'ok',
        text: isHi
          ? `✅ ${req.applicantName} का सत्यापन ${decision === 'approved' ? 'स्वीकृत' : 'अस्वीकृत'} किया गया व ऑडिट लॉग सहेजा गया।`
          : `✅ Verification ${decision} for ${req.applicantName} and logged to audit trail.`,
      });
      await loadData();
    } catch (err) {
      setStatusMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Action failed.',
      });
    }
  };

  const handleAccountAction = async (
    profile: VerificationPublicProfile,
    newStatus: 'suspended' | 'blocked' | 'approved' | 'unverified'
  ) => {
    const reason = accountReasonMap[profile.userId]?.trim() || '';
    if (reason.length < 5) {
      setStatusMsg({
        type: 'err',
        text: isHi
          ? 'बिना जांच / वैध कारण (कम से कम 5 अक्षर) के कोई अकाउंट निलंबित या ब्लॉक न करें।'
          : 'Investigation rule: enter a documented reason (min 5 chars) before changing account status.',
      });
      return;
    }

    try {
      await adminSetAccountStatus({
        profile,
        newStatus,
        reason,
      });
      onSyncBlockedName?.(
        profile.displayName,
        newStatus === 'suspended' || newStatus === 'blocked'
      );
      setStatusMsg({
        type: 'ok',
        text: isHi
          ? `✅ ${profile.displayName} की स्थिति "${newStatus}" पर अपडेट की गई।`
          : `✅ Updated ${profile.displayName} status to ${newStatus}.`,
      });
      await loadData();
    } catch (err) {
      setStatusMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Status update failed.',
      });
    }
  };

  const handleRequestReVerification = async (profile: VerificationPublicProfile) => {
    const reason = accountReasonMap[profile.userId]?.trim() || '';
    if (reason.length < 5) {
      setStatusMsg({
        type: 'err',
        text: isHi
          ? 'पुनः सत्यापन का अनुरोध करने से पहले वैध कारण (कम से कम 5 अक्षर) दर्ज करें।'
          : 'Enter a documented reason (min 5 chars) before requesting re-verification.',
      });
      return;
    }

    try {
      await adminRequestReVerification({ profile, reason });
      setStatusMsg({
        type: 'ok',
        text: isHi
          ? `✅ ${profile.displayName} से पुनः सत्यापन का अनुरोध किया गया।`
          : `✅ Re-verification requested from ${profile.displayName}.`,
      });
      await loadData();
    } catch (err) {
      setStatusMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Re-verification request failed.',
      });
    }
  };

  const handleResolveReport = async (
    rep: FraudReportRecord,
    status: FraudReportStatus
  ) => {
    const note = reportNoteMap[rep.id]?.trim() || '';
    const actionTaken = reportActionMap[rep.id] || (status === 'dismissed' ? 'none' : 'warning_issued');
    if (note.length < 5) {
      setStatusMsg({
        type: 'err',
        text: isHi
          ? 'कार्रवाई से पहले जांच निष्कर्ष / समाधान नोट (कम से कम 5 अक्षर) लिखें।'
          : 'Enter investigation resolution note (min 5 chars) before updating report.',
      });
      return;
    }

    try {
      await adminResolveFraudReport({
        report: rep,
        status,
        actionTaken,
        resolutionNote: note,
      });
      setStatusMsg({
        type: 'ok',
        text: isHi
          ? `✅ रिपोर्ट (${rep.targetName}) अपडेट हुई व ऑडिट लॉग दर्ज हुआ।`
          : `✅ Updated fraud report for ${rep.targetName}.`,
      });
      await loadData();
    } catch (err) {
      setStatusMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Report update failed.',
      });
    }
  };

  // Filtered lists
  const filteredRequests = requests.filter((r) => {
    if (statusFilter !== 'all' && r.status !== statusFilter) return false;
    if (roleFilter !== 'all') {
      if (roleFilter === 'workshop_owner') {
        const isWorkshop =
          r.businessInfo?.toLowerCase().includes('workshop') ||
          r.businessName?.toLowerCase().includes('workshop');
        if (!isWorkshop) return false;
      } else if (r.applicantRole !== roleFilter) {
        return false;
      }
    }
    return true;
  });

  const filteredProfiles = publicProfiles.filter((p) => {
    if (accountStatusFilter !== 'all' && p.verificationStatus !== accountStatusFilter) {
      return false;
    }
    return true;
  });

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-emerald-300 p-5 space-y-4 text-xs">
      <div className="flex flex-wrap justify-between items-center gap-2 border-b border-slate-100 pb-3">
        <div>
          <h3 className="font-black text-slate-900 text-sm sm:text-base flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-emerald-700" />
            {isHi ? 'प्रशासक पहचान सत्यापन एवं नियंत्रण पैनल' : 'Admin Identity Verification & Moderation Panel'}
          </h3>
          <p className="text-[11px] text-slate-500 mt-0.5">
            {isHi
              ? `केवल अधिकृत Firebase Admin (${ADMIN_BOOTSTRAP_EMAIL}) द्वारा लाइव जांच, अनुमोदन व ऑडिट ट्रैकिंग`
              : `Protected live Firestore moderation & atomic audit logging (${ADMIN_BOOTSTRAP_EMAIL})`}
          </p>
        </div>

        {isAuthorizedAdmin && (
          <button
            type="button"
            onClick={() => void loadData()}
            className="px-3 py-1.5 bg-emerald-100 hover:bg-emerald-200 text-emerald-900 rounded-xl font-bold inline-flex items-center gap-1"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            {isHi ? 'रीफ्रेश' : 'Refresh'}
          </button>
        )}
      </div>

      {!isAuthorizedAdmin ? (
        <div className="bg-amber-50 border border-amber-300 rounded-2xl p-4 space-y-3">
          <div className="flex items-start gap-2.5">
            <Lock className="w-5 h-5 text-amber-800 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold text-amber-950 text-sm">
                {isHi
                  ? 'Firebase सत्यापित Admin Google लॉगिन आवश्यक'
                  : 'Verified Firebase Admin Google Sign-In Required'}
              </h4>
              <p className="text-amber-900 mt-0.5">
                {isHi
                  ? `सत्यापन स्वीकृति, अस्वीकृति व ब्लॉक कार्रवाई केवल अधिकृत एडमिन (${ADMIN_BOOTSTRAP_EMAIL}) द्वारा ही संभव है। साधारण यूजर स्वयं को सत्यापित नहीं कर सकते।`
                  : `Self-verification is strictly prohibited. Only verified Admin login (${ADMIN_BOOTSTRAP_EMAIL}) passes Firestore security rules.`}
              </p>
              {authUser && (
                <p className="text-[11px] text-rose-800 font-bold mt-1">
                  Signed in as: {authUser.email || authUser.phoneNumber || authUser.uid} (Not authorized Admin)
                </p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={() => void signInWithPopup(auth, googleProvider)}
            className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold shadow"
          >
            🔐 {isHi ? 'Admin Google खाते से लॉगिन करें' : 'Sign In as Admin with Google'}
          </button>
        </div>
      ) : (
        <>
          {statusMsg && (
            <div
              className={`p-3 rounded-xl font-bold border ${
                statusMsg.type === 'ok'
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                  : 'bg-rose-50 border-rose-300 text-rose-900'
              }`}
            >
              {statusMsg.text}
            </div>
          )}

          {/* Sub-Tabs */}
          <div className="flex flex-wrap bg-slate-100 p-1 rounded-2xl font-bold gap-1">
            <button
              type="button"
              onClick={() => setSubTab('requests')}
              className={`px-3 py-2 rounded-xl transition ${
                subTab === 'requests' ? 'bg-emerald-700 text-white shadow' : 'text-slate-700'
              }`}
            >
              🪪 {isHi ? 'सत्यापन अनुरोध (Queue)' : 'Verification Queue'} ({requests.length})
            </button>
            <button
              type="button"
              onClick={() => setSubTab('accounts')}
              className={`px-3 py-2 rounded-xl transition ${
                subTab === 'accounts' ? 'bg-slate-900 text-white shadow' : 'text-slate-700'
              }`}
            >
              🛡️ {isHi ? 'उपयोगकर्ता प्रोफाइल व नियंत्रण' : 'Accounts Control'} ({publicProfiles.length})
            </button>
            <button
              type="button"
              onClick={() => setSubTab('fraud')}
              className={`px-3 py-2 rounded-xl transition ${
                subTab === 'fraud' ? 'bg-rose-700 text-white shadow' : 'text-slate-700'
              }`}
            >
              🚨 {isHi ? 'धोखाधड़ी रिपोर्ट' : 'Fraud Reports'} ({fraudReports.length})
            </button>
            <button
              type="button"
              onClick={() => setSubTab('audit')}
              className={`px-3 py-2 rounded-xl transition ${
                subTab === 'audit' ? 'bg-indigo-700 text-white shadow' : 'text-slate-700'
              }`}
            >
              📜 {v.auditLogsTitle} ({auditLogs.length})
            </button>
          </div>

          {/* Verification Requests Tab */}
          {subTab === 'requests' && (
            <div className="space-y-3">
              {/* Filter Toolbar */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-1.5 font-bold text-slate-700">
                  <Filter className="w-4 h-4 text-emerald-700" />
                  <span>{isHi ? 'फ़िल्टर:' : 'Filter:'}</span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value as any)}
                    className="bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 font-bold text-slate-800 text-[11px]"
                  >
                    <option value="all">{isHi ? 'सभी स्थितियाँ (All Status)' : 'All Status'}</option>
                    <option value="pending">{isHi ? '⏳ लंबित (Pending)' : 'Pending'}</option>
                    <option value="approved">{isHi ? '✓ स्वीकृत (Approved)' : 'Approved'}</option>
                    <option value="rejected">{isHi ? '✕ अस्वीकृत (Rejected)' : 'Rejected'}</option>
                  </select>

                  <select
                    value={roleFilter}
                    onChange={(e) => setRoleFilter(e.target.value as any)}
                    className="bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 font-bold text-slate-800 text-[11px]"
                  >
                    <option value="all">{isHi ? 'सभी भूमिकाएँ (All Roles)' : 'All Roles'}</option>
                    <option value="worker">👷 Worker (मजदूर)</option>
                    <option value="farmer">🌾 Farmer (किसान)</option>
                    <option value="contractor">🔨 Contractor (ठेकेदार)</option>
                    <option value="company">🏢 Company (कंपनी)</option>
                    <option value="homeowner">🏡 Homeowner (घर मालिक)</option>
                    <option value="workshop_owner">🛠️ Workshop Owner (वर्कशॉप)</option>
                  </select>
                </div>
              </div>

              {filteredRequests.length === 0 ? (
                <p className="text-slate-500 italic p-4 bg-slate-50 rounded-xl border border-slate-200 text-center">
                  {isHi
                    ? 'चुने गए फ़िल्टर अनुसार कोई सत्यापन अनुरोध नहीं मिला।'
                    : 'No verification requests matching the selected filters.'}
                </p>
              ) : (
                filteredRequests.map((req) => (
                  <div
                    key={req.id}
                    className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-2.5 shadow-sm"
                  >
                    <div className="flex flex-wrap justify-between items-start gap-2">
                      <div>
                        <h4 className="font-black text-slate-900 text-sm flex items-center gap-1.5">
                          <span>{req.applicantName}</span>
                          <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] uppercase font-bold">
                            {req.applicantRole}
                          </span>
                        </h4>

                        {/* Masked Proof Summary */}
                        <div className="text-[11px] text-slate-700 mt-1 space-y-0.5">
                          <p>
                            Phone OTP:{' '}
                            <strong className={req.mobileVerified ? 'text-emerald-700' : 'text-rose-700'}>
                              {req.mobileVerified ? '✓ Verified (OTP Confirmed)' : '✕ Not OTP Verified'}
                            </strong>
                          </p>
                          <p>
                            Aadhaar (Masked):{' '}
                            <strong>{req.aadhaarMasked || (isHi ? 'नहीं दिया / वैकल्पिक' : 'None')}</strong>
                          </p>
                          {req.panMasked && (
                            <p>
                              PAN (Masked): <strong>{req.panMasked}</strong>
                            </p>
                          )}
                          {req.businessName && (
                            <p className="text-blue-900 font-semibold">
                              🏢 Business / Workshop / Farm: <strong>{req.businessName}</strong>
                            </p>
                          )}
                          {req.businessInfo && (
                            <p className="text-slate-600">
                              ℹ️ Details: <strong>{req.businessInfo}</strong>
                            </p>
                          )}
                          {req.skills && (
                            <p className="text-emerald-900 font-semibold">
                              🛠️ Skills: {req.skills} ({req.experienceYears ?? 0} yrs experience)
                            </p>
                          )}
                        </div>
                      </div>

                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase ${
                          req.status === 'approved'
                            ? 'bg-emerald-600 text-white'
                            : req.status === 'rejected'
                            ? 'bg-rose-600 text-white'
                            : 'bg-amber-200 text-amber-950'
                        }`}
                      >
                        {req.status}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-2 items-center pt-1 border-t border-slate-200 mt-2">
                      <input
                        type="text"
                        value={reviewNoteMap[req.id] || ''}
                        onChange={(e) =>
                          setReviewNoteMap((prev) => ({ ...prev, [req.id]: e.target.value }))
                        }
                        placeholder={
                          isHi
                            ? 'जांच टिप्पणी / अस्वीकृति का अनिवार्य कारण...'
                            : 'Review note / mandatory rejection reason...'
                        }
                        className="flex-1 min-w-[200px] bg-white border border-slate-300 rounded-xl px-3 py-1.5"
                      />
                      <button
                        type="button"
                        onClick={() => void handleReviewRequest(req, 'approved')}
                        className="px-3.5 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold inline-flex items-center gap-1 shadow-sm"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> {isHi ? 'स्वीकृत करें (Approve)' : 'Approve'}
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleReviewRequest(req, 'rejected')}
                        className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold inline-flex items-center gap-1 shadow-sm"
                      >
                        <XCircle className="w-3.5 h-3.5" /> {isHi ? 'अस्वीकृत करें (Reject)' : 'Reject'}
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Accounts Control Tab */}
          {subTab === 'accounts' && (
            <div className="space-y-3">
              {/* Account Status Filter */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-slate-700 flex items-center gap-1">
                  <Filter className="w-4 h-4 text-slate-700" />
                  {isHi ? 'खाता स्थिति फ़िल्टर:' : 'Account Status Filter:'}
                </span>
                <select
                  value={accountStatusFilter}
                  onChange={(e) => setAccountStatusFilter(e.target.value as any)}
                  className="bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 font-bold text-slate-800 text-[11px]"
                >
                  <option value="all">{isHi ? 'सभी प्रोफाइल (All)' : 'All Profiles'}</option>
                  <option value="approved">{isHi ? '✓ स्वीकृत (Approved)' : 'Approved'}</option>
                  <option value="pending_review">{isHi ? '⏳ समीक्षाधीन (Pending Review)' : 'Pending Review'}</option>
                  <option value="re_verification_required">{isHi ? '🔄 पुनः सत्यापन आवश्यक' : 'Re-verification Required'}</option>
                  <option value="rejected">{isHi ? '✕ अस्वीकृत (Rejected)' : 'Rejected'}</option>
                  <option value="suspended">{isHi ? '⏸ निलंबित (Suspended)' : 'Suspended'}</option>
                  <option value="blocked">{isHi ? '🚫 ब्लॉक (Blocked)' : 'Blocked'}</option>
                </select>
              </div>

              {filteredProfiles.length === 0 ? (
                <p className="text-slate-500 italic p-4 bg-slate-50 rounded-xl border border-slate-200 text-center">
                  {isHi ? 'कोई मेल खाती प्रोफाइल नहीं मिली।' : 'No public profiles found for this filter.'}
                </p>
              ) : (
                filteredProfiles.map((prof) => (
                  <div
                    key={prof.userId}
                    className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-2.5 shadow-sm"
                  >
                    <div className="flex flex-wrap justify-between items-center gap-2">
                      <div>
                        <span className="font-black text-slate-900 text-sm">
                          {prof.displayName} ({prof.accountRole})
                        </span>
                        <p className="text-[11px] text-slate-600">
                          OTP: {prof.mobileVerified ? '✓ Verified' : '✕ No'} • ID Verified:{' '}
                          {prof.identityVerified ? '✓ Verified' : '✕ No'} • Available:{' '}
                          {prof.available ? 'ON' : 'OFF'}
                        </p>
                        {prof.businessName && (
                          <p className="text-[11px] text-blue-900 font-semibold">
                            {prof.businessName} {prof.businessType ? `(${prof.businessType})` : ''}
                          </p>
                        )}
                        {prof.adminRemarks && (
                          <p className="text-[11px] text-amber-800">
                            <strong>Note:</strong> {prof.adminRemarks}
                          </p>
                        )}
                      </div>
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase ${
                          prof.verificationStatus === 'approved'
                            ? 'bg-emerald-700 text-white'
                            : prof.verificationStatus === 'suspended' ||
                              prof.verificationStatus === 'blocked'
                            ? 'bg-rose-700 text-white'
                            : prof.verificationStatus === 're_verification_required'
                            ? 'bg-orange-600 text-white'
                            : 'bg-slate-200 text-slate-800'
                        }`}
                      >
                        {prof.verificationStatus}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-2 items-center border-t border-slate-200 pt-2">
                      <input
                        type="text"
                        value={accountReasonMap[prof.userId] || ''}
                        onChange={(e) =>
                          setAccountReasonMap((prev) => ({
                            ...prev,
                            [prof.userId]: e.target.value,
                          }))
                        }
                        placeholder={
                          isHi
                            ? 'अनिवार्य जांच कारण (कम से कम 5 अक्षर)...'
                            : 'Mandatory investigation reason (min 5 chars)...'
                        }
                        className="flex-1 min-w-[200px] bg-white border border-slate-300 rounded-xl px-3 py-1.5"
                      />
                      <button
                        type="button"
                        onClick={() => void handleAccountAction(prof, 'suspended')}
                        className="px-2.5 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl font-bold text-[11px]"
                      >
                        ⏸ {v.suspendBtn}
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleAccountAction(prof, 'blocked')}
                        className="px-2.5 py-1.5 bg-rose-700 hover:bg-rose-800 text-white rounded-xl font-bold inline-flex items-center gap-1 text-[11px]"
                      >
                        <Ban className="w-3.5 h-3.5" /> {v.blockBtn}
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleRequestReVerification(prof)}
                        className="px-2.5 py-1.5 bg-orange-600 hover:bg-orange-700 text-white rounded-xl font-bold inline-flex items-center gap-1 text-[11px]"
                      >
                        <RefreshCw className="w-3.5 h-3.5" /> {isHi ? 'पुनः सत्यापन मांगें' : 'Request Re-verify'}
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleAccountAction(prof, 'unverified')}
                        className="px-2.5 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold text-[11px]"
                      >
                        ✓ {v.unblockBtn}
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Fraud Reports Tab */}
          {subTab === 'fraud' && (
            <div className="space-y-3">
              {fraudReports.length === 0 ? (
                <p className="text-slate-500 italic p-4 bg-slate-50 rounded-xl border border-slate-200">
                  {isHi ? 'कोई धोखाधड़ी रिपोर्ट लंबित नहीं।' : 'No fraud reports submitted yet.'}
                </p>
              ) : (
                fraudReports.map((rep) => (
                  <div
                    key={rep.id}
                    className="bg-rose-50/60 border border-rose-200 rounded-2xl p-4 space-y-2.5"
                  >
                    <div className="flex flex-wrap justify-between items-start gap-2">
                      <div>
                        <span className="font-black text-slate-900 text-sm flex items-center gap-1.5">
                          <AlertTriangle className="w-4 h-4 text-rose-600" />
                          {rep.targetName}
                        </span>
                        <p className="text-[11px] text-slate-600">
                          Type: <strong>{rep.reportType}</strong> • Reason: {rep.reasonCategory} •
                          Reporter: {rep.reporterName}
                        </p>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full bg-white border border-rose-300 text-rose-900 font-bold text-[10px]">
                        {rep.status} ({rep.actionTaken})
                      </span>
                    </div>

                    <p className="text-slate-800 bg-white border border-rose-100 rounded-xl p-2.5">
                      {rep.description}
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <select
                        value={reportActionMap[rep.id] || 'warning_issued'}
                        onChange={(e) =>
                          setReportActionMap((prev) => ({
                            ...prev,
                            [rep.id]: e.target.value as FraudActionType,
                          }))
                        }
                        className="bg-white border border-slate-300 rounded-xl px-3 py-1.5 font-bold"
                      >
                        <option value="none">No Penalty / Dismiss</option>
                        <option value="warning_issued">Issue Official Warning</option>
                        <option value="job_removed">Mark Fake Job Removed</option>
                        <option value="account_suspended">Account Suspended</option>
                        <option value="account_blocked">Account Permanently Blocked</option>
                      </select>
                      <input
                        type="text"
                        value={reportNoteMap[rep.id] || ''}
                        onChange={(e) =>
                          setReportNoteMap((prev) => ({ ...prev, [rep.id]: e.target.value }))
                        }
                        placeholder={
                          isHi ? 'जांच निष्कर्ष व कार्रवाई नोट *' : 'Investigation resolution note *'
                        }
                        className="bg-white border border-slate-300 rounded-xl px-3 py-1.5"
                      />
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => void handleResolveReport(rep, 'under_review')}
                        className="px-3 py-1.5 bg-amber-600 text-white rounded-xl font-bold"
                      >
                        🔍 Mark Under Review
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleResolveReport(rep, 'action_taken')}
                        className="px-3 py-1.5 bg-rose-700 text-white rounded-xl font-bold inline-flex items-center gap-1"
                      >
                        <ShieldCheck className="w-3.5 h-3.5" /> Record Action Taken
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleResolveReport(rep, 'dismissed')}
                        className="px-3 py-1.5 bg-slate-700 text-white rounded-xl font-bold"
                      >
                        Dismiss (Unfounded)
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Audit Logs Tab */}
          {subTab === 'audit' && (
            <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
              {auditLogs.length === 0 ? (
                <p className="text-slate-500 italic p-4 bg-slate-50 rounded-xl border border-slate-200">
                  {isHi ? 'अभी कोई Admin ऑडिट कार्रवाई दर्ज नहीं।' : 'No admin actions logged yet.'}
                </p>
              ) : (
                auditLogs.map((log) => (
                  <div
                    key={log.id}
                    className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-1"
                  >
                    <div className="flex justify-between font-bold text-slate-900">
                      <span className="inline-flex items-center gap-1">
                        <History className="w-3.5 h-3.5 text-indigo-700" />
                        {log.actionType} → {log.targetName}
                      </span>
                      <span className="text-[10px] text-slate-500">{log.adminEmail}</span>
                    </div>
                    <p className="text-slate-700">{log.reason}</p>
                  </div>
                ))
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
};

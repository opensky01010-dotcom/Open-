import React, { useEffect, useState } from 'react';
import {
  ADMIN_BOOTSTRAP_EMAIL,
  auth,
  googleProvider,
  isAdminFirebaseUser,
  signInWithPopup,
  type FirebaseAuthUser,
} from '../firebase';
import {
  AdminRecord,
  DisputeAuditEntryRecord,
  DisputeCategory,
  DisputeCaseRecord,
  DisputeEvidenceRecord,
  DisputeOutcome,
  DisputePrivateContactRecord,
  DisputeStatementRecord,
  Language,
  VerificationPublicProfile,
} from '../types';
import { getDisputeStrings } from '../data/disputeTranslations';
import { fetchAdminModerationData } from '../services/verificationService';
import {
  adminEscalateToAuthority,
  adminHandleAppeal,
  adminLinkRespondentUid,
  adminRecordDecision,
  adminStartInvestigation,
  fetchAllDisputesForAdmin,
  fetchDisputeDetails,
  sanitizeHttpsUrl,
} from '../services/disputeService';
import {
  adminDeclareCoiClear,
  adminReassignNeutralAdmin,
  adminSelfRecuse,
  fetchActiveAdminsRoster,
  verifyAdminAccess,
} from '../services/accountabilityService';
import {
  Scale,
  Lock,
  RefreshCw,
  ShieldAlert,
  Search,
  CheckCircle2,
  XCircle,
  ExternalLink,
  History,
  UserPlus,
  AlertTriangle,
  Gavel,
  FileText,
} from 'lucide-react';

interface AdminDisputePanelProps {
  language: Language;
}

export const AdminDisputePanel: React.FC<AdminDisputePanelProps> = ({ language }) => {
  const s = getDisputeStrings(language);
  const isHi = language === 'hi';

  const [authUser, setAuthUser] = useState<FirebaseAuthUser | null>(auth.currentUser);
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [disputes, setDisputes] = useState<DisputeCaseRecord[]>([]);
  const [usersList, setUsersList] = useState<VerificationPublicProfile[]>([]);
  const [adminsRoster, setAdminsRoster] = useState<AdminRecord[]>([]);
  const [isAuthorizedAdmin, setIsAuthorizedAdmin] = useState<boolean>(() =>
    isAdminFirebaseUser(auth.currentUser)
  );
  const [statusFilter, setStatusFilter] = useState<
    'all' | 'pending' | 'under_review' | 'resolved' | 'rejected' | 'appeals' | 'criminal'
  >('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | DisputeCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [selectedId, setSelectedId] = useState<string>('');
  const [statements, setStatements] = useState<DisputeStatementRecord[]>([]);
  const [evidenceList, setEvidenceList] = useState<DisputeEvidenceRecord[]>([]);
  const [auditTrail, setAuditTrail] = useState<DisputeAuditEntryRecord[]>([]);
  const [privateContact, setPrivateContact] = useState<DisputePrivateContactRecord | null>(null);

  // Admin Action Forms
  const [linkRespondentId, setLinkRespondentId] = useState('');
  const [investigationNotice, setInvestigationNotice] = useState('');
  const [bothSidesChecked, setBothSidesChecked] = useState(false);
  const [decisionOutcome, setDecisionOutcome] = useState<DisputeOutcome>('complainant_upheld');
  const [decisionReason, setDecisionReason] = useState('');
  const [appealNote, setAppealNote] = useState('');
  const [escalationAuthority, setEscalationAuthority] = useState(
    'Local Police Station (112) / Labour Commissioner'
  );
  const [escalationRefNo, setEscalationRefNo] = useState('');
  const [escalationNotes, setEscalationNotes] = useState('');

  // COI & Neutral Admin Reassignment State
  const [coiNote, setCoiNote] = useState('');
  const [recuseReason, setRecuseReason] = useState('');
  const [neutralAdminUid, setNeutralAdminUid] = useState('');

  useEffect(() => {
    const unsub = auth.onAuthStateChanged((user) => {
      setAuthUser(user);
      void verifyAdminAccess(user).then((res) => setIsAuthorizedAdmin(res.isAdmin));
    });
    return unsub;
  }, []);

  const loadDisputes = async () => {
    if (!isAuthorizedAdmin) return;
    setLoading(true);
    try {
      const [allCases, modData, roster] = await Promise.all([
        fetchAllDisputesForAdmin(),
        fetchAdminModerationData().catch(() => ({
          requests: [],
          publicProfiles: [] as VerificationPublicProfile[],
          fraudReports: [],
          auditLogs: [],
        })),
        fetchActiveAdminsRoster().catch(() => [] as AdminRecord[]),
      ]);
      setDisputes(allCases);
      setUsersList(modData.publicProfiles);
      setAdminsRoster(roster.filter((a) => a.active));
      if (allCases.length > 0 && !selectedId) {
        setSelectedId(allCases[0].id);
      }
    } catch (err) {
      setStatusMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to load Admin dispute queue.',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthorizedAdmin) {
      void loadDisputes();
    }
  }, [isAuthorizedAdmin]);

  const selectedDispute = disputes.find((d) => d.id === selectedId) || null;

  const loadSelectedCase = async (dispute: DisputeCaseRecord) => {
    if (!isAuthorizedAdmin) return;
    setLoading(true);
    try {
      const details = await fetchDisputeDetails(dispute.id, true);
      setStatements(details.statements);
      setEvidenceList(details.evidence);
      setAuditTrail(details.auditTrail);
      setPrivateContact(details.privateContact);
      setBothSidesChecked(dispute.bothSidesReviewed);
      if (dispute.escalationAuthority) setEscalationAuthority(dispute.escalationAuthority);
      if (dispute.escalationReferenceNo) setEscalationRefNo(dispute.escalationReferenceNo);
      if (dispute.escalationNotes) setEscalationNotes(dispute.escalationNotes);
    } catch (err) {
      setStatusMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Failed to load case files.',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedDispute && isAuthorizedAdmin) {
      void loadSelectedCase(selectedDispute);
    }
  }, [selectedId, isAuthorizedAdmin]);

  const handleAdminGoogleSignIn = async () => {
    setStatusMsg(null);
    try {
      const res = await signInWithPopup(auth, googleProvider);
      const access = await verifyAdminAccess(res.user);
      setIsAuthorizedAdmin(access.isAdmin);
      if (!access.isAdmin) {
        setStatusMsg({
          type: 'err',
          text: isHi
            ? `केवल अधिकृत एडमिन (${ADMIN_BOOTSTRAP_EMAIL} या नियुक्त Neutral Admin) को अनुमति है।`
            : `Only verified Admin (${ADMIN_BOOTSTRAP_EMAIL} or appointed Neutral Admin) is authorized.`,
        });
      }
    } catch (err) {
      setStatusMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Admin sign-in failed.',
      });
    }
  };

  const filteredDisputes = disputes.filter((d) => {
    if (statusFilter === 'pending' && d.status !== 'pending') return false;
    if (statusFilter === 'under_review' && d.status !== 'under_review') return false;
    if (statusFilter === 'resolved' && d.status !== 'resolved') return false;
    if (statusFilter === 'rejected' && d.status !== 'rejected') return false;
    if (statusFilter === 'appeals' && d.appealStatus !== 'requested') return false;
    if (statusFilter === 'criminal' && !d.criminalEscalationFlagged && d.severity !== 'serious_criminal')
      return false;
    if (categoryFilter !== 'all' && d.category !== categoryFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const hay = `${d.caseNumber} ${d.subject} ${d.respondentName} ${d.complainantAlias}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const pendingCount = disputes.filter((d) => d.status === 'pending').length;
  const reviewCount = disputes.filter((d) => d.status === 'under_review').length;
  const appealCount = disputes.filter((d) => d.appealStatus === 'requested').length;
  const criminalCount = disputes.filter(
    (d) => d.criminalEscalationFlagged || d.severity === 'serious_criminal'
  ).length;

  const statusBadge = (st: DisputeCaseRecord['status']) => {
    if (st === 'resolved') return 'bg-emerald-100 text-emerald-900 border-emerald-300';
    if (st === 'rejected') return 'bg-rose-100 text-rose-900 border-rose-300';
    if (st === 'under_review') return 'bg-blue-100 text-blue-900 border-blue-300';
    return 'bg-amber-100 text-amber-900 border-amber-300';
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-indigo-200 p-5 space-y-4 text-xs">
      {/* Header */}
      <div className="flex flex-wrap justify-between items-center gap-3 border-b border-slate-100 pb-3">
        <div>
          <h3 className="font-black text-slate-900 text-sm sm:text-base flex items-center gap-2">
            <Scale className="w-5 h-5 text-indigo-700" />
            {s.adminQueueTitle}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">{s.adminQueueSubtitle}</p>
        </div>
        {isAuthorizedAdmin && (
          <button
            type="button"
            onClick={() => void loadDisputes()}
            disabled={loading}
            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl font-bold inline-flex items-center gap-1"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>{isHi ? 'रिफ्रेश' : 'Refresh'}</span>
          </button>
        )}
      </div>

      {statusMsg && (
        <div
          className={`p-3 rounded-xl border font-bold ${
            statusMsg.type === 'ok'
              ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
              : 'bg-rose-50 border-rose-300 text-rose-900'
          }`}
        >
          {statusMsg.text}
        </div>
      )}

      {!isAuthorizedAdmin ? (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 space-y-3">
          <div className="flex items-start gap-2.5">
            <Lock className="w-5 h-5 text-amber-800 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold text-amber-950 text-sm">
                {isHi
                  ? 'Firebase सत्यापित Admin लॉगिन आवश्यक (Dispute Panel)'
                  : 'Verified Firebase Admin Google Sign-In Required'}
              </h4>
              <p className="text-amber-900 mt-0.5">
                {isHi
                  ? `विवाद जाँच, गोपनीय शिकायतकर्ता संपर्क और निष्पक्ष निर्णय रिकॉर्ड केवल अधिकृत Admin ईमेल (${ADMIN_BOOTSTRAP_EMAIL}) के लिए लॉक हैं।`
                  : `Dispute inspection, protected complainant contacts, and verdict recording are strictly locked to verified Admin (${ADMIN_BOOTSTRAP_EMAIL}).`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleAdminGoogleSignIn}
            className="px-4 py-2 bg-slate-900 hover:bg-black text-white rounded-xl font-bold inline-flex items-center gap-2"
          >
            🔐 {isHi ? 'Google से Admin लॉगिन करें' : 'Sign in with Verified Admin Google'}
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {/* KPI Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-2.5">
              <span className="text-[11px] font-bold text-amber-800 block">Pending</span>
              <span className="text-lg font-black text-amber-950">{pendingCount}</span>
            </div>
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-2.5">
              <span className="text-[11px] font-bold text-blue-800 block">Under Review</span>
              <span className="text-lg font-black text-blue-950">{reviewCount}</span>
            </div>
            <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-2.5">
              <span className="text-[11px] font-bold text-indigo-800 block">Appeals Pending</span>
              <span className="text-lg font-black text-indigo-950">{appealCount}</span>
            </div>
            <div className="bg-rose-50 border border-rose-200 rounded-xl p-2.5">
              <span className="text-[11px] font-bold text-rose-800 block">Serious / Escalated</span>
              <span className="text-lg font-black text-rose-950">{criminalCount}</span>
            </div>
          </div>

          {/* Filter & Search Bar */}
          <div className="flex flex-wrap items-center gap-2 bg-slate-50 border border-slate-200 rounded-2xl p-3">
            <div className="relative flex-1 min-w-[180px]">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={isHi ? 'केस नंबर, विषय या नाम खोजें...' : 'Search case #, subject, party...'}
                className="w-full bg-white border border-slate-300 rounded-xl pl-8 pr-3 py-1.5"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
              className="bg-white border border-slate-300 rounded-xl px-2.5 py-1.5 font-bold"
            >
              <option value="all">{isHi ? 'सभी स्थितियाँ' : 'All Statuses'}</option>
              <option value="pending">Pending</option>
              <option value="under_review">Under Review</option>
              <option value="resolved">Resolved</option>
              <option value="rejected">Rejected</option>
              <option value="appeals">⚖️ {isHi ? 'अपील लंबित' : 'Appeals Pending'}</option>
              <option value="criminal">🚨 {isHi ? 'गंभीर आपराधिक' : 'Serious Criminal'}</option>
            </select>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as 'all' | DisputeCategory)}
              className="bg-white border border-slate-300 rounded-xl px-2.5 py-1.5 font-bold"
            >
              <option value="all">{isHi ? 'सभी श्रेणियाँ' : 'All Categories'}</option>
              {Object.entries(s.categories).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          {/* Main Split View */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Queue List */}
            <div className="space-y-2 max-h-[650px] overflow-y-auto pr-1">
              {filteredDisputes.length === 0 ? (
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 text-center text-slate-500">
                  {isHi ? 'इस फ़िल्टर में कोई विवाद केस नहीं मिला।' : 'No matching dispute cases found.'}
                </div>
              ) : (
                filteredDisputes.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => {
                      setSelectedId(d.id);
                      setStatusMsg(null);
                    }}
                    className={`w-full text-left p-3 rounded-2xl border space-y-1 transition ${
                      selectedId === d.id
                        ? 'bg-indigo-50 border-indigo-500 shadow'
                        : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <div className="flex justify-between items-center gap-1 flex-wrap">
                      <span className="font-black text-slate-900">{d.caseNumber}</span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${statusBadge(
                          d.status
                        )}`}
                      >
                        {s.statuses[d.status]}
                      </span>
                    </div>
                    <p className="font-bold text-slate-800 line-clamp-1">{d.subject}</p>
                    <div className="flex justify-between text-[10px] text-slate-500">
                      <span>{s.categories[d.category]}</span>
                      <span>
                        {d.appealStatus === 'requested'
                          ? '⚖️ Appeal'
                          : d.severity === 'serious_criminal'
                          ? '🚨 Criminal'
                          : d.respondentRepliedAt
                          ? '💬 Replied'
                          : 'Awaiting Reply'}
                      </span>
                    </div>
                  </button>
                ))
              )}
            </div>

            {/* Selected Case Investigation Workspace */}
            <div className="lg:col-span-2 space-y-4">
              {!selectedDispute ? (
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-8 text-center text-slate-500">
                  {isHi ? 'जाँच के लिए सूची से कोई केस चुनें।' : 'Select a dispute from the queue to investigate.'}
                </div>
              ) : (
                <>
                  {/* Case Summary + Private Contact Vault */}
                  <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3">
                    <div className="flex flex-wrap justify-between items-start gap-2">
                      <div>
                        <span className="text-[11px] font-black text-indigo-700">
                          {selectedDispute.caseNumber} • {s.categories[selectedDispute.category]} •{' '}
                          {selectedDispute.severity === 'serious_criminal' ? '🚨 SERIOUS CRIMINAL' : 'Standard'}
                        </span>
                        <h4 className="font-black text-base text-slate-900">
                          {selectedDispute.subject}
                        </h4>
                      </div>
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-black border ${statusBadge(
                          selectedDispute.status
                        )}`}
                      >
                        {s.statuses[selectedDispute.status]}
                      </span>
                    </div>

                    {/* Confidential Complainant Vault (Admin Eyes Only) */}
                    {privateContact && (
                      <div className="bg-emerald-50 border border-emerald-300 rounded-xl p-3 space-y-1 text-emerald-950">
                        <div className="font-black flex items-center gap-1.5">
                          <Lock className="w-4 h-4 text-emerald-800" />
                          <span>{s.privateContactVaultTitle}</span>
                        </div>
                        <p>
                          <strong>{privateContact.complainantRealName}</strong> •{' '}
                          {privateContact.complainantPhoneMasked}
                          {privateContact.complainantEmailMasked
                            ? ` • ${privateContact.complainantEmailMasked}`
                            : ''}
                        </p>
                        {privateContact.incidentLocationDetail && (
                          <p className="text-[11px]">📍 {privateContact.incidentLocationDetail}</p>
                        )}
                        <p className="text-[10px] text-emerald-800">
                          {isHi
                            ? 'नियम: शिकायतकर्ता की निजी संपर्क जानकारी बिना सहमति दूसरे पक्ष को न दिखाएं।'
                            : 'Privacy Guard: Do NOT expose private complainant contact details to respondent.'}
                        </p>
                      </div>
                    )}

                    {/* Respondent Linking if Unassigned */}
                    <div className="bg-white border border-slate-200 rounded-xl p-3 space-y-2">
                      <div className="flex flex-wrap justify-between items-center gap-2">
                        <div>
                          <span className="font-bold text-slate-800">
                            {isHi ? 'दूसरा पक्ष (Respondent):' : 'Respondent:'}{' '}
                            {selectedDispute.respondentName} ({s.roles[selectedDispute.respondentRole]})
                          </span>
                          <p className="text-[10px] text-slate-500">
                            {selectedDispute.respondentUid
                              ? isHi
                                ? `✅ लिंक UID: ${selectedDispute.respondentUid} (जवाब देने की सुविधा सक्रिय)`
                                : `✅ Linked UID: ${selectedDispute.respondentUid} (Right of Reply active)`
                              : isHi
                              ? '⚠️ अभी पंजीकृत अकाउंट से लिंक नहीं है — नीचे से लिंक करें ताकि दूसरा पक्ष जवाब दे सके।'
                              : '⚠️ Not linked to registered account yet — link below so Respondent receives Right of Reply.'}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <select
                          value={linkRespondentId}
                          onChange={(e) => setLinkRespondentId(e.target.value)}
                          className="flex-1 min-w-[180px] bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5"
                        >
                          <option value="">
                            {isHi ? '-- पंजीकृत उपयोगकर्ता चुनें --' : '-- Select Registered User --'}
                          </option>
                          {usersList
                            .filter((u) => u.userId !== selectedDispute.complainantUid)
                            .map((u) => (
                              <option key={u.userId} value={u.userId}>
                                {u.displayName} ({u.accountRole} • {u.userId.slice(-6)})
                              </option>
                            ))}
                        </select>
                        <button
                          type="button"
                          disabled={!linkRespondentId || loading || Boolean(selectedDispute.respondentUid)}
                          onClick={async () => {
                            if (!linkRespondentId) return;
                            const target = usersList.find((u) => u.userId === linkRespondentId);
                            setLoading(true);
                            try {
                              await adminLinkRespondentUid({
                                dispute: selectedDispute,
                                respondentUid: linkRespondentId,
                                respondentName: target?.displayName || selectedDispute.respondentName,
                              });
                              setStatusMsg({
                                type: 'ok',
                                text: isHi
                                  ? '✅ दूसरा पक्ष अकाउंट से लिंक हुआ और जवाब का अवसर सक्रिय किया गया!'
                                  : '✅ Respondent linked and Right of Reply activated!',
                              });
                              await loadDisputes();
                              await loadSelectedCase(selectedDispute);
                            } catch (err) {
                              setStatusMsg({
                                type: 'err',
                                text: err instanceof Error ? err.message : 'Failed to link respondent.',
                              });
                            } finally {
                              setLoading(false);
                            }
                          }}
                          className="px-3 py-1.5 bg-indigo-700 hover:bg-indigo-800 text-white rounded-lg font-bold inline-flex items-center gap-1 disabled:opacity-50"
                        >
                          <UserPlus className="w-3.5 h-3.5" />
                          <span>{isHi ? 'लिंक करें व जवाब अवसर दें' : 'Link & Grant Reply'}</span>
                        </button>
                      </div>
                    </div>

                    {/* Side-by-side Both Parties' Statements */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 space-y-1">
                        <span className="font-black text-amber-950 block">
                          1️⃣ Complainant: {selectedDispute.complainantAlias}
                        </span>
                        <p className="text-slate-800 whitespace-pre-wrap">
                          {selectedDispute.complainantStatement}
                        </p>
                      </div>
                      <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-3 space-y-1">
                        <span className="font-black text-indigo-950 block">
                          2️⃣ Respondent: {selectedDispute.respondentName}
                        </span>
                        {selectedDispute.respondentStatement ? (
                          <>
                            <p className="text-slate-800 whitespace-pre-wrap">
                              {selectedDispute.respondentStatement}
                            </p>
                            <span className="text-[10px] text-indigo-700 block">
                              Replied: {selectedDispute.respondentRepliedAt}
                            </span>
                          </>
                        ) : (
                          <p className="text-indigo-800 italic">
                            {isHi
                              ? 'दूसरे पक्ष का जवाब प्रतीक्षित है — बिना उनका पक्ष सुने अंतिम निर्णय न दें।'
                              : 'Awaiting Respondent statement — do not finalize guilt before hearing both sides.'}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Full Statements & Evidence */}
                    {statements.length > 0 && (
                      <div className="bg-white border border-slate-200 rounded-xl p-3 space-y-1.5">
                        <span className="font-bold text-slate-900 block">
                          {isHi ? 'सभी बयान व जांच नोट्स' : 'Full Statements Thread'} ({statements.length})
                        </span>
                        <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                          {statements.map((st) => (
                            <div
                              key={st.id}
                              className="p-2 rounded-lg bg-slate-50 border border-slate-200 text-[11px]"
                            >
                              <strong>{st.authorDisplay}</strong> [{st.statementType}]: {st.message}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="bg-white border border-slate-200 rounded-xl p-3 space-y-1.5">
                      <span className="font-bold text-slate-900 flex items-center gap-1">
                        <FileText className="w-3.5 h-3.5 text-emerald-700" />
                        {s.evidenceGalleryTitle} ({evidenceList.length})
                      </span>
                      {evidenceList.length === 0 ? (
                        <p className="text-slate-500">
                          {isHi ? 'कोई फाइल सबूत नहीं जुड़ा है।' : 'No evidence files attached yet.'}
                        </p>
                      ) : (
                        <div className="space-y-1.5">
                          {evidenceList.map((ev) => {
                            const safeUrl = sanitizeHttpsUrl(ev.storageUrl);
                            return (
                              <div
                                key={ev.id}
                                className="flex justify-between items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5"
                              >
                                <div className="min-w-0">
                                  <span className="font-bold block truncate">
                                    [{ev.partySide.toUpperCase()}] {ev.fileName} ({ev.mediaType})
                                  </span>
                                  <span className="text-[10px] font-mono text-slate-500 block truncate">
                                    SHA-256: {ev.sha256Hash}
                                  </span>
                                </div>
                                {safeUrl && (
                                  <a
                                    href={safeUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="px-2.5 py-1 bg-emerald-700 text-white rounded-lg font-bold inline-flex items-center gap-1"
                                  >
                                    View <ExternalLink className="w-3 h-3" />
                                  </a>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Step 0: Mandatory Conflict-of-Interest (COI), Recusal & Neutral Admin Gate */}
                  {(() => {
                    const isRecusedByMe =
                      Boolean(selectedDispute.recusedAdminUid) &&
                      selectedDispute.recusedAdminUid === authUser?.uid;
                    const isAssignedElsewhere =
                      selectedDispute.coiStatus === 'reassigned_neutral' &&
                      Boolean(selectedDispute.assignedAdminUid) &&
                      selectedDispute.assignedAdminUid !== authUser?.uid;
                    const coiReady =
                      selectedDispute.coiStatus === 'clear' ||
                      selectedDispute.coiStatus === 'reassigned_neutral';
                    const coiLockedFromClear =
                      selectedDispute.coiStatus === 'recused' ||
                      selectedDispute.coiStatus === 'reassigned_neutral';
                    return (
                      <div
                        className={`rounded-2xl p-4 space-y-3 border-2 ${
                          isRecusedByMe || isAssignedElsewhere
                            ? 'bg-rose-50 border-rose-400'
                            : coiReady
                            ? 'bg-emerald-50 border-emerald-300'
                            : 'bg-purple-50 border-purple-300'
                        }`}
                      >
                        <div className="flex flex-wrap justify-between items-center gap-2">
                          <div>
                            <h4 className="font-black text-slate-950 text-sm">
                              🛡️ {isHi
                                ? 'चरण 0: हितों का टकराव (COI) व निष्पक्ष Admin जांच नियम'
                                : 'Step 0: Conflict-of-Interest (COI) & Neutral Admin Gate'}
                            </h4>
                            <p className="text-[11px] text-slate-700 mt-0.5">
                              {isHi
                                ? 'नियम 5-6: Admin अपने रिश्तेदार, मित्र या निजी हित के विवाद की जाँच न करे — ऐसे केस में दूसरा निष्पक्ष Admin नियुक्त करें।'
                                : 'Rules 5-6: Admins must NEVER investigate relatives, friends, or personal interests — self-recuse and appoint a Neutral Admin.'}
                            </p>
                          </div>
                          <span className="px-2.5 py-1 rounded-full text-[11px] font-black bg-white border border-slate-300 text-slate-900">
                            {selectedDispute.coiStatus === 'clear'
                              ? '✅ COI CLEAR'
                              : selectedDispute.coiStatus === 'reassigned_neutral'
                              ? `🤝 NEUTRAL: ${selectedDispute.assignedAdminLabel || 'Assigned'}`
                              : selectedDispute.coiStatus === 'recused'
                              ? '🚫 ADMIN RECUSED'
                              : '⏳ DECLARATION PENDING'}
                          </span>
                        </div>

                        {selectedDispute.biasObjectionReason && (
                          <div className="bg-amber-100 border border-amber-300 rounded-xl p-2.5 text-amber-950 font-bold">
                            ⚠️ {isHi ? 'पक्षकार द्वारा पक्षपात/COI आपत्ति:' : 'Party Bias Objection Filed:'}{' '}
                            {selectedDispute.biasObjectionReason}
                          </div>
                        )}

                        {isRecusedByMe && (
                          <div className="bg-rose-700 text-white rounded-xl p-3 font-bold">
                            🔒 {isHi
                              ? 'आप इस विवाद से स्वयं अलग (Recused) हो चुके हैं। सुरक्षा नियमों के तहत आप इस केस पर निर्णय या जाँच नहीं कर सकते — कृपया नीचे से दूसरे निष्पक्ष Admin को नियुक्त करें।'
                              : 'Recused Admin Lockout: You recused from this dispute. You are cryptographically blocked from reviewing or deciding it — reassign a Neutral Alternate Admin below.'}
                          </div>
                        )}

                        {!isRecusedByMe && isAssignedElsewhere && (
                          <div className="bg-amber-800 text-white rounded-xl p-3 font-bold">
                            🔒 {isHi
                              ? `निष्पक्ष हैंडलर लॉक: यह केस केवल ${selectedDispute.assignedAdminLabel || selectedDispute.assignedAdminUid} को सौंपा गया है। अन्य Admin इस पर निर्णय नहीं दे सकते।`
                              : `Neutral Handler Lock: Assigned exclusively to ${selectedDispute.assignedAdminLabel || selectedDispute.assignedAdminUid}. Other Admins are blocked by Firestore security rules.`}
                          </div>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {/* Declare No Conflict OR Self-Recuse */}
                          {!isRecusedByMe && !isAssignedElsewhere && (
                            <div className="bg-white border border-slate-200 rounded-xl p-3 space-y-2">
                              <input
                                type="text"
                                value={coiNote}
                                onChange={(e) => setCoiNote(e.target.value)}
                                placeholder={
                                  isHi
                                    ? 'निष्पक्षता घोषणा नोट (वैकल्पिक)...'
                                    : 'No-conflict declaration note (optional)...'
                                }
                                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5"
                              />
                              <button
                                type="button"
                                disabled={loading || coiLockedFromClear}
                                onClick={async () => {
                                  setLoading(true);
                                  try {
                                    await adminDeclareCoiClear({
                                      dispute: selectedDispute,
                                      note: coiNote,
                                    });
                                    setCoiNote('');
                                    setStatusMsg({
                                      type: 'ok',
                                      text: isHi
                                        ? '✅ निष्पक्षता (COI Clear) घोषणा ऑडिट लॉग में दर्ज हुई!'
                                        : '✅ Conflict-of-Interest clearance logged.',
                                    });
                                    await loadDisputes();
                                    await loadSelectedCase(selectedDispute);
                                  } catch (err) {
                                    setStatusMsg({
                                      type: 'err',
                                      text: err instanceof Error ? err.message : 'COI clear failed.',
                                    });
                                  } finally {
                                    setLoading(false);
                                  }
                                }}
                                className="w-full py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg font-bold"
                              >
                                ✅ {isHi ? 'घोषित करें: कोई रिश्तेदारी/निजी हित नहीं' : 'Declare No Conflict (Clear)'}
                              </button>

                              <div className="pt-2 border-t border-slate-100 space-y-1.5">
                                <input
                                  type="text"
                                  value={recuseReason}
                                  onChange={(e) => setRecuseReason(e.target.value)}
                                  placeholder={
                                    isHi
                                      ? 'स्वयं अलग होने का कारण (रिश्तेदार/मित्र/निजी हित - min 10 अक्षर)...'
                                      : 'Self-recusal reason (relative/friend/bias - min 10 chars)...'
                                  }
                                  className="w-full bg-rose-50 border border-rose-200 rounded-lg px-2.5 py-1.5"
                                />
                                <button
                                  type="button"
                                  disabled={loading || recuseReason.trim().length < 10}
                                  onClick={async () => {
                                    setLoading(true);
                                    try {
                                      await adminSelfRecuse({
                                        dispute: selectedDispute,
                                        reason: recuseReason,
                                      });
                                      setRecuseReason('');
                                      setStatusMsg({
                                        type: 'ok',
                                        text: isHi
                                          ? '🛡️ आप इस केस से सफलतापूर्वक अलग (Recuse) हो गए हैं — अब निष्पक्ष Admin नियुक्त करें।'
                                          : '🛡️ Self-recusal recorded — assign a Neutral Alternate Admin next.',
                                      });
                                      await loadDisputes();
                                      await loadSelectedCase(selectedDispute);
                                    } catch (err) {
                                      setStatusMsg({
                                        type: 'err',
                                        text: err instanceof Error ? err.message : 'Recusal failed.',
                                      });
                                    } finally {
                                      setLoading(false);
                                    }
                                  }}
                                  className="w-full py-1.5 bg-rose-700 hover:bg-rose-800 text-white rounded-lg font-bold disabled:opacity-40"
                                >
                                  🚫 {isHi ? 'स्वयं जाँच से अलग हों (Self-Recuse)' : 'Self-Recuse (Conflict Exists)'}
                                </button>
                              </div>
                            </div>
                          )}

                          {/* Assign Neutral Alternate Admin */}
                          <div className="bg-white border border-slate-200 rounded-xl p-3 space-y-2">
                            <label className="font-bold text-slate-900 block">
                              🤝 {isHi
                                ? 'दूसरा निष्पक्ष Admin नियुक्त करें (/admins रोस्टर)'
                                : 'Appoint Second Neutral Admin'}
                            </label>
                            <select
                              value={neutralAdminUid}
                              onChange={(e) => setNeutralAdminUid(e.target.value)}
                              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 font-semibold"
                            >
                              <option value="">
                                {isHi ? '-- निष्पक्ष Admin चुनें --' : '-- Select Neutral Admin --'}
                              </option>
                              {adminsRoster
                                .filter(
                                  (a) =>
                                    a.uid !== selectedDispute.recusedAdminUid &&
                                    !(
                                      selectedDispute.appealStatus === 'requested' &&
                                      selectedDispute.decidedByUid &&
                                      a.uid === selectedDispute.decidedByUid
                                    )
                                )
                                .map((a) => (
                                  <option key={a.uid} value={a.uid}>
                                    {a.displayName} ({a.roleTitle} • {a.email})
                                  </option>
                                ))}
                            </select>
                            <button
                              type="button"
                              disabled={loading || !neutralAdminUid}
                              onClick={async () => {
                                const target = adminsRoster.find((a) => a.uid === neutralAdminUid);
                                if (!target) return;
                                setLoading(true);
                                try {
                                  await adminReassignNeutralAdmin({
                                    dispute: selectedDispute,
                                    targetAdminUid: target.uid,
                                    targetAdminLabel: `${target.displayName} (${target.roleTitle})`,
                                    note: coiNote,
                                  });
                                  setNeutralAdminUid('');
                                  setCoiNote('');
                                  setStatusMsg({
                                    type: 'ok',
                                    text: isHi
                                      ? `🤝 केस निष्पक्ष Admin (${target.displayName}) को सौंपा गया!`
                                      : `🤝 Reassigned to Neutral Admin (${target.displayName})!`,
                                  });
                                  await loadDisputes();
                                  await loadSelectedCase(selectedDispute);
                                } catch (err) {
                                  setStatusMsg({
                                    type: 'err',
                                    text: err instanceof Error ? err.message : 'Reassignment failed.',
                                  });
                                } finally {
                                  setLoading(false);
                                }
                              }}
                              className="w-full py-1.5 bg-indigo-700 hover:bg-indigo-800 text-white rounded-lg font-bold disabled:opacity-40"
                            >
                              {isHi ? 'निष्पक्ष Admin को केस सौंपें' : 'Assign to Neutral Admin'}
                            </button>
                            {adminsRoster.length === 0 && (
                              <p className="text-[10px] text-amber-800">
                                {isHi
                                  ? 'टिप: नीचे "Admin Accountability & Neutral Roster" में दूसरा निष्पक्ष Admin जोड़ें।'
                                  : 'Tip: Register an alternate Neutral Admin in the Accountability panel below.'}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })()}

                  {/* Step 1: Move Pending -> Under Review */}
                  {selectedDispute.status === 'pending' && (
                    <div className="bg-blue-50 border border-blue-300 rounded-2xl p-4 space-y-2.5">
                      <div className="flex items-start gap-2 text-blue-950">
                        <ShieldAlert className="w-5 h-5 text-blue-700 flex-shrink-0" />
                        <div>
                          <h4 className="font-black text-sm">
                            {isHi
                              ? 'नियम: बिना जाँच के किसी को दोषी घोषित नहीं किया जा सकता'
                              : 'Fair Investigation Rule: Start Under Review First'}
                          </h4>
                          <p className="text-[11px] text-blue-900">
                            {isHi
                              ? 'सीधे Resolved या Rejected करना सिस्टम द्वारा प्रतिबंधित है। पहले जाँच शुरू करें और दोनों पक्षों को जवाब व सबूत का अवसर दें।'
                              : 'Direct verdict from Pending is blocked by security rules. Start Investigation first.'}
                          </p>
                        </div>
                      </div>
                      <textarea
                        rows={2}
                        value={investigationNotice}
                        onChange={(e) => setInvestigationNotice(e.target.value)}
                        placeholder={
                          isHi
                            ? 'दोनों पक्षों के लिए जाँच सूचना / सबूत मांग नोट...'
                            : 'Investigation notice to both parties requesting statements & proof...'
                        }
                        className="w-full bg-white border border-blue-300 rounded-xl px-3 py-2"
                      />
                      <button
                        type="button"
                        disabled={
                          loading ||
                          selectedDispute.recusedAdminUid === authUser?.uid ||
                          (selectedDispute.coiStatus === 'reassigned_neutral' &&
                            selectedDispute.assignedAdminUid !== authUser?.uid)
                        }
                        onClick={async () => {
                          setLoading(true);
                          try {
                            await adminStartInvestigation({
                              dispute: selectedDispute,
                              investigationNotice,
                            });
                            setInvestigationNotice('');
                            setStatusMsg({
                              type: 'ok',
                              text: isHi
                                ? '🔍 मामला Under Review में दर्ज हुआ — दोनों पक्षों को नोटिस भेजा गया!'
                                : '🔍 Case moved to Under Review — Investigation started!',
                            });
                            await loadDisputes();
                            await loadSelectedCase(selectedDispute);
                          } catch (err) {
                            setStatusMsg({
                              type: 'err',
                              text: err instanceof Error ? err.message : 'Unable to start review.',
                            });
                          } finally {
                            setLoading(false);
                          }
                        }}
                        className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white rounded-xl font-black"
                      >
                        🔍 {s.startReviewBtn}
                      </button>
                    </div>
                  )}

                  {/* Step 2: Fair Investigation Verdict (Only when status === 'under_review') */}
                  {selectedDispute.status === 'under_review' && (
                    <div className="bg-slate-900 text-white rounded-2xl p-4 space-y-3">
                      <h4 className="font-black text-emerald-300 text-sm flex items-center gap-1.5">
                        <Gavel className="w-4 h-4" />
                        {isHi
                          ? 'निष्पक्ष जाँच के बाद कारण सहित अंतिम निर्णय दर्ज करें'
                          : 'Record Fair Investigation Verdict (With Mandatory Reason)'}
                      </h4>

                      <label className="flex items-start gap-2 bg-slate-800 border border-slate-700 rounded-xl p-2.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={bothSidesChecked}
                          onChange={(e) => setBothSidesChecked(e.target.checked)}
                          className="mt-0.5 accent-emerald-500"
                        />
                        <span className="text-[11px] font-semibold text-slate-200">
                          {s.markBothSidesReviewedLabel}
                        </span>
                      </label>

                      <div>
                        <label className="font-bold text-slate-300 block mb-1">
                          {s.decisionOutcomeLabel}
                        </label>
                        <select
                          value={decisionOutcome}
                          onChange={(e) => setDecisionOutcome(e.target.value as DisputeOutcome)}
                          className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold"
                        >
                          <option value="complainant_upheld">{s.outcomes.complainant_upheld}</option>
                          <option value="partial_settlement">{s.outcomes.partial_settlement}</option>
                          <option value="respondent_cleared">{s.outcomes.respondent_cleared}</option>
                          <option value="rejected_insufficient_proof">
                            {s.outcomes.rejected_insufficient_proof}
                          </option>
                          <option value="escalated_to_authority">
                            {s.outcomes.escalated_to_authority}
                          </option>
                        </select>
                      </div>

                      <div>
                        <label className="font-bold text-slate-300 block mb-1">
                          {s.decisionReasonLabel}
                        </label>
                        <textarea
                          rows={3}
                          value={decisionReason}
                          onChange={(e) => setDecisionReason(e.target.value)}
                          placeholder={
                            isHi
                              ? 'दोनों पक्षों के सबूत और जाँच के आधार पर स्पष्ट लिखित कारण लिखें (कम से कम 15 अक्षर)...'
                              : 'Write factual reasons based on both sides’ statements & evidence (min 15 chars)...'
                          }
                          className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
                        />
                      </div>

                      {selectedDispute.appealStatus === 'reopened' &&
                        ((selectedDispute.decidedByUid && selectedDispute.decidedByUid === authUser?.uid) ||
                          (!selectedDispute.decidedByUid &&
                            selectedDispute.decidedByEmail === authUser?.email)) && (
                          <div className="bg-rose-800 border border-rose-500 text-white rounded-xl p-3 font-bold">
                            ⚖️ {isHi
                              ? `स्वतंत्र अपील लॉक: आपने इसका पहला निर्णय (${selectedDispute.decidedByEmail}) दिया था। पुनः खोली गई अपील पर अंतिम निर्णय कोई दूसरा निष्पक्ष Admin ही ले सकता है।`
                              : `Independent Appeal Lock: You issued the first verdict (${selectedDispute.decidedByEmail}). Another impartial Admin must decide this reopened Appeal.`}
                          </div>
                        )}

                      <div className="flex flex-wrap gap-2">
                        {!['clear', 'reassigned_neutral'].includes(selectedDispute.coiStatus || '') && (
                          <div className="w-full bg-amber-900/60 border border-amber-400 text-amber-100 rounded-xl px-3 py-2 text-[11px] font-bold">
                            ⚠️ {isHi
                              ? 'अंतिम निर्णय के लिए पहले ऊपर Step 0 में COI Clear या Neutral Admin असाइन करना अनिवार्य है।'
                              : 'Complete Step 0 COI Clear or Neutral Admin assignment before recording a verdict.'}
                          </div>
                        )}
                        <button
                          type="button"
                          disabled={
                            loading ||
                            !bothSidesChecked ||
                            decisionReason.trim().length < 15 ||
                            selectedDispute.recusedAdminUid === authUser?.uid ||
                            (selectedDispute.coiStatus === 'reassigned_neutral' &&
                              selectedDispute.assignedAdminUid !== authUser?.uid &&
                              !(
                                selectedDispute.appealStatus === 'reopened' &&
                                selectedDispute.assignedAdminUid === selectedDispute.decidedByUid &&
                                authUser?.uid !== selectedDispute.decidedByUid
                              )) ||
                            (selectedDispute.appealStatus === 'reopened' &&
                              ((selectedDispute.decidedByUid &&
                                selectedDispute.decidedByUid === authUser?.uid) ||
                                (!selectedDispute.decidedByUid &&
                                  selectedDispute.decidedByEmail === authUser?.email))) ||
                            !['clear', 'reassigned_neutral'].includes(selectedDispute.coiStatus || '')
                          }
                          onClick={async () => {
                            setLoading(true);
                            try {
                              await adminRecordDecision({
                                dispute: selectedDispute,
                                status: 'resolved',
                                decisionOutcome,
                                decisionReason,
                                bothSidesReviewed: bothSidesChecked,
                              });
                              setDecisionReason('');
                              setStatusMsg({
                                type: 'ok',
                                text: isHi
                                  ? '✅ निर्णय कारण सहित Resolved के रूप में दर्ज हुआ!'
                                  : '✅ Case Resolved with reasoned verdict!',
                              });
                              await loadDisputes();
                              await loadSelectedCase(selectedDispute);
                            } catch (err) {
                              setStatusMsg({
                                type: 'err',
                                text: err instanceof Error ? err.message : 'Failed to resolve case.',
                              });
                            } finally {
                              setLoading(false);
                            }
                          }}
                          className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-black inline-flex items-center justify-center gap-1.5 disabled:opacity-40"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          <span>{s.resolveCaseBtn}</span>
                        </button>
                        <button
                          type="button"
                          disabled={
                            loading ||
                            !bothSidesChecked ||
                            decisionReason.trim().length < 15 ||
                            selectedDispute.recusedAdminUid === authUser?.uid ||
                            (selectedDispute.coiStatus === 'reassigned_neutral' &&
                              selectedDispute.assignedAdminUid !== authUser?.uid &&
                              !(
                                selectedDispute.appealStatus === 'reopened' &&
                                selectedDispute.assignedAdminUid === selectedDispute.decidedByUid &&
                                authUser?.uid !== selectedDispute.decidedByUid
                              )) ||
                            (selectedDispute.appealStatus === 'reopened' &&
                              ((selectedDispute.decidedByUid &&
                                selectedDispute.decidedByUid === authUser?.uid) ||
                                (!selectedDispute.decidedByUid &&
                                  selectedDispute.decidedByEmail === authUser?.email))) ||
                            !['clear', 'reassigned_neutral'].includes(selectedDispute.coiStatus || '')
                          }
                          onClick={async () => {
                            setLoading(true);
                            try {
                              await adminRecordDecision({
                                dispute: selectedDispute,
                                status: 'rejected',
                                decisionOutcome:
                                  decisionOutcome === 'complainant_upheld'
                                    ? 'rejected_insufficient_proof'
                                    : decisionOutcome,
                                decisionReason,
                                bothSidesReviewed: bothSidesChecked,
                              });
                              setDecisionReason('');
                              setStatusMsg({
                                type: 'ok',
                                text: isHi
                                  ? '📋 निर्णय कारण सहित Rejected दर्ज हुआ!'
                                  : '📋 Case Rejected with written reason!',
                              });
                              await loadDisputes();
                              await loadSelectedCase(selectedDispute);
                            } catch (err) {
                              setStatusMsg({
                                type: 'err',
                                text: err instanceof Error ? err.message : 'Failed to reject case.',
                              });
                            } finally {
                              setLoading(false);
                            }
                          }}
                          className="flex-1 py-2.5 bg-rose-700 hover:bg-rose-600 text-white rounded-xl font-black inline-flex items-center justify-center gap-1.5 disabled:opacity-40"
                        >
                          <XCircle className="w-4 h-4" />
                          <span>{s.rejectCaseBtn}</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Step 3: Appeal / Reconsideration Queue (Independent Admin Only) */}
                  {selectedDispute.appealStatus === 'requested' && (() => {
                    const isSameOriginalJudge =
                      (selectedDispute.decidedByUid &&
                        selectedDispute.decidedByUid === authUser?.uid) ||
                      (!selectedDispute.decidedByUid &&
                        selectedDispute.decidedByEmail &&
                        selectedDispute.decidedByEmail === authUser?.email);
                    return (
                    <div className="bg-amber-50 border-2 border-amber-400 rounded-2xl p-4 space-y-2.5">
                      <h4 className="font-black text-amber-950 text-sm">
                        ⚖️ {isHi ? 'पुनर्विचार / अपील अनुरोध प्राप्त (केवल अलग निष्पक्ष Admin)' : 'Appeal / Reconsideration Pending (Independent Admin Only)'}
                      </h4>
                      {isSameOriginalJudge && (
                        <div className="bg-rose-700 text-white rounded-xl p-2.5 font-bold">
                          🔒 {isHi
                            ? `निष्पक्ष अपील लॉक: आपने इस केस का मूल निर्णय (${selectedDispute.decidedByEmail}) दिया था। आप स्वयं के निर्णय की अपील पर फैसला नहीं कर सकते — कृपया दूसरे निष्पक्ष Admin से समीक्षा कराएं।`
                            : `Independent Appeal Lock: You issued the original decision (${selectedDispute.decidedByEmail}). Another impartial Admin must review and decide this Appeal.`}
                        </div>
                      )}
                      <p className="bg-white border border-amber-200 rounded-xl p-2.5 text-slate-900">
                        <strong>{isHi ? 'अपील कारण:' : 'Appeal Reason:'}</strong>{' '}
                        {selectedDispute.appealReason}
                      </p>
                      <textarea
                        rows={2}
                        value={appealNote}
                        onChange={(e) => setAppealNote(e.target.value)}
                        disabled={Boolean(isSameOriginalJudge)}
                        placeholder={
                          isHi
                            ? 'पुनर्विचार या निर्णय कायम रखने का लिखित कारण (कम से कम 10 अक्षर)...'
                            : 'Written reconsideration note (min 10 chars)...'
                        }
                        className="w-full bg-white border border-amber-300 rounded-xl px-3 py-2 disabled:opacity-50"
                      />
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          disabled={loading || Boolean(isSameOriginalJudge) || appealNote.trim().length < 10}
                          onClick={async () => {
                            setLoading(true);
                            try {
                              await adminHandleAppeal({
                                dispute: selectedDispute,
                                action: 'reopen',
                                adminNote: appealNote,
                              });
                              setAppealNote('');
                              setStatusMsg({
                                type: 'ok',
                                text: isHi
                                  ? '🔄 अपील स्वीकार — मामला पुनः Under Review में खोला गया!'
                                  : '🔄 Appeal accepted — case reopened to Under Review!',
                              });
                              await loadDisputes();
                              await loadSelectedCase(selectedDispute);
                            } catch (err) {
                              setStatusMsg({
                                type: 'err',
                                text: err instanceof Error ? err.message : 'Unable to reopen appeal.',
                              });
                            } finally {
                              setLoading(false);
                            }
                          }}
                          className="px-4 py-2 bg-indigo-700 hover:bg-indigo-800 text-white rounded-xl font-bold disabled:opacity-40"
                        >
                          {s.reopenAppealBtn}
                        </button>
                        <button
                          type="button"
                          disabled={loading || Boolean(isSameOriginalJudge) || appealNote.trim().length < 10}
                          onClick={async () => {
                            setLoading(true);
                            try {
                              await adminHandleAppeal({
                                dispute: selectedDispute,
                                action: 'uphold',
                                adminNote: appealNote,
                              });
                              setAppealNote('');
                              setStatusMsg({
                                type: 'ok',
                                text: isHi
                                  ? '✅ अपील जाँच के बाद मूल निर्णय लिखित कारण सहित कायम रखा गया।'
                                  : '✅ Appeal reviewed and original decision upheld.',
                              });
                              await loadDisputes();
                              await loadSelectedCase(selectedDispute);
                            } catch (err) {
                              setStatusMsg({
                                type: 'err',
                                text: err instanceof Error ? err.message : 'Unable to uphold decision.',
                              });
                            } finally {
                              setLoading(false);
                            }
                          }}
                          className="px-4 py-2 bg-amber-800 hover:bg-amber-900 text-white rounded-xl font-bold disabled:opacity-40"
                        >
                          {s.upholdAppealBtn}
                        </button>
                      </div>
                    </div>
                    );
                  })()}

                  {/* Serious Criminal / Statutory Authority Escalation */}
                  <div className="bg-rose-50 border border-rose-300 rounded-2xl p-4 space-y-2.5">
                    <h4 className="font-black text-rose-950 flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4 text-rose-700" />
                      {s.escalateAuthorityTitle}
                    </h4>
                    <p className="text-[11px] text-rose-900">
                      {isHi
                        ? 'गंभीर आपराधिक, मारपीट, गंभीर दुर्घटना या बड़े फ्रॉड मामलों को संबंधित पुलिस (112), श्रम आयुक्त (Samadhan) या साइबर क्राइम (1930) को भेजें।'
                        : 'Refer serious criminal, assault, severe accident, or major fraud cases to Police (112), Labour Commissioner, or Cyber Crime (1930).'}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={escalationAuthority}
                        onChange={(e) => setEscalationAuthority(e.target.value)}
                        placeholder="Authority (e.g., Police 112 / Labour Dept)"
                        className="bg-white border border-rose-300 rounded-xl px-3 py-1.5"
                      />
                      <input
                        type="text"
                        value={escalationRefNo}
                        onChange={(e) => setEscalationRefNo(e.target.value)}
                        placeholder={isHi ? 'FIR / डायर नंबर / संदर्भ नं.' : 'FIR / Diary / Ref No.'}
                        className="bg-white border border-rose-300 rounded-xl px-3 py-1.5"
                      />
                    </div>
                    <textarea
                      rows={2}
                      value={escalationNotes}
                      onChange={(e) => setEscalationNotes(e.target.value)}
                      placeholder={isHi ? 'प्राधिकरण को भेजे जाने का विवरण...' : 'Authority referral notes...'}
                      className="w-full bg-white border border-rose-300 rounded-xl px-3 py-1.5"
                    />
                    <button
                      type="button"
                      disabled={loading || escalationAuthority.trim().length < 3}
                      onClick={async () => {
                        setLoading(true);
                        try {
                          await adminEscalateToAuthority({
                            dispute: selectedDispute,
                            authorityName: escalationAuthority,
                            referenceNo: escalationRefNo,
                            escalationNotes,
                          });
                          setStatusMsg({
                            type: 'ok',
                            text: isHi
                              ? '🚨 गंभीर मामला सरकारी प्राधिकरण को संदर्भित व ऑडिट लॉग में दर्ज हुआ!'
                              : '🚨 Escalation to authority recorded in immutable audit trail!',
                          });
                          await loadDisputes();
                          await loadSelectedCase(selectedDispute);
                        } catch (err) {
                          setStatusMsg({
                            type: 'err',
                            text: err instanceof Error ? err.message : 'Unable to record escalation.',
                          });
                        } finally {
                          setLoading(false);
                        }
                      }}
                      className="px-4 py-2 bg-rose-700 hover:bg-rose-800 text-white rounded-xl font-bold"
                    >
                      🚨 {s.escalateAuthorityBtn}
                    </button>
                  </div>

                  {/* Audit Trail */}
                  <div className="bg-white border border-slate-200 rounded-2xl p-3 space-y-2">
                    <h4 className="font-black text-slate-900 flex items-center gap-1.5">
                      <History className="w-4 h-4 text-slate-700" />
                      {s.auditTrailTitle} ({auditTrail.length})
                    </h4>
                    <div className="space-y-1 max-h-44 overflow-y-auto pr-1 text-[11px]">
                      {auditTrail.map((log) => (
                        <div key={log.id} className="bg-slate-50 border border-slate-200 rounded-lg p-2">
                          <div className="flex justify-between font-bold text-slate-900">
                            <span>{log.action}</span>
                            <span className="text-slate-500">{log.actorLabel}</span>
                          </div>
                          <p className="text-slate-600">{log.details}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

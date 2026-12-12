import React, { useEffect, useState } from 'react';
import {
  auth,
  googleProvider,
  signInWithPopup,
  type FirebaseAuthUser,
} from '../firebase';
import {
  DisputeAuditEntryRecord,
  DisputeCategory,
  DisputeCaseRecord,
  DisputeEvidenceRecord,
  DisputePartyRole,
  DisputePrivateContactRecord,
  DisputeSeverity,
  DisputeStatementRecord,
  FarmerSubRole,
  Job,
  Language,
  UserRole,
  VerificationPublicProfile,
} from '../types';
import { getDisputeStrings } from '../data/disputeTranslations';
import { fetchApprovedPublicVerifications } from '../services/verificationService';
import {
  createDisputeCase,
  fetchDisputeDetails,
  fetchMyDisputes,
  inferMediaType,
  LocalEvidenceDraft,
  sanitizeHttpsUrl,
  submitDisputeAppeal,
  submitDisputeReply,
} from '../services/disputeService';
import { submitPartyBiasObjection } from '../services/accountabilityService';
import {
  Scale,
  X,
  ShieldAlert,
  Lock,
  Upload,
  FileText,
  Image as ImageIcon,
  Film,
  CheckCircle2,
  Clock,
  AlertTriangle,
  PhoneCall,
  ExternalLink,
  RefreshCw,
  MessageSquare,
  History,
  Send,
  Gavel,
} from 'lucide-react';

interface DisputeCenterModalProps {
  language: Language;
  currentRole: UserRole;
  farmerSubRole?: FarmerSubRole;
  defaultName: string;
  defaultPhone: string;
  initialJob?: Job | null;
  onClose: () => void;
  onDisputeSubmitted?: (caseNumber: string) => void;
  onOpenIntegrityPortal?: (disputeCaseNumber?: string) => void;
}

const ALL_DISPUTE_CATEGORIES: DisputeCategory[] = [
  'unpaid_wages',
  'payment_delay',
  'wrong_work',
  'misconduct',
  'accident',
  'fraud',
  'other',
];

const ALL_PARTY_ROLES: DisputePartyRole[] = [
  'worker',
  'farmer_worker',
  'farmer_employer',
  'contractor',
  'company',
  'homeowner',
];

function mapInitialRole(role: UserRole, farmerSubRole?: FarmerSubRole): DisputePartyRole {
  if (role === 'farmer') {
    return farmerSubRole === 'farmer_employer' ? 'farmer_employer' : 'farmer_worker';
  }
  if (role === 'workshop_owner') {
    return 'contractor';
  }
  if (role === 'contractor' || role === 'company' || role === 'homeowner') {
    return role;
  }
  return 'worker';
}

export const DisputeCenterModal: React.FC<DisputeCenterModalProps> = ({
  language,
  currentRole,
  farmerSubRole,
  defaultName,
  defaultPhone,
  initialJob,
  onClose,
  onDisputeSubmitted,
  onOpenIntegrityPortal,
}) => {
  const s = getDisputeStrings(language);
  const isHi = language === 'hi';

  const [authUser, setAuthUser] = useState<FirebaseAuthUser | null>(auth.currentUser);
  const [activeTab, setActiveTab] = useState<'file' | 'cases'>('file');
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Registered Users for Respondent Picker
  const [registeredUsers, setRegisteredUsers] = useState<VerificationPublicProfile[]>([]);

  // Form State (New Dispute)
  const [complainantRole, setComplainantRole] = useState<DisputePartyRole>(() =>
    mapInitialRole(currentRole, farmerSubRole)
  );
  const [category, setCategory] = useState<DisputeCategory>('unpaid_wages');
  const [severity, setSeverity] = useState<DisputeSeverity>('standard');
  const [selectedRespondentUid, setSelectedRespondentUid] = useState<string>('');
  const [respondentName, setRespondentName] = useState<string>(initialJob?.employerName || '');
  const [respondentRole, setRespondentRole] = useState<DisputePartyRole>('contractor');
  const [jobReference, setJobReference] = useState<string>(
    initialJob ? `${initialJob.title} (${initialJob.location.address})` : ''
  );
  const [subject, setSubject] = useState<string>('');
  const [statement, setStatement] = useState<string>('');
  const [complainantRealName, setComplainantRealName] = useState<string>(defaultName || '');
  const [complainantPhone, setComplainantPhone] = useState<string>(defaultPhone || '');
  const [complainantEmail, setComplainantEmail] = useState<string>(auth.currentUser?.email || '');
  const [incidentLocationDetail, setIncidentLocationDetail] = useState<string>(
    initialJob?.location.address || ''
  );

  // Evidence Drafts
  const [evidenceDrafts, setEvidenceDrafts] = useState<LocalEvidenceDraft[]>([]);
  const [externalUrlInput, setExternalUrlInput] = useState<string>('');
  const [externalUrlType, setExternalUrlType] = useState<'photo' | 'video' | 'document'>('document');
  const [externalUrlCaption, setExternalUrlCaption] = useState<string>('');

  // My Cases & Thread Detail
  const [myDisputes, setMyDisputes] = useState<DisputeCaseRecord[]>([]);
  const [selectedDisputeId, setSelectedDisputeId] = useState<string>('');
  const [statements, setStatements] = useState<DisputeStatementRecord[]>([]);
  const [evidenceList, setEvidenceList] = useState<DisputeEvidenceRecord[]>([]);
  const [auditTrail, setAuditTrail] = useState<DisputeAuditEntryRecord[]>([]);
  const [privateContact, setPrivateContact] = useState<DisputePrivateContactRecord | null>(null);

  // Reply / Counter-Evidence State
  const [replyText, setReplyText] = useState<string>('');
  const [replyEvidenceDrafts, setReplyEvidenceDrafts] = useState<LocalEvidenceDraft[]>([]);

  // Appeal State
  const [appealText, setAppealText] = useState<string>('');

  // Party Bias / Conflict-of-Interest Objection State
  const [biasReason, setBiasReason] = useState<string>('');

  useEffect(() => {
    const unsub = auth.onAuthStateChanged((user) => {
      setAuthUser(user);
      if (user?.email && !complainantEmail) {
        setComplainantEmail(user.email);
      }
      if (user?.displayName && !complainantRealName) {
        setComplainantRealName(user.displayName);
      }
    });
    return unsub;
  }, []);

  const loadDirectoryAndCases = async () => {
    if (!authUser) return;
    setLoading(true);
    try {
      const [usersList, casesList] = await Promise.all([
        fetchApprovedPublicVerifications().catch(() => [] as VerificationPublicProfile[]),
        fetchMyDisputes(authUser.uid),
      ]);
      setRegisteredUsers(usersList.filter((u) => u.userId !== authUser.uid));
      setMyDisputes(casesList);
      if (casesList.length > 0 && !selectedDisputeId) {
        setSelectedDisputeId(casesList[0].id);
      }
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to fetch dispute records.',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (authUser) {
      void loadDirectoryAndCases();
    }
  }, [authUser?.uid]);

  const selectedDispute = myDisputes.find((d) => d.id === selectedDisputeId) || null;

  const loadSelectedCaseDetails = async (dispute: DisputeCaseRecord) => {
    if (!authUser) return;
    setLoading(true);
    try {
      const isComplainant = dispute.complainantUid === authUser.uid;
      const details = await fetchDisputeDetails(dispute.id, isComplainant);
      setStatements(details.statements);
      setEvidenceList(details.evidence);
      setAuditTrail(details.auditTrail);
      setPrivateContact(details.privateContact);
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Failed to load case timeline.',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedDispute && activeTab === 'cases') {
      void loadSelectedCaseDetails(selectedDispute);
    }
  }, [selectedDisputeId, activeTab]);

  const handleGoogleSignIn = async () => {
    setFeedback(null);
    try {
      await signInWithPopup(auth, googleProvider);
      setFeedback({
        type: 'ok',
        text: isHi ? '✅ Firebase अकाउंट लॉगिन सफल!' : '✅ Signed in with Google.',
      });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Sign-in failed.',
      });
    }
  };

  const handleSelectFiles = (
    e: React.ChangeEvent<HTMLInputElement>,
    target: 'new' | 'reply'
  ) => {
    const files = e.target.files;
    if (!files) return;
    const additions: LocalEvidenceDraft[] = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (file.size > 200000000) continue;
      additions.push({
        id: `ev_${Date.now()}_${i}`,
        file,
        fileName: file.name,
        mimeType: file.type || 'application/octet-stream',
        fileSizeBytes: file.size,
        mediaType: inferMediaType(file),
        caption: file.name,
      });
    }
    if (target === 'new') {
      setEvidenceDrafts((prev) => [...prev, ...additions].slice(0, 8));
    } else {
      setReplyEvidenceDrafts((prev) => [...prev, ...additions].slice(0, 5));
    }
    e.target.value = '';
  };

  const handleAddExternalUrl = () => {
    const clean = sanitizeHttpsUrl(externalUrlInput);
    if (!clean) {
      setFeedback({
        type: 'err',
        text: isHi
          ? 'कृपया केवल वैध https:// लिंक दर्ज करें।'
          : 'Please enter a valid https:// URL only.',
      });
      return;
    }
    setEvidenceDrafts((prev) =>
      [
        ...prev,
        {
          id: `ev_url_${Date.now()}`,
          fileName: externalUrlCaption.trim() || 'Linked Evidence',
          mimeType:
            externalUrlType === 'photo'
              ? 'image/jpeg'
              : externalUrlType === 'video'
              ? 'video/mp4'
              : 'application/pdf',
          fileSizeBytes: 0,
          mediaType: externalUrlType,
          externalHttpsUrl: clean,
          caption: externalUrlCaption.trim() || clean,
        },
      ].slice(0, 8)
    );
    setExternalUrlInput('');
    setExternalUrlCaption('');
  };

  const handlePickRegisteredRespondent = (uid: string) => {
    setSelectedRespondentUid(uid);
    const found = registeredUsers.find((u) => u.userId === uid);
    if (found) {
      setRespondentName(found.displayName);
      setRespondentRole(
        found.accountRole === 'farmer' ? 'farmer_employer' : found.accountRole
      );
    }
  };

  const handleSubmitDispute = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authUser) return;
    setFeedback(null);
    setLoading(true);
    try {
      const res = await createDisputeCase({
        complainantRealName,
        complainantPhone,
        complainantEmail,
        incidentLocationDetail,
        complainantRole,
        respondentUid: selectedRespondentUid,
        respondentName,
        respondentRole,
        jobReference,
        category,
        severity,
        subject,
        statement,
        evidenceDrafts,
      });
      setSubject('');
      setStatement('');
      setEvidenceDrafts([]);
      setFeedback({
        type: 'ok',
        text: isHi
          ? `✅ शिकायत केस ${res.caseNumber} सफलतापूर्वक दर्ज हुआ। बिना निष्पक्ष जाँच किसी को दोषी नहीं माना जाएगा और दूसरे पक्ष को भी जवाब देने का मौका मिलेगा।`
          : `✅ Case ${res.caseNumber} filed securely. No party is declared guilty prior to investigation; Right of Reply is active.`,
      });
      onDisputeSubmitted?.(res.caseNumber);
      await loadDirectoryAndCases();
      setSelectedDisputeId(res.disputeId);
      setActiveTab('cases');
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to submit dispute.',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDispute || !authUser) return;
    setFeedback(null);
    setLoading(true);
    try {
      await submitDisputeReply({
        dispute: selectedDispute,
        replyMessage: replyText,
        evidenceDrafts: replyEvidenceDrafts,
      });
      setReplyText('');
      setReplyEvidenceDrafts([]);
      setFeedback({
        type: 'ok',
        text: isHi
          ? '✅ आपका जवाब और सबूत ऑडिट रिकॉर्ड में दर्ज हो गए!'
          : '✅ Your reply and evidence have been recorded in the case file!',
      });
      await loadDirectoryAndCases();
      await loadSelectedCaseDetails(selectedDispute);
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Failed to submit reply.',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitAppeal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDispute || !authUser) return;
    setFeedback(null);
    setLoading(true);
    try {
      await submitDisputeAppeal({
        dispute: selectedDispute,
        appealReason: appealText,
      });
      setAppealText('');
      setFeedback({
        type: 'ok',
        text: isHi
          ? '✅ पुनर्विचार / अपील अनुरोध Admin पैनल में भेज दिया गया है।'
          : '✅ Appeal / reconsideration request sent to Admin.',
      });
      await loadDirectoryAndCases();
      await loadSelectedCaseDetails(selectedDispute);
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Failed to submit appeal.',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitBiasObjection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDispute || !authUser) return;
    setFeedback(null);
    setLoading(true);
    try {
      await submitPartyBiasObjection({
        dispute: selectedDispute,
        reason: biasReason,
      });
      setBiasReason('');
      setFeedback({
        type: 'ok',
        text: isHi
          ? '✅ हितों के टकराव (Conflict of Interest) पर आपत्ति दर्ज हुई — अब निष्पक्ष दूसरे Admin से जांच की मांग सक्रिय है।'
          : '✅ Conflict-of-Interest objection recorded — Neutral Admin review requested.',
      });
      await loadDirectoryAndCases();
      await loadSelectedCaseDetails(selectedDispute);
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to submit COI objection.',
      });
    } finally {
      setLoading(false);
    }
  };

  const showCriminalNotice =
    severity === 'serious_criminal' ||
    category === 'accident' ||
    category === 'fraud' ||
    category === 'misconduct';

  const statusBadgeClass = (status: DisputeCaseRecord['status']) => {
    if (status === 'resolved') return 'bg-emerald-100 text-emerald-900 border-emerald-300';
    if (status === 'rejected') return 'bg-rose-100 text-rose-900 border-rose-300';
    if (status === 'under_review') return 'bg-blue-100 text-blue-900 border-blue-300';
    return 'bg-amber-100 text-amber-900 border-amber-300';
  };

  return (
    <div className="fixed inset-0 bg-black/65 z-50 flex items-center justify-center p-3 sm:p-4 backdrop-blur-sm">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-4xl max-h-[93vh] overflow-hidden flex flex-col border border-slate-200">
        {/* Top Header */}
        <div className="bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 text-white p-4 sm:p-5 flex justify-between items-start gap-3">
          <div className="flex items-start gap-3">
            <div className="p-2.5 bg-amber-500/20 rounded-2xl border border-amber-400/50">
              <Scale className="w-6 h-6 text-amber-300" />
            </div>
            <div>
              <h2 className="font-black text-base sm:text-lg">{s.portalTitle}</h2>
              <p className="text-[11px] sm:text-xs text-slate-300 mt-0.5">{s.portalSubtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 hover:bg-white/15 rounded-full transition"
            aria-label="Close Dispute Portal"
          >
            <X className="w-5 h-5 text-white" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-slate-100 border-b border-slate-200 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('file')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
                activeTab === 'file'
                  ? 'bg-emerald-700 text-white shadow'
                  : 'bg-white text-slate-700 border border-slate-300'
              }`}
            >
              📝 {s.tabFileDispute}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('cases')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                activeTab === 'cases'
                  ? 'bg-slate-900 text-white shadow'
                  : 'bg-white text-slate-700 border border-slate-300'
              }`}
            >
              <Gavel className="w-3.5 h-3.5" />
              <span>{s.tabMyCases}</span>
              {myDisputes.length > 0 && (
                <span className="bg-amber-400 text-slate-950 px-1.5 py-0.2 rounded-full text-[10px] font-black">
                  {myDisputes.length}
                </span>
              )}
            </button>
          </div>
          {authUser && (
            <button
              type="button"
              onClick={() => void loadDirectoryAndCases()}
              disabled={loading}
              className="px-3 py-1 bg-white border border-slate-300 rounded-xl text-[11px] font-bold text-slate-700 inline-flex items-center gap-1 hover:bg-slate-50"
            >
              <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
              <span>{isHi ? 'ताज़ा करें' : 'Refresh'}</span>
            </button>
          )}
        </div>

        {/* Main Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 bg-slate-50 text-xs">
          {/* Fair Principle + Anti-Coercion Notice */}
          <div className="bg-blue-50 border border-blue-200 rounded-2xl p-3 flex flex-wrap items-start justify-between gap-2.5 text-blue-950">
            <div className="flex items-start gap-2.5 flex-1 min-w-[220px]">
              <ShieldAlert className="w-5 h-5 text-blue-700 flex-shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <p className="font-bold">{s.noGuiltBeforeReview}</p>
                <p className="text-[11px] text-blue-800">{s.fairHearingGuarantee}</p>
                <p className="text-[11px] font-bold text-rose-800">
                  {isHi
                    ? '🛡️ नियम: कोई भी आपको शिकायत वापस लेने या बयान बदलने के लिए मजबूर नहीं कर सकता — न ही कोई शिकायत मिटाई जा सकती है।'
                    : '🛡️ Anti-Coercion Lock: No party or Admin can force complaint withdrawal or delete any filed case.'}
                </p>
              </div>
            </div>
            {onOpenIntegrityPortal && (
              <button
                type="button"
                onClick={() => onOpenIntegrityPortal(selectedDispute?.caseNumber)}
                className="px-3 py-1.5 bg-rose-700 hover:bg-rose-800 text-white rounded-xl font-bold text-[11px] whitespace-nowrap shadow-sm"
              >
                🚨 {isHi ? 'दबाव / रिश्वत / पक्षपात रिपोर्ट' : 'Report Bribery / Coercion'}
              </button>
            )}
          </div>

          {feedback && (
            <div
              className={`p-3 rounded-2xl border font-bold ${
                feedback.type === 'ok'
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                  : 'bg-rose-50 border-rose-300 text-rose-900'
              }`}
            >
              {feedback.text}
            </div>
          )}

          {!authUser ? (
            <div className="bg-amber-50 border border-amber-300 rounded-2xl p-6 text-center space-y-3">
              <Lock className="w-8 h-8 text-amber-700 mx-auto" />
              <p className="font-bold text-amber-950 text-sm">{s.signInNotice}</p>
              <button
                type="button"
                onClick={handleGoogleSignIn}
                className="px-5 py-2.5 bg-slate-900 hover:bg-black text-white rounded-xl font-bold text-xs shadow"
              >
                🔐 {s.signInBtn}
              </button>
            </div>
          ) : activeTab === 'file' ? (
            <form onSubmit={handleSubmitDispute} className="space-y-4">
              {/* Role & Category */}
              <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-slate-800 block mb-1">{s.filerRoleLabel}</label>
                    <select
                      value={complainantRole}
                      onChange={(e) => setComplainantRole(e.target.value as DisputePartyRole)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 font-bold"
                    >
                      {ALL_PARTY_ROLES.map((r) => (
                        <option key={r} value={r}>
                          {s.roles[r]}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="font-bold text-slate-800 block mb-1">{s.severityLabel}</label>
                    <select
                      value={severity}
                      onChange={(e) => setSeverity(e.target.value as DisputeSeverity)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 font-bold"
                    >
                      <option value="standard">⚖️ {s.severityStandard}</option>
                      <option value="serious_criminal">🚨 {s.severityCriminal}</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="font-bold text-slate-800 block mb-1.5">{s.categoryLabel}</label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {ALL_DISPUTE_CATEGORIES.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setCategory(cat)}
                        className={`px-3 py-2 rounded-xl border text-left font-bold transition ${
                          category === cat
                            ? 'bg-emerald-700 text-white border-emerald-700 shadow'
                            : 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100'
                        }`}
                      >
                        {s.categories[cat]}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Serious Criminal Escalation Warning */}
              {showCriminalNotice && (
                <div className="bg-rose-50 border-2 border-rose-400 rounded-2xl p-4 space-y-2.5 text-rose-950">
                  <div className="flex items-start gap-2.5">
                    <AlertTriangle className="w-5 h-5 text-rose-700 flex-shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-black text-sm text-rose-900">{s.criminalWarningTitle}</h4>
                      <p className="text-[11px] text-rose-800 mt-0.5 leading-relaxed">
                        {s.criminalWarningBody}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-1 font-bold text-[11px]">
                    <a
                      href="tel:112"
                      className="px-3 py-1.5 bg-rose-700 text-white rounded-xl inline-flex items-center gap-1"
                    >
                      <PhoneCall className="w-3.5 h-3.5" /> Police 112
                    </a>
                    <a
                      href="tel:1930"
                      className="px-3 py-1.5 bg-indigo-700 text-white rounded-xl inline-flex items-center gap-1"
                    >
                      <PhoneCall className="w-3.5 h-3.5" /> Cyber Crime 1930
                    </a>
                    <a
                      href="tel:14434"
                      className="px-3 py-1.5 bg-emerald-800 text-white rounded-xl inline-flex items-center gap-1"
                    >
                      <PhoneCall className="w-3.5 h-3.5" /> Labour Helpline 14434
                    </a>
                    <a
                      href="tel:108"
                      className="px-3 py-1.5 bg-amber-700 text-white rounded-xl inline-flex items-center gap-1"
                    >
                      <PhoneCall className="w-3.5 h-3.5" /> Ambulance 108
                    </a>
                    <a
                      href="https://cybercrime.gov.in"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 bg-white border border-rose-300 text-rose-900 rounded-xl inline-flex items-center gap-1"
                    >
                      cybercrime.gov.in <ExternalLink className="w-3 h-3" />
                    </a>
                    <a
                      href="https://samadhan.labour.gov.in"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 bg-white border border-emerald-300 text-emerald-900 rounded-xl inline-flex items-center gap-1"
                    >
                      Samadhan Labour Portal <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              )}

              {/* Respondent & Statement */}
              <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
                <div>
                  <label className="font-bold text-slate-800 block mb-1">{s.respondentLabel}</label>
                  <p className="text-[11px] text-slate-500 mb-2">{s.respondentSelectHint}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <select
                      value={selectedRespondentUid}
                      onChange={(e) => handlePickRegisteredRespondent(e.target.value)}
                      className="bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 font-semibold"
                    >
                      <option value="">
                        {isHi ? '-- पंजीकृत खाता चुनें (वैकल्पिक) --' : '-- Pick Registered Account (Optional) --'}
                      </option>
                      {registeredUsers.map((u) => (
                        <option key={u.userId} value={u.userId}>
                          {u.displayName} ({u.accountRole})
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      required
                      minLength={2}
                      maxLength={100}
                      value={respondentName}
                      onChange={(e) => setRespondentName(e.target.value)}
                      placeholder={s.respondentManualPlaceholder}
                      className="bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 font-semibold"
                    />
                    <select
                      value={respondentRole}
                      onChange={(e) => setRespondentRole(e.target.value as DisputePartyRole)}
                      className="bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 font-semibold"
                    >
                      {ALL_PARTY_ROLES.map((r) => (
                        <option key={r} value={r}>
                          {s.roles[r]}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-slate-800 block mb-1">{s.subjectLabel}</label>
                    <input
                      type="text"
                      required
                      minLength={4}
                      maxLength={140}
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder={
                        isHi
                          ? 'जैसे: 5 दिन की फसल कटाई मजदूरी बकाया'
                          : 'e.g., 5 days harvest wages unpaid'
                      }
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-800 block mb-1">{s.jobRefLabel}</label>
                    <input
                      type="text"
                      maxLength={120}
                      value={jobReference}
                      onChange={(e) => setJobReference(e.target.value)}
                      placeholder={isHi ? 'काम / साइट / तारीख' : 'Job title / Site / Date'}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-bold text-slate-800 block mb-1">{s.statementLabel}</label>
                  <textarea
                    rows={4}
                    required
                    minLength={10}
                    maxLength={1500}
                    value={statement}
                    onChange={(e) => setStatement(e.target.value)}
                    placeholder={
                      isHi
                        ? 'पूरा विवरण लिखें — घटना की तारीख, स्थान, तय मजदूरी और क्या समस्या हुई...'
                        : 'Describe complete facts — date, location, agreed wage/terms, and what occurred...'
                    }
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2"
                  />
                </div>
              </div>

              {/* Complainant Isolated Privacy Section */}
              <div className="bg-emerald-50/70 border border-emerald-300 rounded-2xl p-4 space-y-2.5">
                <div className="flex items-start gap-2">
                  <Lock className="w-4 h-4 text-emerald-800 flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-black text-emerald-950">{s.privacySectionTitle}</h4>
                    <p className="text-[11px] text-emerald-800">{s.privacySectionNote}</p>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={100}
                    value={complainantRealName}
                    onChange={(e) => setComplainantRealName(e.target.value)}
                    placeholder={isHi ? 'आपका असली नाम (केवल Admin को दिखेगा) *' : 'Your Real Name (Admin Only) *'}
                    className="bg-white border border-emerald-300 rounded-xl px-3 py-2"
                  />
                  <input
                    type="text"
                    required
                    minLength={4}
                    maxLength={32}
                    value={complainantPhone}
                    onChange={(e) => setComplainantPhone(e.target.value)}
                    placeholder={isHi ? 'मोबाइल नंबर (मास्क सुरक्षा सहित) *' : 'Mobile Number (Masked Vault) *'}
                    className="bg-white border border-emerald-300 rounded-xl px-3 py-2"
                  />
                  <input
                    type="email"
                    maxLength={100}
                    value={complainantEmail}
                    onChange={(e) => setComplainantEmail(e.target.value)}
                    placeholder={isHi ? 'ईमेल (वैकल्पिक, Admin को दिखेगा)' : 'Email (Optional, Admin Only)'}
                    className="bg-white border border-emerald-300 rounded-xl px-3 py-2"
                  />
                  <input
                    type="text"
                    maxLength={240}
                    value={incidentLocationDetail}
                    onChange={(e) => setIncidentLocationDetail(e.target.value)}
                    placeholder={
                      isHi ? 'घटना का सटीक स्थान (सार्वजनिक नहीं होगा)' : 'Exact Incident Address (Not Public)'
                    }
                    className="bg-white border border-emerald-300 rounded-xl px-3 py-2"
                  />
                </div>
              </div>

              {/* Photo, Video & Document Evidence */}
              <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
                <div>
                  <h4 className="font-black text-slate-900 flex items-center gap-1.5">
                    <Upload className="w-4 h-4 text-emerald-700" />
                    {s.evidenceTitle}
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">{s.evidenceHint}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <label className="px-4 py-2 bg-slate-900 hover:bg-black text-white rounded-xl font-bold cursor-pointer inline-flex items-center gap-1.5">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{s.attachFilesBtn}</span>
                    <input
                      type="file"
                      multiple
                      accept="image/*,video/*,.pdf,.doc,.docx,.txt"
                      onChange={(e) => handleSelectFiles(e, 'new')}
                      className="hidden"
                    />
                  </label>
                  <span className="text-[11px] text-slate-500">
                    {isHi ? 'फोटो, वीडियो, PDF / रसीद (अधिकतम 8 फाइल)' : 'Photos, Videos, PDFs (max 8 files)'}
                  </span>
                </div>

                {/* Optional HTTPS Reference URL */}
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 pt-2 border-t border-slate-100">
                  <select
                    value={externalUrlType}
                    onChange={(e) =>
                      setExternalUrlType(e.target.value as 'photo' | 'video' | 'document')
                    }
                    className="bg-slate-50 border border-slate-300 rounded-xl px-2.5 py-1.5 font-semibold"
                  >
                    <option value="photo">📷 Photo URL</option>
                    <option value="video">🎥 Video URL</option>
                    <option value="document">📄 Document URL</option>
                  </select>
                  <input
                    type="url"
                    value={externalUrlInput}
                    onChange={(e) => setExternalUrlInput(e.target.value)}
                    placeholder="https://..."
                    className="bg-slate-50 border border-slate-300 rounded-xl px-2.5 py-1.5 sm:col-span-2"
                  />
                  <button
                    type="button"
                    onClick={handleAddExternalUrl}
                    className="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-900 rounded-xl font-bold"
                  >
                    + {isHi ? 'लिंक जोड़ें' : 'Add HTTPS Link'}
                  </button>
                </div>

                {evidenceDrafts.length > 0 && (
                  <div className="space-y-1.5">
                    {evidenceDrafts.map((ev) => (
                      <div
                        key={ev.id}
                        className="flex items-center justify-between bg-slate-50 border border-slate-200 rounded-xl px-3 py-2"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          {ev.mediaType === 'photo' ? (
                            <ImageIcon className="w-4 h-4 text-emerald-700 flex-shrink-0" />
                          ) : ev.mediaType === 'video' ? (
                            <Film className="w-4 h-4 text-blue-700 flex-shrink-0" />
                          ) : (
                            <FileText className="w-4 h-4 text-amber-700 flex-shrink-0" />
                          )}
                          <span className="font-bold truncate">{ev.fileName}</span>
                          <span className="text-[10px] text-slate-500">
                            ({ev.mediaType} • {Math.round(ev.fileSizeBytes / 1024)} KB)
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setEvidenceDrafts((prev) => prev.filter((x) => x.id !== ev.id))
                          }
                          className="text-rose-700 font-bold text-[11px] ml-2"
                        >
                          {isHi ? 'हटाएं' : 'Remove'}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-emerald-700 hover:bg-emerald-800 text-white rounded-2xl font-black text-sm shadow-lg transition disabled:opacity-60"
              >
                {loading ? '...' : s.submitDisputeBtn}
              </button>
            </form>
          ) : (
            /* MY CASES & RIGHT OF REPLY VIEW */
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Case Selector List */}
              <div className="space-y-2">
                {myDisputes.length === 0 ? (
                  <div className="bg-white border border-slate-200 rounded-2xl p-5 text-center text-slate-500">
                    {isHi
                      ? 'अभी आपके खाते से जुड़ी कोई शिकायत दर्ज नहीं है।'
                      : 'No disputes filed by or against your account yet.'}
                  </div>
                ) : (
                  myDisputes.map((d) => {
                    const isRespondent = d.respondentUid === authUser.uid;
                    return (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => setSelectedDisputeId(d.id)}
                        className={`w-full text-left p-3 rounded-2xl border transition space-y-1.5 ${
                          selectedDisputeId === d.id
                            ? 'bg-emerald-50 border-emerald-500 shadow'
                            : 'bg-white border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex justify-between items-center gap-1 flex-wrap">
                          <span className="font-black text-slate-900">{d.caseNumber}</span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${statusBadgeClass(
                              d.status
                            )}`}
                          >
                            {s.statuses[d.status]}
                          </span>
                        </div>
                        <p className="font-bold text-slate-800 line-clamp-2">{d.subject}</p>
                        <div className="flex items-center justify-between text-[10px] text-slate-500">
                          <span>{s.categories[d.category]}</span>
                          <span className="font-bold text-indigo-700">
                            {isRespondent
                              ? isHi
                                ? 'आप पर शिकायत (Reply)'
                                : 'Against You (Reply)'
                              : isHi
                              ? 'आपकी शिकायत'
                              : 'Filed by You'}
                          </span>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>

              {/* Case Inspector, Right of Reply, Evidence & Audit Trail */}
              <div className="md:col-span-2 space-y-4">
                {!selectedDispute ? (
                  <div className="bg-white border border-slate-200 rounded-2xl p-6 text-center text-slate-500">
                    {isHi ? 'विवरण देखने के लिए कोई केस चुनें।' : 'Select a dispute case to inspect.'}
                  </div>
                ) : (
                  <>
                    <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-2.5">
                      <div className="flex flex-wrap justify-between items-center gap-2">
                        <div>
                          <span className="text-[11px] font-black text-emerald-800">
                            {selectedDispute.caseNumber} • {s.categories[selectedDispute.category]}
                          </span>
                          <h3 className="font-black text-base text-slate-900">
                            {selectedDispute.subject}
                          </h3>
                        </div>
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-black border ${statusBadgeClass(
                            selectedDispute.status
                          )}`}
                        >
                          {s.statuses[selectedDispute.status]}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] bg-slate-50 p-3 rounded-xl border border-slate-200">
                        <div>
                          <span className="text-slate-500 block">
                            {isHi ? 'शिकायतकर्ता (मास्क पहचान):' : 'Complainant (Protected Alias):'}
                          </span>
                          <strong>{selectedDispute.complainantAlias}</strong> (
                          {s.roles[selectedDispute.complainantRole]})
                        </div>
                        <div>
                          <span className="text-slate-500 block">
                            {isHi ? 'दूसरा पक्ष:' : 'Respondent Party:'}
                          </span>
                          <strong>{selectedDispute.respondentName}</strong> (
                          {s.roles[selectedDispute.respondentRole]})
                        </div>
                      </div>

                      {privateContact && (
                        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-2.5 text-[11px] text-emerald-950">
                          <strong>🔒 {s.privacySectionTitle}:</strong> {privateContact.complainantRealName} •{' '}
                          {privateContact.complainantPhoneMasked}
                          {privateContact.incidentLocationDetail
                            ? ` • ${privateContact.incidentLocationDetail}`
                            : ''}
                        </div>
                      )}

                      {selectedDispute.criminalEscalationFlagged && (
                        <div className="bg-rose-50 border border-rose-300 rounded-xl p-2.5 text-[11px] text-rose-950 font-semibold">
                          🚨 {isHi ? 'गंभीर मामला / प्राधिकरण संदर्भ:' : 'Serious Authority Escalation:'}{' '}
                          {selectedDispute.escalationAuthority || 'Police / Labour Authority'}{' '}
                          {selectedDispute.escalationReferenceNo
                            ? `(${selectedDispute.escalationReferenceNo})`
                            : ''}
                        </div>
                      )}

                      {/* COI / Neutral Admin Status Banner */}
                      <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-2.5 text-[11px] text-indigo-950 flex flex-wrap justify-between items-center gap-2">
                        <div>
                          <strong>⚖️ {isHi ? 'निष्पक्षता (COI) स्थिति:' : 'Admin Neutrality (COI):'}</strong>{' '}
                          {selectedDispute.coiStatus === 'clear'
                            ? isHi
                              ? '✅ कोई हितों का टकराव नहीं (सत्यापित)'
                              : '✅ Verified No Conflict of Interest'
                            : selectedDispute.coiStatus === 'reassigned_neutral'
                            ? isHi
                              ? `🤝 दूसरे निष्पक्ष Admin (${selectedDispute.assignedAdminLabel || 'Neutral Admin'}) को सौंपा गया`
                              : `🤝 Reassigned to Neutral Admin (${selectedDispute.assignedAdminLabel || 'Neutral Admin'})`
                            : selectedDispute.coiStatus === 'recused'
                            ? isHi
                              ? '⚠️ वर्तमान Admin स्वयं अलग (Recused) — दूसरे निष्पक्ष Admin की नियुक्ति प्रगति पर'
                              : '⚠️ Conflicted Admin Recused — Awaiting Neutral Admin Assignment'
                            : isHi
                            ? '⏳ Admin द्वारा निष्पक्षता घोषणा लंबित'
                            : '⏳ COI Declaration Pending'}
                        </div>
                        {selectedDispute.biasObjectionReason && (
                          <span className="text-[10px] font-bold bg-amber-100 text-amber-950 px-2 py-0.5 rounded-full">
                            {isHi ? 'आपत्ति दर्ज: ' : 'Bias Objection Logged: '}
                            {selectedDispute.biasObjectionReason}
                          </span>
                        )}
                      </div>

                      {selectedDispute.decisionOutcome !== 'none' && (
                        <div className="bg-slate-900 text-white rounded-xl p-3 space-y-1">
                          <div className="font-black text-emerald-300 flex items-center gap-1.5">
                            <CheckCircle2 className="w-4 h-4" />
                            <span>{s.outcomes[selectedDispute.decisionOutcome]}</span>
                          </div>
                          {selectedDispute.decisionReason && (
                            <p className="text-slate-200 text-xs">{selectedDispute.decisionReason}</p>
                          )}
                          {selectedDispute.decidedAt && (
                            <p className="text-[10px] text-slate-400">
                              {selectedDispute.decidedByEmail} • {selectedDispute.decidedAt}
                            </p>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Statements Timeline */}
                    <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-2.5">
                      <h4 className="font-black text-slate-900 flex items-center gap-1.5">
                        <MessageSquare className="w-4 h-4 text-blue-700" />
                        {isHi ? 'दोनों पक्षों के बयान व जांच नोट्स' : 'Statements & Investigation Timeline'}
                      </h4>
                      <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                        {statements.map((st) => (
                          <div
                            key={st.id}
                            className={`p-3 rounded-xl border ${
                              st.partySide === 'admin'
                                ? 'bg-slate-900 text-white border-slate-800'
                                : st.partySide === 'respondent'
                                ? 'bg-indigo-50 border-indigo-200'
                                : 'bg-amber-50 border-amber-200'
                            }`}
                          >
                            <div className="flex justify-between items-center text-[11px] font-bold mb-1">
                              <span>{st.authorDisplay}</span>
                              <span className="uppercase opacity-75">{st.statementType}</span>
                            </div>
                            <p>{st.message}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Evidence Gallery */}
                    <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-2.5">
                      <h4 className="font-black text-slate-900 flex items-center gap-1.5">
                        <FileText className="w-4 h-4 text-emerald-700" />
                        {s.evidenceGalleryTitle} ({evidenceList.length})
                      </h4>
                      {evidenceList.length === 0 ? (
                        <p className="text-slate-500">
                          {isHi ? 'अभी कोई अतिरिक्त सबूत फाइल संलग्न नहीं है।' : 'No attachments uploaded yet.'}
                        </p>
                      ) : (
                        <div className="space-y-2">
                          {evidenceList.map((ev) => {
                            const safeUrl = sanitizeHttpsUrl(ev.storageUrl);
                            return (
                              <div
                                key={ev.id}
                                className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl flex justify-between items-center gap-2 flex-wrap"
                              >
                                <div className="space-y-0.5 min-w-0">
                                  <div className="font-bold text-slate-900 flex items-center gap-1.5">
                                    <span>
                                      {ev.mediaType === 'photo'
                                        ? '📷'
                                        : ev.mediaType === 'video'
                                        ? '🎥'
                                        : '📄'}
                                    </span>
                                    <span className="truncate">{ev.fileName}</span>
                                    <span className="text-[10px] bg-slate-200 px-1.5 py-0.5 rounded uppercase">
                                      {ev.partySide}
                                    </span>
                                  </div>
                                  <p className="text-[10px] text-slate-500 font-mono truncate">
                                    SHA-256: {ev.sha256Hash}
                                  </p>
                                </div>
                                {safeUrl && (
                                  <a
                                    href={safeUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="px-3 py-1 bg-emerald-700 text-white rounded-lg text-[11px] font-bold inline-flex items-center gap-1"
                                  >
                                    {isHi ? 'देखें' : 'View'} <ExternalLink className="w-3 h-3" />
                                  </a>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* Right of Reply Form (Equal Opportunity while Pending / Under Review) */}
                    {['pending', 'under_review'].includes(selectedDispute.status) && (
                      <form
                        onSubmit={handleSubmitReply}
                        className="bg-indigo-50 border border-indigo-200 rounded-2xl p-4 space-y-2.5"
                      >
                        <h4 className="font-black text-indigo-950">{s.rightOfReplyTitle}</h4>
                        <textarea
                          rows={3}
                          required
                          minLength={3}
                          maxLength={1500}
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          placeholder={s.replyPlaceholder}
                          className="w-full bg-white border border-indigo-300 rounded-xl px-3 py-2"
                        />
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <label className="px-3 py-1.5 bg-white border border-indigo-300 rounded-xl font-bold cursor-pointer inline-flex items-center gap-1 text-indigo-900">
                            <Upload className="w-3.5 h-3.5" />
                            <span>
                              {isHi ? 'जवाब में सबूत जोड़ें' : 'Attach Proof'} (
                              {replyEvidenceDrafts.length})
                            </span>
                            <input
                              type="file"
                              multiple
                              accept="image/*,video/*,.pdf,.doc,.docx,.txt"
                              onChange={(e) => handleSelectFiles(e, 'reply')}
                              className="hidden"
                            />
                          </label>
                          <button
                            type="submit"
                            disabled={loading}
                            className="px-4 py-2 bg-indigo-700 hover:bg-indigo-800 text-white rounded-xl font-bold inline-flex items-center gap-1.5"
                          >
                            <Send className="w-3.5 h-3.5" />
                            <span>{s.submitReplyBtn}</span>
                          </button>
                        </div>
                      </form>
                    )}

                    {/* Appeal / Reconsideration Section (When Resolved or Rejected) */}
                    {['resolved', 'rejected'].includes(selectedDispute.status) && (
                      <div className="bg-amber-50 border border-amber-300 rounded-2xl p-4 space-y-2.5">
                        <div className="flex justify-between items-center">
                          <h4 className="font-black text-amber-950">{s.appealTitle}</h4>
                          <span className="text-[11px] font-bold bg-white border border-amber-300 px-2 py-0.5 rounded-full">
                            {s.appeals[selectedDispute.appealStatus]}
                          </span>
                        </div>
                        {selectedDispute.appealAdminNote && (
                          <p className="text-slate-800 bg-white p-2.5 rounded-xl border border-amber-200">
                            <strong>Admin Appeal Note:</strong> {selectedDispute.appealAdminNote}
                          </p>
                        )}
                        {selectedDispute.appealStatus === 'none' && (
                          <form onSubmit={handleSubmitAppeal} className="space-y-2">
                            <textarea
                              rows={2}
                              required
                              minLength={10}
                              maxLength={800}
                              value={appealText}
                              onChange={(e) => setAppealText(e.target.value)}
                              placeholder={s.appealPlaceholder}
                              className="w-full bg-white border border-amber-300 rounded-xl px-3 py-2"
                            />
                            <button
                              type="submit"
                              disabled={loading}
                              className="px-4 py-2 bg-amber-700 hover:bg-amber-800 text-white rounded-xl font-bold"
                            >
                              {s.submitAppealBtn}
                            </button>
                          </form>
                        )}
                      </div>
                    )}

                    {/* Party Conflict-of-Interest / Request Neutral Admin Section */}
                    {!selectedDispute.biasObjectionByUid && (
                      <form
                        onSubmit={handleSubmitBiasObjection}
                        className="bg-purple-50 border border-purple-200 rounded-2xl p-4 space-y-2"
                      >
                        <h4 className="font-black text-purple-950 flex items-center gap-1.5">
                          <ShieldAlert className="w-4 h-4 text-purple-700" />
                          {isHi
                            ? 'निष्पक्ष Admin बदलने का अनुरोध (यदि रिश्तेदारी / मित्रता / निजी हित का संदेह हो)'
                            : 'Flag Admin Conflict of Interest / Request Neutral Admin'}
                        </h4>
                        <p className="text-[11px] text-purple-900">
                          {isHi
                            ? 'यदि आपको संदेह है कि जाँचकर्ता किसी पक्ष का रिश्तेदार, मित्र या पक्षपाती है, तो कारण लिखकर दूसरा निष्पक्ष Admin मांगें।'
                            : 'If you suspect a reviewer has personal, family, or business ties to either side, file a Conflict-of-Interest objection here.'}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          <input
                            type="text"
                            required
                            minLength={10}
                            maxLength={500}
                            value={biasReason}
                            onChange={(e) => setBiasReason(e.target.value)}
                            placeholder={
                              isHi
                                ? 'संदेह का कारण लिखें (कम से कम 10 अक्षर)...'
                                : 'Describe the conflict or bias concern (min 10 chars)...'
                            }
                            className="flex-1 min-w-[200px] bg-white border border-purple-300 rounded-xl px-3 py-1.5"
                          />
                          <button
                            type="submit"
                            disabled={loading || biasReason.trim().length < 10}
                            className="px-3.5 py-1.5 bg-purple-700 hover:bg-purple-800 text-white rounded-xl font-bold disabled:opacity-40"
                          >
                            {isHi ? 'निष्पक्ष Admin मांगें' : 'Request Neutral Admin'}
                          </button>
                        </div>
                      </form>
                    )}

                    {/* Audit Trail */}
                    <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-2">
                      <h4 className="font-black text-slate-900 flex items-center gap-1.5">
                        <History className="w-4 h-4 text-slate-700" />
                        {s.auditTrailTitle} ({auditTrail.length})
                      </h4>
                      <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1 text-[11px]">
                        {auditTrail.map((log) => (
                          <div
                            key={log.id}
                            className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5"
                          >
                            <div className="flex justify-between font-bold text-slate-900">
                              <span>
                                <Clock className="w-3 h-3 inline mr-1 text-slate-500" />
                                {log.action}
                              </span>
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
          )}
        </div>
      </div>
    </div>
  );
};

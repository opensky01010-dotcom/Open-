import React, { useEffect, useState } from 'react';
import {
  auth,
  googleProvider,
  signInWithPopup,
  type FirebaseAuthUser,
} from '../firebase';
import {
  AdminCharterRecord,
  AdminDirectoryPublicRecord,
  IntegrityReportCategory,
  IntegrityReportRecord,
  Language,
} from '../types';
import {
  DEFAULT_ADMIN_CHARTER,
  fetchMyIntegrityReports,
  fetchPublicAdminDirectory,
  fetchPublishedAdminCharter,
  submitIntegrityReport,
} from '../services/accountabilityService';
import {
  ShieldCheck,
  ShieldAlert,
  X,
  Lock,
  Scale,
  Ban,
  PhoneCall,
  ExternalLink,
  Printer,
  CheckCircle2,
  AlertTriangle,
  FileWarning,
  Users,
  RefreshCw,
} from 'lucide-react';

interface AdminCharterModalProps {
  language: Language;
  initialTab?: 'charter' | 'report';
  initialDisputeId?: string;
  onClose: () => void;
}

const REPORT_CATEGORIES: {
  id: IntegrityReportCategory;
  hi: string;
  en: string;
}[] = [
  {
    id: 'bribery_demand',
    hi: 'रिश्वत या अवैध पैसे की मांग (Bribery Demand)',
    en: 'Bribery / Illegal Payment Demand',
  },
  {
    id: 'forced_withdrawal',
    hi: 'शिकायत वापस लेने के लिए दबाव या धमकी (Forced Withdrawal)',
    en: 'Coercion / Forced Complaint Withdrawal',
  },
  {
    id: 'favoritism_bias',
    hi: 'रिश्तेदार, मित्र या किसी पक्ष का पक्षपात (Favoritism / Bias)',
    en: 'Relative / Friend Favoritism or Bias',
  },
  {
    id: 'personal_vendetta',
    hi: 'व्यक्तिगत दुश्मनी या बदला लेना (Personal Vendetta)',
    en: 'Personal Vendetta / Retaliation',
  },
  {
    id: 'evidence_tampering',
    hi: 'सबूत अनदेखा करना या बिना जाँच निर्णय (Unfair / Evidence Ignored)',
    en: 'Deciding Without Proof / Ignoring Evidence',
  },
  {
    id: 'privacy_breach',
    hi: 'निजी पता, फोन नंबर या दस्तावेज़ लीक (Privacy Breach)',
    en: 'Private Phone / Address / Document Leak',
  },
];

export const AdminCharterModal: React.FC<AdminCharterModalProps> = ({
  language,
  initialTab = 'charter',
  initialDisputeId = '',
  onClose,
}) => {
  const isHi = language === 'hi';
  const [authUser, setAuthUser] = useState<FirebaseAuthUser | null>(auth.currentUser);
  const [activeTab, setActiveTab] = useState<'charter' | 'report'>(initialTab);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [charter, setCharter] = useState<AdminCharterRecord>(DEFAULT_ADMIN_CHARTER);
  const [isLivePublished, setIsLivePublished] = useState(false);
  const [adminsRoster, setAdminsRoster] = useState<AdminDirectoryPublicRecord[]>([]);
  const [myReports, setMyReports] = useState<IntegrityReportRecord[]>([]);

  // Whistleblower / Anti-Bribery / Forced Withdrawal Report Form
  const [reporterAlias, setReporterAlias] = useState('');
  const [reportCategory, setReportCategory] = useState<IntegrityReportCategory>('forced_withdrawal');
  const [relatedDisputeId, setRelatedDisputeId] = useState(initialDisputeId);
  const [accusedRole, setAccusedRole] = useState<IntegrityReportRecord['accusedRole']>('admin');
  const [accusedAdminUid, setAccusedAdminUid] = useState('');
  const [accusedName, setAccusedName] = useState('');
  const [description, setDescription] = useState('');
  const [evidenceSummary, setEvidenceSummary] = useState('');

  useEffect(() => {
    const unsub = auth.onAuthStateChanged((user) => {
      setAuthUser(user);
      if (user && !reporterAlias) {
        setReporterAlias(`Protected Citizen #${user.uid.slice(-4).toUpperCase()}`);
      }
    });
    return unsub;
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const charterRes = await fetchPublishedAdminCharter();
      setCharter(charterRes.charter);
      setIsLivePublished(charterRes.isLivePublished);

      if (authUser) {
        const [reports, roster] = await Promise.all([
          fetchMyIntegrityReports(authUser.uid).catch(() => [] as IntegrityReportRecord[]),
          fetchPublicAdminDirectory().catch(() => [] as AdminDirectoryPublicRecord[]),
        ]);
        setMyReports(reports);
        setAdminsRoster(roster.filter((a) => a.active));
      }
    } catch {
      // Safe fallback already populated
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, [authUser?.uid]);

  const handleGoogleSignIn = async () => {
    setFeedback(null);
    try {
      await signInWithPopup(auth, googleProvider);
      setFeedback({
        type: 'ok',
        text: isHi ? '✅ लॉगिन सफल! अब आप गोपनीय रिपोर्ट दर्ज कर सकते हैं।' : '✅ Signed in securely.',
      });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Sign-in failed.',
      });
    }
  };

  const handleSubmitIntegrity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authUser) return;
    setFeedback(null);
    if (accusedRole === 'admin' && adminsRoster.length > 0 && !accusedAdminUid) {
      setFeedback({
        type: 'err',
        text: isHi
          ? 'आरोपी Admin को रिपोर्ट से लॉक करने के लिए सूची से संबंधित Admin चुनें।'
          : 'Select the named Admin from the directory so Firebase blocks them from accessing this report.',
      });
      return;
    }
    setLoading(true);
    try {
      const res = await submitIntegrityReport({
        reporterAlias: reporterAlias || `Protected User #${authUser.uid.slice(-4)}`,
        reportCategory,
        relatedDisputeId,
        accusedRole,
        accusedAdminUid: accusedRole === 'admin' ? accusedAdminUid : '',
        accusedName,
        description,
        evidenceSummary,
      });
      setAccusedName('');
      setAccusedAdminUid('');
      setDescription('');
      setEvidenceSummary('');
      setFeedback({
        type: 'ok',
        text: isHi
          ? `✅ गोपनीय रिपोर्ट #${res.reportId.slice(-6).toUpperCase()} सुरक्षित दर्ज हुई। जिस व्यक्ति/Admin का नाम रिपोर्ट में है, वह इसे न तो देख सकता है और न ही बंद कर सकता है।`
          : `✅ Confidential Integrity Report #${res.reportId.slice(-6).toUpperCase()} submitted. Any named Admin is locked out from reading or closing it.`,
      });
      await loadData();
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to submit integrity report.',
      });
    } finally {
      setLoading(false);
    }
  };

  const statusChip = (st: IntegrityReportRecord['status']) => {
    if (st === 'action_taken') return 'bg-emerald-100 text-emerald-900 border-emerald-300';
    if (st === 'escalated_vigilance') return 'bg-rose-100 text-rose-900 border-rose-300';
    if (st === 'under_independent_review') return 'bg-blue-100 text-blue-900 border-blue-300';
    if (st === 'closed_unfounded') return 'bg-slate-200 text-slate-800 border-slate-300';
    return 'bg-amber-100 text-amber-900 border-amber-300';
  };

  return (
    <div className="fixed inset-0 bg-black/65 z-50 flex items-center justify-center p-3 sm:p-4 backdrop-blur-sm">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-4xl max-h-[93vh] overflow-hidden flex flex-col border border-slate-200">
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-emerald-950 text-white p-4 sm:p-5 flex justify-between items-start gap-3">
          <div className="flex items-start gap-3">
            <div className="p-2.5 bg-emerald-500/20 rounded-2xl border border-emerald-400/50">
              <ShieldCheck className="w-6 h-6 text-emerald-300" />
            </div>
            <div>
              <h2 className="font-black text-base sm:text-lg">
                {isHi
                  ? 'निष्पक्ष न्याय, Admin जवाबदेही व भ्रष्टाचार-रोधी केंद्र'
                  : 'Admin Accountability Charter & Anti-Corruption Portal'}
              </h2>
              <p className="text-[11px] sm:text-xs text-slate-300 mt-0.5">
                {isHi
                  ? 'Admin के अधिकार व सीमाएँ • हितों का टकराव नियम • रिश्वत/दबाव व जबरदस्ती शिकायत वापसी के विरुद्ध सुरक्षा'
                  : 'Admin Powers & Limits • Conflict-of-Interest Rules • Bribery, Forced Withdrawal & Bias Protection'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 hover:bg-white/15 rounded-full transition"
            aria-label="Close Accountability Charter"
          >
            <X className="w-5 h-5 text-white" />
          </button>
        </div>

        {/* Navigation */}
        <div className="bg-slate-100 border-b border-slate-200 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('charter')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition inline-flex items-center gap-1.5 ${
                activeTab === 'charter'
                  ? 'bg-slate-900 text-white shadow'
                  : 'bg-white text-slate-700 border border-slate-300'
              }`}
            >
              <Scale className="w-3.5 h-3.5" />
              <span>
                {isHi ? 'Admin शक्तियाँ, नियम व सीमाएँ (v' : 'Admin Charter & Limits (v'}
                {charter.version})
              </span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('report')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition inline-flex items-center gap-1.5 ${
                activeTab === 'report'
                  ? 'bg-rose-700 text-white shadow'
                  : 'bg-white text-rose-800 border border-rose-300'
              }`}
            >
              <FileWarning className="w-3.5 h-3.5" />
              <span>
                {isHi
                  ? 'रिश्वत / दबाव / पक्षपात रिपोर्ट करें'
                  : 'Report Bribery / Coercion / Bias'}
              </span>
              {myReports.length > 0 && (
                <span className="bg-amber-300 text-slate-950 px-1.5 rounded-full text-[10px] font-black">
                  {myReports.length}
                </span>
              )}
            </button>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="px-3 py-1 bg-white border border-slate-300 rounded-xl text-[11px] font-bold text-slate-800 inline-flex items-center gap-1 hover:bg-slate-50"
            >
              <Printer className="w-3 h-3" />
              <span>{isHi ? 'प्रिंट / PDF' : 'Print / PDF'}</span>
            </button>
            <button
              type="button"
              onClick={() => void loadData()}
              disabled={loading}
              className="px-3 py-1 bg-white border border-slate-300 rounded-xl text-[11px] font-bold text-slate-800 inline-flex items-center gap-1 hover:bg-slate-50"
            >
              <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
              <span>{isHi ? 'रिफ्रेश' : 'Refresh'}</span>
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 bg-slate-50 text-xs">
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

          {activeTab === 'charter' ? (
            <div className="space-y-4">
              {/* Zero-Tolerance Summary Banner */}
              <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-4 flex flex-wrap justify-between items-start gap-2">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-black text-sm text-indigo-950">
                      {isHi
                        ? `आधिकारिक Admin जवाबदेही चार्टर • संस्करण v${charter.version}`
                        : `Official Admin Accountability Charter • Version v${charter.version}`}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        isLivePublished
                          ? 'bg-emerald-100 text-emerald-900'
                          : 'bg-amber-100 text-amber-900'
                      }`}
                    >
                      {isLivePublished
                        ? isHi
                          ? 'Firebase पर लाइव प्रकाशित'
                          : 'Live Published Charter'
                        : isHi
                        ? 'डिफ़ॉल्ट नीति लागू'
                        : 'Active Standard Charter'}
                    </span>
                  </div>
                  <p className="text-[11px] text-indigo-900">
                    {isHi
                      ? 'प्रत्येक कामगार, किसान, किसान मालिक, ठेकेदार और Admin के लिए समान न्याय, सबूत-आधारित निर्णय और पारदर्शी ऑडिट अनिवार्य है।'
                      : 'Equal justice, evidence-only adjudication, Conflict-of-Interest recusal, and immutable audit trails bind every Admin on the platform.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('report')}
                  className="px-3.5 py-2 bg-rose-700 hover:bg-rose-800 text-white rounded-xl font-bold text-[11px]"
                >
                  🚨 {isHi ? 'दबाव / रिश्वत की शिकायत करें' : 'Report Abuse / Bribery'}
                </button>
              </div>

              {/* 1. Powers & 2. Strict Prohibitions */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white border border-emerald-200 rounded-2xl p-4 space-y-2.5">
                  <h3 className="font-black text-emerald-950 text-sm flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                    {isHi ? 'Admin के वैध अधिकार (Powers)' : 'Authorized Admin Powers'}
                  </h3>
                  <ul className="space-y-2">
                    {charter.powersList.map((item, idx) => (
                      <li
                        key={idx}
                        className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-2.5 text-slate-800 leading-relaxed"
                      >
                        <span className="font-black text-emerald-900 mr-1">{idx + 1}.</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="bg-white border border-rose-200 rounded-2xl p-4 space-y-2.5">
                  <h3 className="font-black text-rose-950 text-sm flex items-center gap-1.5">
                    <Ban className="w-4 h-4 text-rose-700" />
                    {isHi
                      ? 'Admin पर सख्त पाबंदियाँ (Strictly Prohibited)'
                      : 'Strict Prohibitions & Zero-Tolerance Limits'}
                  </h3>
                  <ul className="space-y-2">
                    {charter.prohibitionsList.map((item, idx) => (
                      <li
                        key={idx}
                        className="bg-rose-50/70 border border-rose-200 rounded-xl p-2.5 text-slate-800 leading-relaxed"
                      >
                        <span className="font-black text-rose-900 mr-1">⛔</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* 3. Mandatory Responsibilities */}
              <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-2.5">
                <h3 className="font-black text-slate-900 text-sm flex items-center gap-1.5">
                  <Scale className="w-4 h-4 text-indigo-700" />
                  {isHi
                    ? 'Admin के अनिवार्य कर्तव्य व सुरक्षा मानक (Mandatory Responsibilities)'
                    : 'Mandatory Admin Responsibilities & Fair Justice Guarantees'}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {charter.responsibilitiesList.map((item, idx) => (
                    <div
                      key={idx}
                      className="bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-800"
                    >
                      <strong className="text-indigo-800 mr-1">✔</strong>
                      {item}
                    </div>
                  ))}
                </div>
              </div>

              {/* 4. Escalation Policy & Official Government Helplines */}
              <div className="bg-rose-50 border-2 border-rose-300 rounded-2xl p-4 space-y-3">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="w-5 h-5 text-rose-700 flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-black text-rose-950 text-sm">
                      {isHi
                        ? 'गंभीर अपराध, रिश्वतखोरी व धमकी हेतु वैधानिक कार्रवाई नीति'
                        : 'Statutory Escalation & External Authority Helplines'}
                    </h4>
                    <p className="text-rose-900 mt-1 leading-relaxed">{charter.escalationPolicy}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 font-bold text-[11px]">
                  <a
                    href="tel:1064"
                    className="px-3 py-1.5 bg-rose-700 text-white rounded-xl inline-flex items-center gap-1"
                  >
                    <PhoneCall className="w-3.5 h-3.5" /> Anti-Corruption 1064
                  </a>
                  <a
                    href="tel:112"
                    className="px-3 py-1.5 bg-slate-900 text-white rounded-xl inline-flex items-center gap-1"
                  >
                    <PhoneCall className="w-3.5 h-3.5" /> Police Emergency 112
                  </a>
                  <a
                    href="tel:14434"
                    className="px-3 py-1.5 bg-emerald-800 text-white rounded-xl inline-flex items-center gap-1"
                  >
                    <PhoneCall className="w-3.5 h-3.5" /> Labour Helpline 14434
                  </a>
                  <a
                    href="tel:1930"
                    className="px-3 py-1.5 bg-indigo-700 text-white rounded-xl inline-flex items-center gap-1"
                  >
                    <PhoneCall className="w-3.5 h-3.5" /> Cyber Crime 1930
                  </a>
                  <a
                    href="https://portal.cvc.gov.in"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 bg-white border border-rose-300 text-rose-900 rounded-xl inline-flex items-center gap-1"
                  >
                    CVC Vigilance Portal <ExternalLink className="w-3 h-3" />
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
            </div>
          ) : (
            /* TAB 2: WHISTLEBLOWER / ANTI-BRIBERY / FORCED WITHDRAWAL REPORTING */
            <div className="space-y-4">
              <div className="bg-rose-50 border border-rose-300 rounded-2xl p-4 space-y-1 text-rose-950">
                <h3 className="font-black text-sm flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4 text-rose-700" />
                  {isHi
                    ? 'सुरक्षित व्हिसलब्लोअर सुरक्षा — कोई भी शिकायत वापस लेने को मजबूर नहीं कर सकता'
                    : 'Protected Whistleblower Shield — Zero Forced Withdrawal'}
                </h3>
                <p className="text-[11px] leading-relaxed">
                  {isHi
                    ? 'यदि कोई Admin, ठेकेदार, नियोक्ता या व्यक्ति रिश्वत मांगता है, शिकायत वापस लेने की धमकी देता है, रिश्तेदार का पक्ष लेता है या व्यक्तिगत दुश्मनी से कार्रवाई करता है, तो यहाँ रिपोर्ट करें। आरोपी Admin इस रिपोर्ट को न देख सकता है और न बंद कर सकता है।'
                    : 'If any Admin, employer, or contractor demands a bribe, pressures you to withdraw a complaint, favors relatives/friends, or acts out of personal vendetta, report here. Named Admins are cryptographically blocked from reading or closing this report.'}
                </p>
              </div>

              {!authUser ? (
                <div className="bg-amber-50 border border-amber-300 rounded-2xl p-6 text-center space-y-3">
                  <Lock className="w-8 h-8 text-amber-700 mx-auto" />
                  <p className="font-bold text-amber-950 text-sm">
                    {isHi
                      ? 'गोपनीय रिपोर्ट दर्ज करने और उसकी स्थिति देखने के लिए सुरक्षित Google लॉगिन करें।'
                      : 'Sign in with Google to submit a confidential integrity report and track its independent review.'}
                  </p>
                  <button
                    type="button"
                    onClick={handleGoogleSignIn}
                    className="px-5 py-2.5 bg-slate-900 hover:bg-black text-white rounded-xl font-bold text-xs shadow"
                  >
                    🔐 {isHi ? 'Google से लॉगिन करें' : 'Sign in with Google'}
                  </button>
                </div>
              ) : (
                <>
                  <form
                    onSubmit={handleSubmitIntegrity}
                    className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3"
                  >
                    <h4 className="font-black text-slate-900 text-sm">
                      {isHi
                        ? 'नई भ्रष्टाचार, दबाव या पक्षपात रिपोर्ट दर्ज करें'
                        : 'File Anti-Bribery, Anti-Coercion or Bias Report'}
                    </h4>

                    <div>
                      <label className="font-bold text-slate-800 block mb-1">
                        {isHi ? 'उल्लंघन का प्रकार चुनें *' : 'Violation Category *'}
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {REPORT_CATEGORIES.map((cat) => (
                          <button
                            key={cat.id}
                            type="button"
                            onClick={() => setReportCategory(cat.id)}
                            className={`text-left px-3 py-2 rounded-xl border font-bold transition ${
                              reportCategory === cat.id
                                ? 'bg-rose-700 text-white border-rose-700 shadow'
                                : 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100'
                            }`}
                          >
                            {isHi ? cat.hi : cat.en}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="font-bold text-slate-800 block mb-1">
                          {isHi ? 'आपकी सुरक्षित पहचान (Alias) *' : 'Your Protected Alias *'}
                        </label>
                        <input
                          type="text"
                          required
                          minLength={2}
                          maxLength={80}
                          value={reporterAlias}
                          onChange={(e) => setReporterAlias(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2"
                        />
                      </div>
                      <div>
                        <label className="font-bold text-slate-800 block mb-1">
                          {isHi ? 'संबंधित केस नंबर / ID (वैकल्पिक)' : 'Related Dispute Case ID (Optional)'}
                        </label>
                        <input
                          type="text"
                          maxLength={128}
                          value={relatedDisputeId}
                          onChange={(e) => setRelatedDisputeId(e.target.value)}
                          placeholder="e.g., DSP-2026-..."
                          className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="font-bold text-slate-800 block mb-1">
                          {isHi ? 'आरोपी की भूमिका *' : 'Accused Person Role *'}
                        </label>
                        <select
                          value={accusedRole}
                          onChange={(e) =>
                            setAccusedRole(e.target.value as IntegrityReportRecord['accusedRole'])
                          }
                          className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 font-bold"
                        >
                          <option value="admin">Admin / Moderator</option>
                          <option value="employer">Employer / मालिक</option>
                          <option value="contractor">Contractor / ठेकेदार</option>
                          <option value="farmer_employer">Farmer Employer / किसान मालिक</option>
                          <option value="company">Company / कंपनी</option>
                          <option value="other">Other</option>
                        </select>
                      </div>

                      {accusedRole === 'admin' && adminsRoster.length > 0 && (
                        <div>
                          <label className="font-bold text-slate-800 block mb-1">
                            {isHi ? 'संबंधित Admin चुनें (लॉकआउट अनिवार्य) *' : 'Lock Out Named Admin *'}
                          </label>
                          <select
                            required
                            value={accusedAdminUid}
                            onChange={(e) => {
                              const uid = e.target.value;
                              setAccusedAdminUid(uid);
                              const found = adminsRoster.find((a) => a.uid === uid);
                              if (found && !accusedName) {
                                setAccusedName(found.displayName);
                              }
                            }}
                            className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 font-semibold"
                          >
                            <option value="">
                              {isHi ? '-- आरोपी Admin चुनें --' : '-- Select Named Admin --'}
                            </option>
                            {adminsRoster.map((a) => (
                              <option key={a.uid} value={a.uid}>
                                {a.displayName} ({a.roleTitle})
                              </option>
                            ))}
                          </select>
                        </div>
                      )}

                      <div className={accusedRole === 'admin' && adminsRoster.length > 0 ? '' : 'sm:col-span-2'}>
                        <label className="font-bold text-slate-800 block mb-1">
                          {isHi ? 'आरोपी का नाम या पद *' : 'Accused Name / Designation *'}
                        </label>
                        <input
                          type="text"
                          required
                          minLength={2}
                          maxLength={100}
                          value={accusedName}
                          onChange={(e) => setAccusedName(e.target.value)}
                          placeholder={
                            isHi
                              ? 'जैसे: ठेकेदार रमेश / संबंधित अधिकारी'
                              : 'e.g., Contractor Name / Official Designation'
                          }
                          className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="font-bold text-slate-800 block mb-1">
                        {isHi ? 'पूरी घटना व दबाव का विवरण *' : 'Full Incident & Pressure Details *'}
                      </label>
                      <textarea
                        rows={3}
                        required
                        minLength={10}
                        maxLength={1500}
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder={
                          isHi
                            ? 'कब, कहाँ और किसने रिश्वत मांगी, शिकायत वापस लेने की धमकी दी या पक्षपात किया...'
                            : 'Explain what happened, date/time, demands made, threats or bias...'
                        }
                        className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2"
                      />
                    </div>

                    <div>
                      <label className="font-bold text-slate-800 block mb-1">
                        {isHi
                          ? 'सबूत विवरण (कॉल रिकॉर्डिंग, चैट स्क्रीनशॉट, गवाह - वैकल्पिक)'
                          : 'Evidence Reference (Recording / Screenshot / Witness - Optional)'}
                      </label>
                      <input
                        type="text"
                        maxLength={400}
                        value={evidenceSummary}
                        onChange={(e) => setEvidenceSummary(e.target.value)}
                        placeholder={
                          isHi
                            ? 'जैसे: 12 बजे कॉल रिकॉर्डिंग और WhatsApp धमकी स्क्रीनशॉट सुरक्षित है'
                            : 'e.g., Saved call recording and WhatsApp threat messages'
                        }
                        className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full py-3 bg-rose-700 hover:bg-rose-800 text-white rounded-2xl font-black text-sm shadow transition disabled:opacity-50"
                    >
                      {loading
                        ? '...'
                        : isHi
                        ? '🛡️ गोपनीय एंटी-करप्शन / दबाव रिपोर्ट दर्ज करें'
                        : '🛡️ Submit Confidential Integrity Report'}
                    </button>
                  </form>

                  {/* User's Submitted Integrity Reports */}
                  <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-2.5">
                    <h4 className="font-black text-slate-900 flex items-center gap-1.5">
                      <Users className="w-4 h-4 text-indigo-700" />
                      {isHi
                        ? `आपकी दर्ज गोपनीय रिपोर्टें (${myReports.length})`
                        : `Your Submitted Integrity Reports (${myReports.length})`}
                    </h4>
                    {myReports.length === 0 ? (
                      <p className="text-slate-500">
                        {isHi ? 'अभी कोई गोपनीय रिपोर्ट दर्ज नहीं है।' : 'No integrity reports filed yet.'}
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {myReports.map((rep) => (
                          <div
                            key={rep.id}
                            className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-1"
                          >
                            <div className="flex flex-wrap justify-between items-center gap-2">
                              <span className="font-black text-slate-900">
                                {rep.reportCategory.replace(/_/g, ' ').toUpperCase()} • {rep.accusedName}
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${statusChip(
                                  rep.status
                                )}`}
                              >
                                {rep.status.replace(/_/g, ' ').toUpperCase()}
                              </span>
                            </div>
                            <p className="text-slate-700">{rep.description}</p>
                            {rep.resolutionReason && (
                              <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-2 text-emerald-950">
                                <strong>{isHi ? 'स्वतंत्र जांच निर्णय:' : 'Independent Verdict:'}</strong>{' '}
                                {rep.resolutionReason}
                                {rep.externalAuthorityRef ? ` (Ref: ${rep.externalAuthorityRef})` : ''}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

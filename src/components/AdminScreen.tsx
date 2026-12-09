import React, { useState, useEffect } from 'react';
import {
  AdminLocationAccessRequest,
  AdminPrivacyAuditEntry,
  ConsentRecord,
  Job,
  Language,
  TermsRuleCategory,
  TermsRuleItem,
  TermsVersion,
  User,
  UserRole,
} from '../types';
import { getTranslations } from '../data/translations';
import { getLocalizedJob } from '../utils/translateJob';
import {
  canAdminViewPrivateLocation,
  getPrivacyStrings,
  getWorkerPrivacy,
  maskHomeAddress,
  maskPhoneNumber,
} from '../utils/locationPrivacy';
import {
  bumpMinorVersion,
  INITIAL_TERMS_VERSIONS,
} from '../data/termsData';
import {
  ADMIN_BOOTSTRAP_EMAIL,
  auth,
  googleProvider,
  isAdminFirebaseUser,
  signInWithPopup,
  type FirebaseAuthUser,
} from '../firebase';
import { verifyAdminAccess } from '../services/accountabilityService';
import { AdminVerificationPanel } from './AdminVerificationPanel';
import { AdminDisputePanel } from './AdminDisputePanel';
import { AdminAccountabilityPanel } from './AdminAccountabilityPanel';
import {
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Megaphone,
  Ban,
  CheckCircle,
  Lock,
  Plus,
  Edit3,
  History,
  Save,
  FileCheck2,
  Scale,
  EyeOff,
  MapPin,
} from 'lucide-react';

interface AdminScreenProps {
  jobs: Job[];
  workers: User[];
  language: Language;
  currentRole?: UserRole;
  enableOpeningAd: boolean;
  setEnableOpeningAd: (val: boolean) => void;
  blockedAccounts?: string[];
  onToggleBlockAccount?: (accountName: string) => void;
  onRemoveJob?: (jobId: string) => void;
  termsVersions?: TermsVersion[];
  consentRecords?: ConsentRecord[];
  onPublishTermsVersion?: (newVersion: TermsVersion) => void;
  onOpenTermsPreview?: () => void;
  adminAccessRequests?: AdminLocationAccessRequest[];
  adminAuditLogs?: AdminPrivacyAuditEntry[];
  onRequestWorkerLocationPermission?: (payload: {
    worker: User;
    adminName: string;
    validPurpose: AdminLocationAccessRequest['validPurpose'];
    reasonNote: string;
  }) => void;
  onLogAdminLocationCheck?: (entry: Omit<AdminPrivacyAuditEntry, 'id' | 'timestamp'>) => void;
}

export const AdminScreen: React.FC<AdminScreenProps> = ({
  jobs,
  workers,
  language,
  currentRole = 'admin',
  enableOpeningAd,
  setEnableOpeningAd,
  blockedAccounts = [],
  onToggleBlockAccount,
  onRemoveJob,
  termsVersions = INITIAL_TERMS_VERSIONS,
  consentRecords = [],
  onPublishTermsVersion,
  onOpenTermsPreview,
  adminAccessRequests = [],
  adminAuditLogs = [],
  onRequestWorkerLocationPermission,
  onLogAdminLocationCheck,
}) => {
  const t = getTranslations(language);
  const p = getPrivacyStrings(language);
  const isHi = language === 'hi';

  const latestTerms = termsVersions[0] || INITIAL_TERMS_VERSIONS[0];

  // Server-backed Admin Authorization State (Firebase Auth + /admins/{uid} check)
  const [authUser, setAuthUser] = useState<FirebaseAuthUser | null>(auth.currentUser);
  const [firebaseAdminVerified, setFirebaseAdminVerified] = useState<boolean>(() =>
    isAdminFirebaseUser(auth.currentUser)
  );
  const [isLeadAdmin, setIsLeadAdmin] = useState<boolean>(() =>
    isAdminFirebaseUser(auth.currentUser)
  );
  const [adminVerifierName, setAdminVerifierName] = useState<string>(
    auth.currentUser?.email || ''
  );
  const [signingInAdmin, setSigningInAdmin] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    const unsub = auth.onAuthStateChanged((user) => {
      setAuthUser(user);
      if (!user) {
        setFirebaseAdminVerified(false);
        setIsLeadAdmin(false);
        setAdminVerifierName('');
        return;
      }
      void verifyAdminAccess(user).then((res) => {
        setFirebaseAdminVerified(res.isAdmin);
        setIsLeadAdmin(res.isLeadAdmin);
        setAdminVerifierName(res.adminRecord?.email || user.email || user.uid);
      });
    });
    return unsub;
  }, []);

  // Draft Rules Editor State
  const [draftRules, setDraftRules] = useState<TermsRuleItem[]>(latestTerms.rules);
  const [editingRuleId, setEditingRuleId] = useState<string | null>(null);
  const [editTitleHi, setEditTitleHi] = useState('');
  const [editTitleEn, setEditTitleEn] = useState('');
  const [editDescHi, setEditDescHi] = useState('');
  const [editDescEn, setEditDescEn] = useState('');
  const [editCategory, setEditCategory] = useState<TermsRuleCategory>('worker');

  // New Rule Form State
  const [newRuleCat, setNewRuleCat] = useState<TermsRuleCategory>('legal');
  const [newRuleTitleHi, setNewRuleTitleHi] = useState('');
  const [newRuleTitleEn, setNewRuleTitleEn] = useState('');
  const [newRuleDescHi, setNewRuleDescHi] = useState('');
  const [newRuleDescEn, setNewRuleDescEn] = useState('');

  // Version Publish State
  const [changeSummaryHi, setChangeSummaryHi] = useState('');
  const [changeSummaryEn, setChangeSummaryEn] = useState('');
  const [editorMessage, setEditorMessage] = useState<string | null>(null);

  // Zero-Trust Worker Location Inspection State
  const [selectedWorkerId, setSelectedWorkerId] = useState<string>(workers[0]?.id || 'user_1');
  const [validPurpose, setValidPurpose] =
    useState<AdminLocationAccessRequest['validPurpose']>('emergency_sos');
  const [reasonNote, setReasonNote] = useState<string>('');
  const [privacyGateMsg, setPrivacyGateMsg] = useState<string | null>(null);
  const [unlockedWorkerIds, setUnlockedWorkerIds] = useState<string[]>([]);

  useEffect(() => {
    setDraftRules(latestTerms.rules);
  }, [latestTerms]);

  const workerProfiles = workers.filter((w) => w.role === 'worker');
  const inspectedWorker = workerProfiles.find((w) => w.id === selectedWorkerId) || workerProfiles[0];
  const inspectedWorkerPrivacy = inspectedWorker ? getWorkerPrivacy(inspectedWorker) : null;
  const inspectedCanUnlock =
    Boolean(inspectedWorker) &&
    canAdminViewPrivateLocation(
      inspectedWorker,
      firebaseAdminVerified && currentRole === 'admin',
      Boolean(validPurpose),
      reasonNote,
      adminAccessRequests
    );

  const handleCheckAdminLocationAccess = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inspectedWorker) return;
    if (!firebaseAdminVerified || currentRole !== 'admin') {
      setPrivacyGateMsg(
        isHi
          ? '🔒 पहले ऊपर Verified Firebase Admin Google अकाउंट से साइन-इन करें — अनधिकृत व्यक्ति को अनुमति नहीं।'
          : '🔒 Sign in with a Verified Firebase Admin Google account above first.'
      );
      return;
    }
    if (reasonNote.trim().length < 5) {
      setPrivacyGateMsg(
        isHi
          ? '⚠️ वैध कारण / केस विवरण कम से कम 5 अक्षरों में लिखें।'
          : '⚠️ Enter a valid reason / case reference (min 5 chars).'
      );
      return;
    }

    if (inspectedCanUnlock) {
      setUnlockedWorkerIds((prev) =>
        prev.includes(inspectedWorker.id) ? prev : [...prev, inspectedWorker.id]
      );
      onLogAdminLocationCheck?.({
        adminName: adminVerifierName || authUser?.email || 'Verified Admin',
        workerId: inspectedWorker.id,
        workerName: inspectedWorker.name,
        validPurpose,
        reasonNote: reasonNote.trim(),
        workerConsentPresent: true,
        outcome: 'granted_with_consent',
      });
      setPrivacyGateMsg(
        isHi
          ? `✅ वैध आवश्यकता व कामगार सहमति सत्यापित — ${inspectedWorker.name} का लॉग सहेजा गया।`
          : `✅ Valid purpose & worker consent verified — access logged for ${inspectedWorker.name}.`
      );
    } else {
      onLogAdminLocationCheck?.({
        adminName: adminVerifierName || authUser?.email || 'Verified Admin',
        workerId: inspectedWorker.id,
        workerName: inspectedWorker.name,
        validPurpose,
        reasonNote: reasonNote.trim(),
        workerConsentPresent: false,
        outcome: 'denied_no_consent',
      });
      setPrivacyGateMsg(
        isHi
          ? `🚫 पहुँच अस्वीकृत: ${inspectedWorker.name} ने Admin लोकेशन अनुमति नहीं दी है। नीचे से कामगार को अनुमति अनुरोध भेजें।`
          : `🚫 Access Denied: ${inspectedWorker.name} has not granted permission. Send an explicit permission request below.`
      );
    }
  };

  const savedComplaintsCount = (() => {
    try {
      const raw = localStorage.getItem('livejob_complaints');
      return raw ? (JSON.parse(raw) as unknown[]).length : 0;
    } catch {
      return 0;
    }
  })();

  const distinctAccounts = Array.from(
    new Set([...workers.map((w) => w.name), ...jobs.map((j) => j.employerName)])
  );

  const handleGoogleAdminSignIn = async () => {
    setAuthError(null);
    setSigningInAdmin(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const res = await verifyAdminAccess(cred.user);
      if (!res.isAdmin) {
        setFirebaseAdminVerified(false);
        setIsLeadAdmin(false);
        setAuthError(
          isHi
            ? `🚫 ${cred.user.email || 'यह खाता'} अधिकृत Firebase Admin नहीं है। केवल Lead Admin (${ADMIN_BOOTSTRAP_EMAIL}) द्वारा नियुक्त सक्रिय Admin ही प्रवेश कर सकते हैं।`
            : `🚫 ${cred.user.email || 'This account'} is not an active authorized Admin in Firebase.`
        );
      } else {
        setFirebaseAdminVerified(true);
        setIsLeadAdmin(res.isLeadAdmin);
        setAdminVerifierName(res.adminRecord?.email || cred.user.email || cred.user.uid);
      }
    } catch (err) {
      setAuthError(
        err instanceof Error
          ? err.message
          : isHi
            ? 'Google Admin साइन-इन असफल रहा।'
            : 'Google Admin sign-in failed.'
      );
    } finally {
      setSigningInAdmin(false);
    }
  };

  const handleStartEdit = (rule: TermsRuleItem) => {
    setEditingRuleId(rule.id);
    setEditCategory(rule.category);
    setEditTitleHi(rule.title.hi || '');
    setEditTitleEn(rule.title.en || '');
    setEditDescHi(rule.description.hi || '');
    setEditDescEn(rule.description.en || '');
  };

  const handleSaveEdit = () => {
    if (!editingRuleId) return;
    setDraftRules((prev) =>
      prev.map((r) =>
        r.id === editingRuleId
          ? {
              ...r,
              category: editCategory,
              title: { ...r.title, hi: editTitleHi.trim(), en: editTitleEn.trim() },
              description: { ...r.description, hi: editDescHi.trim(), en: editDescEn.trim() },
            }
          : r
      )
    );
    setEditingRuleId(null);
    setEditorMessage(
      isHi
        ? '✏️ नियम ड्राफ्ट में अपडेट हुआ — लागू करने के लिए नीचे "नया संस्करण प्रकाशित करें" दबाएं।'
        : '✏️ Rule updated in draft — click Publish New Version below to make it live.'
    );
  };

  const handleToggleRuleActive = (ruleId: string) => {
    setDraftRules((prev) =>
      prev.map((r) => (r.id === ruleId ? { ...r, active: r.active === false ? true : false } : r))
    );
  };

  const handleAddRule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRuleTitleHi.trim() && !newRuleTitleEn.trim()) return;
    if (!newRuleDescHi.trim() && !newRuleDescEn.trim()) return;

    const maxNum = draftRules.reduce((max, r) => Math.max(max, r.number), 0);
    const added: TermsRuleItem = {
      id: `rule_custom_${Date.now()}`,
      number: maxNum + 1,
      category: newRuleCat,
      active: true,
      title: {
        hi: newRuleTitleHi.trim() || newRuleTitleEn.trim(),
        en: newRuleTitleEn.trim() || newRuleTitleHi.trim(),
      },
      description: {
        hi: newRuleDescHi.trim() || newRuleDescEn.trim(),
        en: newRuleDescEn.trim() || newRuleDescHi.trim(),
      },
    };
    setDraftRules((prev) => [...prev, added]);
    setNewRuleTitleHi('');
    setNewRuleTitleEn('');
    setNewRuleDescHi('');
    setNewRuleDescEn('');
    setEditorMessage(
      isHi
        ? `➕ नया नियम #${added.number} जोड़ा गया — अब नया संस्करण प्रकाशित करें।`
        : `➕ Added Rule #${added.number} to draft — publish a new version to activate.`
    );
  };

  const handlePublishVersion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseAdminVerified || currentRole !== 'admin' || !onPublishTermsVersion) return;

    const nextVer = bumpMinorVersion(latestTerms.version);
    const now = new Date();
    const effectiveDate = now.toISOString().split('T')[0];
    const updatedAt = `${effectiveDate} ${now.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    })}`;

    const newVersionObj: TermsVersion = {
      version: nextVer,
      effectiveDate,
      updatedAt,
      updatedBy: adminVerifierName.trim() || 'Authorized Admin',
      changeSummary:
        changeSummaryEn.trim() ||
        changeSummaryHi.trim() ||
        `Updated ruleset (${draftRules.filter((r) => r.active !== false).length} active rules)`,
      changeSummaryHi:
        changeSummaryHi.trim() ||
        changeSummaryEn.trim() ||
        `नियम व शर्तें अपडेट (संस्करण v${nextVer})`,
      rules: draftRules,
    };

    onPublishTermsVersion(newVersionObj);
    setChangeSummaryHi('');
    setChangeSummaryEn('');
    setEditorMessage(
      isHi
        ? `✅ नया संस्करण v${nextVer} सफलतापूर्वक प्रकाशित व इतिहास में सहेजा गया!`
        : `✅ Published Version v${nextVer} and archived previous version cleanly!`
    );
  };

  return (
    <div className="space-y-6 pb-20 max-w-4xl mx-auto">
      <div className="bg-gradient-to-r from-slate-900 to-emerald-950 text-white p-6 rounded-2xl shadow-xl">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-emerald-600/30 rounded-xl border border-emerald-500">
            <ShieldAlert className="w-8 h-8 text-emerald-400" />
          </div>
          <div>
            <h2 className="text-xl font-black">{t.adminDashboard}</h2>
            <p className="text-xs text-slate-300 mt-1">{t.manageJobsSub}</p>
          </div>
        </div>
      </div>

      {/* Ad Control Card (Admin Only) */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 flex justify-between items-center gap-3">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-amber-100 text-amber-800 rounded-xl">
            <Megaphone className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-sm">{t.adControlTitle}</h3>
            <p className="text-xs text-slate-500">{t.adControlDesc}</p>
          </div>
        </div>
        <button
          onClick={() => setEnableOpeningAd(!enableOpeningAd)}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition shadow whitespace-nowrap ${
            enableOpeningAd ? 'bg-emerald-600 text-white' : 'bg-slate-300 text-slate-700'
          }`}
        >
          {enableOpeningAd ? t.adOn : t.adOff}
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200">
          <span className="text-xs text-slate-500 font-semibold">{t.totalUsers}</span>
          <div className="text-2xl font-black text-slate-900 mt-1">{workers.length + 154}</div>
          <span className="text-[10px] text-emerald-600 font-bold">128 {t.activeLabel}</span>
        </div>
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200">
          <span className="text-xs text-slate-500 font-semibold">{t.totalJobs}</span>
          <div className="text-2xl font-black text-slate-900 mt-1">{jobs.length}</div>
          <span className="text-[10px] text-emerald-600 font-bold">GPS {t.verifiedBadge}</span>
        </div>
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200">
          <span className="text-xs text-slate-500 font-semibold">{t.totalPlacements}</span>
          <div className="text-2xl font-black text-slate-900 mt-1">1,420</div>
          <span className="text-[10px] text-emerald-600 font-bold">+18%</span>
        </div>
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200">
          <span className="text-xs text-slate-500 font-semibold">{t.complaints}</span>
          <div className="text-2xl font-black text-slate-900 mt-1">{savedComplaintsCount}</div>
          <span className="text-[10px] text-emerald-600 font-bold">
            {savedComplaintsCount === 0 ? 'All safe' : isHi ? 'जांच सक्रिय' : 'Review active'}
          </span>
        </div>
      </div>

      {/* Live Firebase Verification Requests, Account Control & Fraud Reports */}
      <AdminVerificationPanel
        language={language}
        onSyncBlockedName={(displayName, isBlocked) => {
          if (!onToggleBlockAccount) return;
          const currentlyBlocked = blockedAccounts.includes(displayName);
          if (isBlocked !== currentlyBlocked) {
            onToggleBlockAccount(displayName);
          }
        }}
      />

      {/* Live Firebase Admin Dispute Investigation & Resolution System */}
      <AdminDisputePanel language={language} />

      {/* Admin Accountability Charter, Neutral Ombudsman Roster & Anti-Corruption Control */}
      <AdminAccountabilityPanel language={language} />

      {/* Authorized Admin Terms & Conditions Manager */}
      <div className="bg-white rounded-2xl shadow-sm border border-emerald-200 p-5 space-y-4">
        <div className="flex flex-wrap justify-between items-center gap-2 border-b border-slate-100 pb-3">
          <div>
            <h3 className="font-black text-slate-900 text-sm sm:text-base flex items-center gap-2">
              <Scale className="w-5 h-5 text-emerald-700" />
              {isHi
                ? `नियम व शर्तें प्रबंधन (केवल अधिकृत Admin • v${latestTerms.version})`
                : `Terms & Rules Manager (Authorized Admin Only • v${latestTerms.version})`}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {isHi
                ? 'नियम जोड़ें, संपादित करें और नया संस्करण तारीख व बदलाव विवरण के साथ प्रकाशित करें।'
                : 'Add, edit, and publish versioned Terms updates with effective dates and changelogs.'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {onOpenTermsPreview && (
              <button
                type="button"
                onClick={onOpenTermsPreview}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold"
              >
                {isHi ? 'नियम देखें / PDF' : 'Preview / PDF'}
              </button>
            )}
            {firebaseAdminVerified && (
              <span className="px-3 py-1.5 bg-emerald-100 text-emerald-900 border border-emerald-300 rounded-xl text-xs font-bold inline-flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
                {isLeadAdmin
                  ? isHi
                    ? 'सत्यापित Lead Admin'
                    : 'Verified Lead Admin'
                  : isHi
                    ? 'सत्यापित Firebase Admin'
                    : 'Verified Firebase Admin'}
              </span>
            )}
          </div>
        </div>

        {/* Server-Verified Firebase Admin Authorization Gate */}
        {!firebaseAdminVerified ? (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 space-y-3 text-xs">
            <div className="flex items-start gap-2.5">
              <Lock className="w-5 h-5 text-amber-800 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-amber-950 text-sm">
                  {isHi
                    ? 'सर्वर-स्तरीय Firebase Admin सत्यापन आवश्यक'
                    : 'Server-Verified Firebase Admin Authentication Required'}
                </h4>
                <p className="text-amber-900 mt-0.5">
                  {isHi
                    ? 'कोई भी आम यूजर या नियोक्ता स्थानीय ब्राउज़र पिन या भूमिका बदलकर नियम नहीं बदल सकता। केवल Firebase Auth व सक्रिय Admin रिकॉर्ड से सत्यापित Admin ही नियम अपडेट कर सकते हैं।'
                    : 'Normal users cannot unlock Terms editing via client-side role switches or local PINs. Sign in with a Verified Firebase Admin Google account.'}
                </p>
                {authUser && (
                  <p className="text-[11px] text-amber-800 mt-1 font-semibold">
                    {isHi
                      ? `वर्तमान साइन-इन: ${authUser.email || authUser.phoneNumber || authUser.uid} (अधिकृत Admin नहीं)`
                      : `Signed in as: ${authUser.email || authUser.phoneNumber || authUser.uid} (Not an active Admin)`}
                  </p>
                )}
              </div>
            </div>

            {authError && (
              <p className="text-rose-700 font-bold bg-rose-50 border border-rose-200 px-3 py-2 rounded-xl">
                {authError}
              </p>
            )}

            <button
              type="button"
              onClick={handleGoogleAdminSignIn}
              disabled={signingInAdmin}
              className="px-4 py-2.5 bg-slate-900 hover:bg-black disabled:opacity-60 text-white rounded-xl font-bold inline-flex items-center gap-2 transition"
            >
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              {signingInAdmin
                ? isHi
                  ? 'सत्यापन हो रहा है...'
                  : 'Verifying...'
                : isHi
                  ? 'Verified Admin Google से साइन-इन करें'
                  : 'Sign In with Verified Admin Google'}
            </button>
          </div>
        ) : (
          /* Unlocked Authorized Admin Rule Editor */
          <div className="space-y-5">
            {editorMessage && (
              <div className="bg-emerald-50 border border-emerald-300 text-emerald-900 px-3.5 py-2.5 rounded-xl text-xs font-bold">
                {editorMessage}
              </div>
            )}

            {/* Existing Rules Editor List */}
            <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
              {draftRules.map((rule) => {
                const isEditing = editingRuleId === rule.id;
                const isActive = rule.active !== false;
                return (
                  <div
                    key={rule.id}
                    className={`p-3.5 rounded-2xl border text-xs space-y-2 ${
                      isActive ? 'bg-slate-50 border-slate-200' : 'bg-rose-50/50 border-rose-200 opacity-75'
                    }`}
                  >
                    {isEditing ? (
                      <div className="space-y-2">
                        <div className="flex flex-wrap gap-2 items-center">
                          <span className="font-black text-slate-900">#{rule.number}</span>
                          <select
                            value={editCategory}
                            onChange={(e) => setEditCategory(e.target.value as TermsRuleCategory)}
                            className="bg-white border border-slate-300 rounded-lg px-2 py-1 text-xs font-bold"
                          >
                            <option value="worker">Worker Rights</option>
                            <option value="employer">Employer Rights</option>
                            <option value="platform">Platform Safety</option>
                            <option value="farmer_worker">Farmer Worker Terms (कृषि मजदूर)</option>
                            <option value="farmer_employer">Farmer Employer Terms (किसान मालिक)</option>
                            <option value="common_agri">Common Agri Terms (सामान्य कृषि नियम)</option>
                            <option value="legal">Additional Legal Policy</option>
                          </select>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <input
                            type="text"
                            value={editTitleHi}
                            onChange={(e) => setEditTitleHi(e.target.value)}
                            placeholder="शीर्षक (हिंदी)"
                            className="bg-white border border-slate-300 rounded-xl px-2.5 py-1.5"
                          />
                          <input
                            type="text"
                            value={editTitleEn}
                            onChange={(e) => setEditTitleEn(e.target.value)}
                            placeholder="Title (English)"
                            className="bg-white border border-slate-300 rounded-xl px-2.5 py-1.5"
                          />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <textarea
                            rows={2}
                            value={editDescHi}
                            onChange={(e) => setEditDescHi(e.target.value)}
                            placeholder="नियम विवरण (हिंदी)"
                            className="bg-white border border-slate-300 rounded-xl px-2.5 py-1.5"
                          />
                          <textarea
                            rows={2}
                            value={editDescEn}
                            onChange={(e) => setEditDescEn(e.target.value)}
                            placeholder="Rule Description (English)"
                            className="bg-white border border-slate-300 rounded-xl px-2.5 py-1.5"
                          />
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={handleSaveEdit}
                            className="px-3 py-1.5 bg-emerald-700 text-white rounded-lg font-bold inline-flex items-center gap-1"
                          >
                            <Save className="w-3.5 h-3.5" /> {isHi ? 'ड्राफ्ट में सहेजें' : 'Save Draft'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingRuleId(null)}
                            className="px-3 py-1.5 bg-slate-200 text-slate-700 rounded-lg font-bold"
                          >
                            {isHi ? 'रद्द करें' : 'Cancel'}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex justify-between items-start gap-2">
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-black text-slate-900">
                              {rule.number}. {isHi ? rule.title.hi : rule.title.en}
                            </span>
                            <span className="text-[10px] bg-slate-200 text-slate-700 px-2 py-0.5 rounded-full font-bold uppercase">
                              {rule.category}
                            </span>
                            {!isActive && (
                              <span className="text-[10px] bg-rose-100 text-rose-700 px-2 py-0.5 rounded-full font-bold">
                                {isHi ? 'निष्क्रिय' : 'Disabled'}
                              </span>
                            )}
                          </div>
                          <p className="text-slate-600">
                            {isHi ? rule.description.hi : rule.description.en}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5 flex-shrink-0">
                          <button
                            type="button"
                            onClick={() => handleStartEdit(rule)}
                            className="p-1.5 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg text-slate-700"
                            title={isHi ? 'नियम बदलें' : 'Edit Rule'}
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleRuleActive(rule.id)}
                            className={`px-2 py-1 rounded-lg font-bold text-[11px] ${
                              isActive
                                ? 'bg-amber-100 text-amber-800 hover:bg-amber-200'
                                : 'bg-emerald-600 text-white'
                            }`}
                          >
                            {isActive ? (isHi ? 'रोकें' : 'Disable') : isHi ? 'चालू करें' : 'Enable'}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Add New Rule Form */}
            <form
              onSubmit={handleAddRule}
              className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-4 space-y-2.5 text-xs"
            >
              <h4 className="font-black text-emerald-950 flex items-center gap-1.5">
                <Plus className="w-4 h-4 text-emerald-700" />
                {isHi ? 'नया नियम जोड़ें (Add New Rule)' : 'Add New Rule to Draft'}
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <select
                  value={newRuleCat}
                  onChange={(e) => setNewRuleCat(e.target.value as TermsRuleCategory)}
                  className="bg-white border border-emerald-300 rounded-xl px-3 py-2 font-bold"
                >
                  <option value="worker">Worker Rights (मजदूर अधिकार)</option>
                  <option value="employer">Employer Rights (मालिक अधिकार)</option>
                  <option value="platform">Platform Safety (प्लेटफ़ॉर्म सुरक्षा)</option>
                  <option value="farmer_worker">Farmer Worker Terms (कृषि मजदूर नियम)</option>
                  <option value="farmer_employer">Farmer Employer Terms (किसान मालिक नियम)</option>
                  <option value="common_agri">Common Agri Terms (सामान्य कृषि नियम)</option>
                  <option value="legal">Additional Policy (अतिरिक्त नीति)</option>
                </select>
                <input
                  type="text"
                  required
                  value={newRuleTitleHi}
                  onChange={(e) => setNewRuleTitleHi(e.target.value)}
                  placeholder="नियम शीर्षक (हिंदी) *"
                  className="bg-white border border-emerald-300 rounded-xl px-3 py-2"
                />
                <input
                  type="text"
                  required
                  value={newRuleTitleEn}
                  onChange={(e) => setNewRuleTitleEn(e.target.value)}
                  placeholder="Rule Title (English) *"
                  className="bg-white border border-emerald-300 rounded-xl px-3 py-2"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <textarea
                  rows={2}
                  required
                  value={newRuleDescHi}
                  onChange={(e) => setNewRuleDescHi(e.target.value)}
                  placeholder="नियम का पूरा विवरण (हिंदी) *"
                  className="bg-white border border-emerald-300 rounded-xl px-3 py-2"
                />
                <textarea
                  rows={2}
                  required
                  value={newRuleDescEn}
                  onChange={(e) => setNewRuleDescEn(e.target.value)}
                  placeholder="Full Rule Details (English) *"
                  className="bg-white border border-emerald-300 rounded-xl px-3 py-2"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold inline-flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                {isHi ? 'ड्राफ्ट में नया नियम जोड़ें' : 'Add Rule to Draft'}
              </button>
            </form>

            {/* Publish New Version Form */}
            <form
              onSubmit={handlePublishVersion}
              className="bg-slate-900 text-white rounded-2xl p-4 space-y-3 text-xs"
            >
              <div className="flex flex-wrap justify-between items-center gap-2">
                <h4 className="font-black text-emerald-300 text-sm">
                  🚀 {isHi ? 'नया संस्करण प्रकाशित करें' : 'Publish New Terms Version'} (v
                  {latestTerms.version} → v{bumpMinorVersion(latestTerms.version)})
                </h4>
                <span className="text-[11px] text-slate-300">
                  Admin: <strong>{adminVerifierName}</strong>
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  value={changeSummaryHi}
                  onChange={(e) => setChangeSummaryHi(e.target.value)}
                  placeholder="बदलाव का विवरण (हिंदी) * जैसे: नया सुरक्षा नियम जोड़ा"
                  className="bg-slate-800 border border-slate-700 text-white rounded-xl px-3 py-2 placeholder:text-slate-400"
                />
                <input
                  type="text"
                  required
                  value={changeSummaryEn}
                  onChange={(e) => setChangeSummaryEn(e.target.value)}
                  placeholder="Change Summary (English) *"
                  className="bg-slate-800 border border-slate-700 text-white rounded-xl px-3 py-2 placeholder:text-slate-400"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold text-sm transition"
              >
                {isHi
                  ? `v${bumpMinorVersion(latestTerms.version)} प्रकाशित करें और पुराना रिकॉर्ड सुरक्षित रखें`
                  : `Publish v${bumpMinorVersion(latestTerms.version)} & Archive Old Version`}
              </button>
            </form>
          </div>
        )}

        {/* Version History + User Consent Audit Log */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-2.5 text-xs">
            <h4 className="font-bold text-slate-900 flex items-center gap-1.5">
              <History className="w-4 h-4 text-emerald-700" />
              {isHi
                ? `संस्करण व बदलाव इतिहास (${termsVersions.length})`
                : `Terms Version History (${termsVersions.length})`}
            </h4>
            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {termsVersions.map((ver, idx) => (
                <div
                  key={ver.version}
                  className="bg-white border border-slate-200 rounded-xl p-2.5 space-y-1"
                >
                  <div className="flex justify-between items-center font-bold">
                    <span className="text-emerald-800">
                      v{ver.version} {idx === 0 ? '(Latest)' : ''}
                    </span>
                    <span className="text-slate-500 text-[11px]">{ver.updatedAt}</span>
                  </div>
                  <p className="text-slate-700">
                    {isHi ? ver.changeSummaryHi : ver.changeSummary}
                  </p>
                  <p className="text-[10px] text-slate-500">By: {ver.updatedBy}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-2.5 text-xs">
            <h4 className="font-bold text-slate-900 flex items-center gap-1.5">
              <FileCheck2 className="w-4 h-4 text-blue-700" />
              {isHi
                ? `यूजर सहमति रिकॉर्ड (${consentRecords.length})`
                : `User Consent Records (${consentRecords.length})`}
            </h4>
            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {consentRecords.length === 0 ? (
                <p className="text-slate-500 italic">
                  {isHi
                    ? 'अभी तक कोई सहमति लॉग नहीं हुई है (रजिस्ट्रेशन या नियम स्वीकृति पर यहाँ दिखेगा)।'
                    : 'No consent records saved yet. Accepting Terms or Registering logs records here.'}
                </p>
              ) : (
                consentRecords.map((rec) => (
                  <div
                    key={rec.id}
                    className="bg-white border border-slate-200 rounded-xl p-2.5 space-y-0.5"
                  >
                    <div className="flex justify-between items-center font-bold">
                      <span className="text-slate-900">
                        {rec.userName} ({rec.role}
                        {rec.farmerSubRole ? ` • ${rec.farmerSubRole}` : ''})
                      </span>
                      <span className="bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full text-[10px]">
                        v{rec.acceptedVersion}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600">
                      {rec.phoneOrEmail} • {rec.acceptedAt} • {rec.language.toUpperCase()}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Zero-Trust Worker Location Privacy & Audit Gate (Rule 10) */}
      <div className="bg-white rounded-2xl shadow-sm border border-blue-300 p-5 space-y-4 text-xs">
        <div className="flex flex-wrap justify-between items-center gap-2 border-b border-slate-100 pb-3">
          <div>
            <h3 className="font-black text-slate-900 text-sm sm:text-base flex items-center gap-2">
              <Lock className="w-5 h-5 text-blue-700" />
              {p.adminZeroTrustTitle}
            </h3>
            <p className="text-xs text-slate-600 mt-0.5">{p.adminLockedNote}</p>
          </div>
          <span className="bg-blue-100 text-blue-900 px-2.5 py-1 rounded-full font-bold text-[11px]">
            {isHi ? 'Zero-Trust प्राइवेसी लागू' : 'Zero-Trust Enforced'}
          </span>
        </div>

        {inspectedWorker && inspectedWorkerPrivacy && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <form onSubmit={handleCheckAdminLocationAccess} className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3">
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  {isHi ? 'कामगार चुनें' : 'Select Worker'}
                </label>
                <select
                  value={inspectedWorker.id}
                  onChange={(e) => {
                    setSelectedWorkerId(e.target.value);
                    setPrivacyGateMsg(null);
                  }}
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 font-bold"
                >
                  {workerProfiles.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.name} ({w.profession})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  {isHi ? 'वैध आवश्यकता (Valid Purpose) *' : 'Valid Legal/Safety Purpose *'}
                </label>
                <select
                  value={validPurpose}
                  onChange={(e) =>
                    setValidPurpose(e.target.value as AdminLocationAccessRequest['validPurpose'])
                  }
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 font-semibold"
                >
                  <option value="emergency_sos">🚨 Emergency SOS / दुर्घटना सहायता</option>
                  <option value="safety_investigation">🔍 Workplace Safety Investigation</option>
                  <option value="legal_compliance">⚖️ Legal / Police Order Inquiry</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  {isHi ? 'अनिवार्य कारण / केस नंबर *' : 'Mandatory Reason / Case ID *'}
                </label>
                <input
                  type="text"
                  value={reasonNote}
                  onChange={(e) => setReasonNote(e.target.value)}
                  placeholder={isHi ? 'जैसे: SOS Call #104 या सुरक्षा जांच' : 'e.g., SOS Call #104 / Safety audit'}
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2"
                />
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="submit"
                  className="px-3.5 py-2 bg-slate-900 hover:bg-black text-white rounded-xl font-bold"
                >
                  {isHi ? '🔍 वैधता व कामगार अनुमति जांचें' : 'Verify Purpose & Worker Consent'}
                </button>
                {onRequestWorkerLocationPermission && !inspectedCanUnlock && (
                  <button
                    type="button"
                    onClick={() => {
                      if (!firebaseAdminVerified || currentRole !== 'admin') {
                        setPrivacyGateMsg(
                          isHi
                            ? 'पहले ऊपर Verified Firebase Admin Google अकाउंट से साइन-इन करें।'
                            : 'Sign in with a Verified Firebase Admin Google account above first.'
                        );
                        return;
                      }
                      if (reasonNote.trim().length < 5) {
                        setPrivacyGateMsg(
                          isHi
                            ? 'अनुरोध भेजने से पहले वैध कारण लिखें।'
                            : 'Enter a valid reason before requesting permission.'
                        );
                        return;
                      }
                      onRequestWorkerLocationPermission({
                        worker: inspectedWorker,
                        adminName: adminVerifierName || authUser?.email || 'Verified Admin',
                        validPurpose,
                        reasonNote: reasonNote.trim(),
                      });
                      setPrivacyGateMsg(
                        isHi
                          ? `📩 ${inspectedWorker.name} को अस्थायी लोकेशन अनुमति अनुरोध भेजा गया।`
                          : `📩 Permission request sent to ${inspectedWorker.name}.`
                      );
                    }}
                    className="px-3.5 py-2 bg-blue-700 hover:bg-blue-800 text-white rounded-xl font-bold"
                  >
                    📩 {isHi ? 'कामगार से अनुमति मांगें' : 'Request Worker Permission'}
                  </button>
                )}
              </div>

              {privacyGateMsg && (
                <p className="bg-white border border-slate-200 rounded-xl p-2.5 font-semibold text-slate-800">
                  {privacyGateMsg}
                </p>
              )}
            </form>

            {/* Inspected Worker Protected Preview + Audit Log */}
            <div className="space-y-3">
              <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 space-y-2">
                <div className="flex justify-between items-center gap-2">
                  <h4 className="font-bold text-blue-950">{inspectedWorker.name}</h4>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      unlockedWorkerIds.includes(inspectedWorker.id) && inspectedCanUnlock
                        ? 'bg-emerald-700 text-white'
                        : 'bg-rose-100 text-rose-800'
                    }`}
                  >
                    {unlockedWorkerIds.includes(inspectedWorker.id) && inspectedCanUnlock
                      ? '✓ Consented View'
                      : '🔒 Masked / Hidden'}
                  </span>
                </div>
                <p className="text-slate-700 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-blue-700" />
                  {unlockedWorkerIds.includes(inspectedWorker.id) && inspectedCanUnlock
                    ? `${inspectedWorker.location.address} (${inspectedWorker.location.lat}, ${inspectedWorker.location.lng})`
                    : maskHomeAddress(inspectedWorker.location.address, language)}
                </p>
                <p className="font-mono text-slate-700">
                  {unlockedWorkerIds.includes(inspectedWorker.id) && inspectedCanUnlock
                    ? inspectedWorker.phone
                    : maskPhoneNumber(inspectedWorker.phone)}
                </p>
                <p className="text-[11px] text-blue-900 flex items-center gap-1">
                  <EyeOff className="w-3.5 h-3.5" />
                  {isHi
                    ? `कामगार लोकेशन: ${inspectedWorkerPrivacy.locationSharingConsent ? 'ON' : 'OFF'} • Admin आपातकालीन सहमति: ${inspectedWorkerPrivacy.allowAdminEmergencyAccess ? 'हाँ' : 'नहीं'}`
                    : `Worker Location: ${inspectedWorkerPrivacy.locationSharingConsent ? 'ON' : 'OFF'} • Admin Emergency Consent: ${inspectedWorkerPrivacy.allowAdminEmergencyAccess ? 'Yes' : 'No'}`}
                </p>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 space-y-2">
                <h5 className="font-bold text-slate-900">
                  📜 {isHi ? `Admin प्राइवेसी एक्सेस ऑडिट लॉग (${adminAuditLogs.length})` : `Admin Privacy Access Audit Log (${adminAuditLogs.length})`}
                </h5>
                <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                  {adminAuditLogs.map((log) => (
                    <div key={log.id} className="bg-white border border-slate-200 rounded-xl p-2 text-[11px]">
                      <div className="flex justify-between font-bold">
                        <span>{log.workerName} • {log.validPurpose}</span>
                        <span className={log.outcome === 'granted_with_consent' ? 'text-emerald-700' : 'text-rose-700'}>
                          {log.outcome === 'granted_with_consent' ? '✓ Allowed' : '🔒 Blocked'}
                        </span>
                      </div>
                      <p className="text-slate-600">{log.reasonNote}</p>
                      <span className="text-[10px] text-slate-400">{log.adminName} • {log.timestamp}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Fraud Account Suspension Control */}
      {onToggleBlockAccount && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 space-y-3">
          <div className="flex justify-between items-center flex-wrap gap-2">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
              <Ban className="w-4 h-4 text-rose-600" />
              {isHi
                ? 'धोखाधड़ी नियंत्रण — संदिग्ध अकाउंट रोकें / निलंबित करें'
                : 'Anti-Fraud Control — Suspend / Unblock Accounts'}
            </h3>
            <span className="text-[11px] font-bold text-rose-700 bg-rose-50 px-2.5 py-0.5 rounded-full">
              {blockedAccounts.length} {isHi ? 'निलंबित' : 'Suspended'}
            </span>
          </div>
          <div className="space-y-2">
            {distinctAccounts.map((acc) => {
              const isBlocked = blockedAccounts.includes(acc);
              return (
                <div
                  key={acc}
                  className="flex justify-between items-center p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs"
                >
                  <div>
                    <span className="font-bold text-slate-900">{acc}</span>
                    <span
                      className={`ml-2 text-[10px] px-2 py-0.5 rounded-full font-bold ${
                        isBlocked ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {isBlocked ? (isHi ? '🚫 निलंबित' : 'Suspended') : `✓ ${t.verifiedBadge}`}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleBlockAccount(acc)}
                    className={`px-3 py-1.5 rounded-lg font-bold transition flex items-center gap-1 ${
                      isBlocked
                        ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                        : 'bg-rose-600 hover:bg-rose-700 text-white'
                    }`}
                  >
                    {isBlocked ? (
                      <>
                        <CheckCircle className="w-3.5 h-3.5" /> {isHi ? 'अकाउंट बहाल करें' : 'Restore'}
                      </>
                    ) : (
                      <>
                        <Ban className="w-3.5 h-3.5" /> {isHi ? 'अकाउंट रोकें' : 'Suspend'}
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Active Jobs Table in Admin */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 space-y-4">
        <h3 className="font-bold text-slate-900 text-sm">{t.postedVacancies}</h3>
        <div className="space-y-3">
          {jobs.map((job) => {
            const locJob = getLocalizedJob(job, language);
            return (
              <div
                key={job.id}
                className="flex justify-between items-center p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs"
              >
                <div>
                  <span className="font-bold text-slate-900">{locJob.title}</span>
                  <p className="text-slate-500">
                    {job.employerName} • ₹{job.salaryDaily}
                    {t.perDay}
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="bg-emerald-100 text-emerald-800 px-2 py-1 rounded font-bold">
                    {t.activeLabel}
                  </span>
                  {onRemoveJob && (
                    <button
                      type="button"
                      onClick={() => onRemoveJob(job.id)}
                      title={isHi ? 'नौकरी हटाएं' : 'Remove Fake/Closed Job'}
                      className="p-1.5 bg-red-100 hover:bg-red-200 text-red-700 rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

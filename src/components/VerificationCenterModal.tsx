import React, { useState, useEffect, useRef } from 'react';
import {
  auth,
  googleProvider,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  linkWithPhoneNumber,
  signInWithPopup,
  signOut,
  type ConfirmationResult,
  type FirebaseAuthUser,
} from '../firebase';
import {
  Language,
  PrivateKycVault,
  UserRole,
  VerificationAccountRole,
  VerificationPublicProfile,
  VerificationRequestRecord,
} from '../types';
import { getVerificationStrings } from '../data/verificationTranslations';
import {
  fetchMyVerificationBundle,
  maskAadhaarNumber,
  maskPanNumber,
  submitVerificationProfileAndRequest,
  syncOtpVerifiedToFirestore,
} from '../services/verificationService';
import {
  X,
  ShieldCheck,
  Smartphone,
  Lock,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Building2,
  UserCheck,
  LogOut,
  RefreshCw,
} from 'lucide-react';

interface VerificationCenterModalProps {
  language: Language;
  currentRole: UserRole;
  defaultName: string;
  defaultPhone: string;
  defaultSkills?: string;
  defaultExperienceYears?: number;
  defaultAvailable?: boolean;
  onClose: () => void;
  onVerificationUpdated?: (profile: VerificationPublicProfile) => void;
}

export const VerificationCenterModal: React.FC<VerificationCenterModalProps> = ({
  language,
  currentRole,
  defaultName,
  defaultPhone,
  defaultSkills = '',
  defaultExperienceYears = 2,
  defaultAvailable = true,
  onClose,
  onVerificationUpdated,
}) => {
  const v = getVerificationStrings(language);
  const isHi = language === 'hi';

  const normalizedDefaultRole: VerificationAccountRole =
    currentRole === 'admin' ? 'worker' : currentRole;

  const [authUser, setAuthUser] = useState<FirebaseAuthUser | null>(auth.currentUser);
  const [accountRole, setAccountRole] = useState<VerificationAccountRole>(normalizedDefaultRole);
  const [displayName, setDisplayName] = useState(defaultName || auth.currentUser?.displayName || '');
  const [phoneInput, setPhoneInput] = useState(
    (auth.currentUser?.phoneNumber || defaultPhone || '').replace(/[^\d+]/g, '')
  );
  const [otpCode, setOtpCode] = useState('');
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  const [otpSending, setOtpSending] = useState(false);
  const [otpVerifying, setOtpVerifying] = useState(false);
  const [otpMessage, setOtpMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Worker & Employer Details
  const [skillsSummary, setSkillsSummary] = useState(defaultSkills);
  const [experienceYears, setExperienceYears] = useState<number>(defaultExperienceYears);
  const [available, setAvailable] = useState<boolean>(defaultAvailable);
  const [businessName, setBusinessName] = useState('');
  const [businessInfo, setBusinessInfo] = useState('');

  // Optional Confidential KYC (never saved unmasked)
  const [aadhaarRaw, setAadhaarRaw] = useState('');
  const [panRaw, setPanRaw] = useState('');
  const [consentAccepted, setConsentAccepted] = useState(false);

  // Live Firestore bundle
  const [loadingBundle, setLoadingBundle] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [publicProfile, setPublicProfile] = useState<VerificationPublicProfile | null>(null);
  const [privateKyc, setPrivateKyc] = useState<PrivateKycVault | null>(null);
  const [requests, setRequests] = useState<VerificationRequestRecord[]>([]);

  const recaptchaVerifierRef = useRef<RecaptchaVerifier | null>(null);

  useEffect(() => {
    const unsub = auth.onAuthStateChanged((user) => {
      setAuthUser(user);
      if (user?.displayName && !displayName) {
        setDisplayName(user.displayName);
      }
      if (user?.phoneNumber) {
        setPhoneInput(user.phoneNumber);
      }
    });
    return () => {
      unsub();
      if (recaptchaVerifierRef.current) {
        try {
          recaptchaVerifierRef.current.clear();
        } catch {
          // ignore cleanup error
        }
        recaptchaVerifierRef.current = null;
      }
    };
  }, []);

  const loadBundle = async (uid: string) => {
    setLoadingBundle(true);
    try {
      const bundle = await fetchMyVerificationBundle(uid);
      setPublicProfile(bundle.publicProfile);
      setPrivateKyc(bundle.privateKyc);
      setRequests(bundle.requests);
      if (bundle.publicProfile) {
        setDisplayName(bundle.publicProfile.displayName);
        setAccountRole(bundle.publicProfile.accountRole);
        setAvailable(bundle.publicProfile.available);
        if (bundle.publicProfile.businessName) setBusinessName(bundle.publicProfile.businessName);
        if (bundle.publicProfile.businessType) setBusinessInfo(bundle.publicProfile.businessType);
        if (bundle.publicProfile.skillsSummary) setSkillsSummary(bundle.publicProfile.skillsSummary);
        if (typeof bundle.publicProfile.experienceYears === 'number') {
          setExperienceYears(bundle.publicProfile.experienceYears);
        }
        onVerificationUpdated?.(bundle.publicProfile);
      }
    } catch (err) {
      setSubmitMessage({
        type: 'err',
        text: err instanceof Error ? err.message : 'Failed to load verification record.',
      });
    } finally {
      setLoadingBundle(false);
    }
  };

  useEffect(() => {
    if (authUser?.uid) {
      void loadBundle(authUser.uid);
    } else {
      setPublicProfile(null);
      setPrivateKyc(null);
      setRequests([]);
    }
  }, [authUser?.uid]);

  const handleGoogleSignIn = async () => {
    setOtpMessage(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setOtpMessage({ type: 'err', text: msg });
    }
  };

  const formatPhoneE164 = (raw: string): string => {
    const cleaned = raw.trim().replace(/[\s\-()]/g, '');
    if (cleaned.startsWith('+')) return cleaned;
    const digits = cleaned.replace(/\D/g, '');
    if (digits.length === 10) return `+91${digits}`;
    return `+${digits}`;
  };

  const handleSendPhoneOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setOtpMessage(null);
    const formatted = formatPhoneE164(phoneInput);
    if (!/^\+[1-9]\d{9,14}$/.test(formatted)) {
      setOtpMessage({
        type: 'err',
        text: isHi
          ? 'कृपया सही 10 अंकों का मोबाइल नंबर (+91 सहित) दर्ज करें।'
          : 'Enter a valid 10-digit mobile number (e.g. +919876543210).',
      });
      return;
    }

    setOtpSending(true);
    try {
      if (recaptchaVerifierRef.current) {
        try {
          recaptchaVerifierRef.current.clear();
        } catch {
          // ignore
        }
        recaptchaVerifierRef.current = null;
      }
      const verifier = new RecaptchaVerifier(auth, 'livejob-recaptcha-container', {
        size: 'invisible',
      });
      recaptchaVerifierRef.current = verifier;

      const res = auth.currentUser
        ? await linkWithPhoneNumber(auth.currentUser, formatted, verifier)
        : await signInWithPhoneNumber(auth, formatted, verifier);

      setConfirmationResult(res);
      setOtpMessage({
        type: 'ok',
        text: isHi
          ? `${formatted} पर Firebase OTP भेजा गया है। नीचे OTP दर्ज करें।`
          : `Firebase OTP sent to ${formatted}. Enter the 6-digit code below.`,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      let friendly = msg;
      if (msg.includes('operation-not-allowed')) {
        friendly = isHi
          ? 'Firebase Console में Phone Authentication चालू नहीं है (auth/operation-not-allowed)। असली OTP के बिना Mobile Verified बैज नहीं दिया जाएगा।'
          : 'Phone Authentication is not enabled in Firebase Console (auth/operation-not-allowed). Account remains unverified for OTP until enabled.';
      } else if (msg.includes('billing-not-enabled')) {
        friendly = isHi
          ? 'Firebase प्रोजेक्ट में SMS OTP के लिए Phone Auth / Test Numbers कॉन्फ़िगर करना आवश्यक है।'
          : 'Firebase Phone Auth requires Billing or configured Test Phone Numbers in Firebase Console.';
      } else if (msg.includes('provider-already-linked')) {
        friendly = isHi
          ? 'इस खाते से पहले ही एक मोबाइल नंबर लिंक है।'
          : 'A verified phone number is already linked to this account.';
      }
      setOtpMessage({ type: 'err', text: friendly });
    } finally {
      setOtpSending(false);
    }
  };

  const handleConfirmPhoneOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!confirmationResult || otpCode.trim().length < 4) return;
    setOtpVerifying(true);
    setOtpMessage(null);
    try {
      const cred = await confirmationResult.confirm(otpCode.trim());
      setAuthUser(cred.user);
      await syncOtpVerifiedToFirestore(
        cred.user.uid,
        displayName || cred.user.displayName || 'LiveJob User',
        accountRole
      );
      setConfirmationResult(null);
      setOtpCode('');
      await loadBundle(cred.user.uid);
      setOtpMessage({
        type: 'ok',
        text: isHi
          ? '✅ मोबाइल OTP सफलतापूर्वक सत्यापित हो गया! (यह केवल मोबाइल सत्यापन है, पूर्ण पहचान सत्यापन Admin समीक्षा से होगा)'
          : '✅ Mobile OTP verified cleanly! Note: OTP confirms mobile only — Identity Verification is reviewed separately.',
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setOtpMessage({
        type: 'err',
        text: isHi ? `OTP सत्यापन विफल: ${msg}` : `OTP verification failed: ${msg}`,
      });
    } finally {
      setOtpVerifying(false);
    }
  };

  const handleSubmitVerification = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitMessage(null);

    if (!authUser) {
      setSubmitMessage({ type: 'err', text: v.signInRequiredMsg });
      return;
    }
    if (!consentAccepted) {
      setSubmitMessage({
        type: 'err',
        text: isHi
          ? 'सत्यापन अनुरोध भेजने के लिए स्पष्ट सहमति चेकबॉक्स अनिवार्य है।'
          : 'You must tick the explicit verification consent checkbox first.',
      });
      return;
    }
    if (displayName.trim().length < 2) {
      setSubmitMessage({
        type: 'err',
        text: isHi ? 'कृपया कम से कम 2 अक्षरों का सही नाम लिखें।' : 'Enter a valid full name.',
      });
      return;
    }
    if (accountRole !== 'worker' && businessName.trim().length < 2) {
      setSubmitMessage({
        type: 'err',
        text: isHi
          ? 'नियोक्ता / किसान / ठेकेदार / कंपनी के लिए व्यवसाय या खेत/कंपनी का नाम आवश्यक है।'
          : 'Please provide farm, company, contractor, or household name for employer verification.',
      });
      return;
    }

    if (aadhaarRaw.trim() && !maskAadhaarNumber(aadhaarRaw)) {
      setSubmitMessage({
        type: 'err',
        text: isHi
          ? 'सही 12 अंकों की आधार संख्या (या अंतिम 4 अंक) दर्ज करें — यह वैकल्पिक है।'
          : 'Enter valid Aadhaar digits (or leave blank since Aadhaar is optional).',
      });
      return;
    }

    if (panRaw.trim() && !maskPanNumber(panRaw)) {
      setSubmitMessage({
        type: 'err',
        text: isHi
          ? 'सही PAN फॉर्मेट दर्ज करें (जैसे ABCDE1234F) या खाली छोड़ें।'
          : 'Enter a valid 10-char PAN (e.g. ABCDE1234F) or leave blank.',
      });
      return;
    }

    setSubmitting(true);
    try {
      const result = await submitVerificationProfileAndRequest({
        userId: authUser.uid,
        displayName,
        accountRole,
        phoneInput,
        aadhaarRaw,
        panRaw,
        businessName: accountRole === 'worker' ? undefined : businessName,
        businessInfo: accountRole === 'worker' ? undefined : businessInfo,
        skillsSummary: accountRole === 'worker' ? skillsSummary : undefined,
        experienceYears: accountRole === 'worker' ? experienceYears : undefined,
        available,
        consentAccepted,
        language,
      });

      setAadhaarRaw('');
      setPanRaw('');
      onVerificationUpdated?.(result.publicProfile);
      await loadBundle(authUser.uid);
      setSubmitMessage({
        type: 'ok',
        text: isHi
          ? `✅ सत्यापन अनुरोध (${result.requestId}) सफलतापूर्वक भेज दिया गया! केवल मास्क किए गए अंतिम अंक सुरक्षित किए गए हैं।`
          : `✅ Verification request (${result.requestId}) submitted for Admin review! Only masked ID digits were saved.`,
      });
    } catch (err) {
      setSubmitMessage({
        type: 'err',
        text: err instanceof Error ? err.message : 'Verification submission failed.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const isMobileVerified = Boolean(authUser?.phoneNumber || publicProfile?.mobileVerified);
  const isIdentityApproved = Boolean(
    publicProfile?.identityVerified && publicProfile?.verificationStatus === 'approved'
  );
  const aadhaarPreview = maskAadhaarNumber(aadhaarRaw);
  const panPreview = maskPanNumber(panRaw);

  return (
    <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-emerald-700 flex flex-col">
        {/* Top Banner */}
        <div className="bg-gradient-to-r from-emerald-900 to-teal-900 text-white p-5 sticky top-0 z-10 flex justify-between items-start gap-3">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <ShieldCheck className="w-5 h-5 text-emerald-300" />
              <h2 className="text-lg font-black">{v.title}</h2>
            </div>
            <p className="text-xs text-emerald-100 mt-1">{v.subtitle}</p>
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

        <div className="p-5 space-y-5 text-xs">
          {/* Live Verification Status Badges (Strict Separation: Mobile OTP vs Identity Verified) */}
          <div className="bg-slate-900 text-white rounded-2xl p-4 space-y-3">
            <div className="flex flex-wrap justify-between items-center gap-2">
              <span className="font-bold text-emerald-300 text-xs uppercase">
                {isHi ? 'वर्तमान सत्यापन स्थिति' : 'Live Verification Status'}
              </span>
              {authUser && (
                <button
                  type="button"
                  onClick={() => void signOut(auth)}
                  className="text-[11px] bg-slate-800 hover:bg-slate-700 px-2.5 py-1 rounded-lg inline-flex items-center gap-1"
                >
                  <LogOut className="w-3 h-3" /> {isHi ? 'साइन आउट' : 'Sign Out'}
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              {/* Mobile OTP Badge */}
              <span
                className={`px-3 py-1 rounded-full font-bold inline-flex items-center gap-1 ${
                  isMobileVerified
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-700 text-slate-300'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                {isMobileVerified ? `✓ ${v.mobileVerifiedBadge}` : `✕ ${v.notVerifiedBadge} (OTP)`}
              </span>

              {/* Identity Badge (Separate!) */}
              <span
                className={`px-3 py-1 rounded-full font-bold inline-flex items-center gap-1 ${
                  isIdentityApproved
                    ? 'bg-blue-600 text-white'
                    : publicProfile?.verificationStatus === 'pending_review'
                    ? 'bg-amber-500 text-slate-950'
                    : publicProfile?.verificationStatus === 'suspended' ||
                      publicProfile?.verificationStatus === 'blocked'
                    ? 'bg-rose-600 text-white'
                    : 'bg-slate-700 text-slate-300'
                }`}
              >
                <UserCheck className="w-3.5 h-3.5" />
                {isIdentityApproved
                  ? accountRole === 'worker'
                    ? `✓ ${v.identityVerifiedWorkerBadge}`
                    : `✓ ${v.identityVerifiedEmployerBadge}`
                  : publicProfile?.verificationStatus === 'pending_review'
                  ? v.verificationPendingLabel
                  : publicProfile?.verificationStatus === 'rejected'
                  ? v.verificationRejectedLabel
                  : publicProfile?.verificationStatus === 'suspended'
                  ? v.accountSuspendedLabel
                  : publicProfile?.verificationStatus === 'blocked'
                  ? v.accountBlockedLabel
                  : isHi
                  ? 'पहचान सत्यापन शेष (Not ID Verified)'
                  : 'ID Not Yet Verified'}
              </span>
            </div>

            <p className="text-[11px] text-amber-300 flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />
              {v.otpNotIdentityRule}
            </p>
          </div>

          {/* Firebase Sign-In + Real Mobile OTP Section */}
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 space-y-3">
            <div className="flex flex-wrap justify-between items-center gap-2">
              <h3 className="font-black text-emerald-950 text-sm flex items-center gap-1.5">
                <Smartphone className="w-4 h-4 text-emerald-700" />
                {v.mobileOtpTitle}
              </h3>
              {!authUser && (
                <button
                  type="button"
                  onClick={() => void handleGoogleSignIn()}
                  className="px-3 py-1.5 bg-white border border-emerald-300 hover:bg-emerald-100 text-emerald-950 rounded-xl font-bold shadow-sm"
                >
                  🔐 {v.googleSignInBtn}
                </button>
              )}
            </div>
            <p className="text-[11px] text-emerald-800">{v.mobileOtpHint}</p>

            {authUser && (
              <div className="bg-white border border-emerald-200 rounded-xl p-2.5 text-[11px] text-slate-700 flex flex-wrap justify-between gap-2">
                <span>
                  Firebase UID: <strong className="font-mono">{authUser.uid.slice(0, 12)}...</strong>
                  {authUser.email ? ` • ${authUser.email}` : ''}
                </span>
                <span>
                  Phone Claim:{' '}
                  <strong>{authUser.phoneNumber || (isHi ? 'OTP शेष' : 'Not OTP Verified')}</strong>
                </span>
              </div>
            )}

            <div id="livejob-recaptcha-container" />

            {!isMobileVerified && (
              <div className="space-y-2.5">
                <form onSubmit={handleSendPhoneOtp} className="flex flex-wrap gap-2">
                  <input
                    type="tel"
                    required
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value)}
                    placeholder="+91 9876543210"
                    className="flex-1 min-w-[180px] bg-white border border-emerald-300 rounded-xl px-3 py-2 font-semibold text-slate-900"
                  />
                  <button
                    type="submit"
                    disabled={otpSending}
                    className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white rounded-xl font-bold"
                  >
                    {otpSending ? '...' : v.sendOtpBtn}
                  </button>
                </form>

                {confirmationResult && (
                  <form onSubmit={handleConfirmPhoneOtp} className="flex flex-wrap gap-2">
                    <input
                      type="text"
                      required
                      maxLength={6}
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value)}
                      placeholder={isHi ? '6 अंकों का OTP लिखें' : 'Enter 6-digit OTP'}
                      className="flex-1 min-w-[160px] bg-white border border-emerald-300 rounded-xl px-3 py-2 font-bold tracking-widest text-slate-900"
                    />
                    <button
                      type="submit"
                      disabled={otpVerifying}
                      className="px-4 py-2 bg-slate-900 hover:bg-black text-white rounded-xl font-bold"
                    >
                      {otpVerifying ? '...' : v.verifyOtpBtn}
                    </button>
                  </form>
                )}
              </div>
            )}

            {otpMessage && (
              <div
                className={`p-3 rounded-xl text-[11px] font-semibold border ${
                  otpMessage.type === 'ok'
                    ? 'bg-emerald-100 border-emerald-300 text-emerald-950'
                    : 'bg-rose-50 border-rose-200 text-rose-900'
                }`}
              >
                {otpMessage.text}
              </div>
            )}
          </div>

          {/* Worker / Employer Identity & Profile Verification Form */}
          <form
            onSubmit={handleSubmitVerification}
            className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-4"
          >
            <div className="flex flex-wrap justify-between items-center gap-2">
              <h3 className="font-black text-slate-900 text-sm flex items-center gap-1.5">
                <Building2 className="w-4 h-4 text-blue-700" />
                {isHi
                  ? '2. कामगार / नियोक्ता सत्यापन विवरण'
                  : '2. Worker / Employer Verification Profile'}
              </h3>
              {loadingBundle && (
                <span className="text-[11px] text-slate-500 inline-flex items-center gap-1">
                  <RefreshCw className="w-3 h-3 animate-spin" /> Loading...
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  {isHi ? 'खाता प्रकार (Role) *' : 'Account Role *'}
                </label>
                <select
                  value={accountRole}
                  onChange={(e) => setAccountRole(e.target.value as VerificationAccountRole)}
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 font-bold text-slate-900"
                >
                  <option value="worker">👷 Worker (कामगार)</option>
                  <option value="farmer">🌾 Farmer (किसान नियोक्ता)</option>
                  <option value="contractor">🔨 Contractor (ठेकेदार)</option>
                  <option value="company">🏢 Company (कंपनी)</option>
                  <option value="homeowner">🏡 Individual Homeowner (व्यक्तिगत मालिक)</option>
                </select>
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  {isHi ? 'पूरा नाम *' : 'Full Name *'}
                </label>
                <input
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder={isHi ? 'पूरा कानूनी नाम' : 'Legal full name'}
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900 font-semibold"
                />
              </div>
            </div>

            {accountRole === 'worker' ? (
              <div className="bg-white border border-slate-200 rounded-xl p-3 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      {isHi ? 'कौशल व कार्य विवरण' : 'Skills & Work Summary'}
                    </label>
                    <input
                      type="text"
                      value={skillsSummary}
                      onChange={(e) => setSkillsSummary(e.target.value)}
                      placeholder={
                        isHi ? 'जैसे: ट्रैक्टर चालक, फसल कटाई, राजमिस्त्री' : 'e.g. Electrician, Tractor Driver'
                      }
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      {isHi ? 'अनुभव (वर्ष)' : 'Experience (Years)'}
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={70}
                      value={experienceYears}
                      onChange={(e) => setExperienceYears(Number(e.target.value))}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2"
                    />
                  </div>
                </div>
                <label className="flex items-center justify-between bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2 cursor-pointer">
                  <span className="font-bold text-emerald-950">
                    {isHi ? 'काम के लिए उपलब्धता (Availability ON/OFF)' : 'Work Availability ON/OFF'}
                  </span>
                  <input
                    type="checkbox"
                    checked={available}
                    onChange={(e) => setAvailable(e.target.checked)}
                    className="w-4 h-4 accent-emerald-700"
                  />
                </label>
              </div>
            ) : (
              <div className="bg-white border border-slate-200 rounded-xl p-3 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      {isHi
                        ? 'कंपनी / फार्म / ठेकेदार का नाम *'
                        : 'Company / Farm / Employer Name *'}
                    </label>
                    <input
                      type="text"
                      required
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      placeholder={
                        accountRole === 'farmer'
                          ? isHi
                            ? 'जैसे: चौधरी कृषि फार्म'
                            : 'e.g. Choudhary Agriculture Farm'
                          : isHi
                          ? 'जैसे: भारत निर्माण कंपनी'
                          : 'e.g. Bharat Infra Pvt Ltd'
                      }
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      {isHi ? 'व्यवसाय / पंजीकरण विवरण' : 'Business / Registration Info'}
                    </label>
                    <input
                      type="text"
                      value={businessInfo}
                      onChange={(e) => setBusinessInfo(e.target.value)}
                      placeholder={
                        isHi ? 'GST / दुकान पंजीकरण / खेती भूमि जानकारी' : 'GST / Farm / Business Type'
                      }
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Optional Aadhaar & PAN (Masked Only) */}
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-3.5 space-y-2.5">
              <div className="flex items-start gap-2">
                <Lock className="w-4 h-4 text-blue-700 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-blue-950">
                    {isHi ? '3. वैकल्पिक पहचान दस्तावेज़ (गोपनीय व सुरक्षित)' : '3. Optional Identity Verification (Confidential)'}
                  </h4>
                  <p className="text-[11px] text-blue-800">{v.aadhaarPrivacyNote}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    {v.aadhaarOptionalLabel}
                  </label>
                  <input
                    type="password"
                    autoComplete="off"
                    value={aadhaarRaw}
                    onChange={(e) => setAadhaarRaw(e.target.value)}
                    placeholder="1234 5678 9012 (Optional)"
                    className="w-full bg-white border border-blue-300 rounded-xl px-3 py-2"
                  />
                  {aadhaarPreview && (
                    <span className="text-[10px] font-mono font-bold text-emerald-800 mt-1 block">
                      Saved Masked Format: {aadhaarPreview.masked}
                    </span>
                  )}
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    {v.panOptionalLabel}
                  </label>
                  <input
                    type="text"
                    autoComplete="off"
                    maxLength={10}
                    value={panRaw}
                    onChange={(e) => setPanRaw(e.target.value.toUpperCase())}
                    placeholder="ABCDE1234F (Optional)"
                    className="w-full bg-white border border-blue-300 rounded-xl px-3 py-2 uppercase"
                  />
                  {panPreview && (
                    <span className="text-[10px] font-mono font-bold text-emerald-800 mt-1 block">
                      Saved Masked Format: {panPreview}
                    </span>
                  )}
                </div>
              </div>

              {privateKyc && (privateKyc.aadhaarMasked || privateKyc.panMasked) && (
                <div className="bg-white border border-blue-200 rounded-lg px-3 py-2 text-[11px] text-slate-700">
                  <strong>{isHi ? 'सुरक्षित KYC रिकॉर्ड:' : 'Stored Masked Vault:'}</strong>{' '}
                  {privateKyc.aadhaarMasked ? `Aadhaar: ${privateKyc.aadhaarMasked}` : ''}{' '}
                  {privateKyc.panMasked ? `• PAN: ${privateKyc.panMasked}` : ''}
                </div>
              )}
            </div>

            {/* Mandatory Explicit Consent Checkbox */}
            <label className="flex items-start gap-2.5 bg-amber-50 border border-amber-300 rounded-xl p-3 cursor-pointer">
              <input
                type="checkbox"
                checked={consentAccepted}
                onChange={(e) => setConsentAccepted(e.target.checked)}
                className="w-4 h-4 mt-0.5 accent-emerald-700 flex-shrink-0"
              />
              <span className="text-[11px] font-semibold text-amber-950 leading-relaxed">
                {v.consentCheckboxText}
              </span>
            </label>

            {submitMessage && (
              <div
                className={`p-3 rounded-xl text-[11px] font-bold border ${
                  submitMessage.type === 'ok'
                    ? 'bg-emerald-100 border-emerald-300 text-emerald-950'
                    : 'bg-rose-50 border-rose-200 text-rose-900'
                }`}
              >
                {submitMessage.text}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting || !authUser || !consentAccepted}
              className="w-full py-3 bg-emerald-700 hover:bg-emerald-800 disabled:bg-slate-400 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow transition"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{submitting ? '...' : v.submitVerificationBtn}</span>
            </button>
          </form>

          {/* My Submitted Verification Requests History */}
          {requests.length > 0 && (
            <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-2.5">
              <h4 className="font-bold text-slate-900 flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-emerald-700" />
                {isHi ? `मेरे सत्यापन अनुरोध (${requests.length})` : `My Verification Requests (${requests.length})`}
              </h4>
              <div className="space-y-2">
                {requests.map((req) => (
                  <div
                    key={req.id}
                    className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex flex-wrap justify-between items-center gap-2"
                  >
                    <div>
                      <p className="font-bold text-slate-900">
                        {req.applicantName} ({req.applicantRole})
                      </p>
                      <p className="text-[11px] text-slate-600">
                        OTP: {req.mobileVerified ? '✓' : '✕'} • Aadhaar:{' '}
                        {req.aadhaarMasked || (isHi ? 'वैकल्पिक/नहीं दिया' : 'Not provided')} • PAN:{' '}
                        {req.panMasked || (isHi ? 'वैकल्पिक/नहीं दिया' : 'Not provided')}
                      </p>
                      {req.adminNote && (
                        <p className="text-[11px] text-blue-800 font-semibold mt-0.5">
                          Admin: {req.adminNote}
                        </p>
                      )}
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
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

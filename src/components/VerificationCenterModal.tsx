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
  GovIdType,
  Language,
  PrivateKycVault,
  UserRole,
  VerificationAccountRole,
  VerificationPublicProfile,
  VerificationRequestRecord,
  VerificationUiRole,
} from '../types';
import { getVerificationStrings } from '../data/verificationTranslations';
import {
  deleteMyKycData,
  fetchMyVerificationBundle,
  maskAadhaarNumber,
  maskGovId,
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
  Trash2,
  FileText,
  Wrench,
  HelpCircle,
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

  const initialUiRole: VerificationUiRole =
    currentRole === 'admin' ? 'worker' : currentRole;

  const [authUser, setAuthUser] = useState<FirebaseAuthUser | null>(auth.currentUser);
  const [uiRole, setUiRole] = useState<VerificationUiRole>(initialUiRole);
  const [displayName, setDisplayName] = useState(defaultName || auth.currentUser?.displayName || '');
  const [phoneInput, setPhoneInput] = useState(
    (auth.currentUser?.phoneNumber || defaultPhone || '').replace(/[^\d+]/g, '')
  );
  const [otpCode, setOtpCode] = useState('');
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  const [otpSending, setOtpSending] = useState(false);
  const [otpVerifying, setOtpVerifying] = useState(false);
  const [otpMessage, setOtpMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Profile Details
  const [skillsSummary, setSkillsSummary] = useState(defaultSkills);
  const [experienceYears, setExperienceYears] = useState<number>(defaultExperienceYears);
  const [available, setAvailable] = useState<boolean>(defaultAvailable);
  const [businessName, setBusinessName] = useState('');
  const [businessInfo, setBusinessInfo] = useState('');

  // ID Verification Choice: Aadhaar vs Alternative Gov ID vs None
  const [idChoice, setIdChoice] = useState<'aadhaar' | 'alt_id' | 'none'>('aadhaar');
  const [aadhaarRaw, setAadhaarRaw] = useState('');
  const [panRaw, setPanRaw] = useState('');
  const [altGovIdType, setAltGovIdType] = useState<GovIdType>('voter_id');
  const [altGovIdRaw, setAltGovIdRaw] = useState('');
  const [consentAccepted, setConsentAccepted] = useState(false);

  // Live Firestore bundle
  const [loadingBundle, setLoadingBundle] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [deletingKyc, setDeletingKyc] = useState(false);
  const [submitMessage, setSubmitMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [deleteMessage, setDeleteMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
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
        setAvailable(bundle.publicProfile.available);
        if (bundle.publicProfile.businessName) setBusinessName(bundle.publicProfile.businessName);
        if (bundle.publicProfile.businessType) {
          setBusinessInfo(bundle.publicProfile.businessType);
          if (bundle.publicProfile.businessType.includes('workshop')) {
            setUiRole('workshop_owner');
          } else {
            setUiRole(bundle.publicProfile.accountRole);
          }
        } else {
          setUiRole(bundle.publicProfile.accountRole);
        }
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
          ? `${formatted} पर Firebase OTP भेजा गया है। नीचे 6 अंकों का OTP दर्ज करें।`
          : `Firebase OTP sent to ${formatted}. Enter the 6-digit code below.`,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      let friendly = msg;
      if (msg.includes('operation-not-allowed')) {
        friendly = isHi
          ? 'Firebase Console में Phone Authentication चालू नहीं है। असली OTP के बिना मोबाइल सत्यापित नहीं होगा।'
          : 'Phone Authentication is not enabled in Firebase Console. Account remains unverified for OTP until enabled.';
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
      const effectiveRole: VerificationAccountRole =
        uiRole === 'workshop_owner' ? 'contractor' : uiRole;
      await syncOtpVerifiedToFirestore(
        cred.user.uid,
        displayName || cred.user.displayName || 'LiveJob User',
        effectiveRole
      );
      setConfirmationResult(null);
      setOtpCode('');
      await loadBundle(cred.user.uid);
      setOtpMessage({
        type: 'ok',
        text: isHi
          ? '✅ मोबाइल OTP सफलतापूर्वक सत्यापित हो गया! (नोट: यह केवल मोबाइल सत्यापन है, सरकारी पहचान सत्यापन Admin द्वारा होगा)'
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

  const handleDeleteKyc = async () => {
    if (!authUser) return;
    if (
      !window.confirm(
        isHi
          ? 'क्या आप वास्तव में अपना निजी KYC डेटा और सरकारी पहचान विवरण स्थायी रूप से मिटाना चाहते हैं? (सत्यापन पुनः आवश्यक होगा)'
          : 'Are you sure you want to revoke consent and permanently delete your private KYC vault data?'
      )
    ) {
      return;
    }

    setDeletingKyc(true);
    setDeleteMessage(null);
    try {
      await deleteMyKycData(authUser.uid);
      setPrivateKyc(null);
      setAadhaarRaw('');
      setPanRaw('');
      setAltGovIdRaw('');
      await loadBundle(authUser.uid);
      setDeleteMessage({
        type: 'ok',
        text: isHi
          ? '✅ आपकी सहमति वापस ले ली गई है और आपका निजी KYC डेटा पूरी तरह मिटा दिया गया है।'
          : '✅ Consent revoked and private KYC data permanently erased from vault.',
      });
    } catch (err) {
      setDeleteMessage({
        type: 'err',
        text: err instanceof Error ? err.message : 'Failed to delete KYC record.',
      });
    } finally {
      setDeletingKyc(false);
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
          ? 'पहचान सत्यापन अनुरोध भेजने के लिए वैधानिक सहमति चेकबॉक्स अनिवार्य है।'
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

    if (uiRole === 'workshop_owner' && businessName.trim().length < 2) {
      setSubmitMessage({
        type: 'err',
        text: isHi ? 'कृपया वर्कशॉप / दुकान का सही नाम दर्ज करें।' : 'Please enter valid Workshop Name.',
      });
      return;
    }

    if (uiRole !== 'worker' && uiRole !== 'workshop_owner' && businessName.trim().length < 2) {
      setSubmitMessage({
        type: 'err',
        text: isHi
          ? 'नियोक्ता / किसान / ठेकेदार / कंपनी के लिए व्यवसाय, खेत या फर्म का नाम आवश्यक है।'
          : 'Please provide farm, company, or contractor name for employer verification.',
      });
      return;
    }

    // Aadhaar validation if chosen
    if (idChoice === 'aadhaar') {
      if (aadhaarRaw.trim() && !maskAadhaarNumber(aadhaarRaw)) {
        setSubmitMessage({
          type: 'err',
          text: isHi
            ? 'सही 12 अंकों की आधार संख्या (या अंतिम 4 अंक) दर्ज करें — यह स्वैच्छिक है।'
            : 'Enter valid Aadhaar digits (or choose an alternative ID).',
        });
        return;
      }
    }

    // Alternative Gov ID validation if chosen
    if (idChoice === 'alt_id') {
      if (!altGovIdRaw.trim()) {
        setSubmitMessage({
          type: 'err',
          text: isHi
            ? 'कृपया चुने गए पहचान-पत्र का नंबर दर्ज करें।'
            : 'Please enter the selected government ID number.',
        });
        return;
      }
      const maskedAlt = maskGovId(altGovIdType, altGovIdRaw);
      if (!maskedAlt) {
        setSubmitMessage({
          type: 'err',
          text: isHi
            ? 'दर्ज किया गया पहचान पत्र नंबर अमान्य है। कृपया सही नंबर लिखें।'
            : 'Invalid ID number format for the selected government ID type.',
        });
        return;
      }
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
      const effectiveAccountRole: VerificationAccountRole =
        uiRole === 'workshop_owner' ? 'contractor' : uiRole;

      const result = await submitVerificationProfileAndRequest({
        userId: authUser.uid,
        displayName,
        accountRole: effectiveAccountRole,
        uiRole,
        phoneInput,
        aadhaarRaw: idChoice === 'aadhaar' ? aadhaarRaw : undefined,
        panRaw: idChoice === 'alt_id' && altGovIdType === 'pan' ? altGovIdRaw : panRaw,
        altGovIdType: idChoice === 'alt_id' ? altGovIdType : undefined,
        altGovIdRaw: idChoice === 'alt_id' ? altGovIdRaw : undefined,
        businessName: uiRole === 'worker' ? undefined : businessName,
        businessInfo: uiRole === 'worker' ? undefined : businessInfo,
        skillsSummary: uiRole === 'worker' ? skillsSummary : undefined,
        experienceYears: uiRole === 'worker' ? experienceYears : undefined,
        available,
        consentAccepted,
        language,
      });

      setAadhaarRaw('');
      setPanRaw('');
      setAltGovIdRaw('');
      onVerificationUpdated?.(result.publicProfile);
      await loadBundle(authUser.uid);
      setSubmitMessage({
        type: 'ok',
        text: isHi
          ? `✅ पहचान सत्यापन अनुरोध (${result.requestId}) Admin समीक्षा के लिए भेजा गया! केवल मास्क किए गए अंतिम अंक ही सुरक्षित किए गए हैं।`
          : `✅ Verification request (${result.requestId}) submitted for Admin review! Only masked ID digits were stored.`,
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
  const altGovPreview = altGovIdRaw.trim() ? maskGovId(altGovIdType, altGovIdRaw) : null;

  return (
    <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-emerald-700 flex flex-col">
        {/* Top Banner */}
        <div className="bg-gradient-to-r from-emerald-900 to-teal-900 text-white p-5 sticky top-0 z-10 flex justify-between items-start gap-3">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <ShieldCheck className="w-5 h-5 text-emerald-300" />
              <h2 className="text-lg font-black">
                {isHi ? 'अनिवार्य पहचान एवं प्रोफाइल सत्यापन केंद्र' : 'Mandatory Identity & Profile Verification'}
              </h2>
            </div>
            <p className="text-xs text-emerald-100 mt-1">
              {isHi
                ? 'सभी मजदूरों, किसानों, ठेकेदारों, कंपनियों, घर मालिकों व वर्कशॉप मालिकों के लिए सुरक्षित व कानूनी सत्यापन'
                : 'Legally compliant & privacy-preserving verification for all workers, employers & workshops'}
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

        <div className="p-5 space-y-5 text-xs">
          {/* Live Status Indicators (Separate Phone vs Identity Badges) */}
          <div className="bg-slate-900 text-white rounded-2xl p-4 space-y-3">
            <div className="flex flex-wrap justify-between items-center gap-2">
              <span className="font-bold text-emerald-300 text-xs uppercase">
                {isHi ? 'वर्तमान सत्यापन स्थिति (Live Status)' : 'Live Verification Status'}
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
              {/* Phone OTP Badge */}
              <span
                className={`px-3 py-1 rounded-full font-bold inline-flex items-center gap-1 ${
                  isMobileVerified
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-700 text-slate-300'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                {isMobileVerified
                  ? isHi
                    ? '✓ मोबाइल OTP सत्यापित'
                    : '✓ Phone OTP Verified'
                  : isHi
                  ? '✕ मोबाइल OTP शेष'
                  : '✕ Phone Unverified'}
              </span>

              {/* Identity Verification Badge */}
              <span
                className={`px-3 py-1 rounded-full font-bold inline-flex items-center gap-1 ${
                  isIdentityApproved
                    ? 'bg-blue-600 text-white'
                    : publicProfile?.verificationStatus === 'pending_review'
                    ? 'bg-amber-500 text-slate-950 animate-pulse'
                    : publicProfile?.verificationStatus === 're_verification_required' ||
                      publicProfile?.verificationStatus === 'expired'
                    ? 'bg-orange-500 text-white'
                    : publicProfile?.verificationStatus === 'rejected'
                    ? 'bg-rose-600 text-white'
                    : 'bg-slate-700 text-slate-300'
                }`}
              >
                <UserCheck className="w-3.5 h-3.5" />
                {isIdentityApproved
                  ? uiRole === 'worker'
                    ? isHi
                      ? '✓ सत्यापित मजदूर (Worker Verified)'
                      : '✓ Verified Worker'
                    : uiRole === 'workshop_owner'
                    ? isHi
                      ? '✓ सत्यापित वर्कशॉप (Workshop Verified)'
                      : '✓ Verified Workshop Owner'
                    : isHi
                    ? '✓ सत्यापित नियोक्ता (Employer Verified)'
                    : '✓ Verified Employer'
                  : publicProfile?.verificationStatus === 'pending_review'
                  ? isHi
                    ? '⏳ पहचान सत्यापन समीक्षाधीन (Pending Admin Review)'
                    : '⏳ ID Verification Pending Review'
                  : publicProfile?.verificationStatus === 're_verification_required'
                  ? isHi
                    ? '🔄 पुनः सत्यापन आवश्यक (Re-verification Required)'
                    : '🔄 Re-verification Required'
                  : publicProfile?.verificationStatus === 'rejected'
                  ? isHi
                    ? '✕ सत्यापन अस्वीकृत (Rejected)'
                    : '✕ ID Verification Rejected'
                  : isHi
                  ? 'पहचान सत्यापन शेष (ID Not Verified)'
                  : 'ID Not Yet Verified'}
              </span>
            </div>

            {publicProfile?.adminRemarks && (
              <div className="bg-slate-800/80 border border-slate-700 rounded-xl p-2.5 text-[11px] text-amber-200">
                <strong>{isHi ? 'Admin टिप्पणी (Remarks):' : 'Admin Remarks:'}</strong>{' '}
                {publicProfile.adminRemarks}
              </div>
            )}

            <p className="text-[11px] text-amber-300 flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />
              {isHi
                ? 'नियम: मोबाइल OTP केवल मोबाइल स्वामित्व सिद्ध करता है; पूर्ण पहचान सत्यापन Admin द्वारा सरकारी पहचान-पत्र की जांच के बाद ही स्वीकृत होता है।'
                : 'Rule: Mobile OTP verifies phone possession only; full Identity Verification requires Admin review of Government ID proofs.'}
            </p>
          </div>

          {/* Section 1: Mobile Phone OTP Verification (Firebase Auth) */}
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 space-y-3">
            <div className="flex flex-wrap justify-between items-center gap-2">
              <h3 className="font-black text-emerald-950 text-sm flex items-center gap-1.5">
                <Smartphone className="w-4 h-4 text-emerald-700" />
                {isHi ? '1. मोबाइल नंबर OTP सत्यापन (Mobile OTP)' : '1. Mobile Number OTP Verification'}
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
            <p className="text-[11px] text-emerald-800">
              {isHi
                ? 'धोखाधड़ी रोकने के लिए मोबाइल नंबर पर 6 अंकों का OTP सत्यापन अनिवार्य है।'
                : 'Mobile number OTP authentication is required to verify real phone ownership.'}
            </p>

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
                    {otpSending ? '...' : isHi ? 'OTP भेजें' : 'Send OTP'}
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
                      placeholder={isHi ? '6 अंकों का OTP दर्ज करें' : 'Enter 6-digit OTP'}
                      className="flex-1 min-w-[160px] bg-white border border-emerald-300 rounded-xl px-3 py-2 font-bold tracking-widest text-slate-900"
                    />
                    <button
                      type="submit"
                      disabled={otpVerifying}
                      className="px-4 py-2 bg-slate-900 hover:bg-black text-white rounded-xl font-bold"
                    >
                      {otpVerifying ? '...' : isHi ? 'OTP सत्यापित करें' : 'Verify OTP'}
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

          {/* Section 2: User Role & Identity Profile Form */}
          <form
            onSubmit={handleSubmitVerification}
            className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-4"
          >
            <div className="flex flex-wrap justify-between items-center gap-2">
              <h3 className="font-black text-slate-900 text-sm flex items-center gap-1.5">
                <Building2 className="w-4 h-4 text-blue-700" />
                {isHi
                  ? '2. उपयोगकर्ता प्रकार व प्रोफाइल विवरण'
                  : '2. User Role & Profile Verification Details'}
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
                  {isHi ? 'आपकी भूमिका (Account Role) *' : 'Your Account Role *'}
                </label>
                <select
                  value={uiRole}
                  onChange={(e) => setUiRole(e.target.value as VerificationUiRole)}
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 font-bold text-slate-900"
                >
                  <option value="worker">👷 Worker (मजदूर / कामगार)</option>
                  <option value="contractor">🔨 Contractor (ठेकेदार)</option>
                  <option value="farmer">🌾 Farmer (किसान - श्रमिक व नियोक्ता)</option>
                  <option value="company">🏢 Company Owner (कंपनी मालिक)</option>
                  <option value="homeowner">🏡 Individual Homeowner (घर मालिक)</option>
                  <option value="workshop_owner">🛠️ Workshop Owner (वर्कशॉप / सर्विस सेंटर मालिक)</option>
                </select>
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  {isHi ? 'पूरा कानूनी नाम (Full Name) *' : 'Legal Full Name *'}
                </label>
                <input
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder={isHi ? 'सरकारी पहचान-पत्र अनुसार नाम' : 'As printed on government ID'}
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900 font-semibold"
                />
              </div>
            </div>

            {/* Role-Specific Fields */}
            {uiRole === 'worker' ? (
              <div className="bg-white border border-slate-200 rounded-xl p-3 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      {isHi ? 'कौशल व कार्य (Skills / Trade)' : 'Skills / Trade'}
                    </label>
                    <input
                      type="text"
                      value={skillsSummary}
                      onChange={(e) => setSkillsSummary(e.target.value)}
                      placeholder={
                        isHi ? 'जैसे: ट्रैक्टर चालक, फसल कटाई, राजमिस्त्री' : 'e.g. Electrician, Mason, Plumber'
                      }
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      {isHi ? 'अनुभव (वर्ष / Years)' : 'Experience (Years)'}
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
                    {isHi ? 'काम के लिए उपलब्धता (Available for Work ON/OFF)' : 'Available for Work ON/OFF'}
                  </span>
                  <input
                    type="checkbox"
                    checked={available}
                    onChange={(e) => setAvailable(e.target.checked)}
                    className="w-4 h-4 accent-emerald-700"
                  />
                </label>
              </div>
            ) : uiRole === 'workshop_owner' ? (
              <div className="bg-white border border-teal-200 rounded-xl p-3 space-y-3">
                <div className="flex items-center gap-1.5 font-bold text-teal-900 text-xs">
                  <Wrench className="w-4 h-4 text-teal-700" />
                  <span>{isHi ? 'वर्कशॉप / सर्विस सेंटर विवरण' : 'Workshop & Service Center Details'}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      {isHi ? 'वर्कशॉप का नाम *' : 'Workshop Name *'}
                    </label>
                    <input
                      type="text"
                      required
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      placeholder={isHi ? 'जैसे: वर्मा ऑटो वर्क्स व मोटर रिपेयर' : 'e.g. Sharma Electric Workshop'}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      {isHi ? 'दी जाने वाली सेवाएं व श्रेणी' : 'Services & Category'}
                    </label>
                    <input
                      type="text"
                      value={businessInfo}
                      onChange={(e) => setBusinessInfo(e.target.value)}
                      placeholder={isHi ? 'मोटर वाइंडिंग, ट्रैक्टर रिपेयर, वेल्डिंग' : 'Motor repair, Tractor service'}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2"
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white border border-slate-200 rounded-xl p-3 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      {uiRole === 'farmer'
                        ? isHi
                          ? 'खेत / कृषि फार्म का नाम *'
                          : 'Farm / Agriculture Estate Name *'
                        : uiRole === 'homeowner'
                        ? isHi
                          ? 'घर / संपत्ति का संदर्भ *'
                          : 'Household Reference *'
                        : isHi
                        ? 'कंपनी / फर्म का नाम *'
                        : 'Company / Firm Name *'}
                    </label>
                    <input
                      type="text"
                      required
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      placeholder={
                        uiRole === 'farmer'
                          ? isHi
                            ? 'जैसे: चौधरी कृषि फार्म'
                            : 'e.g. Choudhary Agri Farm'
                          : uiRole === 'homeowner'
                          ? isHi
                            ? 'जैसे: शर्मा निवास (गृहस्वामी)'
                            : 'e.g. Sharma Residence'
                          : isHi
                          ? 'जैसे: नेशनल इंफ्रा बिल्डर्स'
                          : 'e.g. National Infra Ltd'
                      }
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      {isHi ? 'व्यवसाय / खेत / पंजीकरण विवरण' : 'Registration / Business Details'}
                    </label>
                    <input
                      type="text"
                      value={businessInfo}
                      onChange={(e) => setBusinessInfo(e.target.value)}
                      placeholder={
                        isHi ? 'GST / जमीन खसरा / दुकान पंजीकरण / ठेका श्रेणी' : 'GST / Land record / Shop license'
                      }
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Section 3: Identity Verification Proofs (Aadhaar or Alternative Gov ID) */}
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-3.5 space-y-3">
              <div className="flex items-start gap-2">
                <Lock className="w-4 h-4 text-blue-700 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-blue-950">
                    {isHi
                      ? '3. सरकारी पहचान सत्यापन विकल्प (UIDAI कानून व गोपनीयता सम्मत)'
                      : '3. Government ID Verification Proofs (UIDAI & Privacy Compliant)'}
                  </h4>
                  <p className="text-[11px] text-blue-800">
                    {isHi
                      ? 'UIDAI नियमों के अनुसार आधार अनिवार्य नहीं है। यदि आपके पास आधार नहीं है या आप आधार नहीं देना चाहते, तो आप अन्य सरकारी पहचान-पत्र से सत्यापन कर सकते हैं।'
                      : 'Under UIDAI rules, Aadhaar is voluntary. You can choose Alternative Government IDs if Aadhaar is unavailable or you prefer not to use Aadhaar.'}
                  </p>
                </div>
              </div>

              {/* ID Mode Selection Buttons */}
              <div className="grid grid-cols-2 gap-2 font-bold">
                <button
                  type="button"
                  onClick={() => setIdChoice('aadhaar')}
                  className={`p-2.5 rounded-xl border text-center transition ${
                    idChoice === 'aadhaar'
                      ? 'bg-blue-700 text-white border-blue-800 shadow'
                      : 'bg-white text-slate-700 border-blue-200 hover:bg-blue-100'
                  }`}
                >
                  🛡️ {isHi ? 'विकल्प A: आधार सत्यापन' : 'Option A: Aadhaar'}
                </button>
                <button
                  type="button"
                  onClick={() => setIdChoice('alt_id')}
                  className={`p-2.5 rounded-xl border text-center transition ${
                    idChoice === 'alt_id'
                      ? 'bg-indigo-700 text-white border-indigo-800 shadow'
                      : 'bg-white text-slate-700 border-indigo-200 hover:bg-indigo-100'
                  }`}
                >
                  🪪 {isHi ? 'विकल्प B: वैकल्पिक सरकारी ID' : 'Option B: Alternative Gov ID'}
                </button>
              </div>

              {/* Option A: Aadhaar */}
              {idChoice === 'aadhaar' && (
                <div className="bg-white border border-blue-200 rounded-xl p-3 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800">
                      {isHi ? 'आधार संख्या (केवल अंतिम 4 अंक सहेजे जाएंगे)' : 'Aadhaar Number (Masked XXXX-XXXX-1234)'}
                    </span>
                    <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-bold">
                      {isHi ? 'गोपनीय' : 'Confidential Vault'}
                    </span>
                  </div>

                  <input
                    type="password"
                    autoComplete="off"
                    value={aadhaarRaw}
                    onChange={(e) => setAadhaarRaw(e.target.value)}
                    placeholder="1234 5678 9012"
                    className="w-full bg-slate-50 border border-blue-300 rounded-xl px-3 py-2 font-mono"
                  />
                  {aadhaarPreview && (
                    <span className="text-[10px] font-mono font-bold text-emerald-700 block">
                      ✓ {isHi ? 'सुरक्षित मास्क फॉर्मेट:' : 'Masked Safe Format:'} {aadhaarPreview.masked}
                    </span>
                  )}

                  <div className="bg-blue-50/70 border border-blue-200 rounded-lg p-2 text-[10px] text-blue-900 leading-relaxed flex items-start gap-1.5">
                    <HelpCircle className="w-3.5 h-3.5 text-blue-700 flex-shrink-0 mt-0.5" />
                    <span>
                      {isHi
                        ? 'कानूनी सूचना: Aadhaar Act 2016 के तहत लाइव UIDAI बायोमेट्रिक/OTP कॉल केवल AUA/KUA लाइसेंस प्राप्त संस्थाओं द्वारा ही संभव है। यह ऐप आपका पूरा आधार नंबर कभी स्टोर नहीं करता, केवल अंतिम 4 अंक सुरक्षित रखता है।'
                        : 'UIDAI Notice: Direct UIDAI authentication requires licensed AUA/KUA approval under Aadhaar Act 2016. LiveJob strictly never stores full 12-digit Aadhaar.'}
                    </span>
                  </div>
                </div>
              )}

              {/* Option B: Alternative Government IDs */}
              {idChoice === 'alt_id' && (
                <div className="bg-white border border-indigo-200 rounded-xl p-3 space-y-2.5">
                  <span className="font-bold text-slate-800 block">
                    {isHi ? 'वैकल्पिक सरकारी पहचान-पत्र चुनें:' : 'Select Alternative Government ID:'}
                  </span>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <select
                      value={altGovIdType}
                      onChange={(e) => setAltGovIdType(e.target.value as GovIdType)}
                      className="bg-slate-50 border border-indigo-300 rounded-xl px-3 py-2 font-bold text-slate-900"
                    >
                      <option value="voter_id">🗳️ Voter ID (मतदाता पहचान पत्र - EPIC)</option>
                      <option value="driving_license">🚗 Driving License (ड्राइविंग लाइसेंस)</option>
                      <option value="pan">💳 PAN Card (पैन कार्ड)</option>
                      <option value="ration_card">🌾 Ration Card (राशन कार्ड)</option>
                      <option value="mnrega_card">📜 MNREGA Job Card (मनरेगा कार्ड)</option>
                      <option value="business_udyam">🏢 Udyam / Shop Reg (उद्यम / व्यापार पंजीकरण)</option>
                    </select>

                    <input
                      type="text"
                      autoComplete="off"
                      value={altGovIdRaw}
                      onChange={(e) => setAltGovIdRaw(e.target.value.toUpperCase())}
                      placeholder={
                        altGovIdType === 'voter_id'
                          ? 'e.g. ABC1234567'
                          : altGovIdType === 'driving_license'
                          ? 'e.g. DL-1420110012345'
                          : altGovIdType === 'pan'
                          ? 'e.g. ABCDE1234F'
                          : altGovIdType === 'ration_card'
                          ? 'e.g. 100234567890'
                          : altGovIdType === 'mnrega_card'
                          ? 'e.g. UP-01-001/1234'
                          : 'e.g. UDYAM-DL-01-0012345'
                      }
                      className="bg-slate-50 border border-indigo-300 rounded-xl px-3 py-2 font-mono font-bold uppercase"
                    />
                  </div>

                  {altGovPreview && (
                    <span className="text-[10px] font-mono font-bold text-indigo-800 block">
                      ✓ {isHi ? 'मास्क सुरक्षित फॉर्मेट:' : 'Masked Safe Format:'} {altGovPreview.masked}
                    </span>
                  )}
                </div>
              )}

              {/* Show Stored KYC Info */}
              {privateKyc && (
                <div className="bg-white border border-blue-200 rounded-xl p-3 flex flex-wrap justify-between items-center gap-2">
                  <div className="text-[11px] text-slate-700">
                    <span className="font-bold">{isHi ? 'सुरक्षित KYC रिकॉर्ड:' : 'Stored Vault Record:'}</span>{' '}
                    {privateKyc.aadhaarMasked ? `Aadhaar: ${privateKyc.aadhaarMasked}` : ''}{' '}
                    {privateKyc.panMasked ? `• PAN: ${privateKyc.panMasked}` : ''}{' '}
                    {privateKyc.businessRegRef ? `• Reg/ID: ${privateKyc.businessRegRef}` : ''}
                  </div>
                  <button
                    type="button"
                    disabled={deletingKyc}
                    onClick={() => void handleDeleteKyc()}
                    className="px-2.5 py-1 bg-rose-100 hover:bg-rose-200 text-rose-800 rounded-lg font-bold text-[10px] inline-flex items-center gap-1 transition"
                  >
                    <Trash2 className="w-3 h-3" />
                    {deletingKyc
                      ? '...'
                      : isHi
                      ? 'सहमति वापस लें व KYC हटाएं'
                      : 'Revoke Consent & Delete KYC'}
                  </button>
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
                {isHi
                  ? 'मैं स्वेच्छा से अपनी पहचान और संपर्क विवरण Live Job ऐप सत्यापन के लिए प्रदान कर रहा/रही हूँ। मुझे ज्ञात है कि मेरा पूरा आधार नंबर कभी स्टोर नहीं होता और मुझे अपना निजी KYC डेटा किसी भी समय मिटाने का अधिकार है।'
                  : 'I voluntarily provide my identity proof for Live Job verification. I understand that full Aadhaar is never stored and I reserve the right to delete my KYC vault data anytime.'}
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

            {deleteMessage && (
              <div
                className={`p-3 rounded-xl text-[11px] font-bold border ${
                  deleteMessage.type === 'ok'
                    ? 'bg-blue-100 border-blue-300 text-blue-950'
                    : 'bg-rose-50 border-rose-200 text-rose-900'
                }`}
              >
                {deleteMessage.text}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting || !authUser || !consentAccepted}
              className="w-full py-3 bg-emerald-700 hover:bg-emerald-800 disabled:bg-slate-400 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow transition"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>
                {submitting
                  ? '...'
                  : isHi
                  ? 'सत्यापन अनुरोध भेजें (Submit for Admin Review)'
                  : 'Submit Verification for Admin Review'}
              </span>
            </button>
          </form>

          {/* Verification Requests History */}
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
                        Phone OTP: {req.mobileVerified ? '✓ Verified' : '✕ Pending'} • Aadhaar:{' '}
                        {req.aadhaarMasked || (isHi ? 'वैकल्पिक/नहीं दिया' : 'None')} • Gov ID / Info:{' '}
                        {req.businessInfo || req.panMasked || (isHi ? 'सामान्य' : 'None')}
                      </p>
                      {req.adminNote && (
                        <p className="text-[11px] text-blue-800 font-semibold mt-0.5">
                          Admin Note: {req.adminNote}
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

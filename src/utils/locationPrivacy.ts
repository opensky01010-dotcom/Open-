import {
  AdminLocationAccessRequest,
  AdminPrivacyAuditEntry,
  ContactRequest,
  Job,
  Language,
  User,
  UserRole,
  WorkerPrivacySettings,
} from '../types';

export const PRIVACY_STORAGE_KEYS = {
  WORKER_PRIVACY_MAP: 'livejob_worker_privacy_map',
  CONTACT_REQUESTS: 'livejob_contact_requests',
  ADMIN_ACCESS_REQUESTS: 'livejob_admin_loc_requests',
  ADMIN_PRIVACY_AUDIT: 'livejob_admin_privacy_audit',
};

export const DEFAULT_WORKER_PRIVACY: WorkerPrivacySettings = {
  locationSharingConsent: true,
  consentUpdatedAt: '2026-12-08 09:00',
  showApproximateOnly: true,
  hideExactHomeAddress: true,
  hidePhoneWithoutConsent: true,
  autoDisableAvailabilityOnComplete: true,
  allowAdminEmergencyAccess: false,
};

export const REVOKED_WORKER_PRIVACY: WorkerPrivacySettings = {
  ...DEFAULT_WORKER_PRIVACY,
  locationSharingConsent: false,
  revokedAt: new Date().toISOString().split('T')[0],
};

/**
 * Resolve worker's privacy settings with safe privacy-by-default flags.
 */
export const getWorkerPrivacy = (user: Pick<User, 'privacy'>): WorkerPrivacySettings => {
  return {
    ...DEFAULT_WORKER_PRIVACY,
    ...(user.privacy || {}),
    showApproximateOnly: true,
    hideExactHomeAddress: true,
    hidePhoneWithoutConsent: true,
  };
};

/**
 * Deterministic ~1.5 km approximate coordinate blurring for public maps.
 * Exact home lat/lng is NEVER placed on public worker map pins.
 */
export const getApproximateCoords = (
  lat: number,
  lng: number,
  seedId: string
): { approxLat: number; approxLng: number; zoneRadiusKm: number } => {
  let hash = 0;
  for (let i = 0; i < seedId.length; i++) {
    hash = (hash * 31 + seedId.charCodeAt(i)) % 1000;
  }
  const offsetLat = (((hash % 17) - 8) * 0.0016);
  const offsetLng = ((((hash >> 2) % 17) - 8) * 0.0016);
  return {
    approxLat: Number((Math.round(lat * 100) / 100 + offsetLat).toFixed(3)),
    approxLng: Number((Math.round(lng * 100) / 100 + offsetLng).toFixed(3)),
    zoneRadiusKm: 1.5,
  };
};

/**
 * Strip house/plot/street numbers so public UI never displays exact home address.
 */
export const maskHomeAddress = (rawAddress: string, lang: Language): string => {
  if (!rawAddress) {
    return lang === 'hi' ? 'अनुमानित क्षेत्र (~1.5 km)' : 'Approximate Area (~1.5 km)';
  }
  const cleaned = rawAddress
    .replace(/\b(H\.?No\.?|House|Flat|Plot|Sector|Gali|Lane|Ward|Street)\s*[A-Za-z0-9\-\/]+,?/gi, '')
    .replace(/^\s*[,.\-\d]+\s*/, '')
    .replace(/\s{2,}/g, ' ')
    .trim();

  const parts = (cleaned || rawAddress)
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean);
  const areaOnly = parts.length >= 2 ? parts.slice(-2).join(', ') : parts[0] || rawAddress;

  return lang === 'hi'
    ? `${areaOnly} (अनुमानित ~1.5 km क्षेत्र • सटीक पता गोपनीय)`
    : `${areaOnly} (~1.5 km Approx Zone • Exact Home Hidden)`;
};

/**
 * Mask job location for residential homeowners/farmers until application/contact is approved.
 */
export const getPublicJobAddress = (
  job: Pick<Job, 'location' | 'employerRole'>,
  hasApprovedAccess: boolean,
  lang: Language
): string => {
  if (hasApprovedAccess) return job.location.address;
  if (job.employerRole === 'homeowner' || job.employerRole === 'farmer') {
    return maskHomeAddress(job.location.address, lang);
  }
  return job.location.address;
};

/**
 * Mask phone numbers unless explicit worker contact permission has been accepted.
 */
export const maskPhoneNumber = (phone: string): string => {
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 6) return '+91 ****** (Protected)';
  const lastThree = digits.slice(-3);
  const firstTwo = digits.length >= 10 ? digits.slice(-10, -8) : digits.slice(0, 2);
  return `+91 ${firstTwo}*** **${lastThree}`;
};

export const canEmployerViewWorkerContact = (
  workerId: string,
  employerId: string,
  contactRequests: ContactRequest[],
  viewerRole: UserRole
): { allowed: boolean; request?: ContactRequest } => {
  if (viewerRole === 'worker' && employerId === workerId) {
    return { allowed: true };
  }
  const latest = contactRequests.find(
    (req) => req.workerId === workerId && req.employerId === employerId
  );
  if (latest && latest.status === 'accepted') {
    return { allowed: true, request: latest };
  }
  return { allowed: false, request: latest };
};

export const isWorkerVisibleOnPublicMap = (worker: User): boolean => {
  const priv = getWorkerPrivacy(worker);
  return Boolean(worker.available && priv.locationSharingConsent);
};

export const canAdminViewPrivateLocation = (
  worker: User,
  adminAuthorized: boolean,
  validPurposeSelected: boolean,
  reasonNote: string,
  adminAccessRequests: AdminLocationAccessRequest[]
): boolean => {
  if (!adminAuthorized || !validPurposeSelected || reasonNote.trim().length < 5) {
    return false;
  }
  const priv = getWorkerPrivacy(worker);
  const approvedByWorker = adminAccessRequests.some(
    (r) => r.workerId === worker.id && r.status === 'approved'
  );
  // Worker must actively allow location sharing OR have explicitly approved this Admin request / emergency access
  return (priv.locationSharingConsent && priv.allowAdminEmergencyAccess) || approvedByWorker;
};

export interface PrivacyUiStrings {
  privacyBadge: string;
  locationOn: string;
  locationOff: string;
  revokeNowBtn: string;
  enableLocationBtn: string;
  approxZoneBadge: string;
  exactHomeHiddenNote: string;
  phoneProtectedNote: string;
  sendContactRequestBtn: string;
  requestPendingBadge: string;
  contactApprovedBadge: string;
  requestRejectedBadge: string;
  autoOffTitle: string;
  autoOffDesc: string;
  markWorkDoneBtn: string;
  adminZeroTrustTitle: string;
  adminLockedNote: string;
  publicMapNotice: string;
}

const EN_PRIVACY: PrivacyUiStrings = {
  privacyBadge: 'Worker Privacy & Safety Shield',
  locationOn: 'Location ON (Approx Zone)',
  locationOff: 'Location OFF (Hidden)',
  revokeNowBtn: 'Revoke Location Consent',
  enableLocationBtn: 'Turn ON (With Consent)',
  approxZoneBadge: '~1.5 km Approx Zone',
  exactHomeHiddenNote: 'Exact home address never shown publicly',
  phoneProtectedNote: 'Phone hidden until worker accepts Contact Request',
  sendContactRequestBtn: 'Send Contact Request',
  requestPendingBadge: 'Contact Request Sent',
  contactApprovedBadge: 'Contact Approved',
  requestRejectedBadge: 'Request Declined',
  autoOffTitle: 'Auto-Turn OFF Availability When Work Completes',
  autoOffDesc: 'Prevents unwanted calls after a job is marked finished',
  markWorkDoneBtn: 'Mark Work Completed (Auto-OFF)',
  adminZeroTrustTitle: 'Zero-Trust Worker Location Access Gate',
  adminLockedNote: 'Admin cannot view private location without a valid purpose and worker permission.',
  publicMapNotice: 'Public map shows ~1.5 km approximate zones only — exact home addresses & phones are protected.',
};

const HI_PRIVACY: PrivacyUiStrings = {
  privacyBadge: 'कामगार लोकेशन प्राइवेसी व सुरक्षा कवच',
  locationOn: 'लोकेशन ON (केवल अनुमानित क्षेत्र)',
  locationOff: 'लोकेशन OFF (गोपनीय)',
  revokeNowBtn: 'लोकेशन अनुमति तुरंत वापस लें',
  enableLocationBtn: 'अनुमति से Location ON करें',
  approxZoneBadge: '~1.5 km अनुमानित क्षेत्र',
  exactHomeHiddenNote: 'घर का सटीक पता सार्वजनिक मैप पर कभी नहीं दिखता',
  phoneProtectedNote: 'कामगार की स्वीकृति बिना फोन नंबर व निजी जानकारी छिपी रहती है',
  sendContactRequestBtn: 'Contact Request भेजें',
  requestPendingBadge: 'अनुरोध भेजा गया (प्रतीक्षारत)',
  contactApprovedBadge: 'संपर्क स्वीकृत ✓',
  requestRejectedBadge: 'अनुरोध अस्वीकार किया गया',
  autoOffTitle: 'काम पूरा होने पर उपलब्धता स्वतः OFF करें',
  autoOffDesc: 'काम खत्म होते ही आपकी उपलब्धता अपने आप बंद हो जाएगी ताकि अनावश्यक कॉल न आएं',
  markWorkDoneBtn: 'काम पूरा हुआ दर्ज करें (Auto-OFF)',
  adminZeroTrustTitle: 'Admin जीरो-ट्रस्ट प्राइवेसी व अनुमति गेट',
  adminLockedNote: 'Admin भी बिना वैध आवश्यकता और कामगार की अनुमति के निजी लोकेशन या घर का पता नहीं देख सकते।',
  publicMapNotice: 'Public Map पर केवल ~1.5 km अनुमानित लोकेशन दिखती है — घर का सटीक पता व फोन नंबर पूर्णतः सुरक्षित हैं।',
};

const makePrivacyStrings = (ov: Partial<PrivacyUiStrings>): PrivacyUiStrings => ({
  ...EN_PRIVACY,
  ...ov,
});

export const PRIVACY_UI_BY_LANG: Partial<Record<Language, PrivacyUiStrings>> = {
  en: EN_PRIVACY,
  hi: HI_PRIVACY,
  bn: makePrivacyStrings({
    locationOn: 'লোকেশন ON (আনুমানিক এলাকা)',
    locationOff: 'লোকেশন OFF (গোপন)',
    revokeNowBtn: 'লোকেশন অনুমতি বাতিল করুন',
    sendContactRequestBtn: 'যোগাযোগ অনুরোধ পাঠান',
    approxZoneBadge: '~১.৫ কিমি আনুমানিক এলাকা',
  }),
  mr: makePrivacyStrings({
    locationOn: 'लोकेशन ON (अंदाजे क्षेत्र)',
    locationOff: 'लोकेशन OFF (गोपनीय)',
    revokeNowBtn: 'लोकेशन परवानगी रद्द करा',
    sendContactRequestBtn: 'संपर्क विनंती पाठवा',
    approxZoneBadge: '~1.5 km अंदाजे क्षेत्र',
  }),
  ta: makePrivacyStrings({
    locationOn: 'இருப்பிடம் ON (தோராய பகுதி)',
    locationOff: 'இருப்பிடம் OFF (மறைக்கப்பட்டது)',
    revokeNowBtn: 'இருப்பிட அனுமதியை திரும்பப் பெறு',
    sendContactRequestBtn: 'தொடர்பு கோரிக்கை அனுப்பு',
  }),
  te: makePrivacyStrings({
    locationOn: 'లొకేషన్ ON (అంచనా ప్రాంతం)',
    locationOff: 'లొకేషన్ OFF (గోప్యంగా)',
    revokeNowBtn: 'లొకేషన్ అనుమతిని వెనక్కి తీసుకోండి',
    sendContactRequestBtn: 'సంప్రదింపు అభ్యర్థన పంపండి',
  }),
  pa: makePrivacyStrings({
    locationOn: 'ਲੋਕੇਸ਼ਨ ON (ਅੰਦਾਜ਼ਨ ਖੇਤਰ)',
    locationOff: 'ਲੋਕੇਸ਼ਨ OFF (ਗੁਪਤ)',
    revokeNowBtn: 'ਲੋਕੇਸ਼ਨ ਇਜਾਜ਼ਤ ਵਾਪਸ ਲਓ',
    sendContactRequestBtn: 'ਸੰਪਰਕ ਬੇਨਤੀ ਭੇਜੋ',
  }),
  gu: makePrivacyStrings({
    locationOn: 'લોકેશન ON (અંદાજિત વિસ્તાર)',
    locationOff: 'લોકેશન OFF (ખાનગી)',
    revokeNowBtn: 'લોકેશન મંજૂરી પાછી ખેંચો',
    sendContactRequestBtn: 'સંપર્ક વિનંતી મોકલો',
  }),
  kn: makePrivacyStrings({
    locationOn: 'ಸ್ಥಳ ON (ಅಂದಾಜು ಪ್ರದೇಶ)',
    locationOff: 'ಸ್ಥಳ OFF (ಗೌಪ್ಯ)',
    revokeNowBtn: 'ಸ್ಥಳ ಅನುಮತಿ ಹಿಂಪಡೆಯಿರಿ',
    sendContactRequestBtn: 'ಸಂಪರ್ಕ ವಿನಂತಿ ಕಳುಹಿಸಿ',
  }),
  ml: makePrivacyStrings({
    locationOn: 'ലൊക്കേഷൻ ON (ഏകദേശ മേഖല)',
    locationOff: 'ലൊക്കേഷൻ OFF (സ്വകാര്യം)',
    revokeNowBtn: 'ലൊക്കേഷൻ അനുമതി പിൻവലിക്കുക',
    sendContactRequestBtn: 'ബന്ധപ്പെടാനുള്ള അഭ്യർത്ഥന അയയ്ക്കുക',
  }),
  ur: makePrivacyStrings({
    locationOn: 'لوکیشن ON (تقریباً علاقہ)',
    locationOff: 'لوکیشن OFF (خفیہ)',
    revokeNowBtn: 'لوکیشن اجازت واپس لیں',
    sendContactRequestBtn: 'رابطہ کی درخواست بھیجیں',
  }),
};

export const getPrivacyStrings = (lang: Language): PrivacyUiStrings => {
  return PRIVACY_UI_BY_LANG[lang] || EN_PRIVACY;
};

export const INITIAL_CONTACT_REQUESTS: ContactRequest[] = [
  {
    id: 'creq_seed_1',
    workerId: 'user_1',
    workerName: 'Ramesh Kumar',
    workerProfession: 'electrician',
    employerId: 'user_farmer_1',
    employerName: 'Chaudhary Harpal Singh (किसान)',
    employerRole: 'farmer',
    employerVerified: true,
    jobTitle: 'Tube-well 3-Phase Starter & Farm Shed Wiring',
    proposedDailyWage: 850,
    workAreaApprox: 'Alipur Area (~1.5 km Approx)',
    message: 'फार्म ट्यूबवेल स्टार्टर की वायरिंग के लिए 2 दिन का काम है। क्या आप उपलब्ध हैं?',
    status: 'pending',
    createdAt: '2026-12-08 09:15',
  },
];

export const INITIAL_ADMIN_AUDIT_LOGS: AdminPrivacyAuditEntry[] = [
  {
    id: 'audit_seed_1',
    adminName: 'System Privacy Guard',
    workerId: 'user_1',
    workerName: 'Ramesh Kumar',
    validPurpose: 'Default Zero-Trust Shield',
    reasonNote: 'Exact home address & mobile masked across all public maps and Admin view.',
    workerConsentPresent: false,
    outcome: 'denied_no_consent',
    timestamp: '2026-12-08 08:30',
  },
];

export const loadFromStorage = <T,>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
};

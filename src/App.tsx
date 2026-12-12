import React, { useState, useEffect } from 'react';
import {
  UserRole,
  Language,
  Job,
  User,
  Workshop,
  Application,
  AppNotification,
  WorkAgreement,
  GpsCheckIn,
  TermsVersion,
  ConsentRecord,
  WorkerPrivacySettings,
  ContactRequest,
  AdminLocationAccessRequest,
  AdminPrivacyAuditEntry,
  VerificationPublicProfile,
  FraudReportType,
  FarmerSubRole,
} from './types';
import { auth, type FirebaseAuthUser } from './firebase';
import { fetchMyVerificationBundle } from './services/verificationService';
import {
  closeJobInFirebase,
  deleteJobFromFirebase,
  fetchJobsFromFirebase,
  loadLocalDeletedJobIds,
  loadLocalPostedJobs,
} from './services/jobService';
import {
  fetchWorkshopsFromFirebase,
  publishWorkshopToFirebase,
  updateWorkshopInFirebase,
  deleteWorkshopFromFirebase,
  loadLocalDeletedWorkshopIds,
  loadLocalWorkshops,
  saveLocalWorkshops,
} from './services/workshopService';
import { getWorkshopStrings } from './data/workshopTranslations';
import {
  loadTermsVersions,
  saveTermsVersions,
  loadConsentRecords,
  saveConsentRecords,
} from './data/termsData';
import { MOCK_JOBS, MOCK_USERS, MOCK_WORKSHOPS } from './data/mockData';
import { getLanguageMeta, isRtlLanguage } from './data/languages';
import { getTranslations } from './data/translations';
import { getLocalizedJob } from './utils/translateJob';
import {
  DEFAULT_WORKER_PRIVACY,
  INITIAL_ADMIN_AUDIT_LOGS,
  INITIAL_CONTACT_REQUESTS,
  PRIVACY_STORAGE_KEYS,
  loadFromStorage,
} from './utils/locationPrivacy';
import { Header } from './components/Header';
import { BottomNav } from './components/BottomNav';
import { HomeScreen } from './components/HomeScreen';
import { SearchScreen } from './components/SearchScreen';
import { PostJobScreen } from './components/PostJobScreen';
import { MyJobsScreen } from './components/MyJobsScreen';
import { ProfileScreen } from './components/ProfileScreen';
import { AdminScreen } from './components/AdminScreen';
import { JobDetailModal } from './components/JobDetailModal';
import { ChatModal } from './components/ChatModal';
import { VideoInterviewModal } from './components/VideoInterviewModal';
import { FirebaseGuideModal } from './components/FirebaseGuideModal';
import { EmergencyBroadcastModal } from './components/EmergencyBroadcastModal';
import { PaymentHistoryScreen } from './components/PaymentHistoryScreen';
import { TermsScreen, TermsSectionFilter } from './components/TermsScreen';
import { AndroidFrame } from './components/AndroidFrame';
import { GrievanceModal } from './components/GrievanceModal';
import { FeedbackModal } from './components/FeedbackModal';
import { AdBoostModal } from './components/AdBoostModal';
import { VacancyHeatmapModal } from './components/VacancyHeatmapModal';
import { JobVacancyMapScreen } from './components/JobVacancyMapScreen';
import { AppOpenAdModal } from './components/AppOpenAdModal';
import { ApkDownloadModal } from './components/ApkDownloadModal';
import { ShareAppModal } from './components/ShareAppModal';
import { OfflineIndicator } from './components/OfflineIndicator';
import { InsuranceClaimModal } from './components/InsuranceClaimModal';
import { LoginScreen } from './components/LoginScreen';
import { WorkAgreementModal } from './components/WorkAgreementModal';
import { WorkerContactModal } from './components/WorkerContactModal';
import { VerificationCenterModal } from './components/VerificationCenterModal';
import { FraudReportModal } from './components/FraudReportModal';
import { DisputeCenterModal } from './components/DisputeCenterModal';
import { AdminCharterModal } from './components/AdminCharterModal';
import { WorkshopsScreen } from './components/WorkshopsScreen';
import { WorkshopDetailModal } from './components/WorkshopDetailModal';
import { AddWorkshopModal } from './components/AddWorkshopModal';

export default function App() {
  const [currentRole, setRole] = useState<UserRole>('worker');
  const [farmerSubRole, setFarmerSubRoleState] = useState<FarmerSubRole>(() => {
    const saved = localStorage.getItem('livejob_farmer_subrole') as FarmerSubRole | null;
    return saved || 'both';
  });
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem('livejob_language') as Language | null;
    return saved || 'hi';
  });
  const [activeTab, setActiveTab] = useState<string>('home');
  const [jobs, setJobs] = useState<Job[]>(() => {
    const deleted = new Set(loadLocalDeletedJobIds());
    const localPosted = loadLocalPostedJobs();
    const merged = new Map<string, Job>();
    [...localPosted, ...MOCK_JOBS].forEach((job) => {
      if (!deleted.has(job.id) && job.status !== 'removed' && !merged.has(job.id)) {
        merged.set(job.id, job);
      }
    });
    return Array.from(merged.values());
  });
  const [editingJob, setEditingJob] = useState<Job | null>(null);
  const [baseWorkers, setBaseWorkers] = useState<User[]>(MOCK_USERS);
  const [workshops, setWorkshops] = useState<Workshop[]>(() => {
    const deleted = new Set(loadLocalDeletedWorkshopIds());
    const localWs = loadLocalWorkshops();
    const merged = new Map<string, Workshop>();
    [...localWs, ...MOCK_WORKSHOPS].forEach((ws) => {
      if (!deleted.has(ws.id) && ws.status !== 'removed' && !merged.has(ws.id)) {
        merged.set(ws.id, ws);
      }
    });
    return Array.from(merged.values());
  });
  const [selectedWorkshop, setSelectedWorkshop] = useState<Workshop | null>(null);
  const [editingWorkshopModal, setEditingWorkshopModal] = useState<{
    open: boolean;
    workshop: Workshop | null;
  }>({ open: false, workshop: null });
  const [mapInitialMode, setMapInitialMode] = useState<
    'owner_jobs' | 'available_workers' | 'nearby_workers' | 'workshops'
  >('owner_jobs');
  const [gmpQuotaExceeded, setGmpQuotaExceeded] = useState<boolean>(false);
  const [gmpBannerDismissed, setGmpBannerDismissed] = useState<boolean>(false);
  const [appliedJobIds, setAppliedJobIds] = useState<string[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // AdMob Opening Ad Control
  const [enableOpeningAd, setEnableOpeningAd] = useState<boolean>(true);
  const [showOpeningAd, setShowOpeningAd] = useState<boolean>(() => {
    const shown = sessionStorage.getItem('livejob_ad_shown');
    if (shown) return false;
    return true;
  });

  const handleCloseOpeningAd = () => {
    sessionStorage.setItem('livejob_ad_shown', 'true');
    setShowOpeningAd(false);
  };

  // Modals
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [chatInfo, setChatInfo] = useState<{
    jobTitle: string;
    employerName: string;
    employerId?: string;
    jobId?: string;
  } | null>(null);
  const [videoInterviewTitle, setVideoInterviewTitle] = useState<string | null>(null);
  const [showFirebaseGuide, setShowFirebaseGuide] = useState<boolean>(false);
  const [showEmergencyBroadcast, setShowEmergencyBroadcast] = useState<boolean>(false);
  const [showTermsModal, setShowTermsModal] = useState<boolean>(false);
  const [termsFocusSection, setTermsFocusSection] = useState<TermsSectionFilter>('all');
  const [termsAccepted, setTermsAccepted] = useState<boolean>(
    () => localStorage.getItem('livejob_terms_accepted') === 'true'
  );
  const [showGrievanceModal, setShowGrievanceModal] = useState<boolean>(false);
  const [showFeedbackModal, setShowFeedbackModal] = useState<boolean>(false);
  const [showAdModal, setShowAdModal] = useState<boolean>(false);
  const [showHeatmapModal, setShowHeatmapModal] = useState<boolean>(false);
  const [showApkModal, setShowApkModal] = useState<boolean>(false);
  const [showShareModal, setShowShareModal] = useState<boolean>(false);
  const [showInsuranceClaimModal, setShowInsuranceClaimModal] = useState<boolean>(false);
  const [showRegistrationModal, setShowRegistrationModal] = useState<boolean>(false);
  const [agreementJob, setAgreementJob] = useState<Job | null>(null);
  const [workAgreements, setWorkAgreements] = useState<WorkAgreement[]>(() => {
    try {
      const raw = localStorage.getItem('livejob_work_agreements');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [gpsCheckIns, setGpsCheckIns] = useState<GpsCheckIn[]>(() => {
    try {
      const raw = localStorage.getItem('livejob_gps_checkins');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [blockedAccounts, setBlockedAccounts] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('livejob_blocked_accounts');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [termsVersions, setTermsVersions] = useState<TermsVersion[]>(() => loadTermsVersions());
  const [consentRecords, setConsentRecords] = useState<ConsentRecord[]>(() => loadConsentRecords());
  const latestTermsVersion = termsVersions[0];
  const latestUserConsent = consentRecords[0] || null;
  const [registeredProfile, setRegisteredProfile] = useState<{
    name: string;
    phoneOrEmail: string;
  } | null>(() => {
    try {
      const raw = localStorage.getItem('livejob_registered_user');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [safetyJobContext, setSafetyJobContext] = useState<Job | null>(null);
  const [phoneFrameMode, setPhoneFrameMode] = useState<boolean>(false);
  const [initialSearchProf, setInitialSearchProf] = useState<string>('all');
  const [postAgriMode, setPostAgriMode] = useState<boolean>(false);
  const [mapCategoryFilter, setMapCategoryFilter] = useState<'all' | 'agriculture'>('all');

  // Worker Location Privacy & Safety System State
  const [workerPrivacyMap, setWorkerPrivacyMap] = useState<Record<string, WorkerPrivacySettings>>(() =>
    loadFromStorage<Record<string, WorkerPrivacySettings>>(
      PRIVACY_STORAGE_KEYS.WORKER_PRIVACY_MAP,
      {}
    )
  );
  const [contactRequests, setContactRequests] = useState<ContactRequest[]>(() =>
    loadFromStorage<ContactRequest[]>(
      PRIVACY_STORAGE_KEYS.CONTACT_REQUESTS,
      INITIAL_CONTACT_REQUESTS
    )
  );
  const [adminAccessRequests, setAdminAccessRequests] = useState<AdminLocationAccessRequest[]>(() =>
    loadFromStorage<AdminLocationAccessRequest[]>(
      PRIVACY_STORAGE_KEYS.ADMIN_ACCESS_REQUESTS,
      []
    )
  );
  const [adminAuditLogs, setAdminAuditLogs] = useState<AdminPrivacyAuditEntry[]>(() =>
    loadFromStorage<AdminPrivacyAuditEntry[]>(
      PRIVACY_STORAGE_KEYS.ADMIN_PRIVACY_AUDIT,
      INITIAL_ADMIN_AUDIT_LOGS
    )
  );
  const [completedJobIds, setCompletedJobIds] = useState<string[]>([]);
  const [selectedWorkerForContact, setSelectedWorkerForContact] = useState<User | null>(null);
  const [showVerificationCenter, setShowVerificationCenter] = useState<boolean>(false);
  const [fraudReportTarget, setFraudReportTarget] = useState<{
    type: FraudReportType;
    job?: Job | null;
    worker?: User | null;
  } | null>(null);
  const [showDisputeCenter, setShowDisputeCenter] = useState<boolean>(false);
  const [adminCharterState, setAdminCharterState] = useState<{
    open: boolean;
    tab: 'charter' | 'report';
    disputeId?: string;
  }>({ open: false, tab: 'charter' });
  const [firebaseUser, setFirebaseUser] = useState<FirebaseAuthUser | null>(auth.currentUser);
  const [liveVerificationProfile, setLiveVerificationProfile] =
    useState<VerificationPublicProfile | null>(null);

  useEffect(() => {
    const unsub = auth.onAuthStateChanged((user) => {
      setFirebaseUser(user);
      if (user?.uid) {
        void fetchMyVerificationBundle(user.uid)
          .then((res) => setLiveVerificationProfile(res.publicProfile))
          .catch(() => setLiveVerificationProfile(null));
      } else {
        setLiveVerificationProfile(null);
      }
    });
    return unsub;
  }, []);

  useEffect(() => {
    let cancelled = false;
    void fetchJobsFromFirebase().then((cloudJobs) => {
      if (cancelled || cloudJobs.length === 0) return;
      const deleted = new Set(loadLocalDeletedJobIds());
      const localPosted = loadLocalPostedJobs();
      setJobs((prev) => {
        const merged = new Map<string, Job>();
        [...cloudJobs, ...localPosted, ...prev, ...MOCK_JOBS].forEach((job) => {
          if (!deleted.has(job.id) && job.status !== 'removed' && !merged.has(job.id)) {
            merged.set(job.id, job);
          }
        });
        return Array.from(merged.values());
      });
    });
    return () => {
      cancelled = true;
    };
  }, [firebaseUser?.uid]);

  useEffect(() => {
    let cancelled = false;
    void fetchWorkshopsFromFirebase().then((cloudWorkshops) => {
      if (cancelled || cloudWorkshops.length === 0) return;
      const deleted = new Set(loadLocalDeletedWorkshopIds());
      const localWs = loadLocalWorkshops();
      setWorkshops((prev) => {
        const merged = new Map<string, Workshop>();
        [...cloudWorkshops, ...localWs, ...prev, ...MOCK_WORKSHOPS].forEach((ws) => {
          if (!deleted.has(ws.id) && ws.status !== 'removed' && !merged.has(ws.id)) {
            merged.set(ws.id, ws);
          }
        });
        const list = Array.from(merged.values());
        saveLocalWorkshops(list.filter((w) => !w.id.startsWith('ws_')));
        return list;
      });
    });
    return () => {
      cancelled = true;
    };
  }, [firebaseUser?.uid]);

  useEffect(() => {
    const onQuotaExceeded = () => setGmpQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  const workers: User[] = baseWorkers.map((w) => ({
    ...w,
    privacy: workerPrivacyMap[w.id] || w.privacy || DEFAULT_WORKER_PRIVACY,
  }));

  useEffect(() => {
    localStorage.setItem('livejob_language', language);
    document.documentElement.lang = language;
    document.documentElement.dir = isRtlLanguage(language) ? 'rtl' : 'ltr';
  }, [language]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage((prev) => (prev === msg ? null : prev)), 3500);
  };

  const pushNotification = (
    type: AppNotification['type'],
    detailText: string,
    jobTitle?: string,
    sourceLanguage?: Language
  ) => {
    const item: AppNotification = {
      id: `notif_${Date.now()}`,
      type,
      titleKey: type,
      detailText,
      jobTitle,
      sourceLanguage,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      read: false,
    };
    setNotifications((prev) => [item, ...prev].slice(0, 20));
  };

  const handleSetLanguage = (newLang: Language) => {
    setLanguageState(newLang);
    const tNew = getTranslations(newLang);
    const meta = getLanguageMeta(newLang);
    const msg = `${tNew.notifLangChanged} ${meta.nativeName} (${meta.englishName})`;
    pushNotification('language', `${meta.nativeName} (${meta.englishName})`, undefined, newLang);
    showToast(msg);
  };

  const isCurrentMobileOtpVerified = Boolean(
    firebaseUser?.phoneNumber || liveVerificationProfile?.mobileVerified
  );
  const isCurrentIdentityVerified = Boolean(
    liveVerificationProfile?.identityVerified &&
      liveVerificationProfile?.verificationStatus === 'approved'
  );

  const currentUser: User = {
    ...workers[0],
    name:
      liveVerificationProfile?.displayName ||
      registeredProfile?.name ||
      firebaseUser?.displayName ||
      workers[0].name,
    phone:
      firebaseUser?.phoneNumber ||
      registeredProfile?.phoneOrEmail ||
      firebaseUser?.email ||
      workers[0].phone,
    role: currentRole,
    mobileVerified: isCurrentMobileOtpVerified,
    identityVerified: isCurrentIdentityVerified,
    verified: isCurrentIdentityVerified,
    verificationStatus: liveVerificationProfile?.verificationStatus || 'unverified',
  };

  const currentWorkerPrivacy: WorkerPrivacySettings =
    workerPrivacyMap[currentUser.id] || currentUser.privacy || DEFAULT_WORKER_PRIVACY;

  const activeViewerId =
    currentRole === 'farmer'
      ? 'user_farmer_1'
      : currentRole === 'workshop_owner'
      ? 'user_ws_owner_1'
      : currentRole === 'company'
      ? 'user_2'
      : currentRole === 'contractor'
      ? 'user_3'
      : currentRole === 'homeowner'
      ? 'user_4'
      : currentUser.id;

  const activeViewerName =
    baseWorkers.find((w) => w.id === activeViewerId)?.name || currentUser.name;

  const updateWorkerPrivacy = (workerId: string, patch: Partial<WorkerPrivacySettings>) => {
    const nowStr = `${new Date().toISOString().split('T')[0]} ${new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    })}`;
    setWorkerPrivacyMap((prev) => {
      const existing = prev[workerId] || DEFAULT_WORKER_PRIVACY;
      const nextMap: Record<string, WorkerPrivacySettings> = {
        ...prev,
        [workerId]: {
          ...existing,
          ...patch,
          consentUpdatedAt: nowStr,
        },
      };
      localStorage.setItem(PRIVACY_STORAGE_KEYS.WORKER_PRIVACY_MAP, JSON.stringify(nextMap));
      return nextMap;
    });
  };

  const handleToggleLocationConsent = (allow: boolean) => {
    updateWorkerPrivacy(currentUser.id, {
      locationSharingConsent: allow,
      revokedAt: allow ? undefined : new Date().toISOString().split('T')[0],
    });
    const msg = allow
      ? language === 'hi'
        ? '📍 आपकी स्पष्ट सहमति से अनुमानित (~1.5 km) लोकेशन ON हो गई है।'
        : '📍 Approximate location (~1.5 km zone) enabled with your consent.'
      : language === 'hi'
      ? '🔒 आपकी लोकेशन OFF कर दी गई है।'
      : '🔒 Location sharing turned OFF.';
    pushNotification('privacy', msg);
    showToast(msg);
  };

  const handleRevokeLocationConsent = () => {
    updateWorkerPrivacy(currentUser.id, {
      locationSharingConsent: false,
      allowAdminEmergencyAccess: false,
      revokedAt: new Date().toISOString().split('T')[0],
    });
    const msg =
      language === 'hi'
        ? '🚫 लोकेशन अनुमति वापस ली गई — पब्लिक मैप से आपकी लोकेशन तुरंत हटा दी गई है।'
        : '🚫 Location consent revoked — your pin is hidden from public maps.';
    pushNotification('privacy', msg);
    showToast(msg);
  };

  const handleToggleWorkerAvailability = (avail: boolean) => {
    setBaseWorkers((prev) =>
      prev.map((w) => (w.id === currentUser.id ? { ...w, available: avail } : w))
    );
    showToast(
      avail
        ? language === 'hi'
          ? '✅ कार्य उपलब्धता ON की गई'
          : '✅ Availability set to ON'
        : language === 'hi'
        ? '⏸️ कार्य उपलब्धता OFF की गई'
        : '⏸️ Availability set to OFF'
    );
  };

  const handleCompleteWork = (job: Job) => {
    setCompletedJobIds((prev) => (prev.includes(job.id) ? prev : [...prev, job.id]));
    if (currentWorkerPrivacy.autoDisableAvailabilityOnComplete) {
      setBaseWorkers((prev) =>
        prev.map((w) => (w.id === currentUser.id ? { ...w, available: false } : w))
      );
      const msg =
        language === 'hi'
          ? `✅ काम पूरा हुआ (${job.titleHi || job.title}) — आपकी उपलब्धता स्वतः OFF कर दी गई है।`
          : `✅ Work completed (${job.title}) — availability automatically turned OFF.`;
      pushNotification('privacy', msg, job.title);
      showToast(msg);
    } else {
      showToast(
        language === 'hi' ? '✅ काम पूरा हुआ दर्ज किया गया।' : '✅ Work marked completed.'
      );
    }
  };

  const handleSendContactRequest = (payload: {
    worker: User;
    jobTitle: string;
    proposedDailyWage: number;
    workAreaApprox: string;
    message: string;
  }) => {
    const nowStr = `${new Date().toISOString().split('T')[0]} ${new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    })}`;
    const newReq: ContactRequest = {
      id: `creq_${Date.now()}`,
      workerId: payload.worker.id,
      workerName: payload.worker.name,
      workerProfession: payload.worker.profession || 'worker',
      employerId: activeViewerId,
      employerName: activeViewerName,
      employerRole: currentRole,
      employerVerified: true,
      jobTitle: payload.jobTitle,
      proposedDailyWage: payload.proposedDailyWage,
      workAreaApprox: payload.workAreaApprox,
      message: payload.message,
      status: 'pending',
      createdAt: nowStr,
    };
    setContactRequests((prev) => {
      const next = [newReq, ...prev];
      localStorage.setItem(PRIVACY_STORAGE_KEYS.CONTACT_REQUESTS, JSON.stringify(next));
      return next;
    });
    const msg =
      language === 'hi'
        ? `📩 ${payload.worker.name} को Contact Request भेजा गया — स्वीकृति पर नंबर दिखेगा।`
        : `📩 Contact Request sent to ${payload.worker.name} — phone unlocks after approval.`;
    pushNotification('contact_request', msg, payload.jobTitle);
    showToast(msg);
  };

  const handleRespondContactRequest = (
    requestId: string,
    action: 'accepted' | 'rejected' | 'revoked'
  ) => {
    const respondedAt = `${new Date().toISOString().split('T')[0]} ${new Date().toLocaleTimeString(
      [],
      { hour: '2-digit', minute: '2-digit' }
    )}`;
    setContactRequests((prev) => {
      const next = prev.map((r) =>
        r.id === requestId ? { ...r, status: action, respondedAt } : r
      );
      localStorage.setItem(PRIVACY_STORAGE_KEYS.CONTACT_REQUESTS, JSON.stringify(next));
      return next;
    });
    const msg =
      action === 'accepted'
        ? language === 'hi'
          ? '✅ संपर्क अनुरोध स्वीकार किया गया — केवल इस नियोक्ता को फोन दिखेगा।'
          : '✅ Contact Request accepted.'
        : language === 'hi'
        ? '🔒 संपर्क अनुरोध अस्वीकार / रद्द किया गया — फोन नंबर गोपनीय है।'
        : '🔒 Contact Request declined/revoked — phone remains hidden.';
    pushNotification('contact_request', msg);
    showToast(msg);
  };

  const handleRequestAdminLocationPermission = (payload: {
    worker: User;
    adminName: string;
    validPurpose: AdminLocationAccessRequest['validPurpose'];
    reasonNote: string;
  }) => {
    const nowStr = `${new Date().toISOString().split('T')[0]} ${new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    })}`;
    const newReq: AdminLocationAccessRequest = {
      id: `admin_req_${Date.now()}`,
      workerId: payload.worker.id,
      workerName: payload.worker.name,
      adminName: payload.adminName,
      validPurpose: payload.validPurpose,
      reasonNote: payload.reasonNote,
      status: 'pending',
      requestedAt: nowStr,
    };
    setAdminAccessRequests((prev) => {
      const next = [newReq, ...prev];
      localStorage.setItem(PRIVACY_STORAGE_KEYS.ADMIN_ACCESS_REQUESTS, JSON.stringify(next));
      return next;
    });
    const auditEntry: AdminPrivacyAuditEntry = {
      id: `audit_${Date.now()}`,
      adminName: payload.adminName,
      workerId: payload.worker.id,
      workerName: payload.worker.name,
      validPurpose: payload.validPurpose,
      reasonNote: payload.reasonNote,
      workerConsentPresent: false,
      outcome: 'requested_permission',
      timestamp: nowStr,
    };
    setAdminAuditLogs((prev) => {
      const next = [auditEntry, ...prev];
      localStorage.setItem(PRIVACY_STORAGE_KEYS.ADMIN_PRIVACY_AUDIT, JSON.stringify(next));
      return next;
    });
    showToast(
      language === 'hi'
        ? `📩 ${payload.worker.name} को Admin लोकेशन अनुमति अनुरोध भेजा गया।`
        : `📩 Admin location request sent to ${payload.worker.name}.`
    );
  };

  const handleRespondAdminAccessRequest = (
    requestId: string,
    action: 'approved' | 'denied'
  ) => {
    const respondedAt = new Date().toISOString().split('T')[0];
    setAdminAccessRequests((prev) => {
      const next = prev.map((r) =>
        r.id === requestId ? { ...r, status: action, respondedAt } : r
      );
      localStorage.setItem(PRIVACY_STORAGE_KEYS.ADMIN_ACCESS_REQUESTS, JSON.stringify(next));
      return next;
    });
    if (action === 'approved') {
      updateWorkerPrivacy(currentUser.id, { allowAdminEmergencyAccess: true });
    }
    showToast(
      action === 'approved'
        ? language === 'hi'
          ? '✅ अस्थायी Admin सुरक्षा पहुँच स्वीकृत।'
          : '✅ Temporary Admin safety access approved.'
        : language === 'hi'
        ? '🚫 Admin लोकेशन अनुरोध अस्वीकार किया गया।'
        : '🚫 Admin location request denied.'
    );
  };

  const handleLogAdminLocationCheck = (
    entry: Omit<AdminPrivacyAuditEntry, 'id' | 'timestamp'>
  ) => {
    const nowStr = `${new Date().toISOString().split('T')[0]} ${new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    })}`;
    const fullEntry: AdminPrivacyAuditEntry = {
      ...entry,
      id: `audit_${Date.now()}`,
      timestamp: nowStr,
    };
    setAdminAuditLogs((prev) => {
      const next = [fullEntry, ...prev];
      localStorage.setItem(PRIVACY_STORAGE_KEYS.ADMIN_PRIVACY_AUDIT, JSON.stringify(next));
      return next;
    });
  };

  const handleSetFarmerSubRole = (sub: FarmerSubRole) => {
    setFarmerSubRoleState(sub);
    localStorage.setItem('livejob_farmer_subrole', sub);
    setRole('farmer');
    showToast(
      sub === 'farmer_worker'
        ? language === 'hi'
          ? '🌱 किसान भूमिका: Farmer Worker सक्रिय'
          : '🌱 Farmer Role switched to: Farmer Worker'
        : sub === 'farmer_employer'
        ? language === 'hi'
          ? '🚜 किसान भूमिका: Farmer Employer सक्रिय'
          : '🚜 Farmer Role switched to: Farmer Employer'
        : language === 'hi'
        ? '🤝 किसान भूमिका: Worker और Employer दोनों सक्रिय'
        : '🤝 Farmer Dual Role: Worker & Employer Both Active'
    );
  };

  const openTermsModal = (section: TermsSectionFilter = 'all') => {
    setTermsFocusSection(section);
    setShowTermsModal(true);
  };

  const logUserConsent = (
    userName: string,
    phoneOrEmail: string,
    role: UserRole,
    acceptedVersion: string,
    source: ConsentRecord['source'],
    consentFarmerSubRole?: FarmerSubRole
  ) => {
    const entry: ConsentRecord = {
      id: `consent_${Date.now()}`,
      userName,
      phoneOrEmail,
      role,
      ...(role === 'farmer' ? { farmerSubRole: consentFarmerSubRole || farmerSubRole } : {}),
      acceptedVersion,
      acceptedAt: `${new Date().toISOString().split('T')[0]} ${new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      })}`,
      language,
      source,
    };
    setConsentRecords((prev) => {
      const next = [entry, ...prev];
      saveConsentRecords(next);
      return next;
    });
    localStorage.setItem('livejob_terms_accepted', 'true');
    setTermsAccepted(true);
  };

  const handleApplyJob = (jobId: string, note?: string, workerLanguage?: Language) => {
    const t = getTranslations(language);
    if (!appliedJobIds.includes(jobId)) {
      setAppliedJobIds((prev) => [...prev, jobId]);
    }
    const targetJob = jobs.find((j) => j.id === jobId);
    const locTitle = targetJob ? getLocalizedJob(targetJob, language).title : jobId;
    const newApp: Application = {
      id: `app_${Date.now()}`,
      jobId,
      workerId: currentUser.id,
      workerName: currentUser.name,
      workerProfession: currentUser.profession || 'worker',
      workerPhone: currentUser.phone,
      status: 'applied',
      appliedAt: new Date().toISOString().split('T')[0],
      workerLanguage: workerLanguage || language,
      note,
    };
    setApplications((prev) => [newApp, ...prev.filter((a) => a.jobId !== jobId)]);
    pushNotification('applied', `${locTitle}${note ? ` — "${note}"` : ''}`, locTitle, language);
    showToast(t.notifApplied);
  };

  const handleJobPosted = (
    savedJob: Job,
    meta?: { isEdit: boolean; savedToCloud: boolean }
  ) => {
    const t = getTranslations(language);
    setJobs((prev) => {
      const exists = prev.some((j) => j.id === savedJob.id);
      return exists
        ? prev.map((j) => (j.id === savedJob.id ? savedJob : j))
        : [savedJob, ...prev];
    });
    setEditingJob(null);
    setActiveTab(meta?.isEdit ? 'my_jobs' : 'home');
    pushNotification(
      'job_posted',
      savedJob.title,
      savedJob.title,
      savedJob.sourceLanguage || language
    );
    showToast(
      meta?.isEdit
        ? language === 'hi'
          ? '✅ नौकरी पोस्ट अपडेट कर दी गई!'
          : '✅ Job posting updated!'
        : t.notifJobPosted
    );
  };

  const handleCloseJob = (jobId: string) => {
    const t = getTranslations(language);
    const target = jobs.find((j) => j.id === jobId);
    if (target) {
      void closeJobInFirebase(target);
    }
    setJobs((prev) =>
      prev.map((j) =>
        j.id === jobId ? { ...j, status: 'closed', filledVacancies: j.vacancies } : j
      )
    );
    pushNotification('system', t.notifVacancyClosed);
    showToast(t.notifVacancyClosed);
  };

  const handleDeleteJob = (job: Job) => {
    void deleteJobFromFirebase(job);
    setJobs((prev) => prev.filter((j) => j.id !== job.id));
    if (editingJob?.id === job.id) {
      setEditingJob(null);
    }
    if (selectedJob?.id === job.id) {
      setSelectedJob(null);
    }
    showToast(
      language === 'hi'
        ? '🗑️ नौकरी पोस्ट हटा दी गई।'
        : '🗑️ Job posting deleted.'
    );
  };

  const handleGpsCheckIn = (job: Job) => {
    const saveCheckIn = (lat: number, lng: number) => {
      const entry: GpsCheckIn = {
        id: `gps_${Date.now()}`,
        jobId: job.id,
        jobTitle: language === 'hi' ? job.titleHi || job.title : job.title,
        siteAddress: job.location.address,
        lat,
        lng,
        checkedInAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setGpsCheckIns((prev) => {
        const next = [entry, ...prev.filter((c) => c.jobId !== job.id)];
        localStorage.setItem('livejob_gps_checkins', JSON.stringify(next));
        return next;
      });
      showToast(
        language === 'hi'
          ? `📍 GPS साइट चेक-इन दर्ज हुआ (${job.location.address})`
          : `📍 GPS Site Check-In recorded (${job.location.address})`
      );
    };

    if (typeof navigator !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => saveCheckIn(pos.coords.latitude, pos.coords.longitude),
        () => saveCheckIn(job.location.lat, job.location.lng),
        { timeout: 3000 }
      );
    } else {
      saveCheckIn(job.location.lat, job.location.lng);
    }
  };

  const activeJobs = jobs.filter((j) => !blockedAccounts.includes(j.employerName));

  const navigateSearchWithProf = (profId: string) => {
    setInitialSearchProf(profId);
    setActiveTab('search');
  };

  const handleSaveWorkshop = async (ws: Workshop, isEdit?: boolean) => {
    const editMode = Boolean(isEdit || workshops.some((item) => item.id === ws.id));
    const res = editMode
      ? await updateWorkshopInFirebase(ws)
      : await publishWorkshopToFirebase(ws);

    setWorkshops((prev) => {
      const exists = prev.some((item) => item.id === res.workshop.id);
      return exists
        ? prev.map((item) => (item.id === res.workshop.id ? res.workshop : item))
        : [res.workshop, ...prev];
    });
    setSelectedWorkshop((prev) => (prev && prev.id === res.workshop.id ? res.workshop : prev));
    setEditingWorkshopModal({ open: false, workshop: null });

    pushNotification(
      'system',
      `${res.workshop.name} (${res.savedToCloud ? 'Cloud' : 'Local'})`,
      res.workshop.name,
      language
    );
    showToast(
      res.savedToCloud
        ? language === 'hi'
          ? '✅ वर्कशॉप Firebase Firestore और मैप पर सेव हो गई!'
          : '✅ Workshop saved to Firebase Firestore & Map!'
        : language === 'hi'
        ? '✅ वर्कशॉप डिवाइस में सेव होकर मैप व सूची में जुड़ गई!'
        : '✅ Workshop saved locally and visible on map & list!'
    );
  };

  const handleDeleteWorkshop = async (ws: Workshop) => {
    await deleteWorkshopFromFirebase(ws);
    setWorkshops((prev) => prev.filter((item) => item.id !== ws.id));
    if (selectedWorkshop?.id === ws.id) {
      setSelectedWorkshop(null);
    }
    showToast(language === 'hi' ? '🗑️ वर्कशॉप हटा दी गई।' : '🗑️ Workshop removed.');
  };

  const handleBottomNavChange = (tab: string) => {
    setEditingJob(null);
    if (tab === 'post') setPostAgriMode(false);
    if (tab === 'vacancy_map') {
      setMapCategoryFilter('all');
      setMapInitialMode('owner_jobs');
    }
    if (tab === 'search') setInitialSearchProf('all');
    setActiveTab(tab);
  };

  const content = (
    <div
      dir={isRtlLanguage(language) ? 'rtl' : 'ltr'}
      className="min-h-screen bg-slate-100 flex flex-col font-sans text-slate-900 selection:bg-emerald-500 selection:text-white"
    >
      <Header
        currentRole={currentRole}
        setRole={setRole}
        farmerSubRole={farmerSubRole}
        setFarmerSubRole={handleSetFarmerSubRole}
        language={language}
        setLanguage={handleSetLanguage}
        onOpenFirebaseGuide={() => setShowFirebaseGuide(true)}
        phoneFrameMode={phoneFrameMode}
        setPhoneFrameMode={setPhoneFrameMode}
        onOpenGrievance={() => {
          setSafetyJobContext(null);
          setShowGrievanceModal(true);
        }}
        onOpenFeedback={() => setShowFeedbackModal(true)}
        onOpenAdModal={() => setShowAdModal(true)}
        onOpenApkModal={() => setShowApkModal(true)}
        onOpenTerms={() => openTermsModal('all')}
        onOpenEmergencyHelp={() => setShowEmergencyBroadcast(true)}
        onOpenInsuranceClaim={() => {
          setSafetyJobContext(null);
          setShowInsuranceClaimModal(true);
        }}
        onOpenRegistration={() => setShowRegistrationModal(true)}
        onOpenVerificationCenter={() => setShowVerificationCenter(true)}
        onOpenFraudReport={() => setFraudReportTarget({ type: 'fraud_complaint' })}
        onOpenDisputeCenter={() => {
          setSafetyJobContext(null);
          setShowDisputeCenter(true);
        }}
        onOpenAdminCharter={() => setAdminCharterState({ open: true, tab: 'charter' })}
        userMobileVerified={isCurrentMobileOtpVerified}
        userIdentityVerified={isCurrentIdentityVerified}
        notifications={notifications}
        onMarkAllRead={() =>
          setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
        }
      />

      {toastMessage && (
        <div className="fixed top-28 left-1/2 -translate-x-1/2 z-50 bg-emerald-900 text-white px-4 py-2.5 rounded-2xl shadow-2xl border border-emerald-500 text-xs font-bold animate-fadeIn max-w-[90vw] text-center">
          {toastMessage}
        </div>
      )}

      {gmpQuotaExceeded && !gmpBannerDismissed && (
        <div className="bg-amber-50 border-b border-amber-300 text-amber-950 px-4 py-2 text-xs font-semibold flex items-center justify-between gap-2">
          <span>{getWorkshopStrings(language).quotaBannerText}</span>
          <button
            type="button"
            onClick={() => setGmpBannerDismissed(true)}
            className="px-2 py-0.5 rounded bg-amber-200 hover:bg-amber-300 text-amber-950 font-bold text-[11px]"
          >
            ✕
          </button>
        </div>
      )}

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-6">
        {activeTab === 'home' && (
          <HomeScreen
            jobs={activeJobs}
            workers={workers}
            workshops={workshops}
            currentRole={currentRole}
            viewerId={activeViewerId}
            language={language}
            contactRequests={contactRequests}
            workerPrivacy={currentWorkerPrivacy}
            onToggleLocationConsent={handleToggleLocationConsent}
            onRevokeLocationConsent={handleRevokeLocationConsent}
            onSelectJob={(j) => setSelectedJob(j)}
            onSelectWorker={(w) => setSelectedWorkerForContact(w)}
            onSelectWorkshop={(ws) => setSelectedWorkshop(ws)}
            onOpenWorkshopsTab={() => setActiveTab('workshops')}
            onOpenWorkshopMap={() => {
              setMapCategoryFilter('all');
              setMapInitialMode('workshops');
              setActiveTab('vacancy_map');
            }}
            onOpenAddWorkshop={() => setEditingWorkshopModal({ open: true, workshop: null })}
            onSelectProfession={navigateSearchWithProf}
            onOpenEmergencyBroadcast={() => setShowEmergencyBroadcast(true)}
            onOpenHeatmap={() => setShowHeatmapModal(true)}
            onOpenComplaint={() => {
              setSafetyJobContext(null);
              setShowGrievanceModal(true);
            }}
            onOpenDisputeCenter={() => {
              setSafetyJobContext(null);
              setShowDisputeCenter(true);
            }}
            onOpenInsuranceClaim={() => {
              setSafetyJobContext(null);
              setShowInsuranceClaimModal(true);
            }}
            onOpenTerms={(section) => openTermsModal(section || 'all')}
            onOpenAdminCharter={(tab) =>
              setAdminCharterState({ open: true, tab: tab || 'charter' })
            }
            termsAccepted={termsAccepted}
            currentTermsVersion={latestTermsVersion.version}
            currentTermsDate={latestTermsVersion.effectiveDate}
            onPostJob={() => {
              setEditingJob(null);
              setPostAgriMode(false);
              setActiveTab('post');
            }}
            onPostAgriJob={() => {
              setEditingJob(null);
              setPostAgriMode(true);
              setActiveTab('post');
            }}
            onOpenAgriMap={() => {
              setMapCategoryFilter('agriculture');
              setMapInitialMode('owner_jobs');
              setActiveTab('vacancy_map');
            }}
            onOpenShareApp={() => setShowShareModal(true)}
          />
        )}

        {activeTab === 'workshops' && (
          <WorkshopsScreen
            workshops={workshops}
            language={language}
            currentRole={currentRole}
            firebaseUid={firebaseUser?.uid || null}
            localOwnerId={activeViewerId}
            onSelectWorkshop={(ws) => setSelectedWorkshop(ws)}
            onOpenAddWorkshop={() => setEditingWorkshopModal({ open: true, workshop: null })}
            onEditWorkshop={(ws) => setEditingWorkshopModal({ open: true, workshop: ws })}
            onSwitchToOwnerRole={() => {
              setRole('workshop_owner');
              showToast(
                language === 'hi'
                  ? '🛠️ Workshop Owner भूमिका सक्रिय की गई।'
                  : '🛠️ Switched to Workshop Owner role.'
              );
            }}
          />
        )}

        {activeTab === 'search' && (
          <SearchScreen
            jobs={activeJobs}
            workers={workers}
            language={language}
            currentRole={currentRole}
            viewerId={activeViewerId}
            contactRequests={contactRequests}
            onSelectJob={(j) => setSelectedJob(j)}
            onSelectWorker={(w) => setSelectedWorkerForContact(w)}
            initialProfession={initialSearchProf}
          />
        )}

        {activeTab === 'vacancy_map' && (
          <JobVacancyMapScreen
            jobs={activeJobs}
            workers={workers}
            workshops={workshops}
            language={language}
            currentRole={currentRole}
            viewerId={activeViewerId}
            firebaseUid={firebaseUser?.uid || null}
            localOwnerId={activeViewerId}
            contactRequests={contactRequests}
            workerPrivacy={currentWorkerPrivacy}
            onToggleLocationConsent={handleToggleLocationConsent}
            onRevokeLocationConsent={handleRevokeLocationConsent}
            initialCategoryFilter={mapCategoryFilter}
            initialMapMode={mapInitialMode}
            onSelectJob={(j) => setSelectedJob(j)}
            onSelectWorker={(w) => setSelectedWorkerForContact(w)}
            onSelectWorkshop={(ws) => setSelectedWorkshop(ws)}
            onAddWorkshop={(w) => handleSaveWorkshop(w, false)}
            onUpdateWorkshop={(updated) => handleSaveWorkshop(updated, true)}
            onDeleteWorkshop={handleDeleteWorkshop}
            onOpenPostJob={() => {
              setEditingJob(null);
              setPostAgriMode(currentRole === 'farmer');
              setActiveTab('post');
            }}
          />
        )}

        {activeTab === 'post' && (
          <PostJobScreen
            key={editingJob?.id || (postAgriMode ? 'new-agri' : 'new-job')}
            currentRole={currentRole}
            language={language}
            initialAgriMode={postAgriMode}
            editingJob={editingJob}
            userMobileVerified={isCurrentMobileOtpVerified}
            userIdentityVerified={isCurrentIdentityVerified}
            defaultEmployerName={currentUser.name}
            defaultEmployerPhone={currentUser.phone}
            onOpenVerificationCenter={() => setShowVerificationCenter(true)}
            onCancelEdit={() => {
              setEditingJob(null);
              setActiveTab('my_jobs');
            }}
            onJobPosted={handleJobPosted}
          />
        )}

        {activeTab === 'my_jobs' && (
          <MyJobsScreen
            jobs={jobs}
            appliedJobIds={appliedJobIds}
            applications={applications}
            currentRole={currentRole}
            language={language}
            workAgreements={workAgreements}
            gpsCheckIns={gpsCheckIns}
            contactRequests={contactRequests}
            currentUserId={currentUser.id}
            currentFirebaseUid={firebaseUser?.uid || null}
            currentUserAvailable={currentUser.available}
            workerPrivacy={currentWorkerPrivacy}
            completedJobIds={completedJobIds}
            onCompleteWork={handleCompleteWork}
            onRespondContactRequest={handleRespondContactRequest}
            onToggleAvailability={handleToggleWorkerAvailability}
            onSelectJob={(j) => setSelectedJob(j)}
            onEditJob={(job) => {
              setEditingJob(job);
              setPostAgriMode(job.category === 'agriculture');
              setActiveTab('post');
            }}
            onDeleteJob={handleDeleteJob}
            onOpenVideoInterview={(title) => setVideoInterviewTitle(title)}
            onCloseJob={handleCloseJob}
            onOpenWorkAgreement={(j) => setAgreementJob(j)}
            onGpsCheckIn={handleGpsCheckIn}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileScreen
            currentUser={currentUser}
            currentRole={currentRole}
            farmerSubRole={farmerSubRole}
            onChangeFarmerSubRole={handleSetFarmerSubRole}
            language={language}
            workerPrivacy={currentWorkerPrivacy}
            contactRequests={contactRequests}
            adminAccessRequests={adminAccessRequests}
            onToggleLocationConsent={handleToggleLocationConsent}
            onRevokeLocationConsent={handleRevokeLocationConsent}
            onToggleAvailability={handleToggleWorkerAvailability}
            onToggleAutoDisableOnComplete={(val) =>
              updateWorkerPrivacy(currentUser.id, { autoDisableAvailabilityOnComplete: val })
            }
            onToggleAdminEmergencyAccess={(val) =>
              updateWorkerPrivacy(currentUser.id, { allowAdminEmergencyAccess: val })
            }
            onRespondContactRequest={handleRespondContactRequest}
            onRespondAdminAccessRequest={handleRespondAdminAccessRequest}
            onOpenFirebaseGuide={() => setShowFirebaseGuide(true)}
            onOpenTerms={(section) => openTermsModal(section || 'all')}
            onOpenInsuranceClaim={() => {
              setSafetyJobContext(null);
              setShowInsuranceClaimModal(true);
            }}
            onOpenComplaint={() => {
              setSafetyJobContext(null);
              setShowGrievanceModal(true);
            }}
            onOpenRegistration={() => setShowRegistrationModal(true)}
            onOpenVerificationCenter={() => setShowVerificationCenter(true)}
            onOpenFraudReport={() => setFraudReportTarget({ type: 'fraud_complaint' })}
            onOpenDisputeCenter={() => {
              setSafetyJobContext(null);
              setShowDisputeCenter(true);
            }}
            onOpenAdminCharter={(tab) =>
              setAdminCharterState({ open: true, tab: tab || 'charter' })
            }
            termsAccepted={termsAccepted}
            currentTermsVersion={latestTermsVersion.version}
            latestConsent={latestUserConsent}
            onWithdrawConsent={() => {
              localStorage.removeItem('livejob_registered_user');
              localStorage.removeItem('livejob_terms_accepted');
              localStorage.removeItem('livejob_complaints');
              localStorage.removeItem('livejob_claim_requests');
              localStorage.removeItem('livejob_work_agreements');
              localStorage.removeItem('livejob_gps_checkins');
              saveConsentRecords([]);
              setRegisteredProfile(null);
              setTermsAccepted(false);
              setConsentRecords([]);
              setWorkAgreements([]);
              setGpsCheckIns([]);
              showToast(
                language === 'hi'
                  ? 'DPDP सहमति वापस ली गई और लोकल निजी डेटा हटा दिया गया।'
                  : 'DPDP consent withdrawn and local personal data erased.'
              );
            }}
            onOpenShareApp={() => setShowShareModal(true)}
          />
        )}

        {activeTab === 'wallet' && (
          <PaymentHistoryScreen
            language={language}
            workAgreements={workAgreements}
            gpsCheckIns={gpsCheckIns}
          />
        )}

        {activeTab === 'admin' && (
          <AdminScreen
            jobs={jobs}
            workers={workers}
            language={language}
            currentRole={currentRole}
            enableOpeningAd={enableOpeningAd}
            setEnableOpeningAd={setEnableOpeningAd}
            blockedAccounts={blockedAccounts}
            termsVersions={termsVersions}
            consentRecords={consentRecords}
            adminAccessRequests={adminAccessRequests}
            adminAuditLogs={adminAuditLogs}
            onRequestWorkerLocationPermission={handleRequestAdminLocationPermission}
            onLogAdminLocationCheck={handleLogAdminLocationCheck}
            onOpenTermsPreview={() => openTermsModal('all')}
            onPublishTermsVersion={(newVersion) => {
              setTermsVersions((prev) => {
                const next = [newVersion, ...prev];
                saveTermsVersions(next);
                return next;
              });
              pushNotification(
                'system',
                `Terms & Conditions updated to v${newVersion.version}`,
                undefined,
                language
              );
              showToast(
                language === 'hi'
                  ? `नियम व शर्तें नया संस्करण v${newVersion.version} लागू हुआ!`
                  : `Published Terms & Conditions v${newVersion.version}!`
              );
            }}
            onToggleBlockAccount={(acc) => {
              setBlockedAccounts((prev) => {
                const next = prev.includes(acc)
                  ? prev.filter((x) => x !== acc)
                  : [...prev, acc];
                localStorage.setItem('livejob_blocked_accounts', JSON.stringify(next));
                return next;
              });
              showToast(
                language === 'hi'
                  ? `${acc} की अकाउंट स्थिति अपडेट की गई`
                  : `Account status updated for ${acc}`
              );
            }}
            onRemoveJob={(jobId) => {
              const target = jobs.find((j) => j.id === jobId);
              if (target) {
                void deleteJobFromFirebase(target);
              }
              setJobs((prev) => prev.filter((j) => j.id !== jobId));
              showToast(language === 'hi' ? 'जॉब पोस्ट हटा दी गई' : 'Job post removed');
            }}
          />
        )}
      </main>

      <BottomNav
        activeTab={activeTab}
        setActiveTab={handleBottomNavChange}
        language={language}
        currentRole={currentRole}
      />

      <OfflineIndicator language={language} />

      {/* Modals */}
      {enableOpeningAd && showOpeningAd && (
        <AppOpenAdModal language={language} onClose={handleCloseOpeningAd} />
      )}

      {selectedJob && (
        <JobDetailModal
          job={selectedJob}
          language={language}
          alreadyApplied={appliedJobIds.includes(selectedJob.id)}
          signedAgreementId={workAgreements.find((a) => a.jobId === selectedJob.id)?.id || null}
          onClose={() => setSelectedJob(null)}
          onApply={handleApplyJob}
          onOpenChat={(jobTitle, employerName, employerId, jobId) =>
            setChatInfo({ jobTitle, employerName, employerId, jobId })
          }
          onOpenVideoInterview={(title) => setVideoInterviewTitle(title)}
          onOpenEmergencyHelp={() => setShowEmergencyBroadcast(true)}
          onOpenComplaint={(jobCtx) => {
            setSafetyJobContext(jobCtx);
            setShowGrievanceModal(true);
          }}
          onOpenInsuranceClaim={(jobCtx) => {
            setSafetyJobContext(jobCtx);
            setShowInsuranceClaimModal(true);
          }}
          onOpenWorkAgreement={(jobCtx) => setAgreementJob(jobCtx)}
          onOpenFraudReport={(jobCtx) =>
            setFraudReportTarget({ type: 'fake_job', job: jobCtx })
          }
        />
      )}

      {selectedWorkshop && (
        <WorkshopDetailModal
          workshop={selectedWorkshop}
          language={language}
          currentRole={currentRole}
          firebaseUid={firebaseUser?.uid || null}
          localOwnerId={activeViewerId}
          onClose={() => setSelectedWorkshop(null)}
          onEdit={(ws) => {
            setSelectedWorkshop(null);
            setEditingWorkshopModal({ open: true, workshop: ws });
          }}
          onDelete={handleDeleteWorkshop}
          onChatOwner={(ws) => {
            setSelectedWorkshop(null);
            setChatInfo({
              jobTitle: language === 'hi' ? ws.nameHi : ws.name,
              employerName: ws.ownerName,
              employerId: ws.ownerUid || ws.id,
              jobId: ws.id,
            });
          }}
          onReport={() => {
            setSelectedWorkshop(null);
            setFraudReportTarget({ type: 'fraud_complaint' });
          }}
        />
      )}

      {editingWorkshopModal.open && (
        <AddWorkshopModal
          language={language}
          existingWorkshops={workshops}
          initialWorkshop={editingWorkshopModal.workshop}
          localOwnerId={activeViewerId}
          userVerified={Boolean(isCurrentIdentityVerified || isCurrentMobileOtpVerified)}
          onClose={() => setEditingWorkshopModal({ open: false, workshop: null })}
          onAdd={handleSaveWorkshop}
        />
      )}

      {agreementJob && (
        <WorkAgreementModal
          job={agreementJob}
          workerName={currentUser.name}
          workerVerified={currentUser.verified}
          language={language}
          existingAgreement={workAgreements.find((a) => a.jobId === agreementJob.id) || null}
          onSignAgreement={(agreement) => {
            setWorkAgreements((prev) => {
              const next = [agreement, ...prev.filter((a) => a.jobId !== agreement.jobId)];
              localStorage.setItem('livejob_work_agreements', JSON.stringify(next));
              return next;
            });
            setAgreementJob(null);
            showToast(
              language === 'hi'
                ? `डिजिटल Work Agreement (${agreement.id}) सहेजा गया!`
                : `Digital Work Agreement (${agreement.id}) saved!`
            );
          }}
          onClose={() => setAgreementJob(null)}
        />
      )}

      {chatInfo && (
        <ChatModal
          jobTitle={chatInfo.jobTitle}
          employerName={chatInfo.employerName}
          employerId={chatInfo.employerId}
          jobId={chatInfo.jobId}
          language={language}
          onClose={() => setChatInfo(null)}
          onOpenVideo={() => {
            const title = chatInfo.jobTitle;
            setChatInfo(null);
            setVideoInterviewTitle(title);
          }}
        />
      )}

      {videoInterviewTitle && (
        <VideoInterviewModal
          jobTitle={videoInterviewTitle}
          language={language}
          onClose={() => setVideoInterviewTitle(null)}
        />
      )}

      {showFirebaseGuide && (
        <FirebaseGuideModal
          language={language}
          onClose={() => setShowFirebaseGuide(false)}
        />
      )}

      {showEmergencyBroadcast && (
        <EmergencyBroadcastModal
          language={language}
          onClose={() => setShowEmergencyBroadcast(false)}
          onOpenComplaint={() => {
            setSafetyJobContext(null);
            setShowGrievanceModal(true);
          }}
          onOpenInsuranceClaim={() => {
            setSafetyJobContext(null);
            setShowInsuranceClaimModal(true);
          }}
        />
      )}

      {showTermsModal && (
        <TermsScreen
          language={language}
          accepted={termsAccepted}
          termsVersions={termsVersions}
          latestConsent={latestUserConsent}
          initialSection={termsFocusSection}
          onAccept={(acceptedVer) => {
            logUserConsent(
              currentUser.name,
              currentUser.phone,
              currentRole,
              acceptedVer,
              'terms_modal',
              currentRole === 'farmer' ? farmerSubRole : undefined
            );
            setShowTermsModal(false);
            showToast(`${getTranslations(language).termsAccepted} (v${acceptedVer})`);
          }}
          onClose={() => setShowTermsModal(false)}
        />
      )}

      {showGrievanceModal && (
        <GrievanceModal
          language={language}
          initialJob={safetyJobContext}
          onClose={() => {
            setShowGrievanceModal(false);
            setSafetyJobContext(null);
          }}
          onOpenInsuranceClaim={() => setShowInsuranceClaimModal(true)}
          onOpenFullDisputeCenter={() => setShowDisputeCenter(true)}
        />
      )}

      {showInsuranceClaimModal && (
        <InsuranceClaimModal
          language={language}
          initialJob={safetyJobContext}
          onClose={() => {
            setShowInsuranceClaimModal(false);
            setSafetyJobContext(null);
          }}
          onOpenEmergencyHelp={() => setShowEmergencyBroadcast(true)}
          onOpenComplaint={() => setShowGrievanceModal(true)}
        />
      )}

      {showFeedbackModal && (
        <FeedbackModal
          language={language}
          onClose={() => setShowFeedbackModal(false)}
        />
      )}

      {showAdModal && (
        <AdBoostModal language={language} onClose={() => setShowAdModal(false)} />
      )}

      {showHeatmapModal && (
        <VacancyHeatmapModal
          jobs={jobs}
          language={language}
          onClose={() => setShowHeatmapModal(false)}
          onSelectJob={(j) => setSelectedJob(j)}
        />
      )}

      {showApkModal && (
        <ApkDownloadModal
          language={language}
          onClose={() => setShowApkModal(false)}
        />
      )}

      {showShareModal && (
        <ShareAppModal
          language={language}
          onClose={() => setShowShareModal(false)}
        />
      )}

      {selectedWorkerForContact && (
        <WorkerContactModal
          worker={selectedWorkerForContact}
          viewerId={activeViewerId}
          viewerName={activeViewerName}
          viewerRole={currentRole}
          language={language}
          contactRequests={contactRequests}
          onSendContactRequest={handleSendContactRequest}
          onReportFakeProfile={(w) => {
            setSelectedWorkerForContact(null);
            setFraudReportTarget({ type: 'fake_profile', worker: w });
          }}
          onClose={() => setSelectedWorkerForContact(null)}
        />
      )}

      {showVerificationCenter && (
        <VerificationCenterModal
          language={language}
          currentRole={currentRole}
          defaultName={currentUser.name}
          defaultPhone={currentUser.phone}
          defaultSkills={currentUser.skills?.join(', ') || ''}
          defaultExperienceYears={currentUser.experienceYears || 2}
          defaultAvailable={currentUser.available}
          onVerificationUpdated={(prof) => {
            setLiveVerificationProfile(prof);
          }}
          onClose={() => setShowVerificationCenter(false)}
        />
      )}

      {fraudReportTarget && (
        <FraudReportModal
          language={language}
          currentRole={currentRole}
          reporterName={currentUser.name}
          initialType={fraudReportTarget.type}
          initialJob={fraudReportTarget.job || null}
          initialWorker={fraudReportTarget.worker || null}
          onReportSubmitted={(repId) => {
            showToast(
              language === 'hi'
                ? `धोखाधड़ी रिपोर्ट (${repId}) दर्ज की गई — Admin जांच जारी है।`
                : `Fraud report (${repId}) saved — under Admin review.`
            );
          }}
          onClose={() => setFraudReportTarget(null)}
        />
      )}

      {showDisputeCenter && (
        <DisputeCenterModal
          language={language}
          currentRole={currentRole}
          farmerSubRole={farmerSubRole}
          defaultName={currentUser.name}
          defaultPhone={currentUser.phone}
          initialJob={safetyJobContext}
          onDisputeSubmitted={(caseNum) => {
            showToast(
              language === 'hi'
                ? `⚖️ विवाद केस ${caseNum} दर्ज हुआ — दोनों पक्षों को बराबर सुनवाई व Admin जाँच मिलेगी।`
                : `⚖️ Dispute ${caseNum} filed — fair review & Right of Reply active.`
            );
          }}
          onOpenIntegrityPortal={(disputeCaseNum) => {
            setShowDisputeCenter(false);
            setAdminCharterState({
              open: true,
              tab: 'report',
              disputeId: disputeCaseNum,
            });
          }}
          onClose={() => {
            setShowDisputeCenter(false);
            setSafetyJobContext(null);
          }}
        />
      )}

      {adminCharterState.open && (
        <AdminCharterModal
          language={language}
          initialTab={adminCharterState.tab}
          initialDisputeId={adminCharterState.disputeId || ''}
          onClose={() => setAdminCharterState({ open: false, tab: 'charter' })}
        />
      )}

      {showRegistrationModal && (
        <LoginScreen
          language={language}
          termsAccepted={termsAccepted}
          currentTermsVersion={latestTermsVersion.version}
          acceptedTermsVersion={latestUserConsent?.acceptedVersion}
          initialFarmerSubRole={farmerSubRole}
          onOpenTerms={(section) => openTermsModal(section || 'all')}
          onClose={() => setShowRegistrationModal(false)}
          onLoginSuccess={(name, phoneOrEmail, role, consentedVersion, chosenSubRole) => {
            const profile = { name, phoneOrEmail };
            setRegisteredProfile(profile);
            localStorage.setItem('livejob_registered_user', JSON.stringify(profile));
            if (role === 'farmer' && chosenSubRole) {
              setFarmerSubRoleState(chosenSubRole);
              localStorage.setItem('livejob_farmer_subrole', chosenSubRole);
            }
            logUserConsent(
              name,
              phoneOrEmail,
              role,
              consentedVersion,
              'registration',
              chosenSubRole
            );
            setRole(role);
            setShowRegistrationModal(false);
            showToast(
              language === 'hi'
                ? `स्वागत है ${name}! रजिस्ट्रेशन व नियम-शर्तें (v${consentedVersion}) स्वीकृत हैं।`
                : `Welcome ${name}! Registration & Terms (v${consentedVersion}) accepted.`
            );
          }}
        />
      )}
    </div>
  );

  return <AndroidFrame enabled={phoneFrameMode}>{content}</AndroidFrame>;
}

import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  addDoc,
  deleteDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import {
  AdminAuditActionRecord,
  AdminAuditActionType,
  FraudActionType,
  FraudReportRecord,
  FraudReportStatus,
  FraudReportType,
  GovIdType,
  Language,
  PrivateKycVault,
  VerificationAccountRole,
  VerificationPublicProfile,
  VerificationRequestRecord,
  VerificationStatus,
  VerificationUiRole,
} from '../types';

export function maskAadhaarNumber(raw: string): { last4: string; masked: string } | null {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return null;
  if (digits.length < 4) return null;
  const last4 = digits.slice(-4);
  if (!/^\d{4}$/.test(last4)) return null;
  return {
    last4,
    masked: `XXXX-XXXX-${last4}`,
  };
}

export function maskPanNumber(raw: string): string | null {
  const cleaned = raw.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (!cleaned) return null;
  if (!/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(cleaned)) {
    // Only allow strictly valid PAN format masked; return null if invalid
    return null;
  }
  return `XXXXX${cleaned.slice(5)}`;
}

export function maskPhoneDisplay(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 4) return '******';
  return `******${digits.slice(-4)}`;
}

export function maskGovId(
  idType: GovIdType,
  raw: string
): { type: GovIdType; masked: string } | null {
  const cleaned = raw.trim();
  if (!cleaned) return null;

  switch (idType) {
    case 'aadhaar': {
      const a = maskAadhaarNumber(cleaned);
      return a ? { type: 'aadhaar', masked: a.masked } : null;
    }
    case 'pan': {
      const p = maskPanNumber(cleaned);
      return p ? { type: 'pan', masked: p } : null;
    }
    case 'voter_id': {
      const v = cleaned.replace(/[^A-Za-z0-9]/g, '').toUpperCase();
      if (v.length < 5) return null;
      const last4 = v.slice(-4);
      return { type: 'voter_id', masked: `VOTER:XXXXXX${last4}` };
    }
    case 'driving_license': {
      const d = cleaned.replace(/[^A-Za-z0-9]/g, '').toUpperCase();
      if (d.length < 6) return null;
      const last4 = d.slice(-4);
      return { type: 'driving_license', masked: `DL:XXXX-${last4}` };
    }
    case 'ration_card': {
      const r = cleaned.replace(/[^A-Za-z0-9]/g, '').toUpperCase();
      if (r.length < 4) return null;
      const last4 = r.slice(-4);
      return { type: 'ration_card', masked: `RATION:XXXX-${last4}` };
    }
    case 'mnrega_card': {
      const m = cleaned.replace(/[^A-Za-z0-9]/g, '').toUpperCase();
      if (m.length < 4) return null;
      const last4 = m.slice(-4);
      return { type: 'mnrega_card', masked: `MNREGA:XXXX-${last4}` };
    }
    case 'business_udyam': {
      const u = cleaned.replace(/[^A-Za-z0-9]/g, '').toUpperCase();
      if (u.length < 6) return null;
      const last4 = u.slice(-4);
      return { type: 'business_udyam', masked: `UDYAM:XX-${last4}` };
    }
    default:
      return null;
  }
}

export async function fetchMyVerificationBundle(uid: string): Promise<{
  publicProfile: VerificationPublicProfile | null;
  privateKyc: PrivateKycVault | null;
  requests: VerificationRequestRecord[];
}> {
  let publicProfile: VerificationPublicProfile | null = null;
  let privateKyc: PrivateKycVault | null = null;
  const requests: VerificationRequestRecord[] = [];

  try {
    const pubSnap = await getDoc(doc(db, 'verification_public', uid));
    if (pubSnap.exists()) {
      publicProfile = pubSnap.data() as VerificationPublicProfile;
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `verification_public/${uid}`);
  }

  try {
    const kycSnap = await getDoc(doc(db, 'users_private_kyc', uid));
    if (kycSnap.exists()) {
      privateKyc = kycSnap.data() as PrivateKycVault;
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `users_private_kyc/${uid}`);
  }

  try {
    const q = query(
      collection(db, 'verification_requests'),
      where('userId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(20)
    );
    const reqSnap = await getDocs(q);
    reqSnap.forEach((d) => {
      requests.push({ id: d.id, ...(d.data() as Omit<VerificationRequestRecord, 'id'>) });
    });
  } catch {
    // Fallback without orderBy index if composite index isn't ready yet
    try {
      const qSimple = query(
        collection(db, 'verification_requests'),
        where('userId', '==', uid),
        limit(20)
      );
      const reqSnap = await getDocs(qSimple);
      reqSnap.forEach((d) => {
        requests.push({ id: d.id, ...(d.data() as Omit<VerificationRequestRecord, 'id'>) });
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'verification_requests');
    }
  }

  return { publicProfile, privateKyc, requests };
}

export async function fetchApprovedPublicVerifications(): Promise<VerificationPublicProfile[]> {
  if (!auth.currentUser) return [];
  const list: VerificationPublicProfile[] = [];
  try {
    const q = query(
      collection(db, 'verification_public'),
      where('verificationStatus', 'in', ['unverified', 'pending_review', 'approved']),
      limit(50)
    );
    const snap = await getDocs(q);
    snap.forEach((d) => list.push(d.data() as VerificationPublicProfile));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'verification_public');
  }
  return list;
}

export async function submitVerificationProfileAndRequest(params: {
  userId: string;
  displayName: string;
  accountRole: VerificationAccountRole;
  uiRole?: VerificationUiRole;
  phoneInput: string;
  aadhaarRaw?: string;
  panRaw?: string;
  altGovIdType?: GovIdType;
  altGovIdRaw?: string;
  businessName?: string;
  businessInfo?: string;
  skillsSummary?: string;
  experienceYears?: number;
  available: boolean;
  consentAccepted: boolean;
  language: Language;
}): Promise<{
  publicProfile: VerificationPublicProfile;
  requestId: string;
}> {
  if (!params.consentAccepted) {
    throw new Error('Verification requires explicit user consent.');
  }
  const currentUser = auth.currentUser;
  if (!currentUser || currentUser.uid !== params.userId) {
    throw new Error('Authenticated Firebase session required.');
  }

  // Strictly enforce real Firebase OTP token check
  const mobileVerifiedByFirebase = Boolean(currentUser.phoneNumber);

  const aadhaarInfo = params.aadhaarRaw ? maskAadhaarNumber(params.aadhaarRaw) : null;
  const panMasked = params.panRaw ? maskPanNumber(params.panRaw) : null;
  const altGovIdResult =
    params.altGovIdType && params.altGovIdRaw
      ? maskGovId(params.altGovIdType, params.altGovIdRaw)
      : null;
  const phoneMasked = maskPhoneDisplay(currentUser.phoneNumber || params.phoneInput || '0000');

  const pubRef = doc(db, 'verification_public', params.userId);
  const existingPub = await getDoc(pubRef).catch((err) =>
    handleFirestoreError(err, OperationType.GET, `verification_public/${params.userId}`)
  );

  const existingIdentityVerified = existingPub.exists()
    ? Boolean((existingPub.data() as VerificationPublicProfile).identityVerified)
    : false;

  const effectiveRole: VerificationAccountRole =
    params.uiRole === 'workshop_owner' ? 'contractor' : params.accountRole;

  let computedBusinessType = params.businessInfo?.trim() || '';
  if (params.uiRole === 'workshop_owner' && !computedBusinessType.includes('workshop')) {
    computedBusinessType = computedBusinessType
      ? `workshop_owner | ${computedBusinessType}`
      : 'workshop_owner';
  }

  const cleanDisplayName = params.displayName.trim().slice(0, 100);
  const publicPayload: Record<string, unknown> = {
    userId: params.userId,
    displayName: cleanDisplayName.length >= 2 ? cleanDisplayName : 'LiveJob User',
    accountRole: effectiveRole,
    mobileVerified: mobileVerifiedByFirebase,
    identityVerified: existingIdentityVerified,
    verificationStatus: 'pending_review',
    available: params.available,
    consentAccepted: true,
    updatedAt: serverTimestamp(),
  };

  if (params.businessName?.trim()) {
    publicPayload.businessName = params.businessName.trim().slice(0, 120);
  }
  if (computedBusinessType) {
    publicPayload.businessType = computedBusinessType.slice(0, 80);
  }
  if (params.skillsSummary?.trim()) {
    publicPayload.skillsSummary = params.skillsSummary.trim().slice(0, 240);
  }
  if (typeof params.experienceYears === 'number' && params.experienceYears >= 0) {
    publicPayload.experienceYears = Math.min(70, Math.round(params.experienceYears));
  }

  try {
    if (existingPub.exists()) {
      await updateDoc(pubRef, publicPayload);
    } else {
      await setDoc(pubRef, {
        ...publicPayload,
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `verification_public/${params.userId}`);
  }

  // Strictly private KYC vault (never stores raw 12-digit Aadhaar or raw PAN)
  const kycRef = doc(db, 'users_private_kyc', params.userId);
  const existingKyc = await getDoc(kycRef).catch((err) =>
    handleFirestoreError(err, OperationType.GET, `users_private_kyc/${params.userId}`)
  );

  // Masked alternative ID stored safely in businessRegRef (max 64 chars)
  const safeBusinessRegRef = altGovIdResult
    ? altGovIdResult.masked.slice(0, 64)
    : params.businessName?.trim().slice(0, 64);

  const kycPayload: Record<string, unknown> = {
    userId: params.userId,
    phoneMasked,
    phoneVerifiedByOtp: mobileVerifiedByFirebase,
    aadhaarLast4: aadhaarInfo ? aadhaarInfo.last4 : '',
    aadhaarMasked: aadhaarInfo ? aadhaarInfo.masked : '',
    panMasked: panMasked || (altGovIdResult?.type === 'pan' ? altGovIdResult.masked : ''),
    consentAccepted: true,
    consentLanguage: params.language,
    updatedAt: serverTimestamp(),
  };

  if (safeBusinessRegRef) {
    kycPayload.businessRegRef = safeBusinessRegRef;
  }

  try {
    if (existingKyc.exists()) {
      await updateDoc(kycRef, kycPayload);
    } else {
      await setDoc(kycRef, {
        ...kycPayload,
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users_private_kyc/${params.userId}`);
  }

  // Verification request with combined businessInfo explaining Alt ID or Workshop role
  let detailedBusinessInfo = computedBusinessType;
  if (altGovIdResult && altGovIdResult.type !== 'aadhaar' && altGovIdResult.type !== 'pan') {
    detailedBusinessInfo = detailedBusinessInfo
      ? `ID: ${altGovIdResult.masked} | ${detailedBusinessInfo}`
      : `ID: ${altGovIdResult.masked}`;
  }

  // Create Verification Request for Admin Approval
  const reqPayload: Record<string, unknown> = {
    userId: params.userId,
    applicantName: cleanDisplayName.length >= 2 ? cleanDisplayName : 'LiveJob User',
    applicantRole: effectiveRole,
    mobileVerified: mobileVerifiedByFirebase,
    hasOptionalAadhaar: Boolean(aadhaarInfo),
    aadhaarMasked: aadhaarInfo ? aadhaarInfo.masked : '',
    hasOptionalPan: Boolean(panMasked || altGovIdResult?.type === 'pan'),
    panMasked: panMasked || (altGovIdResult?.type === 'pan' ? altGovIdResult.masked : ''),
    consentAccepted: true,
    status: 'pending',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (params.businessName?.trim()) {
    reqPayload.businessName = params.businessName.trim().slice(0, 120);
  }
  if (detailedBusinessInfo) {
    reqPayload.businessInfo = detailedBusinessInfo.slice(0, 240);
  }
  if (params.skillsSummary?.trim()) {
    reqPayload.skills = params.skillsSummary.trim().slice(0, 240);
  }
  if (typeof params.experienceYears === 'number' && params.experienceYears >= 0) {
    reqPayload.experienceYears = Math.min(70, Math.round(params.experienceYears));
  }

  let createdReqId = '';
  try {
    const docRef = await addDoc(collection(db, 'verification_requests'), reqPayload);
    createdReqId = docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'verification_requests');
  }

  return {
    publicProfile: {
      userId: params.userId,
      displayName: cleanDisplayName,
      accountRole: effectiveRole,
      mobileVerified: mobileVerifiedByFirebase,
      identityVerified: existingIdentityVerified,
      verificationStatus: 'pending_review',
      businessName: params.businessName?.trim() || undefined,
      businessType: computedBusinessType || undefined,
      skillsSummary: params.skillsSummary?.trim() || undefined,
      experienceYears: params.experienceYears,
      available: params.available,
      consentAccepted: true,
    },
    requestId: createdReqId,
  };
}

export async function deleteMyKycData(userId: string): Promise<void> {
  const currentUser = auth.currentUser;
  if (!currentUser || currentUser.uid !== userId) {
    throw new Error('Authenticated user session required to delete KYC data.');
  }

  try {
    await deleteDoc(doc(db, 'users_private_kyc', userId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `users_private_kyc/${userId}`);
  }
}

export async function adminRequestReVerification(params: {
  profile: VerificationPublicProfile;
  reason: string;
}): Promise<void> {
  const admin = auth.currentUser;
  if (!admin || !admin.email) {
    throw new Error('Admin Firebase login required.');
  }

  const batch = writeBatch(db);
  const auditRef = doc(collection(db, 'admin_actions'));
  const cleanReason = (params.reason.trim() || 'Re-verification required due to document update/expiry').slice(0, 300);

  batch.update(doc(db, 'verification_public', params.profile.userId), {
    verificationStatus: 're_verification_required',
    identityVerified: false,
    adminRemarks: cleanReason,
    lastAuditActionId: auditRef.id,
    updatedAt: serverTimestamp(),
  });

  batch.set(auditRef, {
    adminUid: admin.uid,
    adminEmail: admin.email.slice(0, 120),
    actionType: 'reject_verification',
    targetId: params.profile.userId.slice(0, 128),
    targetName: (params.profile.displayName || 'User').slice(0, 120),
    reason: `Re-verification requested: ${cleanReason}`.slice(0, 400),
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.UPDATE,
      `verification_public/${params.profile.userId}`
    );
  }
}

export async function syncOtpVerifiedToFirestore(
  userId: string,
  displayName: string,
  accountRole: VerificationAccountRole
): Promise<void> {
  const user = auth.currentUser;
  if (!user || user.uid !== userId || !user.phoneNumber) return;

  const pubRef = doc(db, 'verification_public', userId);
  const existing = await getDoc(pubRef).catch((err) =>
    handleFirestoreError(err, OperationType.GET, `verification_public/${userId}`)
  );

  try {
    if (existing.exists()) {
      const currentStatus = (existing.data() as VerificationPublicProfile).verificationStatus;
      if (currentStatus === 'blocked') return;
      const safeStatus: VerificationStatus =
        currentStatus === 'approved' || currentStatus === 'rejected' || currentStatus === 'suspended'
          ? 'unverified'
          : currentStatus;
      await updateDoc(pubRef, {
        mobileVerified: true,
        verificationStatus: currentStatus === 'pending_review' ? 'pending_review' : safeStatus,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(pubRef, {
        userId,
        displayName: (displayName.trim() || 'LiveJob User').slice(0, 100),
        accountRole,
        mobileVerified: true,
        identityVerified: false,
        verificationStatus: 'unverified',
        available: true,
        consentAccepted: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `verification_public/${userId}`);
  }
}

export async function submitFraudReport(params: {
  reporterId: string;
  reporterName: string;
  reporterRole: string;
  reportType: FraudReportType;
  targetId: string;
  targetName: string;
  reasonCategory: string;
  description: string;
}): Promise<string> {
  const payload = {
    reporterId: params.reporterId,
    reporterName: (params.reporterName.trim() || 'LiveJob User').slice(0, 100),
    reporterRole: params.reporterRole.slice(0, 30),
    reportType: params.reportType,
    targetId: params.targetId.trim().slice(0, 128),
    targetName: (params.targetName.trim() || 'Reported Account').slice(0, 120),
    reasonCategory: params.reasonCategory.trim().slice(0, 80),
    description: params.description.trim().slice(0, 600),
    status: 'submitted' as FraudReportStatus,
    actionTaken: 'none' as FraudActionType,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    const docRef = await addDoc(collection(db, 'fraud_reports'), payload);
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'fraud_reports');
  }
}

export async function fetchMyFraudReports(uid: string): Promise<FraudReportRecord[]> {
  const reports: FraudReportRecord[] = [];
  try {
    const q = query(
      collection(db, 'fraud_reports'),
      where('reporterId', '==', uid),
      limit(30)
    );
    const snap = await getDocs(q);
    snap.forEach((d) => {
      reports.push({ id: d.id, ...(d.data() as Omit<FraudReportRecord, 'id'>) });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'fraud_reports');
  }
  return reports;
}

// ============================================================
// ADMIN SERVICE OPERATIONS (Protected by Firestore Security Rules)
// ============================================================

export async function fetchAdminModerationData(): Promise<{
  requests: VerificationRequestRecord[];
  publicProfiles: VerificationPublicProfile[];
  fraudReports: FraudReportRecord[];
  auditLogs: AdminAuditActionRecord[];
}> {
  const requests: VerificationRequestRecord[] = [];
  const publicProfiles: VerificationPublicProfile[] = [];
  const fraudReports: FraudReportRecord[] = [];
  const auditLogs: AdminAuditActionRecord[] = [];

  try {
    const reqSnap = await getDocs(query(collection(db, 'verification_requests'), limit(50)));
    reqSnap.forEach((d) =>
      requests.push({ id: d.id, ...(d.data() as Omit<VerificationRequestRecord, 'id'>) })
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'verification_requests');
  }

  try {
    const pubSnap = await getDocs(query(collection(db, 'verification_public'), limit(50)));
    pubSnap.forEach((d) => publicProfiles.push(d.data() as VerificationPublicProfile));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'verification_public');
  }

  try {
    const repSnap = await getDocs(query(collection(db, 'fraud_reports'), limit(50)));
    repSnap.forEach((d) =>
      fraudReports.push({ id: d.id, ...(d.data() as Omit<FraudReportRecord, 'id'>) })
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'fraud_reports');
  }

  try {
    const logSnap = await getDocs(query(collection(db, 'admin_actions'), limit(50)));
    logSnap.forEach((d) =>
      auditLogs.push({ id: d.id, ...(d.data() as Omit<AdminAuditActionRecord, 'id'>) })
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'admin_actions');
  }

  return { requests, publicProfiles, fraudReports, auditLogs };
}

export async function adminReviewVerificationRequest(params: {
  request: VerificationRequestRecord;
  decision: 'approved' | 'rejected';
  adminNote: string;
}): Promise<void> {
  const admin = auth.currentUser;
  if (!admin || !admin.email) {
    throw new Error('Admin Firebase login required.');
  }
  if (params.request.status !== 'pending') {
    throw new Error('Verification decision is already finalized and locked against alteration.');
  }

  const batch = writeBatch(db);
  const auditRef = doc(collection(db, 'admin_actions'));
  const cleanNote = (params.adminNote.trim() || params.decision).slice(0, 300);

  batch.update(doc(db, 'verification_requests', params.request.id), {
    status: params.decision,
    adminNote: cleanNote,
    reviewedBy: admin.email.slice(0, 120),
    lastAuditActionId: auditRef.id,
    updatedAt: serverTimestamp(),
  });

  batch.update(doc(db, 'verification_public', params.request.userId), {
    identityVerified: params.decision === 'approved',
    verificationStatus: params.decision,
    adminRemarks: cleanNote,
    lastAuditActionId: auditRef.id,
    updatedAt: serverTimestamp(),
  });

  batch.set(auditRef, {
    adminUid: admin.uid,
    adminEmail: admin.email.slice(0, 120),
    actionType: params.decision === 'approved' ? 'approve_verification' : 'reject_verification',
    targetId: params.request.userId.slice(0, 128),
    targetName: (params.request.applicantName || 'Applicant').slice(0, 120),
    reason: (params.adminNote || `Verification ${params.decision}`).trim().slice(0, 400),
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.UPDATE,
      `verification_requests/${params.request.id}`
    );
  }
}

export async function adminSetAccountStatus(params: {
  profile: VerificationPublicProfile;
  newStatus: 'suspended' | 'blocked' | 'approved' | 'unverified';
  reason: string;
}): Promise<void> {
  const admin = auth.currentUser;
  if (!admin || !admin.email) {
    throw new Error('Admin Firebase login required.');
  }

  const isSuspendedOrBlocked = params.newStatus === 'suspended' || params.newStatus === 'blocked';
  const batch = writeBatch(db);
  const auditRef = doc(collection(db, 'admin_actions'));

  batch.update(doc(db, 'verification_public', params.profile.userId), {
    verificationStatus: params.newStatus,
    identityVerified: isSuspendedOrBlocked ? false : params.profile.identityVerified,
    adminRemarks: params.reason.trim().slice(0, 300),
    lastAuditActionId: auditRef.id,
    updatedAt: serverTimestamp(),
  });

  const auditAction: AdminAuditActionType =
    params.newStatus === 'suspended'
      ? 'suspend_account'
      : params.newStatus === 'blocked'
      ? 'block_account'
      : 'unblock_account';

  batch.set(auditRef, {
    adminUid: admin.uid,
    adminEmail: admin.email.slice(0, 120),
    actionType: auditAction,
    targetId: params.profile.userId.slice(0, 128),
    targetName: (params.profile.displayName || 'User').slice(0, 120),
    reason: (params.reason.trim() || `Account status -> ${params.newStatus}`).slice(0, 400),
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.UPDATE,
      `verification_public/${params.profile.userId}`
    );
  }
}

export async function adminResolveFraudReport(params: {
  report: FraudReportRecord;
  status: FraudReportStatus;
  actionTaken: FraudActionType;
  resolutionNote: string;
}): Promise<void> {
  const admin = auth.currentUser;
  if (!admin || !admin.email) {
    throw new Error('Admin Firebase login required.');
  }
  if (!['submitted', 'under_review'].includes(params.report.status)) {
    throw new Error('Closed fraud complaints are locked and cannot be altered.');
  }

  const batch = writeBatch(db);
  const auditRef = doc(collection(db, 'admin_actions'));

  batch.update(doc(db, 'fraud_reports', params.report.id), {
    status: params.status,
    actionTaken: params.actionTaken,
    adminResolutionNote: params.resolutionNote.trim().slice(0, 400),
    lastAuditActionId: auditRef.id,
    updatedAt: serverTimestamp(),
  });

  batch.set(auditRef, {
    adminUid: admin.uid,
    adminEmail: admin.email.slice(0, 120),
    actionType: 'resolve_report',
    targetId: params.report.id.slice(0, 128),
    targetName: (params.report.targetName || 'Fraud Target').slice(0, 120),
    reason: `${params.actionTaken}: ${params.resolutionNote}`.trim().slice(0, 400),
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `fraud_reports/${params.report.id}`);
  }
}

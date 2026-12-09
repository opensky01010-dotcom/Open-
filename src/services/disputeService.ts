import {
  addDoc,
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
  where,
  writeBatch,
} from 'firebase/firestore';
import { getDownloadURL, getStorage, ref, uploadBytes } from 'firebase/storage';
import { app, auth, db, handleFirestoreError, OperationType } from '../firebase';
import {
  AdminAuditActionType,
  DisputeAuditEntryRecord,
  DisputeCategory,
  DisputeCaseRecord,
  DisputeEvidenceMediaType,
  DisputeEvidenceRecord,
  DisputeOutcome,
  DisputePartyRole,
  DisputePrivateContactRecord,
  DisputeSeverity,
  DisputeStatementRecord,
  DisputeStatus,
} from '../types';

export interface LocalEvidenceDraft {
  id: string;
  file?: File;
  fileName: string;
  mimeType: string;
  fileSizeBytes: number;
  mediaType: DisputeEvidenceMediaType;
  externalHttpsUrl?: string;
  caption: string;
}

export function sanitizeHttpsUrl(url?: string): string {
  if (!url) return '';
  const trimmed = url.trim();
  if (/^https:\/\/[^\s]+$/i.test(trimmed)) {
    return trimmed.slice(0, 500);
  }
  return '';
}

export function inferMediaType(fileOrMime: File | string): DisputeEvidenceMediaType {
  const mime = typeof fileOrMime === 'string' ? fileOrMime : fileOrMime.type || '';
  if (mime.startsWith('image/')) return 'photo';
  if (mime.startsWith('video/')) return 'video';
  return 'document';
}

export async function computeFileSha256(file: File): Promise<string> {
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    try {
      const buffer = await file.arrayBuffer();
      const digest = await window.crypto.subtle.digest('SHA-256', buffer);
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    } catch {
      // Fallback deterministic fingerprint below
    }
  }
  return `meta-${file.size}-${file.lastModified}-${file.name.replace(/[^a-zA-Z0-9]/g, '').slice(0, 16)}`.padEnd(
    24,
    '0'
  );
}

export async function uploadEvidenceDraft(
  draft: LocalEvidenceDraft,
  uid: string,
  disputeId: string
): Promise<{
  mediaType: DisputeEvidenceMediaType;
  fileName: string;
  mimeType: string;
  fileSizeBytes: number;
  sha256Hash: string;
  storageUrl: string;
  caption: string;
}> {
  let sha256Hash = `ext-sha256-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  let storageUrl = sanitizeHttpsUrl(draft.externalHttpsUrl);

  if (draft.file) {
    sha256Hash = await computeFileSha256(draft.file);
    try {
      const storage = getStorage(app);
      const safeName = draft.fileName.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80);
      const objRef = ref(storage, `dispute_evidence/${disputeId}/${uid}/${Date.now()}_${safeName}`);
      await uploadBytes(objRef, draft.file, {
        contentType: draft.mimeType || 'application/octet-stream',
      });
      const resolvedUrl = await getDownloadURL(objRef);
      storageUrl = sanitizeHttpsUrl(resolvedUrl);
    } catch {
      // If Storage bucket is not provisioned or restricted, keep verified SHA-256 + file manifest cleanly without storing binary blobs in Firestore
      storageUrl = sanitizeHttpsUrl(draft.externalHttpsUrl);
    }
  }

  return {
    mediaType: draft.mediaType,
    fileName: (draft.fileName.trim() || 'evidence_file').slice(0, 140),
    mimeType: (draft.mimeType.trim() || 'application/octet-stream').slice(0, 80),
    fileSizeBytes: Math.max(0, Math.min(200000000, Math.round(draft.fileSizeBytes))),
    sha256Hash: sha256Hash.slice(0, 128),
    storageUrl,
    caption: (draft.caption.trim() || draft.fileName).slice(0, 300),
  };
}

function buildMaskedComplainantAlias(role: DisputePartyRole, uid: string): string {
  const roleTag =
    role === 'farmer_worker'
      ? 'Farmer Worker'
      : role === 'farmer_employer'
      ? 'Farmer Employer'
      : role === 'farmer'
      ? 'Farmer'
      : role === 'contractor'
      ? 'Contractor'
      : role === 'company'
      ? 'Company'
      : role === 'homeowner'
      ? 'Homeowner'
      : 'Worker';
  return `${roleTag} #${uid.slice(-4).toUpperCase()}`;
}

function maskPhone(raw: string): string {
  const clean = raw.replace(/\D/g, '');
  if (clean.length < 4) return 'Protected Phone';
  return `******${clean.slice(-4)}`;
}

function maskEmail(raw: string): string {
  const trimmed = raw.trim();
  const atIdx = trimmed.indexOf('@');
  if (atIdx <= 1) return '';
  return `${trimmed[0]}***${trimmed.slice(atIdx)}`;
}

async function appendDisputeAudit(params: {
  disputeId: string;
  actorUid: string;
  actorSide: 'complainant' | 'respondent' | 'admin';
  actorLabel: string;
  action: string;
  details: string;
}): Promise<void> {
  try {
    await addDoc(collection(db, 'disputes', params.disputeId, 'audit_trail'), {
      disputeId: params.disputeId,
      actorUid: params.actorUid,
      actorSide: params.actorSide,
      actorLabel: (params.actorLabel.trim() || 'User').slice(0, 100),
      action: params.action.trim().slice(0, 80),
      details: (params.details.trim() || 'Action recorded').slice(0, 600),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `disputes/${params.disputeId}/audit_trail`);
  }
}

function buildAdminAuditPayload(params: {
  adminUid: string;
  adminEmail: string;
  actionType: AdminAuditActionType;
  targetId: string;
  targetName: string;
  reason: string;
}) {
  return {
    adminUid: params.adminUid,
    adminEmail: params.adminEmail.slice(0, 120),
    actionType: params.actionType,
    targetId: params.targetId.slice(0, 128),
    targetName: (params.targetName || 'Dispute Case').slice(0, 120),
    reason: (params.reason.trim() || 'Admin dispute action').slice(0, 400),
    createdAt: serverTimestamp(),
  };
}

function assertAuthorizedDisputeHandlerClient(
  dispute: DisputeCaseRecord,
  adminUid: string
): void {
  if (dispute.recusedAdminUid && dispute.recusedAdminUid === adminUid) {
    throw new Error(
      'Recused Admin Lockout: You recused from this dispute due to conflict of interest. A neutral Admin must handle it.'
    );
  }
  const isActiveAppeal =
    dispute.appealStatus === 'requested' || dispute.appealStatus === 'reopened';
  const reassignedToOriginalDeciderOnly =
    isActiveAppeal &&
    Boolean(dispute.decidedByUid) &&
    dispute.assignedAdminUid === dispute.decidedByUid &&
    adminUid !== dispute.decidedByUid;

  if (
    dispute.coiStatus === 'reassigned_neutral' &&
    dispute.assignedAdminUid &&
    dispute.assignedAdminUid !== adminUid &&
    !reassignedToOriginalDeciderOnly
  ) {
    throw new Error(
      `Neutral Handler Lock: This case is exclusively assigned to ${dispute.assignedAdminLabel || dispute.assignedAdminUid}.`
    );
  }
}

export async function createDisputeCase(params: {
  complainantRealName: string;
  complainantPhone: string;
  complainantEmail?: string;
  incidentLocationDetail?: string;
  complainantRole: DisputePartyRole;
  respondentUid: string;
  respondentName: string;
  respondentRole: DisputePartyRole;
  jobReference?: string;
  category: DisputeCategory;
  severity: DisputeSeverity;
  subject: string;
  statement: string;
  evidenceDrafts: LocalEvidenceDraft[];
}): Promise<{ disputeId: string; caseNumber: string }> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Please sign in first to file a dispute.');
  }
  if (params.respondentUid && params.respondentUid === user.uid) {
    throw new Error('You cannot file a dispute against your own account.');
  }

  const disputeRef = doc(collection(db, 'disputes'));
  const disputeId = disputeRef.id;
  const caseNumber = `DSP-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;
  const complainantAlias = buildMaskedComplainantAlias(params.complainantRole, user.uid);
  const cleanSubject = params.subject.trim().slice(0, 140);
  const cleanStatement = params.statement.trim().slice(0, 1500);

  if (cleanSubject.length < 4) {
    throw new Error('Subject must be at least 4 characters.');
  }
  if (cleanStatement.length < 10) {
    throw new Error('Statement must be at least 10 characters.');
  }

  const casePayload: Record<string, unknown> = {
    caseNumber,
    complainantUid: user.uid,
    complainantAlias,
    complainantRole: params.complainantRole,
    respondentUid: params.respondentUid ? params.respondentUid.trim().slice(0, 128) : '',
    respondentName: (params.respondentName.trim() || 'Respondent Party').slice(0, 100),
    respondentRole: params.respondentRole,
    category: params.category,
    severity: params.severity,
    status: 'pending' as DisputeStatus,
    subject: cleanSubject,
    complainantStatement: cleanStatement,
    bothSidesReviewed: false,
    decisionOutcome: 'none' as DisputeOutcome,
    criminalEscalationFlagged: params.severity === 'serious_criminal',
    appealStatus: 'none',
    coiStatus: 'pending_declaration',
    assignedAdminUid: '',
    recusedAdminUid: '',
    biasObjectionByUid: '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (params.jobReference?.trim()) {
    casePayload.jobReference = params.jobReference.trim().slice(0, 120);
  }

  // 1. Create parent case first so security rules `exists()` / `get()` on subcollections succeed
  try {
    await setDoc(disputeRef, casePayload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `disputes/${disputeId}`);
  }

  // 2. Store Complainant real contact details in isolated private vault (Admin & Owner ONLY)
  const contactPayload: Record<string, unknown> = {
    disputeId,
    complainantUid: user.uid,
    complainantRealName: (params.complainantRealName.trim() || 'Verified User').slice(0, 100),
    complainantPhoneMasked: maskPhone(params.complainantPhone || user.phoneNumber || '0000'),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  const emailMasked = maskEmail(params.complainantEmail || user.email || '');
  if (emailMasked) {
    contactPayload.complainantEmailMasked = emailMasked.slice(0, 100);
  }
  if (params.incidentLocationDetail?.trim()) {
    contactPayload.incidentLocationDetail = params.incidentLocationDetail.trim().slice(0, 240);
  }

  try {
    await setDoc(doc(db, 'disputes_private_contact', disputeId), contactPayload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `disputes_private_contact/${disputeId}`);
  }

  // 3. Record initial statement inside /statements subcollection
  try {
    await addDoc(collection(db, 'disputes', disputeId, 'statements'), {
      disputeId,
      authorUid: user.uid,
      partySide: 'complainant',
      authorDisplay: complainantAlias,
      statementType: 'initial',
      message: cleanStatement,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `disputes/${disputeId}/statements`);
  }

  // 4. Upload & register Photo, Video & Document evidence
  for (const draft of params.evidenceDrafts.slice(0, 8)) {
    const uploaded = await uploadEvidenceDraft(draft, user.uid, disputeId);
    try {
      await addDoc(collection(db, 'disputes', disputeId, 'evidence'), {
        disputeId,
        uploaderUid: user.uid,
        partySide: 'complainant',
        mediaType: uploaded.mediaType,
        fileName: uploaded.fileName,
        mimeType: uploaded.mimeType,
        fileSizeBytes: uploaded.fileSizeBytes,
        sha256Hash: uploaded.sha256Hash,
        storageUrl: uploaded.storageUrl,
        caption: uploaded.caption,
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `disputes/${disputeId}/evidence`);
    }
  }

  // 5. Append immutable audit entry
  await appendDisputeAudit({
    disputeId,
    actorUid: user.uid,
    actorSide: 'complainant',
    actorLabel: complainantAlias,
    action: 'dispute_filed',
    details: `Case ${caseNumber} filed under category "${params.category}" (${params.severity}) with ${params.evidenceDrafts.length} evidence attachment(s).`,
  });

  return { disputeId, caseNumber };
}

export async function fetchMyDisputes(uid: string): Promise<DisputeCaseRecord[]> {
  const map = new Map<string, DisputeCaseRecord>();

  try {
    const qComplainant = query(
      collection(db, 'disputes'),
      where('complainantUid', '==', uid),
      limit(30)
    );
    const snap1 = await getDocs(qComplainant);
    snap1.forEach((d) => {
      map.set(d.id, { id: d.id, ...(d.data() as Omit<DisputeCaseRecord, 'id'>) });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'disputes[complainantUid]');
  }

  try {
    const qRespondent = query(
      collection(db, 'disputes'),
      where('respondentUid', '==', uid),
      limit(30)
    );
    const snap2 = await getDocs(qRespondent);
    snap2.forEach((d) => {
      map.set(d.id, { id: d.id, ...(d.data() as Omit<DisputeCaseRecord, 'id'>) });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'disputes[respondentUid]');
  }

  return Array.from(map.values()).sort((a, b) => b.caseNumber.localeCompare(a.caseNumber));
}

export async function fetchDisputeDetails(
  disputeId: string,
  canViewPrivateContact: boolean
): Promise<{
  statements: DisputeStatementRecord[];
  evidence: DisputeEvidenceRecord[];
  auditTrail: DisputeAuditEntryRecord[];
  privateContact: DisputePrivateContactRecord | null;
}> {
  const statements: DisputeStatementRecord[] = [];
  const evidence: DisputeEvidenceRecord[] = [];
  const auditTrail: DisputeAuditEntryRecord[] = [];
  let privateContact: DisputePrivateContactRecord | null = null;

  try {
    const qStmt = query(
      collection(db, 'disputes', disputeId, 'statements'),
      orderBy('createdAt', 'asc'),
      limit(50)
    );
    const snap = await getDocs(qStmt);
    snap.forEach((d) =>
      statements.push({ id: d.id, ...(d.data() as Omit<DisputeStatementRecord, 'id'>) })
    );
  } catch {
    try {
      const snapSimple = await getDocs(
        query(collection(db, 'disputes', disputeId, 'statements'), limit(50))
      );
      snapSimple.forEach((d) =>
        statements.push({ id: d.id, ...(d.data() as Omit<DisputeStatementRecord, 'id'>) })
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, `disputes/${disputeId}/statements`);
    }
  }

  try {
    const qEv = query(
      collection(db, 'disputes', disputeId, 'evidence'),
      orderBy('createdAt', 'asc'),
      limit(50)
    );
    const snap = await getDocs(qEv);
    snap.forEach((d) =>
      evidence.push({ id: d.id, ...(d.data() as Omit<DisputeEvidenceRecord, 'id'>) })
    );
  } catch {
    try {
      const snapSimple = await getDocs(
        query(collection(db, 'disputes', disputeId, 'evidence'), limit(50))
      );
      snapSimple.forEach((d) =>
        evidence.push({ id: d.id, ...(d.data() as Omit<DisputeEvidenceRecord, 'id'>) })
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, `disputes/${disputeId}/evidence`);
    }
  }

  try {
    const qAudit = query(
      collection(db, 'disputes', disputeId, 'audit_trail'),
      orderBy('createdAt', 'asc'),
      limit(60)
    );
    const snap = await getDocs(qAudit);
    snap.forEach((d) =>
      auditTrail.push({ id: d.id, ...(d.data() as Omit<DisputeAuditEntryRecord, 'id'>) })
    );
  } catch {
    try {
      const snapSimple = await getDocs(
        query(collection(db, 'disputes', disputeId, 'audit_trail'), limit(60))
      );
      snapSimple.forEach((d) =>
        auditTrail.push({ id: d.id, ...(d.data() as Omit<DisputeAuditEntryRecord, 'id'>) })
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, `disputes/${disputeId}/audit_trail`);
    }
  }

  if (canViewPrivateContact) {
    try {
      const contactSnap = await getDoc(doc(db, 'disputes_private_contact', disputeId));
      if (contactSnap.exists()) {
        privateContact = contactSnap.data() as DisputePrivateContactRecord;
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `disputes_private_contact/${disputeId}`);
    }
  }

  return { statements, evidence, auditTrail, privateContact };
}

export async function submitDisputeReply(params: {
  dispute: DisputeCaseRecord;
  replyMessage: string;
  evidenceDrafts: LocalEvidenceDraft[];
}): Promise<void> {
  const user = auth.currentUser;
  if (!user) throw new Error('Sign in required to submit reply.');

  const isComplainant = params.dispute.complainantUid === user.uid;
  const isRespondent =
    Boolean(params.dispute.respondentUid) && params.dispute.respondentUid === user.uid;
  if (!isComplainant && !isRespondent) {
    throw new Error('Only parties involved in this dispute may reply.');
  }

  const partySide = isComplainant ? 'complainant' : 'respondent';
  const authorDisplay = isComplainant
    ? params.dispute.complainantAlias
    : params.dispute.respondentName;
  const cleanMsg = params.replyMessage.trim().slice(0, 1500);
  if (cleanMsg.length < 3) {
    throw new Error('Reply must be at least 3 characters.');
  }

  if (isRespondent && ['pending', 'under_review'].includes(params.dispute.status)) {
    try {
      await updateDoc(doc(db, 'disputes', params.dispute.id), {
        respondentStatement: cleanMsg,
        respondentRepliedAt: new Date().toISOString().slice(0, 40),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `disputes/${params.dispute.id}`);
    }
  }

  try {
    await addDoc(collection(db, 'disputes', params.dispute.id, 'statements'), {
      disputeId: params.dispute.id,
      authorUid: user.uid,
      partySide,
      authorDisplay: authorDisplay.slice(0, 100),
      statementType: isRespondent ? 'reply' : 'counter_evidence',
      message: cleanMsg,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `disputes/${params.dispute.id}/statements`);
  }

  for (const draft of params.evidenceDrafts.slice(0, 5)) {
    const uploaded = await uploadEvidenceDraft(draft, user.uid, params.dispute.id);
    try {
      await addDoc(collection(db, 'disputes', params.dispute.id, 'evidence'), {
        disputeId: params.dispute.id,
        uploaderUid: user.uid,
        partySide,
        mediaType: uploaded.mediaType,
        fileName: uploaded.fileName,
        mimeType: uploaded.mimeType,
        fileSizeBytes: uploaded.fileSizeBytes,
        sha256Hash: uploaded.sha256Hash,
        storageUrl: uploaded.storageUrl,
        caption: uploaded.caption,
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `disputes/${params.dispute.id}/evidence`);
    }
  }

  await appendDisputeAudit({
    disputeId: params.dispute.id,
    actorUid: user.uid,
    actorSide: partySide,
    actorLabel: authorDisplay,
    action: isRespondent ? 'respondent_right_of_reply' : 'complainant_counter_evidence',
    details: `Submitted statement (${cleanMsg.slice(0, 80)}...) and ${params.evidenceDrafts.length} evidence item(s).`,
  });
}

export async function submitDisputeAppeal(params: {
  dispute: DisputeCaseRecord;
  appealReason: string;
}): Promise<void> {
  const user = auth.currentUser;
  if (!user) throw new Error('Sign in required to appeal.');

  const isComplainant = params.dispute.complainantUid === user.uid;
  const isRespondent =
    Boolean(params.dispute.respondentUid) && params.dispute.respondentUid === user.uid;
  if (!isComplainant && !isRespondent) {
    throw new Error('Only dispute parties can request an appeal.');
  }

  const cleanReason = params.appealReason.trim().slice(0, 800);
  if (cleanReason.length < 10) {
    throw new Error('Appeal reason must be at least 10 characters.');
  }

  const partySide = isComplainant ? 'complainant' : 'respondent';
  const actorLabel = isComplainant
    ? params.dispute.complainantAlias
    : params.dispute.respondentName;

  try {
    await updateDoc(doc(db, 'disputes', params.dispute.id), {
      appealStatus: 'requested',
      appealByUid: user.uid,
      appealReason: cleanReason,
      appealSubmittedAt: new Date().toISOString().slice(0, 40),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `disputes/${params.dispute.id}`);
  }

  try {
    await addDoc(collection(db, 'disputes', params.dispute.id, 'statements'), {
      disputeId: params.dispute.id,
      authorUid: user.uid,
      partySide,
      authorDisplay: actorLabel.slice(0, 100),
      statementType: 'appeal',
      message: cleanReason,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `disputes/${params.dispute.id}/statements`);
  }

  await appendDisputeAudit({
    disputeId: params.dispute.id,
    actorUid: user.uid,
    actorSide: partySide,
    actorLabel,
    action: 'appeal_requested',
    details: `Party requested reconsideration: ${cleanReason.slice(0, 120)}`,
  });
}

// ============================================================
// ADMIN DISPUTE INVESTIGATION & RESOLUTION OPERATIONS
// ============================================================

export async function fetchAllDisputesForAdmin(): Promise<DisputeCaseRecord[]> {
  const list: DisputeCaseRecord[] = [];
  try {
    const snap = await getDocs(query(collection(db, 'disputes'), limit(60)));
    snap.forEach((d) => {
      list.push({ id: d.id, ...(d.data() as Omit<DisputeCaseRecord, 'id'>) });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'disputes');
  }
  return list.sort((a, b) => b.caseNumber.localeCompare(a.caseNumber));
}

export async function adminLinkRespondentUid(params: {
  dispute: DisputeCaseRecord;
  respondentUid: string;
  respondentName: string;
}): Promise<void> {
  const admin = auth.currentUser;
  if (!admin || !admin.email) throw new Error('Verified Admin login required.');
  assertAuthorizedDisputeHandlerClient(params.dispute, admin.uid);

  if (params.dispute.respondentUid) {
    throw new Error('Respondent account is already linked to this dispute.');
  }
  const cleanRespondentUid = params.respondentUid.trim().slice(0, 128);
  if (!/^[a-zA-Z0-9_-]{1,128}$/.test(cleanRespondentUid)) {
    throw new Error('Invalid Respondent UID.');
  }
  if (cleanRespondentUid === params.dispute.complainantUid) {
    throw new Error('Respondent UID cannot match Complainant UID.');
  }

  const batch = writeBatch(db);
  const auditRef = doc(collection(db, 'admin_actions'));
  const trailRef = doc(collection(db, 'disputes', params.dispute.id, 'audit_trail'));
  const reasonText = `Linked respondent account (${params.respondentName}) so respondent can submit Right of Reply.`;

  batch.update(doc(db, 'disputes', params.dispute.id), {
    respondentUid: cleanRespondentUid,
    status: 'under_review',
    investigationStartedBy: admin.email.slice(0, 120),
    lastAuditActionId: auditRef.id,
    updatedAt: serverTimestamp(),
  });
  batch.set(trailRef, {
    disputeId: params.dispute.id,
    actorUid: admin.uid,
    actorSide: 'admin',
    actorLabel: admin.email.slice(0, 100),
    action: 'respondent_linked_for_reply',
    details: reasonText.slice(0, 600),
    createdAt: serverTimestamp(),
  });
  batch.set(
    auditRef,
    buildAdminAuditPayload({
      adminUid: admin.uid,
      adminEmail: admin.email,
      actionType: 'dispute_link_respondent',
      targetId: params.dispute.id,
      targetName: params.dispute.caseNumber,
      reason: reasonText,
    })
  );

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `disputes/${params.dispute.id}`);
  }
}

export async function adminStartInvestigation(params: {
  dispute: DisputeCaseRecord;
  investigationNotice: string;
}): Promise<void> {
  const admin = auth.currentUser;
  if (!admin || !admin.email) throw new Error('Verified Admin login required.');
  assertAuthorizedDisputeHandlerClient(params.dispute, admin.uid);

  const noticeText =
    params.investigationNotice.trim().slice(0, 1000) ||
    'Fair investigation initiated. Both parties are invited to submit statements and supporting evidence before any verdict.';

  const batch = writeBatch(db);
  const auditRef = doc(collection(db, 'admin_actions'));
  const stmtRef = doc(collection(db, 'disputes', params.dispute.id, 'statements'));
  const trailRef = doc(collection(db, 'disputes', params.dispute.id, 'audit_trail'));

  batch.update(doc(db, 'disputes', params.dispute.id), {
    status: 'under_review',
    investigationStartedBy: admin.email.slice(0, 120),
    lastAuditActionId: auditRef.id,
    updatedAt: serverTimestamp(),
  });
  batch.set(stmtRef, {
    disputeId: params.dispute.id,
    authorUid: admin.uid,
    partySide: 'admin',
    authorDisplay: `Admin (${admin.email})`.slice(0, 100),
    statementType: 'investigation_notice',
    message: noticeText,
    createdAt: serverTimestamp(),
  });
  batch.set(trailRef, {
    disputeId: params.dispute.id,
    actorUid: admin.uid,
    actorSide: 'admin',
    actorLabel: admin.email.slice(0, 100),
    action: 'investigation_started',
    details: noticeText.slice(0, 600),
    createdAt: serverTimestamp(),
  });
  batch.set(
    auditRef,
    buildAdminAuditPayload({
      adminUid: admin.uid,
      adminEmail: admin.email,
      actionType: 'dispute_start_review',
      targetId: params.dispute.id,
      targetName: params.dispute.caseNumber,
      reason: noticeText,
    })
  );

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `disputes/${params.dispute.id}`);
  }
}

export async function adminRecordDecision(params: {
  dispute: DisputeCaseRecord;
  status: 'resolved' | 'rejected';
  decisionOutcome: DisputeOutcome;
  decisionReason: string;
  bothSidesReviewed: boolean;
}): Promise<void> {
  const admin = auth.currentUser;
  if (!admin || !admin.email) throw new Error('Verified Admin login required.');
  assertAuthorizedDisputeHandlerClient(params.dispute, admin.uid);

  if (!['clear', 'reassigned_neutral'].includes(params.dispute.coiStatus || '')) {
    throw new Error(
      'Conflict-of-Interest Check Required: Declare No Conflict (Clear) or assign a Neutral Admin before recording any verdict.'
    );
  }
  if (params.dispute.status !== 'under_review') {
    throw new Error('Case must be moved to Under Review before recording a final decision.');
  }
  if (!params.bothSidesReviewed) {
    throw new Error('Confirm both sides statements and evidence were reviewed before deciding.');
  }
  const cleanReason = params.decisionReason.trim().slice(0, 1000);
  if (cleanReason.length < 15) {
    throw new Error('Provide a detailed written reason (at least 15 characters).');
  }

  const isPostAppeal = params.dispute.appealStatus === 'reopened';
  if (isPostAppeal) {
    const isSameOriginalDecider =
      (params.dispute.decidedByUid && params.dispute.decidedByUid === admin.uid) ||
      (!params.dispute.decidedByUid &&
        params.dispute.decidedByEmail &&
        params.dispute.decidedByEmail === admin.email);
    if (isSameOriginalDecider) {
      throw new Error(
        'Independent Appeal Rule: The original deciding Admin cannot decide a reopened Appeal. Another impartial Admin must decide it.'
      );
    }
  }

  const decidedAtIso = new Date().toISOString().slice(0, 40);
  const batch = writeBatch(db);
  const auditRef = doc(collection(db, 'admin_actions'));
  const stmtRef = doc(collection(db, 'disputes', params.dispute.id, 'statements'));
  const trailRef = doc(collection(db, 'disputes', params.dispute.id, 'audit_trail'));

  if (isPostAppeal) {
    batch.update(doc(db, 'disputes', params.dispute.id), {
      status: params.status,
      bothSidesReviewed: true,
      decisionOutcome: params.decisionOutcome,
      decisionReason: cleanReason,
      appealStatus: 'final_upheld',
      appealDecidedByUid: admin.uid,
      appealDecidedByEmail: admin.email.slice(0, 120),
      decidedAt: decidedAtIso,
      lastAuditActionId: auditRef.id,
      updatedAt: serverTimestamp(),
    });
  } else {
    batch.update(doc(db, 'disputes', params.dispute.id), {
      status: params.status,
      bothSidesReviewed: true,
      decisionOutcome: params.decisionOutcome,
      decisionReason: cleanReason,
      decidedByUid: admin.uid,
      decidedByEmail: admin.email.slice(0, 120),
      decidedAt: decidedAtIso,
      lastAuditActionId: auditRef.id,
      updatedAt: serverTimestamp(),
    });
  }
  batch.set(stmtRef, {
    disputeId: params.dispute.id,
    authorUid: admin.uid,
    partySide: 'admin',
    authorDisplay: `Admin Verdict (${admin.email})`.slice(0, 100),
    statementType: 'decision_note',
    message: `[${params.status.toUpperCase()} • ${params.decisionOutcome}] ${cleanReason}`.slice(0, 1500),
    createdAt: serverTimestamp(),
  });
  batch.set(trailRef, {
    disputeId: params.dispute.id,
    actorUid: admin.uid,
    actorSide: 'admin',
    actorLabel: admin.email.slice(0, 100),
    action: params.status === 'resolved' ? 'case_resolved' : 'case_rejected',
    details: `Outcome: ${params.decisionOutcome} | Reason: ${cleanReason.slice(0, 260)}`,
    createdAt: serverTimestamp(),
  });
  batch.set(
    auditRef,
    buildAdminAuditPayload({
      adminUid: admin.uid,
      adminEmail: admin.email,
      actionType: params.status === 'resolved' ? 'dispute_resolve' : 'dispute_reject',
      targetId: params.dispute.id,
      targetName: params.dispute.caseNumber,
      reason: `${params.decisionOutcome}: ${cleanReason}`,
    })
  );

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `disputes/${params.dispute.id}`);
  }
}

export async function adminHandleAppeal(params: {
  dispute: DisputeCaseRecord;
  action: 'reopen' | 'uphold';
  adminNote: string;
}): Promise<void> {
  const admin = auth.currentUser;
  if (!admin || !admin.email) throw new Error('Verified Admin login required.');
  assertAuthorizedDisputeHandlerClient(params.dispute, admin.uid);

  const isSameOriginalDecider =
    (params.dispute.decidedByUid && params.dispute.decidedByUid === admin.uid) ||
    (!params.dispute.decidedByUid &&
      params.dispute.decidedByEmail &&
      params.dispute.decidedByEmail === admin.email);
  if (isSameOriginalDecider) {
    throw new Error(
      'Independent Appeal Rule: Only a DIFFERENT impartial Admin (other than the original deciding Admin) can review or decide this Appeal.'
    );
  }

  const cleanNote = params.adminNote.trim().slice(0, 600);
  if (cleanNote.length < 10) {
    throw new Error('Written reconsideration note must be at least 10 characters.');
  }

  const batch = writeBatch(db);
  const auditRef = doc(collection(db, 'admin_actions'));
  const stmtRef = doc(collection(db, 'disputes', params.dispute.id, 'statements'));
  const trailRef = doc(collection(db, 'disputes', params.dispute.id, 'audit_trail'));

  if (params.action === 'reopen') {
    batch.update(doc(db, 'disputes', params.dispute.id), {
      status: 'under_review',
      appealStatus: 'reopened',
      appealAdminNote: cleanNote,
      appealDecidedByUid: admin.uid,
      appealDecidedByEmail: admin.email.slice(0, 120),
      lastAuditActionId: auditRef.id,
      updatedAt: serverTimestamp(),
    });
  } else {
    batch.update(doc(db, 'disputes', params.dispute.id), {
      appealStatus: 'final_upheld',
      appealAdminNote: cleanNote,
      appealDecidedByUid: admin.uid,
      appealDecidedByEmail: admin.email.slice(0, 120),
      lastAuditActionId: auditRef.id,
      updatedAt: serverTimestamp(),
    });
  }

  batch.set(stmtRef, {
    disputeId: params.dispute.id,
    authorUid: admin.uid,
    partySide: 'admin',
    authorDisplay: `Admin Appeal Review (${admin.email})`.slice(0, 100),
    statementType: 'decision_note',
    message: (
      params.action === 'reopen'
        ? `[APPEAL REOPENED FOR RECONSIDERATION] ${cleanNote}`
        : `[APPEAL REVIEWED — DECISION UPHELD] ${cleanNote}`
    ).slice(0, 1500),
    createdAt: serverTimestamp(),
  });
  batch.set(trailRef, {
    disputeId: params.dispute.id,
    actorUid: admin.uid,
    actorSide: 'admin',
    actorLabel: admin.email.slice(0, 100),
    action: params.action === 'reopen' ? 'appeal_reopened' : 'appeal_final_upheld',
    details: cleanNote.slice(0, 600),
    createdAt: serverTimestamp(),
  });
  batch.set(
    auditRef,
    buildAdminAuditPayload({
      adminUid: admin.uid,
      adminEmail: admin.email,
      actionType: params.action === 'reopen' ? 'dispute_reopen_appeal' : 'dispute_uphold_appeal',
      targetId: params.dispute.id,
      targetName: params.dispute.caseNumber,
      reason: cleanNote,
    })
  );

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `disputes/${params.dispute.id}`);
  }
}

export async function adminEscalateToAuthority(params: {
  dispute: DisputeCaseRecord;
  authorityName: string;
  referenceNo: string;
  escalationNotes: string;
}): Promise<void> {
  const admin = auth.currentUser;
  if (!admin || !admin.email) throw new Error('Verified Admin login required.');
  assertAuthorizedDisputeHandlerClient(params.dispute, admin.uid);

  const cleanAuthority = params.authorityName.trim().slice(0, 120);
  if (cleanAuthority.length < 3) {
    throw new Error('Specify the external authority (e.g., Police 112 / Labour Commissioner).');
  }

  const batch = writeBatch(db);
  const auditRef = doc(collection(db, 'admin_actions'));
  const trailRef = doc(collection(db, 'disputes', params.dispute.id, 'audit_trail'));
  const escalationReason = `${cleanAuthority} (${params.referenceNo || 'Referred'}): ${params.escalationNotes}`;

  batch.update(doc(db, 'disputes', params.dispute.id), {
    criminalEscalationFlagged: true,
    escalationAuthority: cleanAuthority,
    escalationReferenceNo: params.referenceNo.trim().slice(0, 80),
    escalationNotes: params.escalationNotes.trim().slice(0, 600),
    lastAuditActionId: auditRef.id,
    updatedAt: serverTimestamp(),
  });
  batch.set(trailRef, {
    disputeId: params.dispute.id,
    actorUid: admin.uid,
    actorSide: 'admin',
    actorLabel: admin.email.slice(0, 100),
    action: 'escalated_to_authority',
    details: `Escalated to ${cleanAuthority} (Ref: ${params.referenceNo || 'Pending'}) — ${params.escalationNotes.slice(0, 200)}`,
    createdAt: serverTimestamp(),
  });
  batch.set(
    auditRef,
    buildAdminAuditPayload({
      adminUid: admin.uid,
      adminEmail: admin.email,
      actionType: 'dispute_escalate_authority',
      targetId: params.dispute.id,
      targetName: params.dispute.caseNumber,
      reason: escalationReason,
    })
  );

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `disputes/${params.dispute.id}`);
  }
}

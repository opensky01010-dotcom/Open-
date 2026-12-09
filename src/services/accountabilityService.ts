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
import {
  auth,
  db,
  handleFirestoreError,
  isAdminFirebaseUser,
  OperationType,
  type FirebaseAuthUser,
} from '../firebase';
import {
  AdminAuditActionRecord,
  AdminAuditActionType,
  AdminCharterRecord,
  AdminDirectoryPublicRecord,
  AdminRecord,
  DisputeCaseRecord,
  IntegrityReportCategory,
  IntegrityReportRecord,
  IntegrityReportStatus,
} from '../types';

export const PRIMARY_CHARTER_DOC_ID = 'primary_v1';

export const DEFAULT_ADMIN_CHARTER: Omit<
  AdminCharterRecord,
  'createdAt' | 'updatedAt' | 'updatedByUid' | 'updatedByEmail'
> & { updatedByUid: string; updatedByEmail: string } = {
  id: PRIMARY_CHARTER_DOC_ID,
  version: '1.0',
  updatedByUid: 'bootstrap_admin',
  updatedByEmail: 'kushkumar001100@gmail.com',
  powersList: [
    'सत्यापित दस्तावेज़, मजदूरी समझौता, चैट और सबूतों (फोटो/वीडियो/PDF) की निष्पक्ष जाँच करना। (Review verified evidence, agreements, and records fairly.)',
    'किसी मामले को प्रारंभिक (Pending) से जाँच में (Under Review) ले जाकर दोनों पक्षों को जवाब व प्रति-सबूत देने का समान अवसर देना। (Place disputes Under Review with Right of Reply for both sides.)',
    'ठोस सबूत व जाँच के बाद लिखित कारण सहित निर्णय (Resolved / Rejected) या अपील पर पुनर्विचार दर्ज करना। (Record reasoned verdicts and handle appeals.)',
    'अवैध रिश्वत, दबाव, धमकी या गंभीर आपराधिक मामले को पुलिस (112), ACB (1064), साइबर क्राइम (1930) या श्रम आयुक्त (14434) को अग्रसारित करना। (Escalate serious offenses to statutory authorities.)',
    'निष्पक्षता हेतु हितों के टकराव (Conflict of Interest) वाले मामलों से स्वयं अलग (Recuse) होना व दूसरे निष्पक्ष Admin को केस सौंपना। (Self-recuse and transfer COI disputes to a neutral Admin.)',
  ],
  prohibitionsList: [
    'बिना सबूत देखे और बिना दूसरे पक्ष की बात सुने किसी भी व्यक्ति को दोषी ठहराना या निर्णय देना पूर्णतः वर्जित है। (Deciding without evidence or hearing both sides is strictly prohibited.)',
    'Admin अपने रिश्तेदार, मित्र, परिचित या निजी हित से जुड़े किसी भी विवाद की जाँच या निर्णय नहीं कर सकता। (Admins are barred from handling disputes involving relatives, friends, or personal interests.)',
    'रिश्वत मांगना, पक्षपात करना, पुरानी दुश्मनी (Personal Vendetta) निकालना या किसी एक पक्ष को अनुचित लाभ देना गंभीर दंडनीय अपराध है। (Bribery, favoritism, and personal vendetta are zero-tolerance violations.)',
    'शिकायतकर्ता या आरोपी को शिकायत वापस लेने (Forced Withdrawal) या बयान बदलने के लिए डराना/दबाव डालना सख्त मना है। (Coercing or forcing withdrawal of any complaint is strictly forbidden.)',
    'शिकायतकर्ता का निजी मोबाइल नंबर, घर का पता या गोपनीय दस्तावेज बिना कानूनी कारण व सहमति के सार्वजनिक करना निषिद्ध है। (Exposing private phone numbers, addresses, or documents is prohibited.)',
  ],
  responsibilitiesList: [
    'हर निर्णय से पहले Conflict-of-Interest (हितों के टकराव) की लिखित घोषणा दर्ज करना। (Record mandatory COI clearance before every investigation/verdict.)',
    'हर निर्णय में स्पष्ट, तथ्यात्मक और कम से कम 15 अक्षरों का लिखित कारण दर्ज करना। (Document detailed written reasoning for every resolution or rejection.)',
    'सभी Admin कार्रवाइयों का अपरिवर्तनीय (Immutable) ऑडिट लॉग सुरक्षित रखना जिसे कोई Admin मिटा न सके। (Maintain an uneditable, non-deletable Audit Trail of all Admin actions.)',
    'पीड़ित पक्ष के अपील (Appeal) अधिकार का सम्मान करना और नए सबूत आने पर मामला पुनः खोलना। (Respect appeal rights and reopen cases upon valid grounds.)',
    'अवैध धमकी, रिश्वत या Admin पक्षपात की शिकायतों को स्वतंत्र गैर-आरोपी समीक्षक व सरकारी हेल्पलाइन तक पहुँचाना। (Route whistleblower integrity complaints away from accused individuals to neutral oversight.)',
  ],
  escalationPolicy:
    'गंभीर हिंसा, बंधुआ मजदूरी, जान से मारने की धमकी, रिश्वतखोरी (ACB Helpline 1064), धोखाधड़ी (Cyber Crime 1930), और वेतन हड़पने के मामलों (Labour Dept 14434 / Samadhan Portal) को तुरंत सक्षम वैधानिक प्राधिकरण को रेफर किया जाएगा। (Serious crimes, coercion, bribery, cyber fraud, and wage theft are escalated immediately to 112 / 1064 / 1930 / 14434.)',
};

export async function verifyAdminAccess(user: FirebaseAuthUser | null): Promise<{
  isAdmin: boolean;
  isLeadAdmin: boolean;
  adminRecord: AdminRecord | null;
}> {
  if (!user || !user.emailVerified) {
    return { isAdmin: false, isLeadAdmin: false, adminRecord: null };
  }

  if (isAdminFirebaseUser(user)) {
    const fallbackRecord: AdminRecord = {
      uid: user.uid,
      email: user.email || '',
      displayName: (user.displayName || 'Lead Admin').slice(0, 100),
      roleTitle: 'Lead Admin',
      active: true,
      powersSummary: 'Platform Justice & Accountability Oversight',
      responsibilitiesSummary: 'Enforce evidence-based verdicts, COI recusal, and anti-corruption.',
    };
    try {
      const adminRef = doc(db, 'admins', user.uid);
      const dirRef = doc(db, 'admin_directory_public', user.uid);
      const [snap, dirSnap] = await Promise.all([getDoc(adminRef), getDoc(dirRef)]);

      if (!snap.exists() || !dirSnap.exists()) {
        const batch = writeBatch(db);
        if (!snap.exists()) {
          batch.set(adminRef, {
            ...fallbackRecord,
            appointedByEmail: fallbackRecord.email.slice(0, 120),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        if (!dirSnap.exists()) {
          batch.set(dirRef, {
            uid: user.uid,
            displayName: snap.exists()
              ? ((snap.data() as AdminRecord).displayName || fallbackRecord.displayName).slice(0, 100)
              : fallbackRecord.displayName,
            roleTitle: snap.exists() ? (snap.data() as AdminRecord).roleTitle || 'Lead Admin' : 'Lead Admin',
            active: true,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        await batch.commit();
      }

      if (snap.exists()) {
        const data = snap.data() as AdminRecord;
        return {
          isAdmin: true,
          isLeadAdmin: true,
          adminRecord: { ...data, uid: user.uid },
        };
      }
    } catch {
      // Bootstrap Lead Admin remains verified even if initial profile sync cannot run
    }
    return { isAdmin: true, isLeadAdmin: true, adminRecord: fallbackRecord };
  }

  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    if (snap.exists()) {
      const data = snap.data() as AdminRecord;
      if (data.active === true) {
        return {
          isAdmin: true,
          isLeadAdmin: data.roleTitle === 'Lead Admin',
          adminRecord: { ...data, uid: user.uid },
        };
      }
    }
  } catch {
    // Non-admin user
  }
  return { isAdmin: false, isLeadAdmin: false, adminRecord: null };
}

async function appendDisputeAccountabilityAudit(params: {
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
      details: (params.details.trim() || 'Accountability event recorded').slice(0, 600),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `disputes/${params.disputeId}/audit_trail`);
  }
}

async function logAdminAuditAction(params: {
  actionType: AdminAuditActionType;
  targetId: string;
  targetName: string;
  reason: string;
}): Promise<void> {
  const admin = auth.currentUser;
  if (!admin || !admin.email) return;

  try {
    await addDoc(collection(db, 'admin_actions'), {
      adminUid: admin.uid,
      adminEmail: admin.email.slice(0, 120),
      actionType: params.actionType,
      targetId: params.targetId.slice(0, 128),
      targetName: (params.targetName || 'Accountability Action').slice(0, 120),
      reason: (params.reason.trim() || 'Accountability update').slice(0, 400),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'admin_actions');
  }
}

// ============================================================
// 1. MULTI-ADMIN / NEUTRAL OMBUDSMAN ROSTER (/admins/{uid})
// ============================================================

export async function fetchActiveAdminsRoster(): Promise<AdminRecord[]> {
  const list: AdminRecord[] = [];
  try {
    const snap = await getDocs(query(collection(db, 'admins'), limit(30)));
    snap.forEach((d) => {
      list.push({ ...(d.data() as AdminRecord), uid: d.id });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'admins');
  }
  return list;
}

export async function fetchPublicAdminDirectory(): Promise<AdminDirectoryPublicRecord[]> {
  const list: AdminDirectoryPublicRecord[] = [];
  try {
    const snap = await getDocs(query(collection(db, 'admin_directory_public'), limit(30)));
    snap.forEach((d) => {
      const data = d.data() as AdminDirectoryPublicRecord;
      if (data.active) {
        list.push({ ...data, uid: d.id });
      }
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'admin_directory_public');
  }
  return list;
}

export async function appointOrUpdateAdmin(params: {
  uid: string;
  email: string;
  displayName: string;
  roleTitle: AdminRecord['roleTitle'];
  active: boolean;
  powersSummary: string;
  responsibilitiesSummary: string;
}): Promise<void> {
  const currentAdmin = auth.currentUser;
  if (!currentAdmin || !currentAdmin.email) throw new Error('Verified Admin login required.');

  const cleanUid = params.uid.trim();
  if (!/^[a-zA-Z0-9_-]{4,128}$/.test(cleanUid)) {
    throw new Error('Provide a valid Firebase User UID (alphanumeric, 4-128 chars).');
  }
  const cleanEmail = params.email.trim().slice(0, 120);
  if (cleanEmail.length < 5 || !cleanEmail.includes('@')) {
    throw new Error('Valid email is required for neutral Admin appointment.');
  }
  const cleanName = params.displayName.trim().slice(0, 100);
  if (cleanName.length < 2) {
    throw new Error('Display name must be at least 2 characters.');
  }

  const adminRef = doc(db, 'admins', cleanUid);
  const dirRef = doc(db, 'admin_directory_public', cleanUid);
  let existsDoc = false;
  let existsDirDoc = false;
  try {
    const [snap, dirSnap] = await Promise.all([getDoc(adminRef), getDoc(dirRef)]);
    existsDoc = snap.exists();
    existsDirDoc = dirSnap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `admins/${cleanUid}`);
  }

  const batch = writeBatch(db);
  const auditRef = doc(collection(db, 'admin_actions'));

  if (existsDoc) {
    batch.update(adminRef, {
      displayName: cleanName,
      roleTitle: params.roleTitle,
      active: params.active,
      powersSummary: (params.powersSummary.trim() || 'Fairness & COI Review').slice(0, 400),
      responsibilitiesSummary: (
        params.responsibilitiesSummary.trim() ||
        'Investigate recused/COI cases neutrally with written justification.'
      ).slice(0, 400),
      appointedByEmail: currentAdmin.email.slice(0, 120),
      updatedAt: serverTimestamp(),
    });
  } else {
    batch.set(adminRef, {
      uid: cleanUid,
      email: cleanEmail,
      displayName: cleanName,
      roleTitle: params.roleTitle,
      active: params.active,
      powersSummary: (params.powersSummary.trim() || 'Fairness & COI Review').slice(0, 400),
      responsibilitiesSummary: (
        params.responsibilitiesSummary.trim() ||
        'Investigate recused/COI cases neutrally with written justification.'
      ).slice(0, 400),
      appointedByEmail: currentAdmin.email.slice(0, 120),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  if (existsDirDoc) {
    batch.update(dirRef, {
      displayName: cleanName,
      roleTitle: params.roleTitle,
      active: params.active,
      updatedAt: serverTimestamp(),
    });
  } else {
    batch.set(dirRef, {
      uid: cleanUid,
      displayName: cleanName,
      roleTitle: params.roleTitle,
      active: params.active,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  batch.set(auditRef, {
    adminUid: currentAdmin.uid,
    adminEmail: currentAdmin.email.slice(0, 120),
    actionType: 'appoint_neutral_admin',
    targetId: cleanUid.slice(0, 128),
    targetName: cleanName.slice(0, 120),
    reason: `${params.active ? 'Active' : 'Inactive'} ${params.roleTitle} (${cleanEmail})`.slice(0, 400),
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, existsDoc ? OperationType.UPDATE : OperationType.CREATE, `admins/${cleanUid}`);
  }
}

// ============================================================
// 2. ADMIN POWERS, LIMITS & RESPONSIBILITIES CHARTER
// ============================================================

export async function fetchPublishedAdminCharter(): Promise<{
  charter: AdminCharterRecord;
  isLivePublished: boolean;
}> {
  try {
    const snap = await getDoc(doc(db, 'admin_charter', PRIMARY_CHARTER_DOC_ID));
    if (snap.exists()) {
      return {
        charter: { id: snap.id, ...(snap.data() as Omit<AdminCharterRecord, 'id'>) },
        isLivePublished: true,
      };
    }
  } catch {
    // Fallback to signed-in/offline default charter if not published yet
  }
  return {
    charter: DEFAULT_ADMIN_CHARTER,
    isLivePublished: false,
  };
}

export async function publishAdminCharter(params: {
  version: string;
  powersList: string[];
  prohibitionsList: string[];
  responsibilitiesList: string[];
  escalationPolicy: string;
}): Promise<void> {
  const admin = auth.currentUser;
  if (!admin || !admin.email) throw new Error('Verified Admin login required.');

  const cleanList = (arr: string[]) =>
    arr
      .map((item) => item.trim())
      .filter((item) => item.length >= 4)
      .slice(0, 15);

  const powersList = cleanList(params.powersList);
  const prohibitionsList = cleanList(params.prohibitionsList);
  const responsibilitiesList = cleanList(params.responsibilitiesList);
  const cleanEscalation = params.escalationPolicy.trim().slice(0, 1000);
  const cleanVersion = (params.version.trim() || '1.1').slice(0, 20);

  if (powersList.length === 0 || prohibitionsList.length === 0 || responsibilitiesList.length === 0) {
    throw new Error('Each Charter section must contain at least 1 rule.');
  }
  if (cleanEscalation.length < 10) {
    throw new Error('Escalation policy must be at least 10 characters.');
  }

  const refDoc = doc(db, 'admin_charter', PRIMARY_CHARTER_DOC_ID);
  let existsDoc = false;
  try {
    const snap = await getDoc(refDoc);
    existsDoc = snap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `admin_charter/${PRIMARY_CHARTER_DOC_ID}`);
  }

  try {
    if (existsDoc) {
      await updateDoc(refDoc, {
        version: cleanVersion,
        updatedByUid: admin.uid,
        updatedByEmail: admin.email.slice(0, 120),
        powersList,
        prohibitionsList,
        responsibilitiesList,
        escalationPolicy: cleanEscalation,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(refDoc, {
        version: cleanVersion,
        updatedByUid: admin.uid,
        updatedByEmail: admin.email.slice(0, 120),
        powersList,
        prohibitionsList,
        responsibilitiesList,
        escalationPolicy: cleanEscalation,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(
      error,
      existsDoc ? OperationType.UPDATE : OperationType.CREATE,
      `admin_charter/${PRIMARY_CHARTER_DOC_ID}`
    );
  }

  await logAdminAuditAction({
    actionType: 'update_admin_charter',
    targetId: PRIMARY_CHARTER_DOC_ID,
    targetName: `Charter v${cleanVersion}`,
    reason: `Published updated Admin Powers, Prohibitions & Accountability Charter v${cleanVersion}`,
  });
}

// ============================================================
// 3. CONFLICT OF INTEREST (COI), SELF-RECUSAL & NEUTRAL REASSIGNMENT
// ============================================================

export async function adminDeclareCoiClear(params: {
  dispute: DisputeCaseRecord;
  note: string;
}): Promise<void> {
  const admin = auth.currentUser;
  if (!admin || !admin.email) throw new Error('Verified Admin login required.');
  if (params.dispute.recusedAdminUid && params.dispute.recusedAdminUid === admin.uid) {
    throw new Error('Recused Admin Lockout: Cannot declare clear after recusal.');
  }
  if (params.dispute.coiStatus === 'recused' || params.dispute.coiStatus === 'reassigned_neutral') {
    throw new Error('Cannot mark clear after recusal or Neutral Admin assignment.');
  }

  const cleanNote = (
    params.note.trim() || 'Confirmed no relative, friend, financial, or personal conflict of interest.'
  ).slice(0, 300);

  const batch = writeBatch(db);
  const auditRef = doc(collection(db, 'admin_actions'));
  const trailRef = doc(collection(db, 'disputes', params.dispute.id, 'audit_trail'));

  batch.update(doc(db, 'disputes', params.dispute.id), {
    coiStatus: 'clear',
    coiDeclaredByUid: admin.uid,
    coiDeclarationNote: cleanNote,
    lastAuditActionId: auditRef.id,
    updatedAt: serverTimestamp(),
  });
  batch.set(trailRef, {
    disputeId: params.dispute.id,
    actorUid: admin.uid,
    actorSide: 'admin',
    actorLabel: admin.email.slice(0, 100),
    action: 'coi_declared_clear',
    details: cleanNote.slice(0, 600),
    createdAt: serverTimestamp(),
  });
  batch.set(auditRef, {
    adminUid: admin.uid,
    adminEmail: admin.email.slice(0, 120),
    actionType: 'dispute_coi_declared',
    targetId: params.dispute.id.slice(0, 128),
    targetName: params.dispute.caseNumber.slice(0, 120),
    reason: cleanNote.slice(0, 400),
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `disputes/${params.dispute.id}`);
  }
}

export async function adminSelfRecuse(params: {
  dispute: DisputeCaseRecord;
  reason: string;
}): Promise<void> {
  const admin = auth.currentUser;
  if (!admin || !admin.email) throw new Error('Verified Admin login required.');

  const cleanReason = params.reason.trim().slice(0, 400);
  if (cleanReason.length < 10) {
    throw new Error('Provide a clear conflict reason (relative/friend/interest, min 10 chars).');
  }

  const batch = writeBatch(db);
  const auditRef = doc(collection(db, 'admin_actions'));
  const trailRef = doc(collection(db, 'disputes', params.dispute.id, 'audit_trail'));

  batch.update(doc(db, 'disputes', params.dispute.id), {
    coiStatus: 'recused',
    recusedAdminUid: admin.uid,
    recusedReason: cleanReason,
    assignedAdminUid: '',
    lastAuditActionId: auditRef.id,
    updatedAt: serverTimestamp(),
  });
  batch.set(trailRef, {
    disputeId: params.dispute.id,
    actorUid: admin.uid,
    actorSide: 'admin',
    actorLabel: admin.email.slice(0, 100),
    action: 'admin_self_recused',
    details: `Admin recused due to Conflict of Interest: ${cleanReason}`.slice(0, 600),
    createdAt: serverTimestamp(),
  });
  batch.set(auditRef, {
    adminUid: admin.uid,
    adminEmail: admin.email.slice(0, 120),
    actionType: 'dispute_recused',
    targetId: params.dispute.id.slice(0, 128),
    targetName: params.dispute.caseNumber.slice(0, 120),
    reason: cleanReason.slice(0, 400),
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `disputes/${params.dispute.id}`);
  }
}

export async function adminReassignNeutralAdmin(params: {
  dispute: DisputeCaseRecord;
  targetAdminUid: string;
  targetAdminLabel: string;
  note: string;
}): Promise<void> {
  const admin = auth.currentUser;
  if (!admin || !admin.email) throw new Error('Verified Admin login required.');

  const targetUid = params.targetAdminUid.trim();
  if (!/^[a-zA-Z0-9_-]{4,128}$/.test(targetUid)) {
    throw new Error('Select a valid Neutral Admin UID.');
  }
  if (params.dispute.recusedAdminUid && targetUid === params.dispute.recusedAdminUid) {
    throw new Error('Cannot reassign a conflicted dispute back to the recused Admin.');
  }
  if (
    params.dispute.appealStatus === 'requested' &&
    params.dispute.decidedByUid &&
    targetUid === params.dispute.decidedByUid
  ) {
    throw new Error('Independent Appeal Rule: Cannot assign an Appeal back to the original deciding Admin.');
  }
  if (targetUid === params.dispute.complainantUid || targetUid === params.dispute.respondentUid) {
    throw new Error('Cannot assign a party involved in the dispute as Neutral Admin.');
  }

  const cleanLabel = (params.targetAdminLabel.trim() || 'Neutral Ombudsman Admin').slice(0, 100);
  const cleanNote = (
    params.note.trim() || `Assigned independent neutral reviewer: ${cleanLabel}`
  ).slice(0, 300);

  const batch = writeBatch(db);
  const auditRef = doc(collection(db, 'admin_actions'));
  const trailRef = doc(collection(db, 'disputes', params.dispute.id, 'audit_trail'));

  batch.update(doc(db, 'disputes', params.dispute.id), {
    coiStatus: 'reassigned_neutral',
    assignedAdminUid: targetUid,
    assignedAdminLabel: cleanLabel,
    coiDeclaredByUid: admin.uid,
    coiDeclarationNote: cleanNote,
    lastAuditActionId: auditRef.id,
    updatedAt: serverTimestamp(),
  });
  batch.set(trailRef, {
    disputeId: params.dispute.id,
    actorUid: admin.uid,
    actorSide: 'admin',
    actorLabel: admin.email.slice(0, 100),
    action: 'reassigned_neutral_admin',
    details: `Case reassigned to Neutral Admin ${cleanLabel} (${targetUid}). Note: ${cleanNote}`.slice(0, 600),
    createdAt: serverTimestamp(),
  });
  batch.set(auditRef, {
    adminUid: admin.uid,
    adminEmail: admin.email.slice(0, 120),
    actionType: 'dispute_reassigned_neutral',
    targetId: params.dispute.id.slice(0, 128),
    targetName: params.dispute.caseNumber.slice(0, 120),
    reason: `Reassigned to ${cleanLabel}: ${cleanNote}`.slice(0, 400),
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `disputes/${params.dispute.id}`);
  }
}

export async function submitPartyBiasObjection(params: {
  dispute: DisputeCaseRecord;
  reason: string;
}): Promise<void> {
  const user = auth.currentUser;
  if (!user) throw new Error('Sign in required to file a Conflict-of-Interest objection.');

  const isComplainant = params.dispute.complainantUid === user.uid;
  const isRespondent =
    Boolean(params.dispute.respondentUid) && params.dispute.respondentUid === user.uid;
  if (!isComplainant && !isRespondent) {
    throw new Error('Only parties in this dispute can raise a Conflict-of-Interest objection.');
  }
  if (params.dispute.biasObjectionByUid) {
    throw new Error('A Conflict-of-Interest objection has already been logged on this case.');
  }

  const cleanReason = params.reason.trim().slice(0, 500);
  if (cleanReason.length < 10) {
    throw new Error('Please explain the suspected conflict or bias (min 10 characters).');
  }

  try {
    await updateDoc(doc(db, 'disputes', params.dispute.id), {
      biasObjectionByUid: user.uid,
      biasObjectionReason: cleanReason,
      coiStatus: 'pending_declaration',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `disputes/${params.dispute.id}`);
  }

  const partySide = isComplainant ? 'complainant' : 'respondent';
  const actorLabel = isComplainant
    ? params.dispute.complainantAlias
    : params.dispute.respondentName;

  await appendDisputeAccountabilityAudit({
    disputeId: params.dispute.id,
    actorUid: user.uid,
    actorSide: partySide,
    actorLabel,
    action: 'bias_objection_filed',
    details: `Party requested Neutral Admin review due to Conflict-of-Interest objection: ${cleanReason}`,
  });
}

// ============================================================
// 4. WHISTLEBLOWER / ANTI-BRIBERY / ANTI-COERCION INTEGRITY REPORTS
// ============================================================

export async function submitIntegrityReport(params: {
  reporterAlias: string;
  reportCategory: IntegrityReportCategory;
  relatedDisputeId?: string;
  accusedRole: IntegrityReportRecord['accusedRole'];
  accusedAdminUid?: string;
  accusedName: string;
  description: string;
  evidenceSummary?: string;
}): Promise<{ reportId: string }> {
  const user = auth.currentUser;
  if (!user) throw new Error('Sign in required to submit a protected integrity report.');

  const cleanAccusedName = params.accusedName.trim().slice(0, 100);
  const cleanDescription = params.description.trim().slice(0, 1500);
  if (cleanAccusedName.length < 2) {
    throw new Error('Enter the name or designation of the person pressuring/demanding bribes.');
  }
  if (cleanDescription.length < 10) {
    throw new Error('Provide detailed facts (at least 10 characters).');
  }

  const payload: Record<string, unknown> = {
    reporterUid: user.uid,
    reporterAlias: (params.reporterAlias.trim() || `Protected User #${user.uid.slice(-4)}`).slice(0, 80),
    reportCategory: params.reportCategory,
    accusedRole: params.accusedRole,
    accusedAdminUid: params.accusedAdminUid ? params.accusedAdminUid.trim().slice(0, 128) : '',
    accusedName: cleanAccusedName,
    description: cleanDescription,
    status: 'submitted' as IntegrityReportStatus,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (params.relatedDisputeId?.trim()) {
    payload.relatedDisputeId = params.relatedDisputeId.trim().slice(0, 128);
  }
  if (params.evidenceSummary?.trim()) {
    payload.evidenceSummary = params.evidenceSummary.trim().slice(0, 400);
  }

  try {
    const docRef = await addDoc(collection(db, 'integrity_reports'), payload);
    return { reportId: docRef.id };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'integrity_reports');
  }
}

export async function fetchMyIntegrityReports(uid: string): Promise<IntegrityReportRecord[]> {
  const list: IntegrityReportRecord[] = [];
  try {
    const q = query(
      collection(db, 'integrity_reports'),
      where('reporterUid', '==', uid),
      limit(30)
    );
    const snap = await getDocs(q);
    snap.forEach((d) => {
      list.push({ id: d.id, ...(d.data() as Omit<IntegrityReportRecord, 'id'>) });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'integrity_reports[reporterUid]');
  }
  return list;
}

export async function fetchNeutralIntegrityReportsForAdmin(
  adminUid: string
): Promise<IntegrityReportRecord[]> {
  const list: IntegrityReportRecord[] = [];
  try {
    // Matches security rule: accusedAdminUid != request.auth.uid
    const q = query(
      collection(db, 'integrity_reports'),
      where('accusedAdminUid', '!=', adminUid),
      limit(40)
    );
    const snap = await getDocs(q);
    snap.forEach((d) => {
      list.push({ id: d.id, ...(d.data() as Omit<IntegrityReportRecord, 'id'>) });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'integrity_reports[neutral_admin]');
  }
  return list;
}

export async function adminUpdateIntegrityReport(params: {
  report: IntegrityReportRecord;
  newStatus: Exclude<IntegrityReportStatus, 'submitted'>;
  resolutionReason?: string;
  externalAuthorityRef?: string;
}): Promise<void> {
  const admin = auth.currentUser;
  if (!admin || !admin.email) throw new Error('Verified Admin login required.');
  if (params.report.accusedAdminUid && params.report.accusedAdminUid === admin.uid) {
    throw new Error('Conflict Lockout: An accused Admin cannot inspect or close this report.');
  }

  const batch = writeBatch(db);
  const auditRef = doc(collection(db, 'admin_actions'));

  const updateFields: Record<string, unknown> = {
    status: params.newStatus,
    neutralReviewerUid: admin.uid,
    neutralReviewerEmail: admin.email.slice(0, 120),
    lastAuditActionId: auditRef.id,
    updatedAt: serverTimestamp(),
  };

  if (params.newStatus === 'under_independent_review') {
    if (params.report.status !== 'submitted') {
      throw new Error('Only newly submitted integrity reports can enter Independent Review.');
    }
  } else {
    if (params.report.status !== 'under_independent_review') {
      throw new Error('Move integrity report to Independent Review before closing or escalating.');
    }
    const cleanReason = (params.resolutionReason || '').trim().slice(0, 800);
    if (cleanReason.length < 15) {
      throw new Error('Written resolution reason must be at least 15 characters.');
    }
    updateFields.resolutionReason = cleanReason;
    if (params.externalAuthorityRef?.trim()) {
      updateFields.externalAuthorityRef = params.externalAuthorityRef.trim().slice(0, 120);
    }
  }

  batch.update(doc(db, 'integrity_reports', params.report.id), updateFields);
  batch.set(auditRef, {
    adminUid: admin.uid,
    adminEmail: admin.email.slice(0, 120),
    actionType:
      params.newStatus === 'under_independent_review'
        ? 'integrity_review_started'
        : 'integrity_action_taken',
    targetId: params.report.id.slice(0, 128),
    targetName: `Integrity (${params.report.reportCategory})`.slice(0, 120),
    reason: (
      params.resolutionReason?.trim() ||
      `Moved integrity report against ${params.report.accusedName} to ${params.newStatus}`
    ).slice(0, 400),
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `integrity_reports/${params.report.id}`);
  }
}

export async function fetchUnifiedAdminAuditLogs(): Promise<AdminAuditActionRecord[]> {
  const list: AdminAuditActionRecord[] = [];
  try {
    const q = query(
      collection(db, 'admin_actions'),
      orderBy('createdAt', 'desc'),
      limit(60)
    );
    const snap = await getDocs(q);
    snap.forEach((d) => {
      list.push({ id: d.id, ...(d.data() as Omit<AdminAuditActionRecord, 'id'>) });
    });
  } catch {
    try {
      const snap = await getDocs(query(collection(db, 'admin_actions'), limit(60)));
      snap.forEach((d) => {
        list.push({ id: d.id, ...(d.data() as Omit<AdminAuditActionRecord, 'id'>) });
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'admin_actions');
    }
  }
  return list;
}

export async function buildAdminBackupSnapshotJson(): Promise<string> {
  const admin = auth.currentUser;
  if (!admin || !admin.emailVerified) {
    throw new Error('Verified Admin login required to export backup snapshot.');
  }

  const [charterRes, roster, reports, logs, disputeSnap] = await Promise.all([
    fetchPublishedAdminCharter(),
    fetchActiveAdminsRoster().catch(() => [] as AdminRecord[]),
    fetchNeutralIntegrityReportsForAdmin(admin.uid).catch(() => [] as IntegrityReportRecord[]),
    fetchUnifiedAdminAuditLogs().catch(() => [] as AdminAuditActionRecord[]),
    getDocs(query(collection(db, 'disputes'), limit(100))),
  ]);

  const disputesSummary: Array<Record<string, unknown>> = [];
  disputeSnap.forEach((d) => {
    const data = d.data() as Record<string, unknown>;
    disputesSummary.push({
      id: d.id,
      caseNumber: data.caseNumber,
      status: data.status,
      coiStatus: data.coiStatus,
      appealStatus: data.appealStatus,
      decisionOutcome: data.decisionOutcome,
      decidedByUid: data.decidedByUid || '',
      appealDecidedByUid: data.appealDecidedByUid || '',
      lastAuditActionId: data.lastAuditActionId || '',
    });
  });

  return JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      exportedByEmail: admin.email,
      charter: charterRes.charter,
      adminsRosterCount: roster.length,
      adminsRoster: roster.map((r) => ({
        uid: r.uid,
        displayName: r.displayName,
        roleTitle: r.roleTitle,
        active: r.active,
      })),
      disputesSummaryCount: disputesSummary.length,
      disputesSummary,
      integrityReportsCount: reports.length,
      integrityReports: reports,
      auditLogsCount: logs.length,
      auditLogs: logs,
      note: 'Read-only PII-free Admin recovery & governance backup snapshot. Configure Firebase Console PITR / Scheduled Exports for full database backup.',
    },
    null,
    2
  );
}

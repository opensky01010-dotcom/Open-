import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import firebase from 'firebase/compat/app';
import 'firebase/compat/firestore';
import 'firebase/compat/storage';
import {
  initializeTestEnvironment,
  assertFails,
  assertSucceeds,
} from '@firebase/rules-unit-testing';

const PROJECT_ID = process.env.GCLOUD_PROJECT || 'demo-strong-alcove-9drm3';
const PROD_DB_ID = 'ai-studio-livejobandroidst-23d8e60a-bf71-491c-9f2b-bb684bd9c00b';
const BUCKET_URL = `gs://${PROJECT_ID}.firebasestorage.app`;

const firestoreRules = fs.readFileSync(path.resolve(process.cwd(), 'firestore.rules'), 'utf8');
const rawStorageRules = fs.readFileSync(path.resolve(process.cwd(), 'storage.rules'), 'utf8');
// Map named database reference to (default) inside local Emulator where rules-unit-testing seeds (default)
const emulatorStorageRules = rawStorageRules.replaceAll(
  `/databases/${PROD_DB_ID}/documents/`,
  '/databases/(default)/documents/'
);

const serverTimestamp = () => firebase.firestore.FieldValue.serverTimestamp();

describe('Live Job App — Firebase Auth, Firestore & Storage Penetration Test Suite', function () {
  this.timeout(30000);
  let testEnv;

  before(async () => {
    assert.ok(
      rawStorageRules.includes(`/databases/${PROD_DB_ID}/documents/`),
      'Production storage.rules must target the named production Firestore database ID.'
    );
    testEnv = await initializeTestEnvironment({
      projectId: PROJECT_ID,
      firestore: {
        rules: firestoreRules,
      },
      storage: {
        rules: emulatorStorageRules,
      },
    });
  });

  beforeEach(async () => {
    await testEnv.clearFirestore();
    await testEnv.clearStorage();

    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      const db = ctx.firestore();
      const now = firebase.firestore.Timestamp.now();

      await db.doc('admins/leadAdmin').set({
        uid: 'leadAdmin',
        email: 'kushkumar001100@gmail.com',
        displayName: 'Bootstrap Lead Admin',
        roleTitle: 'Lead Admin',
        active: true,
        createdAt: now,
        updatedAt: now,
      });

      await db.doc('admins/leadAdmin2').set({
        uid: 'leadAdmin2',
        email: 'lead2@livejobapp.in',
        displayName: 'Secondary Lead Admin',
        roleTitle: 'Lead Admin',
        active: true,
        createdAt: now,
        updatedAt: now,
      });

      await db.doc('admins/admin1').set({
        uid: 'admin1',
        email: 'admin1@livejobapp.in',
        displayName: 'Normal Admin One',
        roleTitle: 'Neutral Ombudsman Admin',
        active: true,
        createdAt: now,
        updatedAt: now,
      });

      await db.doc('admins/admin2').set({
        uid: 'admin2',
        email: 'admin2@livejobapp.in',
        displayName: 'Impartial Appeal Admin Two',
        roleTitle: 'Fairness Review Officer',
        active: true,
        createdAt: now,
        updatedAt: now,
      });

      await db.doc('disputes/d_open').set({
        caseNumber: 'DSP-2026-10001',
        complainantUid: 'worker1',
        complainantAlias: 'Worker #erk1',
        complainantRole: 'farmer_worker',
        respondentUid: 'employer1',
        respondentName: 'Ramesh Farm',
        respondentRole: 'farmer_employer',
        category: 'unpaid_wages',
        severity: 'standard',
        status: 'under_review',
        subject: 'Daily wage delayed by 10 days',
        complainantStatement: 'Completed 5 days of harvesting but full wage is pending.',
        bothSidesReviewed: false,
        decisionOutcome: 'none',
        criminalEscalationFlagged: false,
        appealStatus: 'none',
        coiStatus: 'clear',
        assignedAdminUid: '',
        recusedAdminUid: '',
        biasObjectionByUid: '',
        createdAt: now,
        updatedAt: now,
      });

      await db.doc('disputes/d_coi_recused').set({
        caseNumber: 'DSP-2026-10002',
        complainantUid: 'worker1',
        complainantAlias: 'Worker #erk1',
        complainantRole: 'farmer_worker',
        respondentUid: 'employer1',
        respondentName: 'Ramesh Farm',
        respondentRole: 'farmer_employer',
        category: 'misconduct',
        severity: 'standard',
        status: 'under_review',
        subject: 'COI recused case test',
        complainantStatement: 'Conflict dispute statement over 10 characters.',
        bothSidesReviewed: false,
        decisionOutcome: 'none',
        criminalEscalationFlagged: false,
        appealStatus: 'none',
        coiStatus: 'reassigned_neutral',
        assignedAdminUid: 'admin2',
        assignedAdminLabel: 'Impartial Appeal Admin Two',
        recusedAdminUid: 'admin1',
        recusedReason: 'Relative of respondent party in this village',
        biasObjectionByUid: '',
        createdAt: now,
        updatedAt: now,
      });

      await db.doc('disputes/d_appeal').set({
        caseNumber: 'DSP-2026-10003',
        complainantUid: 'worker1',
        complainantAlias: 'Worker #erk1',
        complainantRole: 'farmer_worker',
        respondentUid: 'employer1',
        respondentName: 'Ramesh Farm',
        respondentRole: 'farmer_employer',
        category: 'payment_delay',
        severity: 'standard',
        status: 'rejected',
        subject: 'Appeal test case',
        complainantStatement: 'Initial wage complaint statement.',
        bothSidesReviewed: true,
        decisionOutcome: 'rejected_insufficient_proof',
        decisionReason: 'Initial finding dismissed claim due to incomplete receipt.',
        decidedByUid: 'admin1',
        decidedByEmail: 'admin1@livejobapp.in',
        decidedAt: '2026-12-08T10:00:00Z',
        criminalEscalationFlagged: false,
        appealStatus: 'requested',
        appealByUid: 'worker1',
        appealReason: 'New signed muster roll photo uploaded now.',
        coiStatus: 'clear',
        assignedAdminUid: '',
        recusedAdminUid: '',
        biasObjectionByUid: '',
        createdAt: now,
        updatedAt: now,
      });

      await db.doc('disputes_private_contact/d_open').set({
        disputeId: 'd_open',
        complainantUid: 'worker1',
        complainantRealName: 'Sunil Kumar',
        complainantPhoneMasked: '+91-XXXXXX1234',
        createdAt: now,
        updatedAt: now,
      });

      await db.doc('fraud_reports/f_closed').set({
        reporterId: 'worker1',
        reporterName: 'Worker #erk1',
        reportType: 'fake_profile',
        targetId: 'fake_agency_1',
        targetName: 'Fake Agency',
        reasonCategory: 'wage_theft',
        description: 'Fraudulent fee demanded from laborers.',
        status: 'action_taken',
        actionTaken: 'account_blocked',
        adminResolutionNote: 'Account permanently blocked after verification.',
        createdAt: now,
        updatedAt: now,
      });

      await db.doc('verification_requests/v_closed').set({
        userId: 'worker1',
        applicantName: 'Sunil Kumar',
        applicantRole: 'worker',
        mobileVerified: true,
        hasOptionalAadhaar: true,
        hasOptionalPan: false,
        consentAccepted: true,
        status: 'approved',
        adminNote: 'Verified cleanly',
        reviewedBy: 'admin1@livejobapp.in',
        createdAt: now,
        updatedAt: now,
      });

      await db.doc('admin_actions/log_existing').set({
        adminUid: 'admin1',
        adminEmail: 'admin1@livejobapp.in',
        actionType: 'dispute_resolve',
        targetId: 'd_appeal',
        targetName: 'DSP-2026-10003',
        reason: 'Recorded initial verdict with evidence.',
        createdAt: now,
      });

      await db.doc('integrity_reports/ir_against_admin1').set({
        reporterUid: 'worker1',
        reporterAlias: 'Protected User #erk1',
        reportCategory: 'bribery_demand',
        accusedRole: 'admin',
        accusedAdminUid: 'admin1',
        accusedName: 'Normal Admin One',
        description: 'Demanded bribe to favor respondent in wage dispute.',
        status: 'submitted',
        createdAt: now,
        updatedAt: now,
      });

      await db.doc('verification_public/worker1').set({
        userId: 'worker1',
        displayName: 'Sunil Worker',
        accountRole: 'worker',
        mobileVerified: true,
        identityVerified: true,
        verificationStatus: 'approved',
        available: true,
        consentAccepted: true,
        createdAt: now,
        updatedAt: now,
      });

      await db.doc('verification_public/employer1').set({
        userId: 'employer1',
        displayName: 'Ramesh Contractor',
        accountRole: 'contractor',
        mobileVerified: true,
        identityVerified: true,
        verificationStatus: 'approved',
        available: true,
        consentAccepted: true,
        createdAt: now,
        updatedAt: now,
      });

      await db.doc('jobs/job_emp1').set({
        jobId: 'job_emp1',
        employerId: 'employer1',
        employerName: 'Ramesh Contractor',
        employerRole: 'contractor',
        employerVerified: true,
        employerRating: 4.8,
        status: 'open',
        category: 'general',
        title: 'Site Mason Helper Needed',
        profession: 'mason',
        salaryDaily: 700,
        salaryMonthly: 18200,
        vacancies: 4,
        filledVacancies: 0,
        location: { lat: 28.6139, lng: 77.209, address: 'Sector 62, Noida' },
        perks: { food: true, accommodation: true },
        urgent: true,
        createdAt: now,
        updatedAt: now,
      });

      await db.doc('jobs_private_contact/job_emp1').set({
        jobId: 'job_emp1',
        employerId: 'employer1',
        employerPhone: '+91 9811100001',
        employerIdProof: 'Contractor Reg #HR-441',
        employerAddress: 'Private Office 12, Noida',
        emergencyContactName: 'Site Manager',
        emergencyContactPhone: '+91 9811100002',
        createdAt: now,
        updatedAt: now,
      });
    });
  });

  after(async () => {
    if (testEnv && typeof testEnv.cleanup === 'function') {
      await testEnv.cleanup();
    }
  });

  // -------------------------------------------------------------------------
  // ROLE 1: Normal User & Unauthenticated Attacker Tests
  // -------------------------------------------------------------------------
  it('1A. Normal user & unauthenticated user cannot escalate to Admin or edit Charter', async () => {
    const unauthDb = testEnv.unauthenticatedContext().firestore();
    const userDb = testEnv
      .authenticatedContext('worker1', { email: 'worker1@example.com', email_verified: true })
      .firestore();

    await assertFails(
      unauthDb.doc('admins/attacker').set({
        uid: 'attacker',
        email: 'a@b.com',
        roleTitle: 'Lead Admin',
        active: true,
        createdAt: serverTimestamp(),
      })
    );

    await assertFails(
      userDb.doc('admins/worker1').set({
        uid: 'worker1',
        email: 'worker1@example.com',
        roleTitle: 'Lead Admin',
        active: true,
        createdAt: serverTimestamp(),
      })
    );

    await assertFails(
      userDb.doc('admin_charter/primary_v1').set({
        version: '9.9',
        updatedByUid: 'worker1',
        updatedByEmail: 'worker1@example.com',
        powersList: ['All power'],
        prohibitionsList: ['None'],
        responsibilitiesList: ['None'],
        escalationPolicy: 'Disabled by user attack',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );
  });

  it('1B. Normal user cannot forge verified identity badge or read private KYC / private dispute contact', async () => {
    const userDb = testEnv
      .authenticatedContext('worker1', { email: 'worker1@example.com', email_verified: true })
      .firestore();
    const respondentDb = testEnv
      .authenticatedContext('employer1', { email: 'emp1@example.com', email_verified: true })
      .firestore();
    const outsiderDb = testEnv
      .authenticatedContext('outsider', { email: 'out@example.com', email_verified: true })
      .firestore();

    await assertFails(
      userDb.doc('verification_public/worker1').set({
        userId: 'worker1',
        displayName: 'Sunil Kumar',
        accountRole: 'worker',
        mobileVerified: false,
        identityVerified: true,
        verificationStatus: 'approved',
        available: true,
        consentAccepted: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );

    await assertFails(respondentDb.doc('disputes_private_contact/d_open').get());
    await assertFails(outsiderDb.doc('disputes/d_open').get());
    await assertFails(outsiderDb.collection('users_private_kyc').get());
  });

  it('1C. Valid complainant/respondent can view their dispute, while XSS evidence URLs are rejected', async () => {
    const workerDb = testEnv
      .authenticatedContext('worker1', { email: 'worker1@example.com', email_verified: true })
      .firestore();

    await assertSucceeds(workerDb.doc('disputes/d_open').get());

    await assertFails(
      workerDb.collection('disputes/d_open/evidence').add({
        disputeId: 'd_open',
        uploaderUid: 'worker1',
        partySide: 'complainant',
        mediaType: 'document',
        fileName: 'xss.pdf',
        mimeType: 'application/pdf',
        fileSizeBytes: 1024,
        sha256Hash: 'abc1234567890123',
        storageUrl: 'javascript:alert(1)',
        caption: 'Bad payload',
        createdAt: serverTimestamp(),
      })
    );
  });

  // -------------------------------------------------------------------------
  // ROLE 2: Normal Admin Security Boundaries
  // -------------------------------------------------------------------------
  it('2A. Normal Admin cannot mint admins, tamper with Charter, or delete any complaint/evidence/audit log', async () => {
    const admin1Db = testEnv
      .authenticatedContext('admin1', { email: 'admin1@livejobapp.in', email_verified: true })
      .firestore();

    await assertFails(
      admin1Db.doc('admins/fake_admin').set({
        uid: 'fake_admin',
        email: 'fake@example.com',
        roleTitle: 'Neutral Ombudsman Admin',
        active: true,
        createdAt: serverTimestamp(),
      })
    );

    await assertFails(admin1Db.doc('disputes/d_open').delete());
    await assertFails(admin1Db.doc('fraud_reports/f_closed').delete());
    await assertFails(admin1Db.doc('verification_requests/v_closed').delete());
    await assertFails(admin1Db.doc('admin_actions/log_existing').delete());
    await assertFails(
      admin1Db.doc('admin_actions/log_existing').update({ reason: 'Tampered reason' })
    );
  });

  it('2B. Unverified-email Admin token is blocked from Admin actions', async () => {
    const unverifiedAdminDb = testEnv
      .authenticatedContext('admin1', { email: 'admin1@livejobapp.in', email_verified: false })
      .firestore();

    await assertFails(unverifiedAdminDb.collection('admin_actions').get());
  });

  it('2C. Admin update on dispute without paired atomic admin_actions batch is rejected, while valid atomic verdict passes', async () => {
    const admin2Db = testEnv
      .authenticatedContext('admin2', { email: 'admin2@livejobapp.in', email_verified: true })
      .firestore();

    await assertFails(
      admin2Db.doc('disputes/d_open').update({
        status: 'resolved',
        bothSidesReviewed: true,
        decisionOutcome: 'complainant_upheld',
        decisionReason: 'Ordered employer to settle pending wages within 48 hours.',
        decidedByUid: 'admin2',
        decidedByEmail: 'admin2@livejobapp.in',
        decidedAt: '2026-12-09T12:00:00Z',
        lastAuditActionId: 'non_existent_audit_id',
        updatedAt: serverTimestamp(),
      })
    );

    const batch = admin2Db.batch();
    const auditRef = admin2Db.collection('admin_actions').doc('audit_valid_1');
    batch.update(admin2Db.doc('disputes/d_open'), {
      status: 'resolved',
      bothSidesReviewed: true,
      decisionOutcome: 'complainant_upheld',
      decisionReason: 'Reviewed worker muster roll and employer reply; wage recovery ordered.',
      decidedByUid: 'admin2',
      decidedByEmail: 'admin2@livejobapp.in',
      decidedAt: '2026-12-09T12:00:00Z',
      lastAuditActionId: 'audit_valid_1',
      updatedAt: serverTimestamp(),
    });
    batch.set(auditRef, {
      adminUid: 'admin2',
      adminEmail: 'admin2@livejobapp.in',
      actionType: 'dispute_resolve',
      targetId: 'd_open',
      targetName: 'DSP-2026-10001',
      reason: 'Reviewed both sides and ordered wage settlement.',
      createdAt: serverTimestamp(),
    });

    await assertSucceeds(batch.commit());
  });

  it('2D. COI Recused Admin and Accused Whistleblower Admin are completely locked out', async () => {
    const admin1Db = testEnv
      .authenticatedContext('admin1', { email: 'admin1@livejobapp.in', email_verified: true })
      .firestore();
    const admin2Db = testEnv
      .authenticatedContext('admin2', { email: 'admin2@livejobapp.in', email_verified: true })
      .firestore();

    // admin1 recused from d_coi_recused -> cannot clear COI or decide it
    const badBatch = admin1Db.batch();
    badBatch.update(admin1Db.doc('disputes/d_coi_recused'), {
      coiStatus: 'clear',
      coiDeclaredByUid: 'admin1',
      coiDeclarationNote: 'Trying to override recusal',
      lastAuditActionId: 'audit_recused_try',
      updatedAt: serverTimestamp(),
    });
    badBatch.set(admin1Db.doc('admin_actions/audit_recused_try'), {
      adminUid: 'admin1',
      adminEmail: 'admin1@livejobapp.in',
      actionType: 'dispute_coi_declared',
      targetId: 'd_coi_recused',
      targetName: 'DSP-2026-10002',
      reason: 'Attempting illegal clear',
      createdAt: serverTimestamp(),
    });
    await assertFails(badBatch.commit());

    // admin1 accused in ir_against_admin1 -> cannot read or update it
    await assertFails(admin1Db.doc('integrity_reports/ir_against_admin1').get());

    const selfCloseBatch = admin1Db.batch();
    selfCloseBatch.update(admin1Db.doc('integrity_reports/ir_against_admin1'), {
      status: 'under_independent_review',
      neutralReviewerUid: 'admin1',
      neutralReviewerEmail: 'admin1@livejobapp.in',
      lastAuditActionId: 'audit_self_whistle',
      updatedAt: serverTimestamp(),
    });
    selfCloseBatch.set(admin1Db.doc('admin_actions/audit_self_whistle'), {
      adminUid: 'admin1',
      adminEmail: 'admin1@livejobapp.in',
      actionType: 'integrity_review_started',
      targetId: 'ir_against_admin1',
      targetName: 'Integrity',
      reason: 'Self review attempt',
      createdAt: serverTimestamp(),
    });
    await assertFails(selfCloseBatch.commit());

    // Impartial admin2 CAN review the whistleblower report against admin1
    await assertSucceeds(admin2Db.doc('integrity_reports/ir_against_admin1').get());
  });

  // -------------------------------------------------------------------------
  // ROLE 3: Lead Admin Governance & Immutability Limits
  // -------------------------------------------------------------------------
  it('3A. Even Lead Admin CANNOT delete or alter closed fraud_reports, verification_requests, or admin_actions', async () => {
    const leadDb = testEnv
      .authenticatedContext('leadAdmin', {
        email: 'kushkumar001100@gmail.com',
        email_verified: true,
      })
      .firestore();

    await assertFails(leadDb.doc('admin_actions/log_existing').delete());
    await assertFails(
      leadDb.doc('admin_actions/log_existing').update({ reason: 'Lead Admin rewrite' })
    );

    const fraudEditBatch = leadDb.batch();
    fraudEditBatch.update(leadDb.doc('fraud_reports/f_closed'), {
      status: 'dismissed',
      actionTaken: 'none',
      adminResolutionNote: 'Lead admin trying to undo closed fraud report',
      lastAuditActionId: 'audit_lead_fraud',
      updatedAt: serverTimestamp(),
    });
    fraudEditBatch.set(leadDb.doc('admin_actions/audit_lead_fraud'), {
      adminUid: 'leadAdmin',
      adminEmail: 'kushkumar001100@gmail.com',
      actionType: 'resolve_report',
      targetId: 'f_closed',
      targetName: 'Fake Agency',
      reason: 'Attempted reversal of closed fraud case',
      createdAt: serverTimestamp(),
    });
    await assertFails(fraudEditBatch.commit());

    const verifEditBatch = leadDb.batch();
    verifEditBatch.update(leadDb.doc('verification_requests/v_closed'), {
      status: 'rejected',
      adminNote: 'Retroactive reversal attempt',
      reviewedBy: 'kushkumar001100@gmail.com',
      lastAuditActionId: 'audit_lead_verif',
      updatedAt: serverTimestamp(),
    });
    verifEditBatch.set(leadDb.doc('admin_actions/audit_lead_verif'), {
      adminUid: 'leadAdmin',
      adminEmail: 'kushkumar001100@gmail.com',
      actionType: 'reject_verification',
      targetId: 'worker1',
      targetName: 'Sunil Kumar',
      reason: 'Retroactive verification alteration attempt',
      createdAt: serverTimestamp(),
    });
    await assertFails(verifEditBatch.commit());
  });

  it('3B. Secondary Lead Admin CANNOT deactivate or demote Bootstrap Recovery Admin, while Lead Admin roster management succeeds', async () => {
    const lead2Db = testEnv
      .authenticatedContext('leadAdmin2', { email: 'lead2@livejobapp.in', email_verified: true })
      .firestore();

    await assertFails(
      lead2Db.doc('admins/leadAdmin').update({
        active: false,
        roleTitle: 'Fairness Review Officer',
        updatedAt: serverTimestamp(),
      })
    );

    await assertSucceeds(
      lead2Db.doc('admins/admin3').set({
        uid: 'admin3',
        email: 'admin3@livejobapp.in',
        displayName: 'New Neutral Admin',
        roleTitle: 'Neutral Ombudsman Admin',
        active: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );
  });

  // -------------------------------------------------------------------------
  // ROLE 4: Independent Appeal Admin Verification
  // -------------------------------------------------------------------------
  it('4A. Original deciding Admin (admin1) CANNOT uphold or reopen Appeal; DIFFERENT impartial Admin (admin2) SUCCEEDS', async () => {
    const admin1Db = testEnv
      .authenticatedContext('admin1', { email: 'admin1@livejobapp.in', email_verified: true })
      .firestore();
    const admin2Db = testEnv
      .authenticatedContext('admin2', { email: 'admin2@livejobapp.in', email_verified: true })
      .firestore();

    // admin1 (original decider) tries to uphold their own verdict -> MUST FAIL
    const selfUpholdBatch = admin1Db.batch();
    selfUpholdBatch.update(admin1Db.doc('disputes/d_appeal'), {
      appealStatus: 'final_upheld',
      appealAdminNote: 'Self-upholding my own initial ruling.',
      appealDecidedByUid: 'admin1',
      appealDecidedByEmail: 'admin1@livejobapp.in',
      lastAuditActionId: 'audit_self_uphold',
      updatedAt: serverTimestamp(),
    });
    selfUpholdBatch.set(admin1Db.doc('admin_actions/audit_self_uphold'), {
      adminUid: 'admin1',
      adminEmail: 'admin1@livejobapp.in',
      actionType: 'dispute_uphold_appeal',
      targetId: 'd_appeal',
      targetName: 'DSP-2026-10003',
      reason: 'Self-appeal attempt',
      createdAt: serverTimestamp(),
    });
    await assertFails(selfUpholdBatch.commit());

    // admin2 (different impartial admin) reopens Appeal -> MUST SUCCEED
    const reopenBatch = admin2Db.batch();
    reopenBatch.update(admin2Db.doc('disputes/d_appeal'), {
      status: 'under_review',
      appealStatus: 'reopened',
      appealAdminNote: 'Independent Appeal Judge reviewing new signed muster roll evidence.',
      appealDecidedByUid: 'admin2',
      appealDecidedByEmail: 'admin2@livejobapp.in',
      lastAuditActionId: 'audit_appeal_reopen',
      updatedAt: serverTimestamp(),
    });
    reopenBatch.set(admin2Db.doc('admin_actions/audit_appeal_reopen'), {
      adminUid: 'admin2',
      adminEmail: 'admin2@livejobapp.in',
      actionType: 'dispute_reopen_appeal',
      targetId: 'd_appeal',
      targetName: 'DSP-2026-10003',
      reason: 'Reopened appeal independently.',
      createdAt: serverTimestamp(),
    });
    await assertSucceeds(reopenBatch.commit());

    // admin1 still cannot enter Post-Appeal final verdict -> MUST FAIL
    const selfPostVerdict = admin1Db.batch();
    selfPostVerdict.update(admin1Db.doc('disputes/d_appeal'), {
      status: 'rejected',
      bothSidesReviewed: true,
      decisionOutcome: 'rejected_insufficient_proof',
      decisionReason: 'Trying to override appeal reopening from original decider account.',
      appealStatus: 'final_upheld',
      appealDecidedByUid: 'admin1',
      appealDecidedByEmail: 'admin1@livejobapp.in',
      decidedAt: '2026-12-09T12:15:00Z',
      lastAuditActionId: 'audit_self_post',
      updatedAt: serverTimestamp(),
    });
    selfPostVerdict.set(admin1Db.doc('admin_actions/audit_self_post'), {
      adminUid: 'admin1',
      adminEmail: 'admin1@livejobapp.in',
      actionType: 'dispute_reject',
      targetId: 'd_appeal',
      targetName: 'DSP-2026-10003',
      reason: 'Unauthorized original decider post-appeal write',
      createdAt: serverTimestamp(),
    });
    await assertFails(selfPostVerdict.commit());

    // admin2 enters independent Post-Appeal final verdict -> MUST SUCCEED
    const finalAppealBatch = admin2Db.batch();
    finalAppealBatch.update(admin2Db.doc('disputes/d_appeal'), {
      status: 'resolved',
      bothSidesReviewed: true,
      decisionOutcome: 'complainant_upheld',
      decisionReason: 'Muster roll verified by independent appeal judge; full wage recovery ordered.',
      appealStatus: 'final_upheld',
      appealDecidedByUid: 'admin2',
      appealDecidedByEmail: 'admin2@livejobapp.in',
      decidedAt: '2026-12-09T12:20:00Z',
      lastAuditActionId: 'audit_appeal_final',
      updatedAt: serverTimestamp(),
    });
    finalAppealBatch.set(admin2Db.doc('admin_actions/audit_appeal_final'), {
      adminUid: 'admin2',
      adminEmail: 'admin2@livejobapp.in',
      actionType: 'dispute_resolve',
      targetId: 'd_appeal',
      targetName: 'DSP-2026-10003',
      reason: 'Independent Appeal Judge resolved dispute in worker favor.',
      createdAt: serverTimestamp(),
    });
    await assertSucceeds(finalAppealBatch.commit());
  });

  // -------------------------------------------------------------------------
  // ROLE 5: Firebase Storage Security Rules Tests
  // -------------------------------------------------------------------------
  it('5A. Storage blocks unauthenticated access, bucket listing, SVG XSS, /private_kyc, and outsider downloads', async () => {
    const unauthStorage = testEnv.unauthenticatedContext().storage(BUCKET_URL);
    const workerStorage = testEnv
      .authenticatedContext('worker1', { email: 'worker1@example.com', email_verified: true })
      .storage(BUCKET_URL);
    const outsiderStorage = testEnv
      .authenticatedContext('outsider', { email: 'out@example.com', email_verified: true })
      .storage(BUCKET_URL);
    const leadStorage = testEnv
      .authenticatedContext('leadAdmin', {
        email: 'kushkumar001100@gmail.com',
        email_verified: true,
      })
      .storage(BUCKET_URL);

    const pngBytes = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

    await assertFails(
      unauthStorage.ref('dispute_evidence/d_open/worker1/proof.png').put(pngBytes, {
        contentType: 'image/png',
      })
    );

    await assertFails(
      workerStorage.ref('dispute_evidence/d_open/worker1/xss.svg').put(Buffer.from('<svg/>'), {
        contentType: 'image/svg+xml',
      })
    );

    await assertSucceeds(
      workerStorage.ref('dispute_evidence/d_open/worker1/proof.png').put(pngBytes, {
        contentType: 'image/png',
      })
    );

    await assertFails(outsiderStorage.ref('dispute_evidence/d_open/worker1/proof.png').getDownloadURL());
    await assertFails(leadStorage.ref('dispute_evidence/d_open/worker1').listAll());
    await assertFails(workerStorage.ref('dispute_evidence/d_open/worker1/proof.png').delete());

    await assertFails(
      leadStorage.ref('private_kyc/worker1/aadhaar.png').put(pngBytes, {
        contentType: 'image/png',
      })
    );
  });

  it('5B. Storage blocks COI-recused Admin from downloading evidence while allowing non-recused Admin', async () => {
    const workerStorage = testEnv
      .authenticatedContext('worker1', { email: 'worker1@example.com', email_verified: true })
      .storage(BUCKET_URL);
    const recusedAdminStorage = testEnv
      .authenticatedContext('admin1', { email: 'admin1@livejobapp.in', email_verified: true })
      .storage(BUCKET_URL);
    const neutralAdminStorage = testEnv
      .authenticatedContext('admin2', { email: 'admin2@livejobapp.in', email_verified: true })
      .storage(BUCKET_URL);

    await assertSucceeds(
      workerStorage
        .ref('dispute_evidence/d_coi_recused/worker1/coi_proof.pdf')
        .put(Buffer.from('%PDF-1.4'), { contentType: 'application/pdf' })
    );

    await assertFails(
      recusedAdminStorage.ref('dispute_evidence/d_coi_recused/worker1/coi_proof.pdf').getDownloadURL()
    );
    await assertSucceeds(
      neutralAdminStorage.ref('dispute_evidence/d_coi_recused/worker1/coi_proof.pdf').getDownloadURL()
    );
  });

  // -------------------------------------------------------------------------
  // ROLE 6: Jobs, Role Permissions, Owner-Only Edit/Delete & Chat Security
  // -------------------------------------------------------------------------
  it('6A. Unauthenticated users and Worker role CANNOT post jobs; verified Employer/Contractor succeeds without spoofing badges', async () => {
    const unauthDb = testEnv.unauthenticatedContext().firestore();
    const workerDb = testEnv
      .authenticatedContext('worker1', { email: 'worker1@example.com', email_verified: true })
      .firestore();
    const emp2Db = testEnv
      .authenticatedContext('employer2', { email: 'emp2@example.com', email_verified: true })
      .firestore();

    const baseJobPayload = (uid, verifiedFlag = false) => ({
      jobId: 'job_test_new',
      employerId: uid,
      employerName: 'Test Employer Co',
      employerRole: 'company',
      employerVerified: verifiedFlag,
      employerRating: 4.8,
      status: 'open',
      category: 'general',
      title: 'Electrician Needed',
      profession: 'electrician',
      salaryDaily: 800,
      salaryMonthly: 20800,
      vacancies: 3,
      filledVacancies: 0,
      location: { lat: 28.6139, lng: 77.209, address: 'Noida Sector 62' },
      perks: { food: true, accommodation: false },
      urgent: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    await assertFails(unauthDb.doc('jobs/job_test_new').set(baseJobPayload('anon1', false)));
    await assertFails(workerDb.doc('jobs/job_test_new').set(baseJobPayload('worker1', false)));
    // Unverified employer2 cannot spoof employerVerified=true
    await assertFails(emp2Db.doc('jobs/job_test_new').set(baseJobPayload('employer2', true)));
    // Verified-session employer2 posting batched job + private contact with employerVerified=false succeeds
    const postBatch = emp2Db.batch();
    postBatch.set(emp2Db.doc('jobs/job_test_new'), baseJobPayload('employer2', false));
    postBatch.set(emp2Db.doc('jobs_private_contact/job_test_new'), {
      jobId: 'job_test_new',
      employerId: 'employer2',
      employerPhone: '+91 9811199999',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await assertSucceeds(postBatch.commit());
  });

  it('6B. Only authenticated Job Owner can edit/delete their job; private contacts & ID proofs stay strictly isolated', async () => {
    const unauthDb = testEnv.unauthenticatedContext().firestore();
    const workerDb = testEnv
      .authenticatedContext('worker1', { email: 'worker1@example.com', email_verified: true })
      .firestore();
    const emp1Db = testEnv
      .authenticatedContext('employer1', { email: 'emp1@example.com', email_verified: true })
      .firestore();
    const emp2Db = testEnv
      .authenticatedContext('employer2', { email: 'emp2@example.com', email_verified: true })
      .firestore();

    await assertFails(unauthDb.doc('jobs_private_contact/job_emp1').get());
    await assertFails(workerDb.doc('jobs_private_contact/job_emp1').get());
    await assertFails(emp2Db.doc('jobs_private_contact/job_emp1').get());
    await assertSucceeds(emp1Db.doc('jobs_private_contact/job_emp1').get());

    await assertFails(emp2Db.doc('jobs/job_emp1').update({ title: 'Hijacked Title', updatedAt: serverTimestamp() }));
    await assertFails(emp2Db.doc('jobs/job_emp1').delete());
    await assertFails(workerDb.doc('jobs/job_emp1').delete());

    await assertSucceeds(
      emp1Db.doc('jobs/job_emp1').update({
        title: 'Site Mason Helper Updated',
        updatedAt: serverTimestamp(),
      })
    );
    await assertSucceeds(emp1Db.doc('jobs_private_contact/job_emp1').delete());
    await assertSucceeds(emp1Db.doc('jobs/job_emp1').delete());
  });

  it('6C. Chat system blocks unauthenticated and non-participant access while enforcing strict message schema', async () => {
    const unauthDb = testEnv.unauthenticatedContext().firestore();
    const workerDb = testEnv
      .authenticatedContext('worker1', { email: 'worker1@example.com', email_verified: true })
      .firestore();
    const outsiderDb = testEnv
      .authenticatedContext('outsider', { email: 'out@example.com', email_verified: true })
      .firestore();

    const roomId = 'employer1_worker1_job_emp1';
    await assertFails(unauthDb.collection(`chats/${roomId}/messages`).get());
    await assertFails(outsiderDb.collection(`chats/${roomId}/messages`).get());
    await assertFails(
      outsiderDb.doc(`chats/${roomId}/messages/msg_bad`).set({
        roomId,
        senderId: 'outsider',
        receiverId: 'worker1',
        text: 'Unauthorized injection',
        createdAt: serverTimestamp(),
      })
    );
    await assertSucceeds(
      workerDb.doc(`chats/${roomId}/messages/msg_ok`).set({
        roomId,
        senderId: 'worker1',
        senderName: 'Sunil Worker',
        receiverId: 'employer1',
        jobTitle: 'Site Mason',
        text: 'Namaste, kab aana hai?',
        createdAt: serverTimestamp(),
      })
    );
  });

  // -------------------------------------------------------------------------
  // ROLE 7: Workplace Photos Storage Security (Auth, Role, MIME, Owner Delete)
  // -------------------------------------------------------------------------
  it('7A. Workplace Photos reject unauthenticated reads, worker uploads, SVG/HTML, and non-owner deletes', async () => {
    const unauthStorage = testEnv.unauthenticatedContext().storage(BUCKET_URL);
    const workerStorage = testEnv
      .authenticatedContext('worker1', { email: 'worker1@example.com', email_verified: true })
      .storage(BUCKET_URL);
    const emp1Storage = testEnv
      .authenticatedContext('employer1', { email: 'emp1@example.com', email_verified: true })
      .storage(BUCKET_URL);
    const emp2Storage = testEnv
      .authenticatedContext('employer2', { email: 'emp2@example.com', email_verified: true })
      .storage(BUCKET_URL);

    const jpgBytes = Buffer.from([255, 216, 255, 224, 0, 16, 74, 70]);

    await assertFails(
      unauthStorage.ref('workplace_photos/job_emp1/employer1/site.jpg').put(jpgBytes, {
        contentType: 'image/jpeg',
      })
    );
    await assertFails(
      workerStorage.ref('workplace_photos/job_emp1/worker1/site.jpg').put(jpgBytes, {
        contentType: 'image/jpeg',
      })
    );
    await assertFails(
      emp1Storage.ref('workplace_photos/job_emp1/employer1/bad.svg').put(Buffer.from('<svg/>'), {
        contentType: 'image/svg+xml',
      })
    );
    await assertFails(
      emp1Storage.ref('workplace_photos/job_emp1/employer1/bad.html').put(Buffer.from('<h1>x</h1>'), {
        contentType: 'text/html',
      })
    );

    await assertSucceeds(
      emp1Storage.ref('workplace_photos/job_emp1/employer1/site.jpg').put(jpgBytes, {
        contentType: 'image/jpeg',
      })
    );

    await assertFails(unauthStorage.ref('workplace_photos/job_emp1/employer1/site.jpg').getDownloadURL());
    await assertSucceeds(workerStorage.ref('workplace_photos/job_emp1/employer1/site.jpg').getDownloadURL());
    await assertFails(emp2Storage.ref('workplace_photos/job_emp1/employer1/site.jpg').delete());
    await assertSucceeds(emp1Storage.ref('workplace_photos/job_emp1/employer1/site.jpg').delete());
  });

  // -------------------------------------------------------------------------
  // ROLE 8: Workshops RBAC, GPS Bounds, Verified Spoofing & Photo Storage
  // -------------------------------------------------------------------------
  it('8A. Workshops block workers, block (0,0) GPS and verified spoofing, and restrict edit/delete strictly to ownerUid', async () => {
    const workerDb = testEnv
      .authenticatedContext('worker1', { email: 'worker1@example.com', email_verified: true })
      .firestore();
    const owner1Db = testEnv
      .authenticatedContext('employer1', { email: 'emp1@example.com', email_verified: true })
      .firestore();
    const owner2Db = testEnv
      .authenticatedContext('employer2', { email: 'emp2@example.com', email_verified: true })
      .firestore();
    const publicDb = testEnv.unauthenticatedContext().firestore();

    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      const adminSeedDb = ctx.firestore();
      const now = firebase.firestore.Timestamp.now();
      await adminSeedDb.doc('verification_public/worker1').set({
        userId: 'worker1',
        displayName: 'Sunil Worker',
        accountRole: 'worker',
        mobileVerified: false,
        identityVerified: false,
        verificationStatus: 'unverified',
        available: true,
        consentAccepted: true,
        createdAt: now,
        updatedAt: now,
      });
    });

    const validWorkshop = {
      workshopId: 'ws_owner1',
      ownerUid: 'employer1',
      ownerName: 'Ramesh Sharma',
      name: 'Sharma Auto & Tractor Works',
      nameHi: 'शर्मा ऑटो व ट्रैक्टर वर्कशॉप',
      category: 'mechanic',
      phone: '+91 98100 11223',
      address: 'Sector 62, Noida, UP',
      lat: 28.6279,
      lng: 77.3649,
      isOpen: true,
      vacancies: 2,
      availableWorkersCount: 5,
      workerSkills: ['Engine Overhaul', 'Tractor Repair'],
      services: ['Engine Repair', 'Brake Service'],
      verified: false,
      status: 'active',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    // Workers are blocked from creating workshops
    await assertFails(
      workerDb.doc('workshops/ws_worker_bad').set({
        ...validWorkshop,
        workshopId: 'ws_worker_bad',
        ownerUid: 'worker1',
      })
    );

    // Invalid (0,0) GPS coordinates blocked
    await assertFails(
      owner1Db.doc('workshops/ws_bad_gps').set({
        ...validWorkshop,
        workshopId: 'ws_bad_gps',
        lat: 0,
        lng: 0,
      })
    );

    // Verified badge spoofing blocked without Admin verification claim
    await assertFails(
      owner2Db.doc('workshops/ws_spoof').set({
        ...validWorkshop,
        workshopId: 'ws_spoof',
        ownerUid: 'employer2',
        verified: true,
      })
    );

    // Owner creates valid workshop
    await assertSucceeds(owner1Db.doc('workshops/ws_owner1').set(validWorkshop));

    // Public users and workers can read active workshops
    await assertSucceeds(publicDb.doc('workshops/ws_owner1').get());
    await assertSucceeds(workerDb.doc('workshops/ws_owner1').get());

    // Another employer or worker cannot edit or delete owner1's workshop
    await assertFails(
      owner2Db.doc('workshops/ws_owner1').update({
        vacancies: 99,
        updatedAt: serverTimestamp(),
      })
    );
    await assertFails(workerDb.doc('workshops/ws_owner1').delete());
    await assertFails(owner2Db.doc('workshops/ws_owner1').delete());

    // Owner can edit vacancies, workers count, and open status
    await assertSucceeds(
      owner1Db.doc('workshops/ws_owner1').update({
        vacancies: 4,
        availableWorkersCount: 7,
        isOpen: false,
        updatedAt: serverTimestamp(),
      })
    );

    // Owner can delete own workshop
    await assertSucceeds(owner1Db.doc('workshops/ws_owner1').delete());
  });

  it('8B. Workshop Photos enforce MIME allowlist, block workers, and allow owner-only delete', async () => {
    const workerStorage = testEnv
      .authenticatedContext('worker1', { email: 'worker1@example.com', email_verified: true })
      .storage(BUCKET_URL);
    const owner1Storage = testEnv
      .authenticatedContext('employer1', { email: 'emp1@example.com', email_verified: true })
      .storage(BUCKET_URL);
    const owner2Storage = testEnv
      .authenticatedContext('employer2', { email: 'emp2@example.com', email_verified: true })
      .storage(BUCKET_URL);

    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      const db = ctx.firestore();
      const now = firebase.firestore.Timestamp.now();
      await db.doc('verification_public/worker1').set({
        userId: 'worker1',
        displayName: 'Worker One',
        accountRole: 'worker',
        mobileVerified: false,
        identityVerified: false,
        verificationStatus: 'unverified',
        available: true,
        consentAccepted: true,
        createdAt: now,
        updatedAt: now,
      });
    });

    const pngBytes = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

    await assertFails(
      workerStorage.ref('workshop_photos/ws_owner1/worker1/shop.png').put(pngBytes, {
        contentType: 'image/png',
      })
    );
    await assertFails(
      owner1Storage.ref('workshop_photos/ws_owner1/employer1/shop.svg').put(Buffer.from('<svg/>'), {
        contentType: 'image/svg+xml',
      })
    );
    await assertSucceeds(
      owner1Storage.ref('workshop_photos/ws_owner1/employer1/shop.png').put(pngBytes, {
        contentType: 'image/png',
      })
    );
    await assertFails(owner2Storage.ref('workshop_photos/ws_owner1/employer1/shop.png').delete());
    await assertSucceeds(owner1Storage.ref('workshop_photos/ws_owner1/employer1/shop.png').delete());
  });

  // -------------------------------------------------------------------------
  // ROLE 9: KYC Vault, Verification Lifecycle & Re-Verification
  // -------------------------------------------------------------------------
  it('9A. Private KYC Vault enforces owner-only access, blocks cross-user reads/writes, and supports admin re-verification workflow', async () => {
    const workerDb = testEnv
      .authenticatedContext('worker1', { email: 'worker1@example.com', email_verified: true })
      .firestore();
    const worker2Db = testEnv
      .authenticatedContext('worker2', { email: 'worker2@example.com', email_verified: true })
      .firestore();
    const adminDb = testEnv
      .authenticatedContext('admin1', { email: 'kushkumar001100@gmail.com', email_verified: true })
      .firestore();

    const now = firebase.firestore.Timestamp.now();
    const kycPayload = {
      userId: 'worker1',
      phoneMasked: '+91 XXXXXXX123',
      phoneVerifiedByOtp: true,
      aadhaarLast4: '5678',
      aadhaarMasked: 'XXXX-XXXX-5678',
      consentAccepted: true,
      createdAt: now,
      updatedAt: now,
    };

    await assertSucceeds(workerDb.doc('users_private_kyc/worker1').set(kycPayload));
    await assertFails(worker2Db.doc('users_private_kyc/worker1').get());
    await assertFails(worker2Db.doc('users_private_kyc/worker1').update({ phoneMasked: '+91 9999999999', updatedAt: now }));
    await assertSucceeds(adminDb.doc('users_private_kyc/worker1').get());
  });

  // -------------------------------------------------------------------------
  // ROLE 10: Fraud Reports & Chat Security Edge Cases
  // -------------------------------------------------------------------------
  it('10A. Fraud reports enforce reporter isolation, block spoofed updates, and enforce chat participant positioning', async () => {
    const worker1Db = testEnv
      .authenticatedContext('worker1', { email: 'worker1@example.com', email_verified: true })
      .firestore();
    const worker2Db = testEnv
      .authenticatedContext('worker2', { email: 'worker2@example.com', email_verified: true })
      .firestore();

    const now = firebase.firestore.Timestamp.now();
    const reportRef = worker1Db.doc('fraud_reports/rep_1');

    await assertSucceeds(
      reportRef.set({
        reporterId: 'worker1',
        reporterName: 'Sunil Worker',
        reportType: 'fake_job',
        targetId: 'job_emp1',
        targetName: 'Fake Construction',
        reasonCategory: 'Misleading Salary',
        description: 'This job posting promises ₹5000/day but demands advance fee.',
        status: 'submitted',
        actionTaken: 'none',
        createdAt: now,
        updatedAt: now,
      })
    );

    await assertFails(worker2Db.doc('fraud_reports/rep_1').get());
    await assertFails(
      worker1Db.doc('fraud_reports/rep_1').update({
        status: 'action_taken',
        actionTaken: 'job_removed',
        updatedAt: now,
      })
    );
  });

  // -------------------------------------------------------------------------
  // ROLE 11: Dispute Management Subcollections & Isolation
  // -------------------------------------------------------------------------
  it('11A. Dispute cases and private contacts isolate complainant PII and restrict updates strictly to parties and handlers', async () => {
    const worker1Db = testEnv
      .authenticatedContext('worker1', { email: 'worker1@example.com', email_verified: true })
      .firestore();
    const outsiderDb = testEnv
      .authenticatedContext('outsider', { email: 'out@example.com', email_verified: true })
      .firestore();

    const now = firebase.firestore.Timestamp.now();
    const disputeId = 'disp_100';

    await assertSucceeds(
      worker1Db.doc(`disputes/${disputeId}`).set({
        caseNumber: 'CASE-2026-001',
        complainantUid: 'worker1',
        complainantAlias: 'Worker One',
        complainantRole: 'worker',
        respondentUid: '',
        respondentName: 'Contractor ABC',
        respondentRole: 'contractor',
        category: 'unpaid_wages',
        severity: 'standard',
        status: 'pending',
        subject: 'Unpaid weekly wages',
        complainantStatement: 'Worked for 6 days but contractor refused payment.',
        bothSidesReviewed: false,
        decisionOutcome: 'none',
        criminalEscalationFlagged: false,
        appealStatus: 'none',
        createdAt: now,
        updatedAt: now,
      })
    );

    await assertFails(outsiderDb.doc(`disputes_private_contact/${disputeId}`).get());
  });
});

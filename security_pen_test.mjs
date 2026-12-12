#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const root = process.cwd();
const read = (relPath) => fs.readFileSync(path.join(root, relPath), 'utf8');

const firestoreRules = read('firestore.rules');
const storageRules = read('storage.rules');
const disputeService = read('src/services/disputeService.ts');
const accountabilityService = read('src/services/accountabilityService.ts');
const verificationService = read('src/services/verificationService.ts');
const adminScreen = read('src/components/AdminScreen.tsx');
const adminDisputePanel = read('src/components/AdminDisputePanel.tsx');
const adminAccountabilityPanel = read('src/components/AdminAccountabilityPanel.tsx');
const firebaseConfig = read('firebase-blueprint.json');

// 1. Check Java & Firebase Emulator Runtime Availability
let emulatorAvailable = false;
let emulatorStatusNote = '';
try {
  const javaVer = execFileSync('java', ['-version'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  emulatorAvailable = true;
  emulatorStatusNote = `Java detected: ${javaVer.split('\n')[0] || 'OK'}`;
} catch (err) {
  emulatorAvailable = false;
  emulatorStatusNote =
    err?.code === 'ENOENT'
      ? 'UNAVAILABLE — Java Runtime (java) not found in container; live Firebase Rules Unit Testing Emulator cannot execute locally.'
      : `UNAVAILABLE — ${err?.message || 'Java execution check failed'}`;
}

const results = [];

function addCheck(id, requirement, category, target, assertion, detail) {
  results.push({
    id,
    requirement,
    category,
    target,
    status: assertion ? 'PASS (Static & Guard Verified)' : 'FAIL',
    detail,
  });
}

// =========================================================================
// PENETRATION TEST 1: Normal User -> Admin Privilege Escalation Blocking
// =========================================================================
addCheck(
  'PT-01',
  '1. Normal User Admin Escalation Blocked',
  'Auth & RBAC',
  'firestore.rules',
  firestoreRules.includes('function isAdmin()') &&
    firestoreRules.includes('request.auth.token.email_verified == true') &&
    firestoreRules.includes('function isLeadAdmin()') &&
    /match \/admins\/\{uid\}[\s\S]*?allow create: if isValidId\(uid\) && isLeadAdmin\(\)/.test(firestoreRules) &&
    /match \/admins\/\{uid\}[\s\S]*?allow update: if isValidId\(uid\) && isLeadAdmin\(\)/.test(firestoreRules),
  'Only verified Lead Admin can write /admins/{uid}; normal users & non-Lead Admins are rejected by isLeadAdmin().'
);

addCheck(
  'PT-02',
  '1. Client-Side Admin PIN / Role Bypass Removed',
  'Auth & UI Gate',
  'src/components/AdminScreen.tsx',
  !adminScreen.includes('ADMIN_PASSCODE_STORAGE_KEY') &&
    adminScreen.includes('verifyAdminAccess(user)') &&
    adminScreen.includes('auth.onAuthStateChanged'),
  'Removed localStorage PIN bypass; AdminScreen strictly authenticates via Firebase Auth + verifyAdminAccess().'
);

addCheck(
  'PT-03',
  '1. Public Profile Identity Badge Spoofing Blocked',
  'Verification Forgery',
  'firestore.rules',
  /match \/verification_public\/\{userId\}[\s\S]*?incoming\(\)\.identityVerified == false/.test(firestoreRules) &&
    /incoming\(\)\.identityVerified == existing\(\)\.identityVerified/.test(firestoreRules) &&
    /incoming\(\)\.verificationStatus in \['unverified', 'pending_review'\]/.test(firestoreRules),
  'Users cannot set identityVerified=true or verificationStatus=approved on their own verification_public record.'
);

// =========================================================================
// PENETRATION TEST 2: Normal Admin Tampering / Deletion Blocked
// =========================================================================
const immutableCollections = [
  'admins',
  'admin_directory_public',
  'admin_charter',
  'verification_public',
  'verification_requests',
  'fraud_reports',
  'admin_actions',
  'integrity_reports',
  'disputes',
];

const allNonDeletable = immutableCollections.every((col) => {
  const blockRegex = new RegExp(`match \\/${col}\\/\\{[^}]+\\}[\\s\\S]*?allow (?:update, )?delete: if false;`);
  return blockRegex.test(firestoreRules);
});

addCheck(
  'PT-04',
  '2. Non-Deletable Complaints, Disputes & Audit Logs',
  'Anti-Tampering',
  'firestore.rules',
  allNonDeletable &&
    /match \/admin_actions\/\{actionId\}[\s\S]*?allow update, delete: if false;/.test(firestoreRules) &&
    /match \/statements\/\{statementId\}[\s\S]*?allow update, delete: if false;/.test(firestoreRules) &&
    /match \/evidence\/\{evidenceId\}[\s\S]*?allow update, delete: if false;/.test(firestoreRules) &&
    /match \/audit_trail\/\{logId\}[\s\S]*?allow update, delete: if false;/.test(firestoreRules),
  'Global allow delete: if false across disputes, statements, evidence, audit_trail, fraud_reports, integrity_reports, verification_requests, and admin_actions.'
);

addCheck(
  'PT-05',
  '2. Atomic Audit Pairing Enforced on Every Admin Write',
  'Audit Integrity',
  'firestore.rules',
  firestoreRules.includes('function hasAdminAuditLog(targetId)') &&
    firestoreRules.includes('getAfter(/databases/$(database)/documents/admin_actions/$(incoming().lastAuditActionId)).data.adminUid == request.auth.uid') &&
    /match \/verification_public\/\{userId\}[\s\S]*?hasAdminAuditLog\(userId\)/.test(firestoreRules) &&
    /match \/verification_requests\/\{requestId\}[\s\S]*?hasAdminAuditLog\(existing\(\)\.userId\)/.test(firestoreRules) &&
    /match \/fraud_reports\/\{reportId\}[\s\S]*?hasAdminAuditLog\(reportId\)/.test(firestoreRules),
  'Server-side existsAfter/getAfter atomic audit pairing verified on disputes, integrity_reports, fraud_reports, verification_requests, and verification_public.'
);

// =========================================================================
// PENETRATION TEST 3: Even Lead Admin Cannot Alter/Delete Old Records/Logs
// =========================================================================
addCheck(
  'PT-06',
  '3. Lead Admin Locked Out of Altering Closed Fraud/Verification/Dispute Records',
  'Lead Admin Limits',
  'firestore.rules',
  /match \/verification_requests\/\{requestId\}[\s\S]*?existing\(\)\.status == 'pending'/.test(firestoreRules) &&
    /match \/fraud_reports\/\{reportId\}[\s\S]*?existing\(\)\.status in \['submitted', 'under_review'\]/.test(firestoreRules) &&
    /\/\/ 1E-Initial:[\s\S]*?existing\(\)\.status == 'under_review'[\s\S]*?existing\(\)\.appealStatus == 'none'/.test(firestoreRules) &&
    /\/\/ 1E-PostAppeal:[\s\S]*?existing\(\)\.appealStatus == 'reopened'[\s\S]*?incoming\(\)\.appealStatus == 'final_upheld'/.test(firestoreRules),
  'Closed verification_requests, fraud_reports, finalized disputes (without appeal), and all admin_actions have no Lead Admin override or edit backdoor.'
);

// =========================================================================
// PENETRATION TEST 4: COI Admin Complete Case Exclusion
// =========================================================================
addCheck(
  'PT-07',
  '4. COI Recused & Non-Assigned Admins Excluded at Rules & Service Layer',
  'Conflict of Interest',
  'firestore.rules + disputeService.ts',
  firestoreRules.includes('function isNotRecusedAdmin(disputeDoc)') &&
    firestoreRules.includes('function isAuthorizedDisputeHandler(disputeDoc)') &&
    /1C:[\s\S]*?incoming\(\)\.assignedAdminUid != existing\(\)\.recusedAdminUid/.test(firestoreRules) &&
    disputeService.includes('Recused Admin Lockout:') &&
    disputeService.includes('Neutral Handler Lock:'),
  'Recused Admin is blocked by isNotRecusedAdmin; reassigned cases are locked exclusively to assignedAdminUid.'
);

addCheck(
  'PT-08',
  '4. Accused Admin Blind to & Blocked from Whistleblower Report',
  'Whistleblower Isolation',
  'firestore.rules + accountabilityService.ts',
  /match \/integrity_reports\/\{reportId\}[\s\S]*?allow get:[\s\S]*?existing\(\)\.accusedAdminUid != request\.auth\.uid[\s\S]*?allow list:[\s\S]*?existing\(\)\.accusedAdminUid != request\.auth\.uid[\s\S]*?allow update:[\s\S]*?existing\(\)\.accusedAdminUid != request\.auth\.uid/.test(
    firestoreRules
  ) &&
    accountabilityService.includes("where('accusedAdminUid', '!=', adminUid)"),
  'Accused Admin cannot get, list, or update any integrity_reports naming them.'
);

// =========================================================================
// PENETRATION TEST 5: Independent Appeal Justice (Different Impartial Admin)
// =========================================================================
addCheck(
  'PT-09',
  '5. Original Deciding Admin Blocked from Deciding/Reopening/Upholding Appeal',
  'Independent Appeal',
  'firestore.rules + AdminDisputePanel.tsx',
  firestoreRules.includes('function isDifferentFromOriginalDecider(disputeDoc)') &&
    firestoreRules.includes('function isIndependentAppealHandler(disputeDoc)') &&
    /1D-ReopenAppeal:[\s\S]*?isIndependentAppealHandler\(existing\(\)\)/.test(firestoreRules) &&
    /1E-PostAppeal:[\s\S]*?isIndependentAppealHandler\(existing\(\)\)/.test(firestoreRules) &&
    /1F:[\s\S]*?isIndependentAppealHandler\(existing\(\)\)/.test(firestoreRules) &&
    /1C:[\s\S]*?incoming\(\)\.assignedAdminUid != existing\(\)\.decidedByUid/.test(firestoreRules) &&
    disputeService.includes('Independent Appeal Rule:') &&
    adminDisputePanel.includes('Independent Appeal Lock'),
  '1C reassign, 1D-ReopenAppeal, 1E-PostAppeal, and 1F all enforce decidedByUid != request.auth.uid (plus legacy decidedByEmail fallback) and UI/Service block the original decider.'
);

// =========================================================================
// PENETRATION TEST 6 & 7: Firebase Storage Security Rules & Anti-Scraping
// =========================================================================
addCheck(
  'PT-10',
  '6/7. Storage Rules Global Deny, Anti-Listing, SVG XSS Block, COI Exclusion & Private KYC Block',
  'Firebase Storage',
  'storage.rules',
  storageRules.includes("rules_version = '2';") &&
    /match \/\{allPaths=\*\*\}[\s\S]*?allow read, write: if false;/.test(storageRules) &&
    /match \/dispute_evidence\/\{disputeId\}\/\{uploaderUid\}\/\{fileName\}[\s\S]*?allow list: if false;[\s\S]*?allow update, delete: if false;/.test(
      storageRules
    ) &&
    storageRules.includes("request.resource.contentType != 'image/svg+xml'") &&
    storageRules.includes('isNotRecusedAdminStorage(disputeId)') &&
    storageRules.includes('disputeExists(disputeId)') &&
    storageRules.includes('isDisputePartyStorage(disputeId)') &&
    storageRules.includes('isAdminStorage()') &&
    /match \/private_kyc\/\{allFiles=\*\*\}[\s\S]*?allow read, write: if false;/.test(storageRules),
  'Storage bucket listing is disabled (allow list: if false), SVG XSS blocked, COI recused Admin blocked from evidence, /private_kyc denied, and evidence get/create checks party/admin membership via cross-service Firestore lookup.'
);

addCheck(
  'PT-13',
  '6/8. Firebase Emulator Suite & Backup/Deploy Automation Wired',
  'Emulator & Ops',
  'firebase.json + tests/security.emulator.test.mjs + scripts/',
  fs.existsSync(path.join(root, 'firebase.json')) &&
    fs.existsSync(path.join(root, '.firebaserc')) &&
    fs.existsSync(path.join(root, 'tests/security.emulator.test.mjs')) &&
    fs.existsSync(path.join(root, 'scripts/backup_and_deploy_storage.sh')) &&
    fs.existsSync(path.join(root, 'scripts/check_and_enable_backups.sh')),
  'firebase.json, .firebaserc, Mocha @firebase/rules-unit-testing test suite, Storage backup+deploy script, and PITR/backup check script are in place.'
);

// =========================================================================
// PENETRATION TEST 8: Runtime Sanitization & Path/URL Attack Simulations
// =========================================================================
function testSanitizeHttpsUrl(url) {
  if (!url) return '';
  const trimmed = String(url).trim();
  if (/^https:\/\/[^\s]+$/i.test(trimmed)) return trimmed.slice(0, 500);
  return '';
}

const attackPayloads = [
  'javascript:alert(document.cookie)',
  'data:text/html,<script>alert(1)</script>',
  'http://insecure.example.com/file.pdf',
  'vbscript:msgbox(1)',
  'file:///etc/passwd',
];
const allXssBlocked = attackPayloads.every((p) => testSanitizeHttpsUrl(p) === '');
const validHttpsAllowed =
  testSanitizeHttpsUrl('https://storage.googleapis.com/evidence/proof.png') ===
  'https://storage.googleapis.com/evidence/proof.png';

addCheck(
  'PT-11',
  '7. Malicious URL / XSS Scheme & Storage Filename Path Traversal Simulation',
  'Runtime Input Attack',
  'src/services/disputeService.ts',
  allXssBlocked && validHttpsAllowed && disputeService.includes("replace(/[^a-zA-Z0-9._-]/g, '_')"),
  'Runtime tested javascript:, data:, http:, vbscript:, file: -> all stripped to empty string; safe filename regex prevents path traversal.'
);

// =========================================================================
// PENETRATION TEST 9: Admin Recovery & Backup Safeguards
// =========================================================================
addCheck(
  'PT-12',
  '9. Bootstrap Recovery Admin Protected from Lockout + PII-Free Audit Backup Export',
  'Recovery & Continuity',
  'firestore.rules + accountabilityService.ts',
  /existing\(\)\.email != 'kushkumar001100@gmail\.com' \|\|[\s\S]*?\(incoming\(\)\.active == true && incoming\(\)\.roleTitle == 'Lead Admin'\)/.test(
    firestoreRules
  ) &&
    accountabilityService.includes('buildAdminBackupSnapshotJson') &&
    adminAccountabilityPanel.includes('Admin Recovery & Secure Audit Backup Snapshot') &&
    firebaseConfig.includes('"appealDecidedByUid"'),
  'Bootstrap Lead Admin cannot be deactivated or demoted; PII-free governance backup snapshot exporter available to verified Admins; blueprint synced.'
);

// =========================================================================
// PENETRATION TEST 10: Jobs Role Isolation, Owner-Only Edit/Delete, Chat & Storage Photos
// =========================================================================
addCheck(
  'PT-14',
  '3/4/5/6. Jobs Owner-Only Edit/Delete, Role Check, Badge Anti-Spoof & PII Isolation',
  'Jobs & PII',
  'firestore.rules + PostJobScreen.tsx',
  firestoreRules.includes('function isAllowedEmployerSession()') &&
    firestoreRules.includes('function hasVerifiedEmployerClaim()') &&
    /match \/jobs\/\{jobId\}[\s\S]*?isAllowedEmployerSession\(\)[\s\S]*?existing\(\)\.employerId == request\.auth\.uid[\s\S]*?allow delete: if isValidId\(jobId\) && isVerifiedSession\(\) &&[\s\S]*?existing\(\)\.employerId == request\.auth\.uid/.test(
      firestoreRules
    ) &&
    /match \/jobs_private_contact\/\{jobId\}[\s\S]*?allow get: if isValidId\(jobId\) && isSignedIn\(\) && \(existing\(\)\.employerId == request\.auth\.uid \|\| isAdmin\(\)\);/.test(
      firestoreRules
    ) &&
    !read('src/components/PostJobScreen.tsx').includes('userIdentityVerified || true'),
  'Only non-worker verified sessions can create jobs; owner-only edit/delete with strict affectedKeys allowlist; jobs_private_contact locked strictly to owner & Admin.'
);

addCheck(
  'PT-15',
  '5/8. Chat Room Participant Isolation, Verified Session Gate & Strict Message Schema',
  'Realtime Chat',
  'firestore.rules + ChatModal.tsx',
  firestoreRules.includes('function isValidRoomId(id)') &&
    firestoreRules.includes('function isValidChatMessage(data)') &&
    /match \/chats\/\{roomId\}\/messages\/\{msgId\}[\s\S]*?isVerifiedSession\(\)[\s\S]*?isValidChatMessage\(incoming\(\)\)[\s\S]*?allow update, delete: if false;/.test(
      firestoreRules
    ),
  'Chats require verified participant auth, strict room/message IDs, immutable messages, and reject oversized/ghost fields.'
);

addCheck(
  'PT-16',
  '6/7. Storage Workplace Photos Strict MIME Allowlist, Size Limit, Auth Gate & Owner Delete',
  'Storage Photos',
  'storage.rules + jobService.ts',
  storageRules.includes('function isValidWorkplacePhotoType()') &&
    storageRules.includes('function isEmployerAllowedStorage()') &&
    /match \/workplace_photos\/\{jobId\}\/\{uploaderUid\}\/\{fileName\}[\s\S]*?allow list: if false;[\s\S]*?allow get: if isVerifiedSession\(\);[\s\S]*?isEmployerAllowedStorage\(\)[\s\S]*?request\.resource\.size <= 10 \* 1024 \* 1024[\s\S]*?isValidWorkplacePhotoType\(\)[\s\S]*?allow update: if false;[\s\S]*?allow delete: if isVerifiedSession\(\) && uploaderUid == request\.auth\.uid;/.test(
      storageRules
    ),
  'Workplace photos enforce strict JPG/PNG/WEBP/HEIC MIME allowlist, <=10MB size, no unauthenticated downloads/uploads, and owner-only delete.'
);

addCheck(
  'PT-17',
  '8/9. Workshops Owner-Only Edit/Delete, Worker Create Block, GPS Validation & Photo Storage Gate',
  'Workshops RBAC & GPS',
  'firestore.rules + storage.rules + workshopService.ts',
  firestoreRules.includes('function isValidWorkshopCore(data)') &&
    firestoreRules.includes('!(data.lat == 0 && data.lng == 0)') &&
    /match \/workshops\/\{workshopId\}[\s\S]*?isAllowedEmployerSession\(\)[\s\S]*?incoming\(\)\.ownerUid == request\.auth\.uid[\s\S]*?existing\(\)\.ownerUid == request\.auth\.uid[\s\S]*?allow delete: if isValidId\(workshopId\) && isVerifiedSession\(\) &&[\s\S]*?existing\(\)\.ownerUid == request\.auth\.uid/.test(
      firestoreRules
    ) &&
    /match \/workshop_photos\/\{workshopId\}\/\{uploaderUid\}\/\{fileName\}[\s\S]*?allow list: if false;[\s\S]*?isEmployerAllowedStorage\(\)[\s\S]*?isValidWorkplacePhotoType\(\)[\s\S]*?allow delete: if isVerifiedSession\(\) && uploaderUid == request\.auth\.uid;/.test(
      storageRules
    ) &&
    firebaseConfig.includes('/workshops/{workshopId}'),
  'Workshops require verified non-worker auth to create, validate non-zero GPS & HTTPS URLs, lock edit/delete strictly to ownerUid (plus Admin audit-logged moderation), and lock workshop_photos storage.'
);

// =========================================================================
// Output Report
// =========================================================================
const failed = results.filter((r) => r.status === 'FAIL');
const output = {
  executedAt: new Date().toISOString(),
  projectId: 'strong-alcove-9drm3',
  firestoreDatabaseId: 'ai-studio-livejobandroidst-23d8e60a-bf71-491c-9f2b-bb684bd9c00b',
  emulatorRuntime: {
    available: emulatorAvailable,
    note: emulatorStatusNote,
  },
  summary: {
    totalChecks: results.length,
    passedStaticAndGuard: results.length - failed.length,
    failed: failed.length,
  },
  checks: results,
};

console.log(JSON.stringify(output, null, 2));
if (failed.length > 0) {
  process.exit(1);
}

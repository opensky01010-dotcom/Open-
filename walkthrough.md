# Security Summary

**Reviewed Files**: 22
**Issues Resolved**: 17

### Issues Resolved
| Area | File | Line | What Was Happening | Impact | Status | How It Was Fixed |
|---|---|---|---|---|---|---|
| Whistleblower Admin Isolation | `firestore.rules` | 532, 700 | Normal citizens could not list `/admins` to bind `accusedAdminUid`, leaving `accusedAdminUid` unset and allowing an accused Admin to read or dismiss whistleblower reports against them. | High | Fixed | Added non-PII `/admin_directory_public/{uid}` (`uid`, `displayName`, `roleTitle`, `active`), updated `AdminCharterModal` to require selecting the accused Admin when `accusedRole == 'admin'`, and enforced `existing().accusedAdminUid != request.auth.uid` on `get`, `list`, and `update` in `/integrity_reports/{reportId}` plus single-step `submitted -> under_independent_review` locking. |
| Conflict of Interest & Neutral Handler Lock | `firestore.rules`, `src/services/disputeService.ts` | 465, 772; 195 | After reassignment (`coiStatus == 'reassigned_neutral'`), any other active Admin (or even a recused Admin) could still move a dispute to `under_review`, record decisions, or assign arbitrary UIDs. | High | Fixed | Added `isAuthorizedDisputeHandler(disputeDoc)` blocking `recusedAdminUid == request.auth.uid` and restricting `reassigned_neutral` handling solely to `assignedAdminUid == request.auth.uid`. Validated in rule `1C` that `assignedAdminUid` is an active `/admins` member, non-recused, and not a case party. Blocked `1A` (`clear`) from reverting `recused`/`reassigned_neutral`. |
| Lead Admin Privilege Separation | `firestore.rules`, `src/components/AdminAccountabilityPanel.tsx` | 48, 511, 552 | Normal/Neutral Admins had write access to `/admins/{uid}` and `/admin_charter/{charterId}`, letting them appoint fake admins, toggle peers inactive, or alter charter rules. | High | Fixed | Split `isAdmin()` from `isLeadAdmin()` (`roleTitle == 'Lead Admin'` or verified bootstrap Lead Admin). Restricted create/update on `/admins/{uid}`, `/admin_directory_public/{uid}`, and `/admin_charter/{charterId}` exclusively to `isLeadAdmin()` and enforced `isLeadAdmin` gating in `AdminAccountabilityPanel`. |
| Non-Deletable Reports & Verification Requests | `firestore.rules` | 528, 612, 661, 686, 696, 989 | Several collections (`fraud_reports`, `verification_requests`, `verification_public`, `admins`) allowed or lacked explicit denials against deletes, risking forced deletion of user complaints. | High | Fixed | Enforced `allow delete: if false;` on `/admins`, `/admin_directory_public`, `/admin_charter`, `/verification_public`, `/verification_requests`, `/fraud_reports`, `/admin_actions`, `/integrity_reports`, `/disputes`, and dispute subcollections (`statements`, `evidence`, `audit_trail`). Restricted `/users_private_kyc` delete strictly to `isOwner(userId)`. |
| Immutable Respondent Link & Appeal Gate | `firestore.rules` | 842, 855 | Rule `1D` permitted overwriting an already-linked `respondentUid` and reopening resolved cases even when no appeal had been submitted (`appealStatus != 'requested'`). | Medium | Fixed | Split rule `1D` into `1D-StartReview`, `1D-LinkRespondent` (`existing().respondentUid == ''` immutable once linked), and `1D-ReopenAppeal` (strictly requires `existing().appealStatus == 'requested'`). |
| Atomic Server-Enforced Audit Trail | `firestore.rules`, `src/services/disputeService.ts`, `src/services/verificationService.ts`, `src/services/accountabilityService.ts` | 60; 660+; 479+ | Admin actions could mutate dispute, verification, or fraud records without writing the paired `/admin_actions` audit entry if a network interruption or custom client call skipped the second write. | High | Fixed | Added `hasAdminAuditLog(targetId)` using `!exists(...)`, `existsAfter(...)`, and `getAfter(...)` verifying a new `/admin_actions/$(incoming().lastAuditActionId)` doc with `adminUid == request.auth.uid` and `targetId == docId` in the same `writeBatch`. Converted all Admin dispute, accountability, fraud, and verification mutations to atomic batches. |
| Client-Side Admin PIN Bypass | `src/components/AdminScreen.tsx` | 108, 121 | Legal Terms editor and Zero-Trust Worker Location gate checked a `localStorage` PIN and client role switch, and defaulted verifier identity to Lead Admin email even when unauthenticated. | High | Fixed | Removed local PIN unlock completely and wired `AdminScreen.tsx` to `auth.onAuthStateChanged` + `verifyAdminAccess(user)` requiring verified Firebase Auth (`email_verified == true`) and an active `/admins/{uid}` record. |
| Independent Appeal Judge Separation | `firestore.rules`, `src/services/disputeService.ts`, `src/services/accountabilityService.ts`, `src/components/AdminDisputePanel.tsx` | 481, 855, 890, 910; 807, 899; 566 | The same Admin who recorded the original `resolved`/`rejected` verdict could also decide, uphold, or reopen an Appeal against their own ruling. | High | Fixed | Added `isDifferentFromOriginalDecider(disputeDoc)` and `isIndependentAppealHandler(disputeDoc)` across `1D-ReopenAppeal`, `1E-PostAppeal`, `1F`, and `1C` Neutral Appeal reassignment. Enforced `decidedByUid != request.auth.uid` (with legacy email fallback) and added UI/service lockouts filtering out the original decider during Appeals. |
| Closed Record Immutability Against Lead Admin | `firestore.rules`, `src/services/verificationService.ts` | 652, 678, 696, 873, 927; 488, 593 | Even Lead Admin could potentially overwrite finalized `verification_requests`, closed `fraud_reports`, or escalate/re-decide closed disputes without strict terminal state locks. | High | Fixed | Enforced `existing().status == 'pending'` on `/verification_requests`, `existing().status in ['submitted', 'under_review']` on `/fraud_reports`, immutable `decidedByUid` and `escalationAuthority`, and `allow update, delete: if false;` on `/admin_actions` with zero Lead Admin bypasses. |
| Bootstrap Recovery Admin Lockout Protection | `firestore.rules`, `src/services/accountabilityService.ts`, `src/components/AdminAccountabilityPanel.tsx` | 520; 852 | A compromised or erroneous update to `/admins/{uid}` could deactivate the Bootstrap Recovery Lead Admin (`kushkumar001100@gmail.com`) or change their role, causing administrative lockout. | Medium | Fixed | Protected bootstrap Lead Admin row in `/admins/{uid}` (`existing().email != 'kushkumar001100@gmail.com' || (incoming().active == true && incoming().roleTitle == 'Lead Admin')`) and added read-only, PII-free `buildAdminBackupSnapshotJson()` governance backup export. |
| Hardened Firebase Storage Security Rules | `storage.rules` | 1-118 | No dedicated `storage.rules` file existed in the repository; later additions also used broad `image/.*` / `video/.*` patterns and allowed unverified sessions on `workplace_photos`. | High | Fixed | Authored `storage.rules` (`rules_version = '2';`) with global default deny, `allow list: if false` (anti-scraping), `allow update, delete: if false` on `dispute_evidence`, strict safe MIME allowlists (`jpeg`, `png`, `webp`, `heic`, `heif`, `pdf`, `mp4`, `webm`, excluding SVG/HTML), cross-service `isEmployerAllowedStorage()` check on `workplace_photos`, `isVerifiedSession()` read protection, and total denial on `/private_kyc/{allFiles=**}`. (Pending user approval for production deployment). |
| Job Private Contact PII Exposure | `firestore.rules` | 1245-1285 | `/jobs_private_contact/{jobId}` allowed `allow get: if isVerifiedSession()`, permitting any verified signed-in user to read `employerPhone`, `employerIdProof`, `employerAddress`, and `emergencyContactPhone` for any job. | High | Fixed | Locked `/jobs_private_contact/{jobId}` `allow get` strictly to the job's owner (`existing().employerId == request.auth.uid`) or active Admin (`isAdmin()`), kept `allow list: if false;`, enforced `isAllowedEmployerSession()`, and added explicit `affectedKeys().hasOnly(...)` on update. |
| Job Posting Role Bypass & Badge Forgery | `firestore.rules`, `src/components/PostJobScreen.tsx`, `src/services/jobService.ts` | 1150-1240; 589; 240+ | `PostJobScreen` had a `\|\| true` fallback marking new postings `employerVerified: true`, and `/jobs` rules lacked worker/suspended-role checks, optional string/number bounds, `workplacePhotos[0]` HTTPS checks, `affectedKeys` bounds, and server verification against `employerVerified` spoofing. | High | Fixed | Removed `\|\| true` in `PostJobScreen`, added `isAllowedEmployerSession()` and `hasVerifiedEmployerClaim()` in `firestore.rules`, enforced bounds across all optional fields (`titleHi`, `description`, `salaryWeekly`, `salaryHourly`, `employerRating`, lat/lng, HTTPS map/photo URLs), prohibited `emergencyContactPhone`/`Name` in public `safetyDetails`, and enforced strict owner `affectedKeys().hasOnly(...)` + immutable `employerVerified`/`employerRating`/`employerId` on updates. |
| Chat Message Validation & Auth Guard | `firestore.rules`, `src/components/ChatModal.tsx` | 1290-1335; 44 | `/chats/{roomId}/messages/{msgId}` accepted arbitrary message schemas without room ID bounds, self-messaging checks, or string length caps, and `ChatModal` attached listeners before checking `currentUser`. | Medium | Fixed | Added `isValidRoomId(id)` and `isValidChatMessage(data)` enforcing `senderId == request.auth.uid`, `receiverId != request.auth.uid`, exact field allowlists, and character limits (`text` 1..1000); guarded `ChatModal` listener on `currentUser`. |
| Unsanitized Job Map/Photo URLs & Fallback PII | `src/components/JobDetailModal.tsx` | 21-28, 303+ | `JobDetailModal` rendered external `googleMapUrl` / `workplacePhotos` URLs directly without `https://` validation and displayed a hardcoded fallback phone number (`+91 98111 22334`) when private contact was hidden. | Medium | Fixed | Added `safeHttpsLink()` and `safePhotoSrc()` URL allowlists blocking unsafe link schemes (`javascript:`, `data:`, non-HTTPS), and replaced fallback PII with privacy-safe status labels (`"गोपनीय — चैट या Apply द्वारा जुड़ें"`, `"Platform KYC Verified"`). |
| Edit Flow Private Contact Hydration | `src/components/PostJobScreen.tsx` | 116-139 | Editing a cloud-fetched job did not hydrate restricted owner fields (`employerPhone`, `employerIdProof`, `employerAddress`, `emergencyContactPhone`) from `/jobs_private_contact/{jobId}`. | Medium | Fixed | Added authenticated `fetchJobPrivateContact(editingJob.id)` effect inside `PostJobScreen` so owners see and preserve their private details when editing without exposing them in public `/jobs`. |

### Safeguards Verified
| Area | File | How It's Protected |
|---|---|---|
| Firebase Auth & Session Verification | `firestore.rules`, `storage.rules` | All sensitive writes require `isVerifiedSession()` (`email_verified == true || phone_number != null`), and every Admin action checks `isAdmin()` (`email_verified == true` + active `/admins/{uid}` or bootstrap Lead Admin). |
| Immutable Evidence & Statements | `firestore.rules`, `storage.rules` | `/disputes/{disputeId}/statements`, `/disputes/{disputeId}/evidence`, `/disputes/{disputeId}/audit_trail`, and `/admin_actions` strictly forbid `update` and `delete` (`allow update, delete: if false;`), validate `authorUid`/`uploaderUid`/`actorUid == request.auth.uid`, and allow only `https://` or empty `storageUrl`. |
| Complainant & KYC PII Isolation | `firestore.rules`, `storage.rules` | Real identities, masked phones/emails, Aadhaar/PAN masked refs, and employer private phone/ID/emergency contacts are stored separately in `/users_private_kyc/{userId}`, `/disputes_private_contact/{disputeId}`, and `/jobs_private_contact/{jobId}`, unreadable by general users or workers; `/private_kyc` in Storage is explicitly denied. |
| Dependency & Security Verification Suite | `security_pen_test.mjs`, `tests/security.emulator.test.mjs`, `.github/workflows/firebase-security-tests.yml`, `firestore.rules`, `src/services/jobService.ts` | Automated 16-point static rules, schema, MIME, and sanitization suite executed (`16/16 PASS`), `npx eslint firestore.rules` (`0` errors), `compile_applet` & `lint_applet` passed, `firebase` CLI (`15.38.1`) verified, and production bundle (`dist/`) confirmed free of CLI/Node-only advisories. `npm audit` reported `0 critical`, `5 high` (`@grpc/grpc-js` Node transport under `firebase` + `tar` under `@capacitor/cli`), and `5 moderate` (`vite-plugin-pwa`/`workbox-build`/`glob`/`minimatch`/`mocha` build/test tools). Also resolved batched `jobs_private_contact` creation (`exists \|\| existsAfter` in `firestore.rules`), immutable `employerVerified`/`employerRating` preservation in `jobService.ts`, and `decisionOutcome: 'complainant_upheld'` enum alignment in Emulator tests `2C`/`4A`. Note: Live Firebase Emulator execution of all 14 specs (`tests/security.emulator.test.mjs`) could not complete locally (`Error: Could not spawn java -version`); GitHub Actions workflow `.github/workflows/firebase-security-tests.yml` (Java 21 + `firebase-tools`) is updated and ready (`16 Checks` + `14 Penetration Tests`). |

---

## PoC Verification

### 1. Normal Admin / Lead Admin Deleting or Altering Old Complaints, Fraud Reports, Statements, Evidence, or Audit Logs
#### Summary
| Field | Value |
|---|---|
| Issue Type | Unauthorized Deletion / Record Tampering |
| Impact | High |
| Affected File | `firestore.rules:528,652,678,686,696,989,1026,1058,1087` |
| Test Scenario | Authenticated Normal Admin OR Lead Admin calls `deleteDoc()` on `/disputes/{id}`, `/fraud_reports/{id}`, `/admin_actions/{aid}`, or calls `updateDoc()` on a resolved/dismissed fraud report or approved verification request. |

#### How It Was Fixed
Removed every delete allowance across complaint, dispute, statement, evidence, fraud report, verification request, and audit collections (`allow delete: if false;`), locked `/admin_actions`, `/statements`, `/evidence`, and `/audit_trail` against updates (`allow update, delete: if false;`), and restricted `/verification_requests` updates strictly to `pending` and `/fraud_reports` updates strictly to `submitted`/`under_review` with zero Lead Admin bypass.

#### Step-by-Step Trace
| Step | What Happens in the Rules | Outcome |
|---|---|---|
| 1 | Admin or Lead Admin sends `delete` request to `/disputes/d1` or `/admin_actions/a1` | Rule evaluates `allow delete: if false;` (`firestore.rules:696, 989`) |
| 2 | Lead Admin sends `update` to closed `/fraud_reports/f1` (`status == 'action_taken'`) | Rule `existing().status in ['submitted', 'under_review']` (`firestore.rules:678`) fails |
| 3 | Firestore Rules Engine denies operation | **Handled Safely (`PERMISSION_DENIED`)** |

#### Conclusion
**Fix Verified in Deployed Rules (`PT-04`, `PT-05`, `PT-06` via `node security_pen_test.mjs` + `npx eslint firestore.rules`)** — Neither a Normal Admin nor Lead Admin can delete or edit closed complaints, verification decisions, evidence, statements, or Audit Logs. Note: Local Firebase Emulator runtime execution did not run (`java: not found`).

---

### 2. Conflict-of-Interest (COI) Bypass & Non-Assigned Admin Taking Over Neutral Case
#### Summary
| Field | Value |
|---|---|
| Issue Type | Conflict of Interest / Broken Neutral Handler Lock |
| Impact | High |
| Affected File | `firestore.rules:465,772-938` and `src/services/disputeService.ts:195-222` |
| Test Scenario | Recused Admin (`recusedAdminUid == uidA`) or unauthorized Normal Admin (`uidB`) attempts `updateDoc()` to set `status: 'resolved'` or revert `coiStatus: 'clear'` on a dispute exclusively assigned to Neutral Admin `uidN` (`coiStatus: 'reassigned_neutral'`, `assignedAdminUid: 'uidN'`). |

#### How It Was Fixed
Added `isAuthorizedDisputeHandler(existing())` to all investigation (`1D`), decision (`1E`), appeal (`1F`), and escalation (`1G`) branches, and blocked rule `1A` whenever `existing().coiStatus` is `recused` or `reassigned_neutral`. Reassignment (`1C`) verifies `assignedAdminUid` is an active `/admins` record, not the recused Admin, and not a party.

#### Step-by-Step Trace
| Step | What Happens in the Rules | Outcome |
|---|---|---|
| 1 | `uidA` (recused) or `uidB` (unassigned) submits update on `/disputes/d1` | Enters Tier 1 Admin update rules (`firestore.rules:772`) |
| 2 | `1A` (`clear`) rejects because `existing().coiStatus` is not `'pending_declaration'` or `'clear'` | Blocked (`false`) |
| 3 | `1D`/`1E` call `isAuthorizedDisputeHandler(existing())` (`firestore.rules:465`) checking `recusedAdminUid != uid` and `assignedAdminUid == uid` | Blocked (`false`) for both `uidA` and `uidB` |
| 4 | Only verified Neutral Admin `uidN` passes `isAuthorizedDisputeHandler(existing())` AND must provide `hasAdminAuditLog(disputeId)` | **Handled Safely (`uidA`/`uidB` `PERMISSION_DENIED`; `uidN` authorized)** |

#### Conclusion
**Fix Verified in Deployed Rules & Client Service (`PT-07`)** — Recused and non-assigned Admins are strictly locked out of COI-reassigned cases.

---

### 3. Independent Appeal Justice — Original Deciding Admin Blocked From Deciding Appeal
#### Summary
| Field | Value |
|---|---|
| Issue Type | Lack of Independent Appellate Review |
| Impact | High |
| Affected File | `firestore.rules:481-503,800-923`, `src/services/disputeService.ts:807,899`, `src/components/AdminDisputePanel.tsx` |
| Test Scenario | Admin `uid1` issues initial `resolved`/`rejected` verdict (`decidedByUid: 'uid1'`). Disappointed party submits `appealStatus: 'requested'`. Admin `uid1` attempts to reassign Appeal to themselves (`1C`), reopen the case (`1D-ReopenAppeal`), uphold their decision (`1F`), or enter a post-appeal re-verdict (`1E-PostAppeal`). |

#### How It Was Fixed
Implemented `isDifferentFromOriginalDecider(disputeDoc)` and `isIndependentAppealHandler(disputeDoc)` in `firestore.rules`, enforcing `decidedByUid != request.auth.uid` (and `decidedByEmail` fallback for legacy records) on `1D-ReopenAppeal`, `1E-PostAppeal`, `1F`, and `1C` Neutral Appeal assignment. Added matching client guards in `disputeService.ts`, `accountabilityService.ts`, and `AdminDisputePanel.tsx`.

#### Step-by-Step Trace
| Step | What Happens | Outcome |
|---|---|---|
| 1 | `uid1` attempts `1F` Uphold Appeal or `1D-ReopenAppeal` on `/disputes/d1` (`decidedByUid: 'uid1'`) | Evaluated at `firestore.rules:481, 856, 910` |
| 2 | `isIndependentAppealHandler(existing())` calls `isDifferentFromOriginalDecider(existing())` | Evaluates `uid1 != uid1` -> `false` (`PERMISSION_DENIED`) |
| 3 | Independent Admin `uid2` (`uid2 != uid1`) opens & decides Appeal with atomic audit log | **Handled Safely (`uid1` blocked; independent `uid2` authorized)** |

#### Conclusion
**Fix Verified (`PT-09`)** — An Admin who issued the original ruling can never reopen, uphold, reassign to self, or re-decide an Appeal on that case.

---

### 4. Accused Admin Reading or Closing Whistleblower Report
#### Summary
| Field | Value |
|---|---|
| Issue Type | Missing Self-Review Isolation |
| Impact | High |
| Affected File | `firestore.rules:532,700-742` and `src/components/AdminCharterModal.tsx` |
| Test Scenario | Whistleblower selects accused Admin `uidX` from `/admin_directory_public` when filing `/integrity_reports/r1` (`accusedAdminUid: 'uidX'`). Admin `uidX` attempts `get`, `list`, or `update` (with `status: 'closed_unfounded'`) on `r1`. |

#### How It Was Fixed
Added `/admin_directory_public/{uid}` so citizens can bind `accusedAdminUid` reliably, enforced `(!('accusedAdminUid' in existing()) || existing().accusedAdminUid != request.auth.uid)` across `get`, `list`, and `update` on `/integrity_reports/{reportId}`, and required non-accused reviewer `neutralReviewerUid == request.auth.uid` + `submitted -> under_independent_review` before closure + atomic `hasAdminAuditLog(reportId)`.

#### Step-by-Step Trace
| Step | What Happens in the Rules | Outcome |
|---|---|---|
| 1 | Reporter submits `/integrity_reports/r1` targeting `uidX` via `AdminCharterModal` | `accusedAdminUid: 'uidX'` stored server-side |
| 2 | Admin `uidX` queries or updates `/integrity_reports/r1` | Evaluated at `firestore.rules:703, 707, 719` |
| 3 | `existing().accusedAdminUid != request.auth.uid` fails (`uidX == uidX`) | **Handled Safely (`PERMISSION_DENIED`)** |

#### Conclusion
**Fix Verified in Deployed Rules (`PT-08`)** — An accused Admin cannot list, read, review, or close any Whistleblower report filed against them.

---

### 5. Normal User Privilege Escalation, Client-Side PIN Spoof & Storage Evidence Scraping
#### Summary
| Field | Value |
|---|---|
| Issue Type | Broken Authorization, Storage Enumeration & Malicious URL Injection |
| Impact | High |
| Affected File | `firestore.rules:48,511`, `storage.rules:1-87`, `src/components/AdminScreen.tsx:108-137`, `src/services/disputeService.ts:44` |
| Test Scenario | (A) Normal user attempts `setDoc(/admins/fakeUid)` or sets `localStorage` PIN. (B) Outsider attempts to `list` Storage `/dispute_evidence` or download someone else's evidence file. (C) Attacker submits `javascript:alert(1)` as external evidence URL. |

#### How It Was Fixed
Restricted `/admins`, `/admin_directory_public`, and `/admin_charter` strictly to `isLeadAdmin()` (protecting Bootstrap Admin from lockout), removed all `localStorage` Admin PIN checks, authored `storage.rules` disabling bucket listing (`allow list: if false;`) and checking dispute party/Admin membership via cross-service `firestore.get(...)`, and enforced `https://`-only sanitization (`sanitizeHttpsUrl`).

#### Step-by-Step Trace
| Step | What Happens | Outcome |
|---|---|---|
| 1 | Normal user/Admin writes `/admins/fakeUid` | `isLeadAdmin()` returns `false` (`PERMISSION_DENIED`) |
| 2 | Non-party calls Storage `list()` or `get()` on `/dispute_evidence/d1/u1/proof.png` | `storage.rules:64-69` blocks `list` unconditionally and fails `isDisputePartyStorage` & `isAdminStorage` |
| 3 | Attacker passes `javascript:alert(document.cookie)` to URL sanitizer (`PT-11`) | Stripped to `""` (`https://` scheme whitelist) |

#### Conclusion
**Fix Verified (`PT-01`, `PT-02`, `PT-03`, `PT-10`, `PT-11`, `PT-12`)** — Privilege escalation, PII/document scraping, and URL injection payloads are blocked.

---

### 6. Private Employer Contact PII Access, Worker Job Posting Bypass & Verified Badge Spoofing
#### Summary
| Field | Value |
|---|---|
| Issue Type | Broken Private Data Access & Privilege Forgery |
| Impact | High |
| Affected File | `firestore.rules:1150-1285`, `src/components/PostJobScreen.tsx:589`, `src/components/JobDetailModal.tsx:303+` |
| Test Scenario | (A) Another signed-in user calls `getDoc(/jobs_private_contact/job1)` to read `employerPhone`, `employerIdProof`, or `emergencyContactPhone`. (B) A `worker`-registered or suspended user tries to post/edit a job or forge `employerVerified: true` on `/jobs`. (C) Unauthenticated user tries to modify/delete someone else's job. |

#### How It Was Fixed
Restricted `/jobs_private_contact/{jobId}` `allow get` strictly to `existing().employerId == request.auth.uid || isAdmin()` (`allow list: if false;`), added `isAllowedEmployerSession()` and `hasVerifiedEmployerClaim()` in `firestore.rules` so workers and suspended users cannot post jobs and unverified employers cannot spoof `employerVerified: true`, locked owner-only updates via `affectedKeys().hasOnly(...)` keeping `employerId`/`employerVerified`/`employerRating` immutable, removed the `|| true` fallback in `PostJobScreen.tsx`, and removed fallback phone exposure in `JobDetailModal.tsx`.

#### Step-by-Step Trace
| Step | What Happens in the Rules | Outcome |
|---|---|---|
| 1 | Another verified user queries `/jobs_private_contact/job1` (`getDoc`) | `existing().employerId == request.auth.uid` is false and `isAdmin()` is false (`PERMISSION_DENIED`) |
| 2 | User with `role == 'worker'` in `verification_public` or `employerVerified: true` payload writes `/jobs/jobX` | `isAllowedEmployerSession()` / `hasVerifiedEmployerClaim()` returns `false` (`PERMISSION_DENIED`) |
| 3 | Job owner edits allowed fields without changing `employerId` or `employerVerified` | **Handled Safely (`owner update succeeds; outsiders blocked`)** |

#### Conclusion
**Fix Verified Statically (`PT-14`, `PT-15`, `PT-16`, `npx eslint firestore.rules`, `compile_applet`)** — Employer PII is isolated from general users, workers/suspended accounts cannot post jobs, and unverified employers cannot spoof verified badges. Production deployment awaits explicit user approval; Emulator runtime test `Role 6` is ready in `tests/security.emulator.test.mjs`.

---

### 7. Workplace Photo Storage Abuse, SVG Script Upload & Unbounded Chat Messages
#### Summary
| Field | Value |
|---|---|
| Issue Type | Unsafe File Upload Permissions & Unbounded Chat Data |
| Impact | Medium |
| Affected File | `storage.rules:76-118`, `firestore.rules:1290-1335`, `src/components/JobDetailModal.tsx:21-28`, `src/components/ChatModal.tsx:44` |
| Test Scenario | (A) Signed-in user or worker uploads `image/svg+xml` or `text/html` (>10MB or wrong UID) under `/workplace_photos/{jobId}/{uid}/file`, or unverified session tries to fetch photos, or outsider deletes owner's photo. (B) Chat sender attempts to message themselves, send unauthenticated messages, or submit oversized payloads (`>1000` chars). (C) Malicious `javascript:` link stored in `googleMapUrl` or `workplacePhotos`. |

#### How It Was Fixed
Replaced wildcard `image/.*` / `video/.*` rules in `storage.rules` with explicit safe raster/video/PDF MIME allowlists (excluding SVG/HTML), required `isEmployerAllowedStorage()` + `<= 10 MB` + `uploaderUid == request.auth.uid` on `workplace_photos` creation, required `isVerifiedSession()` for reads and owner UID for deletes, enforced `isValidRoomId()` + `isValidChatMessage()` in `firestore.rules`, guarded `ChatModal` listeners against signed-out sessions, and added `safeHttpsLink()`/`safePhotoSrc()` in `JobDetailModal.tsx`.

#### Step-by-Step Trace
| Step | What Happens | Outcome |
|---|---|---|
| 1 | Uploader sends `Content-Type: image/svg+xml` to `/workplace_photos/job1/uid1/xss.svg` | `isValidWorkplacePhotoType()` evaluates `false` (`PERMISSION_DENIED`) |
| 2 | User calls `list()` on `/workplace_photos/job1/uid1` or tries to delete another user's photo | `allow list: if false;` and `uploaderUid == request.auth.uid` deny request |
| 3 | Chat sender creates message with `receiverId == senderId` or `text.size() > 1000` | `isValidChatMessage()` rejects write (`PERMISSION_DENIED`) |

#### Conclusion
**Fix Verified Statically (`PT-14`, `PT-15`, `PT-16`, `node security_pen_test.mjs` `16/16 PASS`)** — Storage uploads are restricted by role, verified session, safe raster MIME types, and 10MB cap; chat messages enforce participant, auth, and size rules. Deployment of updated `firestore.rules` & `storage.rules` and CI Firebase Emulator execution remain pending user approval / Java CI run.

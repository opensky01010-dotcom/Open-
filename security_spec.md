# Security Specification — Worker & Employer Verification System

## Data Invariants
1. **Identity vs OTP Separation**: Client users can NEVER set `identityVerified: true` or `verificationStatus: 'approved'` directly on `verification_public/{userId}`. Only a verified Admin can approve identity verification.
2. **PII Isolation**: `users_private_kyc/{userId}` holds confidential masked Aadhaar/PAN/phone verification records and can ONLY be read (`get`) by the owner (`request.auth.uid == userId`) or verified Admin (`isAdmin()`). `list` on `users_private_kyc` is restricted strictly to `isAdmin()`.
3. **Optional Aadhaar/PAN Rule**: `aadhaarMasked` and `panMasked` are optional and never store full 12-digit unmasked Aadhaar strings.
4. **Explicit Consent**: Every `users_private_kyc` write and `verification_requests` submission strictly requires `consentAccepted == true`.
5. **Fraud Report Ownership & Tracking**: Reporters can read/list only their own reports (`resource.data.reporterId == request.auth.uid`) to track complaint status. Only verified Admin can resolve reports or issue suspensions/blocks.
6. **Admin Audit Immutability**: `admin_actions/{actionId}` permits Admin `create` & `read` only; updates and deletes are unconditionally blocked (`false`).

## Adversarial Test Cases ("Dirty Dozen" Payloads)
1. Unauthenticated read on `/users_private_kyc/user_1` -> `PERMISSION_DENIED`
2. Non-owner (`uid_B`) reading `/users_private_kyc/uid_A` -> `PERMISSION_DENIED`
3. Non-admin `list` query on `/users_private_kyc` -> `PERMISSION_DENIED`
4. Worker setting `identityVerified: true` on `verification_public/{uid}` create -> `PERMISSION_DENIED`
5. Worker self-promoting `verificationStatus: 'approved'` on `verification_public/{uid}` update -> `PERMISSION_DENIED`
6. Submitting `verification_requests` with `consentAccepted: false` -> `PERMISSION_DENIED`
7. Submitting `verification_requests` with `userId` belonging to another UID -> `PERMISSION_DENIED`
8. Non-admin attempting to update `verification_requests/{id}` to `status: 'approved'` -> `PERMISSION_DENIED`
9. User A listing User B's `fraud_reports` without owning `reporterId` -> `PERMISSION_DENIED`
10. Reporter trying to self-update `fraud_reports/{id}` `actionTaken: 'account_blocked'` -> `PERMISSION_DENIED`
11. Unverified-email spoofed Admin token writing to `admin_actions` -> `PERMISSION_DENIED`
12. Even Admin attempting to delete an entry in `admin_actions/{id}` -> `PERMISSION_DENIED`

---

# Security Specification — Admin Dispute Management System

## Data Invariants
1. **Strict Party & Admin Visibility**: A document in `/disputes/{disputeId}` can only be read (`get`/`list`) by `complainantUid`, linked `respondentUid`, or a verified Admin (`isAdmin()`). Blanket signed-in listing is forbidden.
2. **Complainant Privacy Isolation**: Confidential complainant details (`complainantRealName`, masked phone/email, exact incident address) live strictly in `/disputes_private_contact/{disputeId}`, readable ONLY by `complainantUid` and `isAdmin()`. Respondents never gain access to complainant PII.
3. **No Verdict Without Investigation**: Creating a dispute must set `status == 'pending'`, `bothSidesReviewed == false`, and `decisionOutcome == 'none'`. Even an Admin cannot transition a dispute from `pending` directly to `resolved` or `rejected`; rules enforce `existing().status == 'under_review'` and `incoming().bothSidesReviewed == true` and `incoming().decisionReason.size() >= 15` before closing a case.
4. **Right of Reply & Immutability**: `/disputes/{disputeId}/statements` and `/disputes/{disputeId}/evidence` allow both `complainantUid` and `respondentUid` (via parent `get()` Master Gate) plus `isAdmin()` to add records matching their own `request.auth.uid`, and prohibit updates or deletes (`false`) so statements and evidence cannot be altered.
5. **Valid HTTPS Evidence URLs**: Any `storageUrl` stored in `/disputes/{disputeId}/evidence` must either be empty or start strictly with `https://` (blocking `javascript:` and `data:` schemes).
6. **Tamper-Proof Audit Trail**: `/disputes/{disputeId}/audit_trail` permits create (bound to `actorUid == request.auth.uid`) and read for case parties + Admin, with updates and deletes disabled (`false`).

## Additional Adversarial Test Cases (Disputes)
13. Complainant setting `status: 'resolved'` or `bothSidesReviewed: true` at creation -> `PERMISSION_DENIED`
14. Non-party user reading or listing `/disputes/{disputeId}` -> `PERMISSION_DENIED`
15. Respondent reading `/disputes_private_contact/{disputeId}` -> `PERMISSION_DENIED`
16. Admin trying to resolve a dispute directly from `status == 'pending'` (skipping `under_review`) -> `PERMISSION_DENIED`
17. Admin trying to resolve a dispute with `bothSidesReviewed: false` or empty `decisionReason` -> `PERMISSION_DENIED`
18. Either party modifying or deleting an existing `statements` or `evidence` or `audit_trail` record -> `PERMISSION_DENIED`
19. Uploading evidence with `storageUrl: 'javascript:alert(1)'` or `'data:text/html,...'` -> `PERMISSION_DENIED`
20. Complainant trying to forge `partySide: 'admin'` in `statements` or `audit_trail` -> `PERMISSION_DENIED`

---

# Security Specification — Admin Accountability & Fair Justice System

## Data Invariants
1. **Recused / Conflicted Admin Lockout**: If an Admin declares a Conflict of Interest (`coiStatus == 'recused'`) OR is recorded as `recusedAdminUid`, `firestore.rules` strictly blocks `recusedAdminUid == request.auth.uid` from resolving, rejecting, or deciding that dispute (`resolved`/`rejected`/appeal). Only an alternate neutral Admin (`assignedAdminUid != recusedAdminUid`) can review & decide it.
2. **Mandatory Conflict-of-Interest Declaration**: Before resolving or rejecting a dispute, Admin must have declared `coiStatus in ['clear', 'reassigned_neutral']`, checked `bothSidesReviewed == true`, entered a reasoned decision (`>= 15` chars), and transitioned from `under_review`.
3. **Anti-Coercion / Forced Withdrawal Protection**: Deletion of disputes, statements, evidence, audit trails, or integrity reports is unconditionally denied (`allow delete: if false;`), preventing coercion to erase or suppress complaints.
4. **Accused-Admin Isolation on Integrity Reports**: When a user files an `/integrity_reports/{reportId}` report for bribery, coercion, favoritism, or personal vendetta naming `accusedAdminUid`, `firestore.rules` blocks `accusedAdminUid == request.auth.uid` from reading, updating, or closing that report. Closing any integrity report requires `existing().status == 'under_independent_review'` and `resolutionReason.size() >= 15`.
5. **Published Admin Charter Governance**: `/admin_charter/{charterId}` is readable by signed-in users (zero PII) so every worker/employer knows Admin limits, and writable only by verified Admin with strict schema & array bounds (`<= 15`).

## Additional Adversarial Test Cases (Accountability & Fair Justice)
21. Recused Admin (`recusedAdminUid == uid`) trying to resolve/reject the case they recused from -> `PERMISSION_DENIED`
22. Admin trying to resolve a dispute with `coiStatus: 'pending_declaration'` -> `PERMISSION_DENIED`
23. Accused Admin (`accusedAdminUid == uid`) trying to read, dismiss, or close an `/integrity_reports/{id}` filed against them -> `PERMISSION_DENIED`
24. Any user or Admin trying to delete an `/integrity_reports/{id}` or `/disputes/{id}` -> `PERMISSION_DENIED`
25. Non-admin trying to create/appoint an Admin in `/admins/{uid}` or modify `/admin_charter/{id}` -> `PERMISSION_DENIED`
26. Neutral Admin closing an integrity report directly from `submitted` without moving to `under_independent_review` first -> `PERMISSION_DENIED`

---

# Security Specification — Firebase Security Audit Hardening (April 2026)

## Hardened Invariants
1. **Lead Admin vs Normal Admin RBAC**: Only `isLeadAdmin()` (`roleTitle == 'Lead Admin'` or verified bootstrap Admin) can create/update `/admins/{uid}`, `/admin_directory_public/{uid}`, or publish `/admin_charter/{charterId}`. Normal/Neutral Admins (`Neutral Ombudsman Admin`, `Fairness Review Officer`) cannot self-escalate, mint new admins, deactivate peers, or alter the Charter.
2. **Non-Deletable Complaints & Evidence**: `allow delete: if false;` across `/disputes`, `/disputes/statements`, `/disputes/evidence`, `/disputes/audit_trail`, `/integrity_reports`, `/admin_actions`, `/fraud_reports`, and `/verification_requests`.
3. **Exclusive Neutral Handler Assignment (`1C`)**: Reassigning a COI case validates that `assignedAdminUid` exists and is active in `/admins/{assignedAdminUid}`, is not the recused Admin, and is not a dispute party (`complainantUid` / `respondentUid`). Once `coiStatus == 'reassigned_neutral'`, ONLY `assignedAdminUid == request.auth.uid` can investigate, decide, or review appeals. Recused state can never revert to `clear`.
4. **Atomic Server-Enforced Audit Logs (`existsAfter` / `getAfter`)**: Every Admin mutation on `/disputes/{disputeId}` and `/integrity_reports/{reportId}` must include `lastAuditActionId` referencing a newly created `/admin_actions/{actionId}` document in the same `writeBatch` with `adminUid == request.auth.uid` and `targetId == docId`.
5. **Non-PII Whistleblower Admin Targeting (`/admin_directory_public/{uid}`)**: Exposes only `uid`, `displayName`, `roleTitle`, and `active` to signed-in citizens so Whistleblower reports reliably bind `accusedAdminUid` without exposing `/admins` emails.

## Adversarial Test Cases (Security Audit Suite #27–#32)
27. Normal/Neutral Admin attempting to create a fake Admin in `/admins/{uid}` or update `/admin_charter/primary_v1` -> `PERMISSION_DENIED`
28. Admin updating `/disputes/{id}` or `/integrity_reports/{id}` without an atomic `/admin_actions/{lastAuditActionId}` batch entry -> `PERMISSION_DENIED`
29. Non-assigned Admin attempting to resolve a `reassigned_neutral` dispute assigned to another Neutral Admin -> `PERMISSION_DENIED`
30. Admin attempting to flip `coiStatus` from `recused` back to `clear` -> `PERMISSION_DENIED`
31. Admin attempting to delete `/fraud_reports/{id}` or `/verification_requests/{id}` -> `PERMISSION_DENIED`
32. Unverified-email user attempting `isAdmin()` operations -> `PERMISSION_DENIED`

---

# Security Specification — Penetration Testing & Independent Appeal Justice Verification

## Hardened Invariants
1. **Independent Appeal Judge Separation**: The Admin who rendered the initial verdict (`decidedByUid` / `decidedByEmail`) is strictly blocked in `firestore.rules` from reviewing, reopening, upholding (`1D-ReopenAppeal`, `1F`), or re-deciding (`1E`) an Appeal on the same dispute. Only a DIFFERENT verified Admin (`request.auth.uid != existing().decidedByUid`) can decide the Appeal, and `1C` permits appointing an independent Neutral Appeal Admin (`assignedAdminUid != existing().decidedByUid`).
2. **Even Lead Admin Cannot Alter Old Closed Records**: Finalized `/verification_requests` (`approved`/`rejected`), finalized `/fraud_reports` (`action_taken`/`dismissed`), finalized `/integrity_reports`, finalized `/disputes` post-appeal outcomes, and recorded statutory escalations (`1G`) are permanently locked against retroactive updates by BOTH Normal Admins AND Lead Admins. All moderation updates on `verification_requests`, `verification_public`, and `fraud_reports` require atomic `hasAdminAuditLog`.
3. **Bootstrap Lead Admin Recovery Protection**: `/admins/{uid}` prevents any other Admin from deactivating or stripping `Lead Admin` role from the primary recovery Admin (`kushkumar001100@gmail.com`).
4. **Firebase Storage Evidence & Private Document Protection (`storage.rules`)**: Default deny all paths; block directory `list` enumeration; restrict `get` on `dispute_evidence/{disputeId}/{uploaderUid}/{fileName}` strictly to verified Complainant, Respondent, or Admin via cross-service Firestore check; enforce content-type & 200MB limit; forbid Storage evidence overwrite or deletion (`allow update, delete: if false;`); block all `/private_kyc` Storage writes/reads.

## Penetration Test Cases (#33–#42)
33. Original deciding Admin (`decidedByUid == uidA`) attempting to uphold (`1F`) or reopen (`1D-ReopenAppeal`) an Appeal against their own verdict -> `PERMISSION_DENIED`
34. Original deciding Admin (`uidA`) attempting to record second verdict (`1E`) on an appeal-reopened dispute -> `PERMISSION_DENIED`
35. Lead Admin attempting to modify or delete an already closed `/fraud_reports/{id}` (`action_taken`/`dismissed`) or `/verification_requests/{id}` (`approved`/`rejected`) -> `PERMISSION_DENIED`
36. Lead Admin or Normal Admin attempting to edit or delete `/admin_actions/{id}` -> `PERMISSION_DENIED`
37. Second Lead Admin attempting to deactivate or demote bootstrap Recovery Admin (`kushkumar001100@gmail.com`) in `/admins/{uid}` -> `PERMISSION_DENIED`
38. Unauthenticated user or non-party user attempting `get` or `list` on Storage `/dispute_evidence/{disputeId}/{uid}/{file}` -> `PERMISSION_DENIED`
39. Authenticated uploader attempting to overwrite or delete uploaded Storage evidence (`dispute_evidence/...`) -> `PERMISSION_DENIED`
40. Malicious HTML/JS upload (`text/html`, `application/javascript`) to Storage `dispute_evidence/...` -> `PERMISSION_DENIED`
41. Admin attempting to update `/fraud_reports/{id}` or `/verification_requests/{id}` without an atomic `admin_actions` batch entry -> `PERMISSION_DENIED`
42. Recused Admin or non-assigned Admin attempting any investigation, statement, or verdict write on COI-reassigned dispute -> `PERMISSION_DENIED`


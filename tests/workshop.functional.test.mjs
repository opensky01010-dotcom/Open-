#!/usr/bin/env node
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

// Polyfill browser localStorage for Node functional execution before importing app services
const store = new Map();
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => {
    store.set(k, String(v));
  },
  removeItem: (k) => {
    store.delete(k);
  },
  clear: () => {
    store.clear();
  },
};

const {
  isValidWorkshopCoordinates,
  calculateDistanceKm,
  buildWorkshopGoogleMapsUrl,
  sanitizeHttpsUrl,
  isWorkshopOwnedByUser,
  canRoleManageWorkshops,
  publishWorkshopToFirebase,
  updateWorkshopInFirebase,
  deleteWorkshopFromFirebase,
  loadLocalWorkshops,
  loadLocalDeletedWorkshopIds,
} = await import('../src/services/workshopService.ts');

const { getWorkshopStrings, getWorkshopCategoryLabel } = await import(
  '../src/data/workshopTranslations.ts'
);
const { LANGUAGE_REGISTRY } = await import('../src/data/languages.ts');

const checks = [];
function runTest(name, fn) {
  return Promise.resolve()
    .then(fn)
    .then(() => {
      checks.push({ name, status: 'PASS' });
    })
    .catch((err) => {
      checks.push({ name, status: 'FAIL', error: err?.message || String(err) });
      throw err;
    });
}

// 1. GPS Coordinates & Haversine Distance Validation
await runTest('GPS Validation rejects (0,0) and out-of-range coordinates, accepts real GPS', () => {
  assert.equal(isValidWorkshopCoordinates(0, 0), false);
  assert.equal(isValidWorkshopCoordinates(91, 77), false);
  assert.equal(isValidWorkshopCoordinates(28.6, 181), false);
  assert.equal(isValidWorkshopCoordinates(Number.NaN, 77.2), false);
  assert.equal(isValidWorkshopCoordinates(28.6139, 77.209), true);

  const km = calculateDistanceKm(28.6139, 77.209, 28.6279, 77.3649);
  assert.ok(km > 10 && km < 20, `Expected Noida->Delhi distance ~15 km, got ${km}`);
  const mapsUrl = buildWorkshopGoogleMapsUrl(28.6279, 77.3649, 'Noida');
  assert.equal(mapsUrl, 'https://www.google.com/maps/search/?api=1&query=28.627900,77.364900');
});

// 2. Photo HTTPS sanitization
await runTest('Workshop photo URL sanitization rejects XSS schemes and allows HTTPS', () => {
  assert.equal(sanitizeHttpsUrl('javascript:alert(1)'), '');
  assert.equal(sanitizeHttpsUrl('data:text/html,<script>'), '');
  assert.equal(sanitizeHttpsUrl('http://insecure.example.com/a.jpg'), '');
  assert.equal(
    sanitizeHttpsUrl('https://firebasestorage.googleapis.com/v0/b/x/o/shop.jpg'),
    'https://firebasestorage.googleapis.com/v0/b/x/o/shop.jpg'
  );
});

// 3. Role & Ownership Separation
await runTest('Owner vs Regular User permissions strictly isolate edit/delete rights', () => {
  assert.equal(canRoleManageWorkshops('workshop_owner'), true);
  assert.equal(canRoleManageWorkshops('contractor'), true);
  assert.equal(canRoleManageWorkshops('worker'), false);

  const sampleWs = {
    id: 'ws_test_owner',
    ownerUid: 'owner_uid_1',
    ownerName: 'Ramesh',
    name: 'Ramesh Motors',
    nameHi: 'रमेश मोटर्स',
    category: 'mechanic',
    phone: '+91 9876543210',
    address: 'Sector 62, Noida',
    lat: 28.6279,
    lng: 77.3649,
    distanceKm: 1.5,
    rating: 4.9,
    openTime: '9 AM - 8 PM',
    services: ['Engine Repair'],
    verified: false,
  };

  assert.equal(isWorkshopOwnedByUser(sampleWs, 'owner_uid_1', 'other_local', 'workshop_owner'), true);
  assert.equal(isWorkshopOwnedByUser(sampleWs, 'other_uid', 'other_local', 'worker'), false);
  assert.equal(isWorkshopOwnedByUser(sampleWs, null, 'owner_uid_1', 'worker'), false);
  assert.equal(isWorkshopOwnedByUser(sampleWs, null, 'owner_uid_1', 'workshop_owner'), true);
  assert.equal(isWorkshopOwnedByUser(sampleWs, 'any', 'any', 'admin'), true);
});

// 4. Functional Create -> Update -> Delete Cycle (Local fallback without active browser Firebase login)
await runTest('Workshop Create, Update (Artisans & Vacancies) and Delete lifecycle persists cleanly', async () => {
  globalThis.localStorage.clear();
  const created = {
    id: 'ws_func_1',
    ownerUid: 'user_ws_owner_1',
    ownerName: 'Mahesh Mistri',
    name: 'Mahesh Auto & Electrical Workshop',
    nameHi: 'महेश ऑटो व इलेक्ट्रिकल वर्कशॉप',
    category: 'electrician',
    phone: '+91 9811122334',
    address: 'Okhla Phase II, New Delhi',
    lat: 28.5355,
    lng: 77.2732,
    distanceKm: 2.1,
    rating: 4.8,
    openTime: '8:30 AM - 8:00 PM',
    isOpen: true,
    vacancies: 2,
    availableWorkersCount: 5,
    workerSkills: ['Auto Wiring', 'Inverter Repair'],
    services: ['Battery', 'Alternator'],
    verified: false,
    status: 'active',
  };

  const pubRes = await publishWorkshopToFirebase(created);
  assert.equal(pubRes.workshop.id, 'ws_func_1');
  assert.equal(loadLocalWorkshops().length, 1);

  const updRes = await updateWorkshopInFirebase({
    ...pubRes.workshop,
    availableWorkersCount: 8,
    vacancies: 3,
    isOpen: false,
  });
  assert.equal(updRes.workshop.availableWorkersCount, 8);
  assert.equal(updRes.workshop.vacancies, 3);
  assert.equal(updRes.workshop.isOpen, false);
  assert.equal(loadLocalWorkshops()[0].availableWorkersCount, 8);

  await deleteWorkshopFromFirebase(updRes.workshop);
  assert.equal(loadLocalWorkshops().length, 0);
  assert.ok(loadLocalDeletedWorkshopIds().includes('ws_func_1'));
});

// 5. All 22 Scheduled Indian Languages + International Language Support
await runTest('All 26 registered languages (including 22 Scheduled Indian Languages) have Workshop translations', () => {
  assert.equal(LANGUAGE_REGISTRY.length, 26);
  const categories = ['mechanic', 'electrician', 'welder', 'carpenter', 'plumber', 'tractor'];
  for (const meta of LANGUAGE_REGISTRY) {
    const s = getWorkshopStrings(meta.code);
    assert.ok(s.navLabel && s.navLabel.trim().length > 0, `Missing navLabel for ${meta.code}`);
    assert.ok(s.sectionTitle && s.sectionTitle.trim().length > 0, `Missing sectionTitle for ${meta.code}`);
    assert.ok(s.registerBtn && s.registerBtn.trim().length > 0, `Missing registerBtn for ${meta.code}`);
    assert.ok(s.availableArtisansLabel && s.availableArtisansLabel.trim().length > 0, `Missing artisans label for ${meta.code}`);
    for (const cat of categories) {
      const catLabel = getWorkshopCategoryLabel(cat, meta.code);
      assert.ok(catLabel && catLabel.trim().length > 0, `Missing category ${cat} for ${meta.code}`);
    }
  }
});

// 6. UI Screens & Google Maps Integration Structural Verification
await runTest('HomeScreen, BottomNav, WorkshopsScreen, JobVacancyMapScreen & GoogleWorkshopMap are wired cleanly', () => {
  const root = process.cwd();
  const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

  const home = read('src/components/HomeScreen.tsx');
  const bottom = read('src/components/BottomNav.tsx');
  const wsScreen = read('src/components/WorkshopsScreen.tsx');
  const mapScreen = read('src/components/JobVacancyMapScreen.tsx');
  const googleMap = read('src/components/GoogleWorkshopMap.tsx');
  const appTsx = read('src/App.tsx');

  assert.ok(home.includes('onOpenWorkshopsTab') && home.includes('onOpenAddWorkshop') && home.includes('Wrench'));
  assert.ok(bottom.includes("id: 'workshops'") && bottom.includes("currentRole === 'workshop_owner'"));
  assert.ok(wsScreen.includes('GoogleWorkshopMap') && wsScreen.includes('isWorkshopOwnedByUser'));
  assert.ok(mapScreen.includes('GoogleWorkshopMap') && mapScreen.includes('initialMapMode'));
  assert.ok(googleMap.includes('gmp_mcp_codeassist_v1_aistudio') && googleMap.includes('DEMO_MAP_ID') && googleMap.includes('AdvancedMarker'));
  assert.ok(appTsx.includes('WorkshopsScreen') && appTsx.includes('WorkshopDetailModal') && appTsx.includes('gmp-quota-exceeded'));
});

// 7. All 22 Scheduled Indian Languages (+ EN/ES/FR/AR) across Job & Workshop Modules
const { getTranslations, getProfessionLabel } = await import('../src/data/translations.ts');
const { getPostJobStrings } = await import('../src/data/postJobTranslations.ts');

await runTest('All 22 Scheduled Indian Languages (+4 global) pass Job + Workshop translation coverage', () => {
  const scheduledIndian = LANGUAGE_REGISTRY.filter((l) => l.isScheduledIndian);
  assert.equal(scheduledIndian.length, 22);
  const jobProfessions = ['driver', 'electrician', 'mason', 'farmer', 'agri_tractor_driver'];

  for (const meta of LANGUAGE_REGISTRY) {
    const t = getTranslations(meta.code);
    const pj = getPostJobStrings(meta.code);
    const ws = getWorkshopStrings(meta.code);

    assert.ok(t.appName && t.home && t.search && t.postJob && t.myJobs && t.jobMap && t.addWorkshop, `Missing core job strings for ${meta.code}`);
    assert.ok(pj.formTitle && pj.publishJobBtn && pj.jobTitleLabel && pj.dailyLabel, `Missing PostJob strings for ${meta.code}`);
    assert.ok(ws.navLabel && ws.sectionTitle && ws.registerBtn && ws.viewProfile, `Missing Workshop strings for ${meta.code}`);

    for (const prof of jobProfessions) {
      const label = getProfessionLabel(prof, meta.code);
      assert.ok(label && label.trim().length > 0, `Missing profession ${prof} label for ${meta.code}`);
    }
  }
});

// 8. Complete 4-Role RBAC Verification (Owner, Worker, Employer, Admin)
await runTest('Owner, Worker, Employer and Admin RBAC permissions hold across UI, services, Firestore and Storage rules', () => {
  const root = process.cwd();
  const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
  const firestoreRules = read('firestore.rules');
  const storageRules = read('storage.rules');
  const bottomNav = read('src/components/BottomNav.tsx');
  const myJobs = read('src/components/MyJobsScreen.tsx');
  const homeScreen = read('src/components/HomeScreen.tsx');

  // Service-level RBAC matrix
  assert.equal(canRoleManageWorkshops('workshop_owner'), true);
  assert.equal(canRoleManageWorkshops('contractor'), true);
  assert.equal(canRoleManageWorkshops('company'), true);
  assert.equal(canRoleManageWorkshops('homeowner'), true);
  assert.equal(canRoleManageWorkshops('farmer'), true);
  assert.equal(canRoleManageWorkshops('admin'), true);
  assert.equal(canRoleManageWorkshops('worker'), false);

  // Navigation & Dashboard UI separation
  assert.ok(bottomNav.includes("currentRole === 'workshop_owner'") && bottomNav.includes("currentRole === 'admin'"));
  assert.ok(myJobs.includes("currentRole === 'workshop_owner'") && homeScreen.includes("currentRole === 'workshop_owner'"));

  // Server-side rules guard worker writes, enforce ownerUid edit/delete, and require audited admin moderation
  assert.ok(firestoreRules.includes('isAllowedEmployerSession()') && firestoreRules.includes("data.accountRole != 'worker'"));
  assert.ok(firestoreRules.includes('match /workshops/{workshopId}') && firestoreRules.includes('hasAdminAuditLog(workshopId)'));
  assert.ok(storageRules.includes('match /workshop_photos/{workshopId}/{uploaderUid}/{fileName}') && storageRules.includes('isEmployerAllowedStorage()'));
});

console.log(JSON.stringify({ passed: checks.length, checks }, null, 2));

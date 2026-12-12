import assert from 'assert';

console.log('Running Workshop Feature Functional Test Suite...');

// Mock workshop dataset & duplication test
const mockWorkshops = [
  {
    id: 'ws_1',
    name: 'Sharma Motor Works',
    nameHi: 'शर्मा मोटर वर्क्स',
    category: 'mechanic',
    ownerName: 'Ramesh Sharma',
    phone: '+919876543210',
    address: 'GT Road, Aligarh',
    lat: 28.61,
    lng: 77.20,
    distanceKm: 1.2,
    rating: 4.8,
    openTime: '9:00 AM - 8:00 PM',
    isOpen: true,
    vacancies: 2,
    services: ['Engine Repair', 'Winding'],
    verified: true,
    ownerUid: 'user_owner_1'
  }
];

// Test 1: Duplicate Workshop Prevention Logic
function testDuplicateCheck(name, address) {
  return mockWorkshops.some(
    (w) =>
      w.name.trim().toLowerCase() === name.trim().toLowerCase() &&
      w.address.trim().toLowerCase() === address.trim().toLowerCase()
  );
}

assert.strictEqual(
  testDuplicateCheck('Sharma Motor Works', 'GT Road, Aligarh'),
  true,
  'Duplicate workshop should be detected'
);
assert.strictEqual(
  testDuplicateCheck('Verma Auto Works', 'Station Road'),
  false,
  'New unique workshop should be allowed'
);
console.log('Test 1 Passed: Duplicate Workshop Prevention');

// Test 2: Workshop Update Logic (Owner Authorization)
function updateWorkshop(workshop, editorUid, updates) {
  if (workshop.ownerUid && workshop.ownerUid !== editorUid) {
    throw new Error('Unauthorized: only owner can update workshop');
  }
  return { ...workshop, ...updates };
}

const updated = updateWorkshop(mockWorkshops[0], 'user_owner_1', { isOpen: false, vacancies: 0 });
assert.strictEqual(updated.isOpen, false);
assert.strictEqual(updated.vacancies, 0);
console.log('Test 2 Passed: Owner Update Logic');

// Test 3: Unauthorized Update Rejected
try {
  updateWorkshop(mockWorkshops[0], 'outsider_user_2', { vacancies: 5 });
  assert.fail('Should have thrown error for unauthorized editor');
} catch (err) {
  assert.strictEqual(err.message, 'Unauthorized: only owner can update workshop');
  console.log('Test 3 Passed: Unauthorized Workshop Edit Blocked');
}

// Test 4: Distance & Search Filter Logic
const searchFilter = (workshops, query, maxDist) => {
  return workshops.filter(ws => {
    const matchesQ = ws.name.toLowerCase().includes(query.toLowerCase()) || ws.address.toLowerCase().includes(query.toLowerCase());
    const matchesDist = ws.distanceKm <= maxDist;
    return matchesQ && matchesDist;
  });
};

const results = searchFilter(mockWorkshops, 'Aligarh', 5.0);
assert.strictEqual(results.length, 1);
console.log('Test 4 Passed: Workshop Search & Distance Filtering');

console.log('All Workshop Functional Tests PASSED successfully!');

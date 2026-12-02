const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const root = path.join(__dirname, '..');

test('server and browser JavaScript parse', () => {
  for (const file of ['server.js', 'public/app.js']) {
    const result = spawnSync(process.execPath, ['--check', path.join(root, file)], { encoding: 'utf8' });
    assert.equal(result.status, 0, `${file}: ${result.stderr}`);
  }
});

test('simple edition has no OTP, Supabase or profile requirements', () => {
  const server = fs.readFileSync(path.join(root, 'server.js'), 'utf8');
  const html = fs.readFileSync(path.join(root, 'public/index.html'), 'utf8');
  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  assert.ok(!server.toLowerCase().includes('supabase'));
  assert.ok(!server.includes('/api/auth'));
  assert.ok(!html.includes('authModal'));
  assert.ok(!html.includes('profileModal'));
  assert.ok(!pkg.dependencies['dotenv']);
});

test('medicine catalogue is available', () => {
  const meds = JSON.parse(fs.readFileSync(path.join(root, 'data/medicines.json'), 'utf8'));
  assert.ok(meds.length >= 50);
  assert.ok(meds.some(m => m.generic.toLowerCase() === 'paracetamol'));
});

test('typed OCR parser filters unrelated lines', () => {
  const meds = JSON.parse(fs.readFileSync(path.join(root, 'data/medicines.json'), 'utf8'));
  const { parseTypedPrescription } = require(path.join(root, 'lib/prescription.js'));
  const result = parseTypedPrescription('Patient: Riya Sen\\nDr Amit Roy\\n1. Paracetamol 500 mg - 1-0-1 after food\\nAddress: Kolkata', meds);
  assert.equal(result.medicines.length, 1);
  assert.equal(result.medicines[0].name, 'Paracetamol');
});

test('duplicate detection and report flags work', () => {
  const meds = JSON.parse(fs.readFileSync(path.join(root, 'data/medicines.json'), 'utf8'));
  const interactions = JSON.parse(fs.readFileSync(path.join(root, 'data/interaction-demo.json'), 'utf8'));
  const { reviewList } = require(path.join(root, 'lib/review.js'));
  const result = reviewList([
    {name:'Paracetamol',strength:'500 mg',instructions:'1-0-1'},
    {name:'acetaminophen',strength:'650 mg',instructions:'SOS'},
    {name:'UnknownBrandXYZ',instructions:''}
  ], meds, interactions);
  assert.equal(result.duplicates.length, 1);
  assert.equal(result.missingDosage.length, 1);
  assert.equal(result.unknown.length, 1);
  assert.equal(result.unclearDosage.length, 1);
});


test('report extracts only explicitly written timing and food instructions', () => {
  const meds = JSON.parse(fs.readFileSync(path.join(root, 'data/medicines.json'), 'utf8'));
  const interactions = JSON.parse(fs.readFileSync(path.join(root, 'data/interaction-demo.json'), 'utf8'));
  const { reviewList } = require(path.join(root, 'lib/review.js'));
  const result = reviewList([
    {name:'Paracetamol', strength:'500 mg', instructions:'Take in the morning after food'},
    {name:'Cetirizine', strength:'10 mg', instructions:'1 tablet daily'},
    {name:'Metformin', strength:'500 mg', instructions:'at night with food'}
  ], meds, interactions);
  assert.equal(result.medicineSummary[0].timing, 'Morning');
  assert.equal(result.medicineSummary[0].food, 'After food');
  assert.equal(result.medicineSummary[1].timing, 'Not specified in prescription');
  assert.equal(result.medicineSummary[1].food, 'Not specified in prescription');
  assert.equal(result.medicineSummary[2].timing, 'Night / bedtime');
  assert.equal(result.medicineSummary[2].food, 'With food');
});

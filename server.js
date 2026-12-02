const express = require('express');
const path = require('path');
const fs = require('fs');
const { normalize, parseTypedPrescription } = require('./lib/prescription');
const { reviewList } = require('./lib/review');

const app = express();
const PORT = Number(process.env.PORT || 3000);
const medicines = JSON.parse(fs.readFileSync(path.join(__dirname, 'data/medicines.json'), 'utf8'));
const interactions = JSON.parse(fs.readFileSync(path.join(__dirname, 'data/interaction-demo.json'), 'utf8'));

app.disable('x-powered-by');
app.use(express.json({ limit: '2mb' }));
app.use(express.static(path.join(__dirname, 'public')));

function cleanEntries(input) {
  return (Array.isArray(input) ? input.slice(0, 40) : [])
    .map(m => ({
      name: String(m.name || '').trim().slice(0, 100),
      strength: String(m.strength || '').trim().slice(0, 60),
      instructions: String(m.instructions || '').trim().slice(0, 250),
      source: String(m.source || 'manual').slice(0, 20)
    })).filter(m => m.name);
}

app.get('/api/health', (_req, res) => res.json({
  ok: true, service: 'MedyQuery', version: '5.0.0',
  mode: 'simple-local-no-login-no-database',
  catalogueRecords: medicines.length
}));

app.get('/api/medicines', (req, res) => {
  const q = normalize(req.query.q || '');
  if (q.length < 2) return res.json({ medicines: [] });
  const rows = medicines.filter(m =>
    [m.generic, m.demoBrand, ...(m.aliases || []), m.class]
      .some(v => normalize(v).includes(q))
  ).slice(0, 25);
  res.json({ medicines: rows });
});

app.post('/api/ocr/parse', (req, res) => {
  const text = String(req.body?.text || '').slice(0, 30000);
  if (!text.trim()) return res.status(400).json({ error: 'No OCR text supplied.' });
  res.json(parseTypedPrescription(text, medicines));
});

app.post('/api/reviews/analyze', (req, res) => {
  const entries = cleanEntries(req.body?.medicines);
  if (!entries.length) return res.status(400).json({ error: 'Add at least one medicine.' });
  res.json({ medicines: entries, result: reviewList(entries, medicines, interactions) });
});

app.get('*', (_req, res) => res.sendFile(path.join(__dirname, 'public/index.html')));
app.listen(PORT, '0.0.0.0', () => {
  console.log(`MedyQuery 5.0 running at http://localhost:${PORT}`);
});

function normalize(s) { return String(s || '').toLocaleLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim(); }
function matchMedicine(line, medicines) {
  const source = normalize(line);
  if (!source) return null;
  for (const med of medicines) {
    for (const name of [med.generic, ...(med.aliases || [])].filter(Boolean)) {
      const key = normalize(name);
      if (key && (` ${source} `).includes(` ${key} `)) return med;
    }
  }
  return null;
}
function parseTypedPrescription(text, medicines) {
  const lines = String(text || '').split(/\r?\n/).map(x => x.replace(/[•●▪]/g, ' ').replace(/^\s*(?:\d+[.)]|[-*])\s*/, '').trim()).filter(x => x.length >= 3);
  const found = []; const seen = new Set();
  for (const line of lines) {
    const med = matchMedicine(line, medicines);
    if (!med) continue;
    const strength = (line.match(/\b\d+(?:\.\d+)?\s?(?:mg|mcg|µg|g|ml|iu|units?|%|mg\/ml)\b/i) || [])[0] || '';
    const timing = (line.match(/\b(?:once|twice|thrice|daily|night|morning|evening|before food|after food|with food|bd|od|tid|qid|1\s*[-–/]\s*0\s*[-–/]\s*1|0\s*[-–/]\s*0\s*[-–/]\s*1|1\s*[-–/]\s*1\s*[-–/]\s*1)\b/i) || [])[0] || '';
    const key = normalize(med.generic) + '|' + normalize(strength) + '|' + normalize(line);
    if (seen.has(key)) continue; seen.add(key);
    found.push({ name: med.generic, strength, instructions: timing, confidence: strength || timing ? 'medium' : 'low', sourceText: line, catalogueId: med.id });
  }
  return { medicines: found.slice(0, 40), linesScanned: lines.length, ignoredLines: Math.max(0, lines.length - found.length), note: 'Typed-text extraction only. Only lines matching a name in the local demo catalogue are shown. Check every result against the original prescription; handwriting is not supported.' };
}
module.exports = { normalize, matchMedicine, parseTypedPrescription };

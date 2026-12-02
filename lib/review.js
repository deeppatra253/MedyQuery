function normalize(s) {
  return String(s || '').toLocaleLowerCase().normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}
function extractScheduleInstructions(instructions) {
  const raw = String(instructions || '').trim();
  const text = raw.toLowerCase().replace(/\s+/g, ' ');
  const timing = [];
  const food = [];
  // Only identify explicit wording. Do not infer a schedule from the medicine name or ambiguous shorthand.
  if (/\b(morning|in the morning|every morning)\b/.test(text)) timing.push('Morning');
  if (/\b(noon|midday|afternoon)\b/.test(text)) timing.push('Noon / afternoon');
  if (/\b(evening|in the evening)\b/.test(text)) timing.push('Evening');
  if (/\b(night|at night|bedtime|before bed)\b/.test(text)) timing.push('Night / bedtime');
  if (/\b(before food|before meals?|before eating)\b/.test(text)) food.push('Before food');
  if (/\b(after food|after meals?|after eating)\b/.test(text)) food.push('After food');
  if (/\b(with food|with meals?|with a meal)\b/.test(text)) food.push('With food');
  if (/\b(empty stomach|on an empty stomach)\b/.test(text)) food.push('Empty stomach');
  return {
    timing: timing.length ? timing.join(', ') : 'Not specified in prescription',
    food: food.length ? food.join(', ') : 'Not specified in prescription'
  };
}
function reviewList(entries, medicines, interactions) {
  const resolved = entries.map((entry, index) => {
    const med = medicines.find(m => [m.generic, ...(m.aliases || [])].some(n => normalize(n) === normalize(entry.name)));
    return { ...entry, index, canonical: med?.generic || entry.name, catalogueMatch: !!med, catalogueId: med?.id || null };
  });
  const groups = new Map();
  for (const m of resolved) {
    const key = normalize(m.canonical);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(m);
  }
  const duplicates = [];
  for (const group of groups.values()) {
    if (group.length < 2) continue;
    for (let i = 1; i < group.length; i++) {
      const first = group[0], second = group[i];
      const sameStrength = normalize(first.strength) === normalize(second.strength);
      duplicates.push({
        firstEntry: first.name, secondEntry: second.name,
        ingredient: first.canonical,
        firstStrength: first.strength || 'Not specified',
        secondStrength: second.strength || 'Not specified',
        severity: sameStrength ? 'possible-duplicate' : 'same-ingredient-different-strength',
        reason: sameStrength
          ? 'The same medicine name or catalogue ingredient appears more than once.'
          : 'The same catalogue ingredient appears more than once with different or missing strengths. This may be intentional, but must be checked.'
      });
    }
  }
  const missingDosage = resolved.filter(m => !String(m.instructions || '').trim()).map(m => m.name);
  const unclearDosage = resolved.filter(m => {
    const x = normalize(m.instructions);
    return x && (/\b(as directed|as needed|when required|sos|prn|od|bd|tds|tid|qid)\b/.test(x) ||
      (x.length < 4));
  }).map(m => ({ name: m.name, instructions: m.instructions,
    reason: 'The instruction is abbreviated or does not provide enough detail for this prototype to assess. Verify it against the original prescription.' }));
  const unknown = resolved.filter(m => !m.catalogueMatch).map(m => m.name);
  const normalized = resolved.map(m => normalize(m.canonical));
  const alerts = (interactions.records || []).filter(r =>
    (r.ingredients || []).every(x => normalized.includes(normalize(x)))
  ).map(r => ({ ...r, simulation: true }));
  const medicineSummary = resolved.map(m => ({
    name: m.name, strength: m.strength || '', instructions: m.instructions || '',
    ...extractScheduleInstructions(m.instructions),
    catalogueMatch: m.catalogueMatch, matchedAs: m.catalogueMatch ? m.canonical : null
  }));
  const findingsCount = duplicates.length + missingDosage.length + unclearDosage.length + unknown.length + alerts.length;
  return {
    status: 'prototype-review', generatedAt: new Date().toISOString(),
    totalMedicines: entries.length, uniqueMedicineNames: groups.size,
    duplicateCount: duplicates.length, missingDosageCount: missingDosage.length,
    unclearDosageCount: unclearDosage.length, unmatchedCount: unknown.length,
    interactionScenarioCount: alerts.length, findingsCount,
    duplicates, missingDosage, unclearDosage, unknown, alerts, medicineSummary,
    database: `${medicines.length} local demonstration catalogue entries`,
    dataProvenance: 'The local catalogue is a demonstration dataset. Interaction scenarios, if displayed, are simulated examples and are not clinical evidence.',
    disclaimer: 'This is a hackathon prototype, not a clinically validated medical device. A missing alert does not mean a medicine combination is safe. Do not start, stop, or change medicines based on this report. Ask a qualified doctor or pharmacist to review the original prescription.'
  };
}
module.exports = { reviewList, normalize };

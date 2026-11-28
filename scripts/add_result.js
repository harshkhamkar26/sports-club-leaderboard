#!/usr/bin/env node

/**
 * UAI Sports Club — Automated Result Synchronizer
 * Single command to add or update tournament results with:
 *   - Main Event and Sub-Event grouping
 *   - 1st to 4th placement matching (10, 7, 5, 3 PTS)
 *   - Participant list recording (+1 PT participation credit)
 *   - Strict student ID verification against master records
 *   - Reading point values dynamically from src/config/scoringConfig.json
 *
 * Usage:
 *   node scripts/add_result.js --main-event "Carnival" --sub-event "Table Tennis" \
 *     --first "Bhavya Jindal" --second "Akhil Barman" --third "Janhavi Patil" --fourth "Sahil S" \
 *     --participants "Bhavya Jindal, Akhil Barman, Janhavi Patil, Sahil S, Akash Tiwari, Pushkar Pathak"
 */

const fs = require('fs');
const path = require('path');

const configPath = path.join(__dirname, '../src/config/scoringConfig.json');
const studentsPath = path.join(__dirname, '../src/data/students.json');
const mainEventsPath = path.join(__dirname, '../src/data/main_events.json');
const subEventsPath = path.join(__dirname, '../src/data/event_records.json');

const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
const students = JSON.parse(fs.readFileSync(studentsPath, 'utf8'));
const mainEvents = JSON.parse(fs.readFileSync(mainEventsPath, 'utf8'));
const subEvents = JSON.parse(fs.readFileSync(subEventsPath, 'utf8'));

// Normalization helper
function norm(str) {
  return String(str || '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

// Student matching engine
function matchStudent(queryName) {
  const q = String(queryName || '').trim();
  if (!q) return { matched: null, candidates: [], status: 'EMPTY' };

  const qn = norm(q);

  // 1. Direct ID / Roll Number match
  const idMatch = students.filter(
    (s) => s.id.toLowerCase() === q.toLowerCase() || (s.rollNumber && s.rollNumber.toLowerCase() === q.toLowerCase())
  );
  if (idMatch.length === 1) return { matched: idMatch[0], candidates: idMatch, status: 'ID_MATCH' };

  // 2. Exact full name match
  const exact = students.filter((s) => s.name.toLowerCase() === q.toLowerCase());
  if (exact.length === 1) return { matched: exact[0], candidates: exact, status: 'EXACT' };
  if (exact.length > 1) return { matched: null, candidates: exact, status: 'AMBIGUOUS' };

  // 3. Normalized full match
  const normMatch = students.filter((s) => norm(s.name) === qn);
  if (normMatch.length === 1) return { matched: normMatch[0], candidates: normMatch, status: 'NORM' };

  // 4. Token containment (all words in query exist in student name)
  const tokens = q.toLowerCase().split(/\s+/).filter((t) => t.length > 1);
  const tokenMatches = students.filter((s) => {
    const sLower = s.name.toLowerCase();
    return tokens.every((tok) => sLower.includes(tok));
  });

  if (tokenMatches.length === 1) return { matched: tokenMatches[0], candidates: tokenMatches, status: 'TOKEN_MATCH' };
  if (tokenMatches.length > 1) return { matched: null, candidates: tokenMatches, status: 'AMBIGUOUS' };

  // 5. Partial matches
  const partials = students
    .filter((s) => tokens.some((tok) => s.name.toLowerCase().includes(tok)))
    .slice(0, 5);

  return { matched: null, candidates: partials, status: 'NOT_FOUND' };
}

// Parse CLI Flags
const args = process.argv.slice(2);
const params = {};
for (let i = 0; i < args.length; i++) {
  if (args[i].startsWith('--')) {
    const key = args[i].substring(2);
    const val = args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : true;
    params[key] = val;
    if (val !== true) i++;
  }
}

if (!params['main-event'] || !params['sub-event'] || !params.first || !params.second) {
  console.log(`
======================================================================
  UAI SPORTS CLUB — AUTOMATED RESULT RECORDER (SCORING CONFIG SYNC)
======================================================================
Usage:
  node scripts/add_result.js \\
    --main-event "<Main Event Name>" \\
    --sub-event "<Sub-Event Name>" \\
    --first "<1st Place Name/ID>" \\
    --second "<2nd Place Name/ID>" \\
    [--third "<3rd Place Name/ID>"] \\
    [--fourth "<4th Place Name/ID>"] \\
    [--participants "<Name1, Name2, Name3...>"] \\
    [--dry-run]

Point Scale (from src/config/scoringConfig.json):
  1st = ${config.first.points} PTS (Gold)
  2nd = ${config.second.points} PTS (Silver)
  3rd = ${config.third.points} PTS (Bronze)
  4th = ${config.fourth.points} PTS
  Participation = ${config.participation.points} PT
======================================================================
`);
  process.exit(1);
}

const mainEventQuery = String(params['main-event']).trim();
const subEventName = String(params['sub-event']).trim();
const isDryRun = !!params['dry-run'];

console.log(`\nProcessing result for: "${mainEventQuery} > ${subEventName}"`);
console.log('--------------------------------------------------');

// 1. Resolve or Create Main Event
let mainEventSlug = norm(mainEventQuery);
let existingMain = mainEvents.find(
  (m) => m.id === mainEventSlug || m.name.toLowerCase() === mainEventQuery.toLowerCase()
);

if (!existingMain) {
  console.log(`[+] Registering new Main Event: "${mainEventQuery}"`);
  existingMain = {
    id: mainEventSlug,
    name: mainEventQuery,
    sport: params.sport || 'Championship Tournament',
    icon: 'military_tech',
    date: params.date || 'Season 2026–2027',
    venue: params.venue || 'UAI Sports Arena',
    summary: params.summary || `Official campus championship for ${mainEventQuery}.`,
  };
  mainEvents.push(existingMain);
} else {
  mainEventSlug = existingMain.id;
  console.log(`[✔] Main Event resolved: ${existingMain.name} (${existingMain.id})`);
}

// 2. Resolve Placements
const placesToMatch = [
  { pos: 1, query: params.first, tier: config.first },
  { pos: 2, query: params.second, tier: config.second },
  { pos: 3, query: params.third, tier: config.third },
  { pos: 4, query: params.fourth, tier: config.fourth },
].filter((p) => p.query);

let hasError = false;
const resolvedPlacements = [];
const placedIds = new Set();

placesToMatch.forEach((p) => {
  const match = matchStudent(p.query);
  if (match.matched) {
    if (placedIds.has(match.matched.id)) {
      console.error(`[✖] RULE VIOLATION: Student ${match.matched.name} (${match.matched.id}) placed multiple times!`);
      hasError = true;
    }
    placedIds.add(match.matched.id);
    console.log(`[✔] ${p.pos}. ${match.matched.name} (${match.matched.rollNumber}, ${match.matched.school.short}) -> +${p.tier.points} PTS [${p.tier.medal}]`);
    resolvedPlacements.push({
      position: p.pos,
      studentIds: [match.matched.id],
      note: `${subEventName} ${p.pos === 1 ? 'Champion' : p.pos === 2 ? 'Runner-Up' : p.pos === 3 ? '3rd Place' : '4th Place'}`,
    });
  } else if (match.status === 'AMBIGUOUS') {
    hasError = true;
    console.error(`[✖] AMBIGUOUS: Multiple students match "${p.query}":`);
    match.candidates.forEach((c) => console.error(`    - ${c.name} (${c.rollNumber}, ${c.school.name})`));
  } else {
    hasError = true;
    console.error(`[✖] NOT FOUND: No student matches "${p.query}".`);
    if (match.candidates.length > 0) {
      console.error(`    Suggestions:`);
      match.candidates.forEach((c) => console.error(`    - ${c.name} (${c.rollNumber})`));
    }
  }
});

// 3. Resolve Additional Participants
const participantSet = new Set(placedIds);
if (params.participants) {
  const pList = String(params.participants)
    .split(/[,;\n]+/)
    .map((s) => s.trim())
    .filter(Boolean);

  pList.forEach((pName) => {
    const match = matchStudent(pName);
    if (match.matched) {
      participantSet.add(match.matched.id);
    } else {
      console.warn(`[!] Warning: Unmatched participant name: "${pName}" (skipped)`);
    }
  });
}

if (hasError) {
  console.error('\n[ABORTED] Could not match all athletes. No files were modified.');
  process.exit(1);
}

// 4. Update or Insert Sub-Event
const subEventSlug = `${mainEventSlug}-${norm(subEventName)}`;
let existingSub = subEvents.find((s) => s.id === subEventSlug || (s.parentEventId === mainEventSlug && s.name.toLowerCase() === subEventName.toLowerCase()));

if (existingSub) {
  console.log(`\n[✔] Updating existing Sub-Event: ${existingSub.id}`);
  existingSub.placements = resolvedPlacements;
  const mergedParticipants = new Set([...existingSub.participantStudentIds, ...participantSet]);
  existingSub.participantStudentIds = Array.from(mergedParticipants);
} else {
  console.log(`\n[+] Creating new Sub-Event record: ${subEventSlug}`);
  const newSub = {
    id: subEventSlug,
    parentEventId: mainEventSlug,
    name: subEventName,
    sport: params.sport || existingMain.sport,
    division: params.division || 'Open',
    date: params.date || existingMain.date,
    venue: params.venue || existingMain.venue,
    summary: params.summary || `Official championship draw for ${subEventName}.`,
    placements: resolvedPlacements,
    participantStudentIds: Array.from(participantSet),
  };
  subEvents.push(newSub);
}

if (isDryRun) {
  console.log('\n[DRY RUN] All validation checks passed successfully. No disk changes were written.');
  process.exit(0);
}

// Save Files
fs.writeFileSync(mainEventsPath, JSON.stringify(mainEvents, null, 2), 'utf8');
fs.writeFileSync(subEventsPath, JSON.stringify(subEvents, null, 2), 'utf8');

console.log('\n[SUCCESS] Updated main_events.json and event_records.json successfully!');
console.log(`Total participants registered in sub-event: ${participantSet.size}`);
console.log('Leaderboards, student profiles, and tournament standings have automatically synchronized.');

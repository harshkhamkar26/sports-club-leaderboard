#!/usr/bin/env node

/**
 * UAI Sports Club — Result Recorder & Synchronizer
 * 
 * Usage:
 *   node scripts/add_result.js --event "Table Tennis Championship" --first "Bhavya Jindal" --second "Akhil Barman" --third "Sahil S"
 * 
 * Flags:
 *   --event      Event name (e.g. "Basketball Finals", "Chess Blitz")
 *   --parent     Optional parent event (e.g. "Carnival")
 *   --sport      Optional sport name (defaults to Badminton, Pool, Cricket, or Multi-Sport)
 *   --first      1st Place Name (+5 PTS, Gold)
 *   --second     2nd Place Name (+3 PTS, Silver)
 *   --third      3rd Place Name (+1 PT, Bronze)
 *   --venue      Optional venue
 *   --date       Optional date
 *   --dry-run    Simulate matching without saving
 */

const fs = require('fs');
const path = require('path');

const studentsPath = path.join(__dirname, '../src/data/students.json');
const eventsPath = path.join(__dirname, '../src/data/event_records.json');

const students = JSON.parse(fs.readFileSync(studentsPath, 'utf8'));
const events = JSON.parse(fs.readFileSync(eventsPath, 'utf8'));

// Helper to normalize strings for robust fuzzy matching
function norm(str) {
  return String(str || '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

function matchStudent(queryName, genderHint = null) {
  const q = String(queryName || '').trim();
  if (!q) return { matched: null, candidates: [], status: 'EMPTY' };

  const qn = norm(q);

  // 1. Exact match on full name
  const exact = students.filter(s => s.name.toLowerCase() === q.toLowerCase());
  if (exact.length === 1) return { matched: exact[0], candidates: exact, status: 'EXACT' };
  if (exact.length > 1) {
    if (genderHint) {
      const gMatch = exact.filter(s => s.gender === genderHint);
      if (gMatch.length === 1) return { matched: gMatch[0], candidates: gMatch, status: 'EXACT_GENDER' };
    }
    return { matched: null, candidates: exact, status: 'AMBIGUOUS' };
  }

  // 2. Normalized full match (ignoring spaces, punctuation)
  const normMatches = students.filter(s => norm(s.name) === qn);
  if (normMatches.length === 1) return { matched: normMatches[0], candidates: normMatches, status: 'NORM' };

  // 3. Match by Roll Number / Registration ID
  const rollMatch = students.filter(s => s.rollNumber.toLowerCase() === q.toLowerCase() || (s.registrationId && s.registrationId.toLowerCase() === q.toLowerCase()));
  if (rollMatch.length === 1) return { matched: rollMatch[0], candidates: rollMatch, status: 'ROLL_MATCH' };

  // 4. Token containment (all words in query must exist in student name)
  const tokens = q.toLowerCase().split(/\s+/).filter(t => t.length > 1);
  const tokenMatches = students.filter(s => {
    const sLower = s.name.toLowerCase();
    return tokens.every(tok => sLower.includes(tok));
  });

  if (tokenMatches.length === 1) return { matched: tokenMatches[0], candidates: tokenMatches, status: 'TOKEN_MATCH' };
  if (tokenMatches.length > 1) {
    if (genderHint) {
      const gMatch = tokenMatches.filter(s => s.gender === genderHint);
      if (gMatch.length === 1) return { matched: gMatch[0], candidates: gMatch, status: 'TOKEN_GENDER' };
    }
    return { matched: null, candidates: tokenMatches, status: 'AMBIGUOUS' };
  }

  // 5. Partial suggestions
  const partials = students.filter(s => {
    return tokens.some(tok => s.name.toLowerCase().includes(tok));
  }).slice(0, 5);

  return { matched: null, candidates: partials, status: 'NOT_FOUND' };
}

// Parse CLI Arguments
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

if (!params.event || !params.first || !params.second || !params.third) {
  console.log(`
======================================================================
  UAI SPORTS CLUB — AUTOMATED RESULT ADDER
======================================================================
Usage:
  node scripts/add_result.js --event "<Event Name>" --first "<1st Place Name>" --second "<2nd Place Name>" --third "<3rd Place Name>"

Options:
  --parent     Parent Championship (e.g. "Carnival")
  --sport      Sport (e.g. "Badminton", "Table Tennis", "Chess", "Cricket")
  --venue      Venue name (default: "UAI Sports Arena")
  --date       Date string (default: "February 2026")
  --dry-run    Validate matching without writing changes
======================================================================
`);
  process.exit(1);
}

const eventName = params.event;
const firstQuery = params.first;
const secondQuery = params.second;
const thirdQuery = params.third;
const isDryRun = !!params['dry-run'];

console.log(`\nProcessing result for: "${eventName}"`);
console.log('--------------------------------------------------');

// Match 1st Place
const m1 = matchStudent(firstQuery);
// Match 2nd Place
const m2 = matchStudent(secondQuery);
// Match 3rd Place
const m3 = matchStudent(thirdQuery);

let hasError = false;

function reportMatch(place, query, m) {
  if (m.matched) {
    console.log(`[✔] ${place} Place: "${query}" matched -> ${m.matched.name} (${m.matched.rollNumber}, ${m.matched.school.short})`);
  } else if (m.status === 'AMBIGUOUS') {
    hasError = true;
    console.error(`[✖] AMBIGUOUS: Multiple students match "${query}" for ${place} place:`);
    m.candidates.forEach(c => console.error(`    - ${c.name} (${c.rollNumber}, ${c.school.name}, ${c.year})`));
    console.error(`    Please specify by full official name or Registration ID.`);
  } else {
    hasError = true;
    console.error(`[✖] NOT FOUND: No student matches "${query}" for ${place} place.`);
    if (m.candidates.length > 0) {
      console.error(`    Did you mean:`);
      m.candidates.forEach(c => console.error(`    - ${c.name} (${c.rollNumber}, ${c.school.short})`));
    }
  }
}

reportMatch('1st (Gold, 5 PTS)', firstQuery, m1);
reportMatch('2nd (Silver, 3 PTS)', secondQuery, m2);
reportMatch('3rd (Bronze, 1 PT)', thirdQuery, m3);

if (hasError) {
  console.error('\n[ABORTED] Could not unambiguously match all athletes. No files modified.');
  process.exit(1);
}

// Check for same student in multiple positions in one event
const studentIds = [m1.matched.id, m2.matched.id, m3.matched.id];
const uniqueIds = new Set(studentIds);
if (uniqueIds.size < studentIds.length) {
  console.error('\n[ABORTED] Rule violation: The same student cannot be placed in two positions in the same event!');
  process.exit(1);
}

// Generate Event Record
const eventSlug = eventName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
let existingEvent = events.find(e => e.id === eventSlug || e.name.toLowerCase() === eventName.toLowerCase());

if (existingEvent) {
  console.log(`\nUpdating existing event: ${existingEvent.id}`);
  existingEvent.placements = [
    { position: 1, medal: 'GOLD', points: 5, studentIds: [m1.matched.id], note: `${eventName} Champion` },
    { position: 2, medal: 'SILVER', points: 3, studentIds: [m2.matched.id], note: `${eventName} Runner-Up` },
    { position: 3, medal: 'BRONZE', points: 1, studentIds: [m3.matched.id], note: `${eventName} 3rd Place` },
  ];
  const participantSet = new Set(existingEvent.participantStudentIds || []);
  studentIds.forEach(id => participantSet.add(id));
  existingEvent.participantStudentIds = Array.from(participantSet);
} else {
  console.log(`\nCreating new event record: ${eventSlug}`);
  const newEvent = {
    id: eventSlug,
    name: eventName,
    parentEvent: params.parent || null,
    sport: params.sport || 'Multi-Sport',
    division: params.division || 'Open',
    date: params.date || 'February 2026',
    venue: params.venue || 'UAI Sports Arena',
    summary: params.summary || `Official campus championship tournament for ${eventName}. Points awarded: 1st = 5 PTS, 2nd = 3 PTS, 3rd = 1 PT.`,
    scoringScheme: { gold: 5, silver: 3, bronze: 1, participation: 0 },
    placements: [
      { position: 1, medal: 'GOLD', points: 5, studentIds: [m1.matched.id], note: `${eventName} Champion` },
      { position: 2, medal: 'SILVER', points: 3, studentIds: [m2.matched.id], note: `${eventName} Runner-Up` },
      { position: 3, medal: 'BRONZE', points: 1, studentIds: [m3.matched.id], note: `${eventName} 3rd Place` },
    ],
    participantStudentIds: studentIds,
  };
  events.push(newEvent);
}

if (isDryRun) {
  console.log('\n[DRY RUN] Completed validation successfully. No changes written.');
  process.exit(0);
}

fs.writeFileSync(eventsPath, JSON.stringify(events, null, 2), 'utf8');
console.log('\n[SUCCESS] Updated src/data/event_records.json successfully!');
console.log('Points, medals, ranks, and leaderboards across all pages have automatically synchronized.');
console.log('--------------------------------------------------');
console.log(`  🥇 1st: ${m1.matched.name} (+5 PTS)`);
console.log(`  🥈 2nd: ${m2.matched.name} (+3 PTS)`);
console.log(`  🥉 3rd: ${m3.matched.name} (+1 PT)`);
console.log('--------------------------------------------------\n');

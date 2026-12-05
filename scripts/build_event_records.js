const fs = require('fs');
const path = require('path');

const students = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../src/data/students.json'), 'utf8'));
const studentMap = new Map(students.map(s => [s.id, s]));

const existingRecords = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../src/data/event_records.json'), 'utf8'));
const existingMap = new Map(existingRecords.map(r => [r.id, r]));

// Helper to get participants from existing records filtered strictly by target gender (idempotent across reruns)
function pickByGender(sourceIds, targetGender, extraIds = []) {
  const ids = Array.isArray(sourceIds) ? sourceIds : [sourceIds];
  const raw = ids.flatMap(id => existingMap.get(id)?.participantStudentIds || []);
  const set = new Set();
  [...raw, ...extraIds].forEach(id => {
    const st = studentMap.get(id);
    if (st && st.gender === targetGender) {
      set.add(id);
    }
  });
  return Array.from(set);
}

const subEvents = [
  // ─── SHUTTLE SHOWDOWN (BADMINTON) ───────────────────────────────────────────
  {
    id: 'shuttle-showdown-ms',
    parentEventId: 'shuttle-showdown',
    sportId: 'badminton',
    sport: 'Badminton',
    name: "Men's Singles",
    division: "Men's Singles",
    category: 'MEN',
    eventType: 'INDIVIDUAL',
    status: 'COMPLETED',
    date: 'October 24, 2026',
    venue: 'UAi Main Indoor Sports Complex, Karjat',
    summary: 'High-intensity singles tournament featuring 46 competitors in a single-elimination bracket. Sahil S fought through four rounds, overcoming Siddhu 21-17, 21-19 in the championship final.',
    placements: [
      { position: 1, studentIds: ['UAI02MBA2535'], note: "Men's Singles Champion" },
      { position: 2, studentIds: ['UAI02MBA26035'], note: "Men's Singles Runner-Up" },
      { position: 3, studentIds: ['UAI02MBD26005'], note: "Men's Singles 3rd Place" },
      { position: 4, studentIds: ['UAI04BBA2541'], note: "Men's Singles 4th Place" }
    ],
    participantStudentIds: pickByGender('shuttle-showdown-ms', 'MALE', ['UAI02MBA2535', 'UAI02MBA26035', 'UAI02MBD26005', 'UAI04BBA2541'])
  },
  {
    id: 'shuttle-showdown-ws',
    parentEventId: 'shuttle-showdown',
    sportId: 'badminton',
    sport: 'Badminton',
    name: "Women's Singles",
    division: "Women's Singles",
    category: 'WOMEN',
    eventType: 'INDIVIDUAL',
    status: 'COMPLETED',
    date: 'October 24, 2026',
    venue: 'UAi Main Indoor Sports Complex, Karjat',
    summary: 'Fierce singles competition highlighting precise drop shots and court coverage. Janhavi Patil claimed gold over Harshi Meghana.',
    placements: [
      { position: 1, studentIds: ['UAI10BSP2506'], note: "Women's Singles Champion" },
      { position: 2, studentIds: ['UAI02BI12533'], note: "Women's Singles Runner-Up" },
      { position: 3, studentIds: ['UAI10BSP2403'], note: "Women's Singles 3rd Place" },
      { position: 4, studentIds: ['UAI02MBA26036'], note: "Women's Singles 4th Place" }
    ],
    participantStudentIds: pickByGender('shuttle-showdown-ws', 'FEMALE', ['UAI10BSP2506', 'UAI02BI12533', 'UAI10BSP2403', 'UAI02MBA26036'])
  },
  {
    id: 'shuttle-showdown-md',
    parentEventId: 'shuttle-showdown',
    sportId: 'badminton',
    sport: 'Badminton',
    name: "Men's Doubles",
    division: "Men's Doubles",
    category: 'MEN',
    eventType: 'TEAM',
    status: 'COMPLETED',
    date: 'October 25, 2026',
    venue: 'UAi Main Indoor Sports Complex, Karjat',
    summary: 'Electrifying collegiate doubles clashes. Akhil Barman and Bhavya Jindal (School of AI) took Gold over Adish Ajmera and Shreyansh Arora.',
    placements: [
      { position: 1, studentIds: ['UAI05BT12405', 'UAI05BT22509'], teamName: 'Akhil & Bhavya (SOAIF)', teamSchoolCode: 'SOAIF', note: "Men's Doubles Champions" },
      { position: 2, studentIds: ['UAI02MFC2547', 'UAI04BBA2648'], teamName: 'Adish & Shreyansh (SOM-PG)', teamSchoolCode: 'SOM-PG', note: "Men's Doubles Runners-Up" },
      { position: 3, studentIds: ['UAI05BT12421', 'UAI02MFC26008'], teamName: 'Krishna & Sushant (SOAIF)', teamSchoolCode: 'SOAIF', note: "Men's Doubles 3rd Place" },
      { position: 4, studentIds: ['UAI04BBA2541', 'UAI02MBD26085'], teamName: 'Vatsal & Krishna K (SOM-UG)', teamSchoolCode: 'SOM-UG', note: "Men's Doubles 4th Place" }
    ],
    participantStudentIds: pickByGender('shuttle-showdown-md', 'MALE', ['UAI05BT12405', 'UAI05BT22509', 'UAI02MFC2547', 'UAI04BBA2648', 'UAI05BT12421', 'UAI02MFC26008', 'UAI04BBA2541', 'UAI02MBD26085'])
  },
  {
    id: 'shuttle-showdown-wd',
    parentEventId: 'shuttle-showdown',
    sportId: 'badminton',
    sport: 'Badminton',
    name: "Women's Doubles",
    division: "Women's Doubles",
    category: 'WOMEN',
    eventType: 'TEAM',
    status: 'COMPLETED',
    date: 'October 25, 2026',
    venue: 'UAi Main Indoor Sports Complex, Karjat',
    summary: 'High-speed doubles showdown. Janhavi Patil and Gauri Paricharak defeated Hritiza Bandral and Mohi Jain in the championship final.',
    placements: [
      { position: 1, studentIds: ['UAI10BSP2506', 'UAI08BTS2503'], teamName: 'Janhavi & Gauri (SOLA)', teamSchoolCode: 'SOLA', note: "Women's Doubles Champions" },
      { position: 2, studentIds: ['UAI02MBD26029', 'UAI02BI12529'], teamName: 'Hritiza & Mohi (SOM-PG)', teamSchoolCode: 'SOM-PG', note: "Women's Doubles Runners-Up" },
      { position: 3, studentIds: ['UAI02BI12525', 'UAI02BI12533'], teamName: 'Siri & Harshi (SOM-PG)', teamSchoolCode: 'SOM-PG', note: "Women's Doubles 3rd Place" },
      { position: 4, studentIds: ['UAI02MBA26031', 'UAI02MBA26027'], teamName: 'Sanchita & Riddhi (SOM-PG)', teamSchoolCode: 'SOM-PG', note: "Women's Doubles 4th Place" }
    ],
    participantStudentIds: pickByGender('shuttle-showdown-wd', 'FEMALE', ['UAI10BSP2506', 'UAI08BTS2503', 'UAI02MBD26029', 'UAI02BI12529', 'UAI02BI12525', 'UAI02BI12533', 'UAI02MBA26031', 'UAI02MBA26027'])
  },
  {
    id: 'shuttle-showdown-xd-men',
    parentEventId: 'shuttle-showdown',
    sportId: 'badminton',
    sport: 'Badminton',
    name: "Badminton Open Bracket (Men)",
    division: "Men's Open Singles",
    category: 'MEN',
    eventType: 'INDIVIDUAL',
    status: 'COMPLETED',
    date: 'October 26, 2026',
    venue: 'UAi Main Indoor Sports Complex, Karjat',
    summary: "Men's open knockout bracket from Shuttle Showdown concluding with Bhavya Jindal taking top honors ahead of Talari Sandeep.",
    placements: [
      { position: 1, studentIds: ['UAI05BT22509'], note: "Open Bracket Champion (Men)" },
      { position: 2, studentIds: ['UAI05BT22548'], note: "Open Bracket Runner-Up (Men)" },
      { position: 3, studentIds: ['UAI02MBA26046'], note: "Open Bracket 3rd Place (Men)" },
      { position: 4, studentIds: ['UAI05BT22430'], note: "Open Bracket 4th Place (Men)" }
    ],
    participantStudentIds: pickByGender(['shuttle-showdown-xd-men', 'shuttle-showdown-xd'], 'MALE', ['UAI05BT22509', 'UAI05BT22548', 'UAI02MBA26046', 'UAI05BT22430'])
  },
  {
    id: 'shuttle-showdown-xd-women',
    parentEventId: 'shuttle-showdown',
    sportId: 'badminton',
    sport: 'Badminton',
    name: "Badminton Open Bracket (Women)",
    division: "Women's Open Singles",
    category: 'WOMEN',
    eventType: 'INDIVIDUAL',
    status: 'COMPLETED',
    date: 'October 26, 2026',
    venue: 'UAi Main Indoor Sports Complex, Karjat',
    summary: "Women's open knockout bracket from Shuttle Showdown with Hritiza Bandral capturing Gold ahead of Palak Nilesh Dedhia.",
    placements: [
      { position: 1, studentIds: ['UAI02MBD26029'], note: "Open Bracket Champion (Women)" },
      { position: 2, studentIds: ['UAI04BBA2523'], note: "Open Bracket Runner-Up (Women)" },
      { position: 3, studentIds: ['UAI02MBA26009'], note: "Open Bracket 3rd Place (Women)" },
      { position: 4, studentIds: ['UAI02BI12533'], note: "Open Bracket 4th Place (Women)" }
    ],
    participantStudentIds: pickByGender(['shuttle-showdown-xd-women', 'shuttle-showdown-xd'], 'FEMALE', ['UAI02MBD26029', 'UAI04BBA2523', 'UAI02MBA26009', 'UAI02BI12533'])
  },

  // ─── CARNIVAL (BADMINTON, POOL, BOX CRICKET) ────────────────────────────────
  {
    id: 'carnival-badminton-men',
    parentEventId: 'carnival',
    sportId: 'badminton',
    sport: 'Badminton',
    name: "Carnival: Men's Doubles",
    division: "Men's Doubles",
    category: 'MEN',
    eventType: 'TEAM',
    status: 'COMPLETED',
    date: 'November 12, 2026',
    venue: 'Main Sports Complex',
    summary: "Festival Men's Doubles championship won by Bhavya Jindal & Akhil Barman (SOAIF).",
    placements: [
      { position: 1, studentIds: ['UAI05BT22509', 'UAI05BT12405'], teamName: 'Bhavya & Akhil (SOAIF)', teamSchoolCode: 'SOAIF', note: 'Carnival Doubles Champions' },
      { position: 2, studentIds: ['UAI02MFC2547', 'UAI04BBA2648'], teamName: 'Adish & Shreyansh (SOM-PG)', teamSchoolCode: 'SOM-PG', note: 'Carnival Doubles Runners-Up' },
      { position: 3, studentIds: ['UAI05BT12421', 'UAI02MFC26008'], teamName: 'Krishna & Sushant (SOAIF)', teamSchoolCode: 'SOAIF', note: 'Carnival Doubles 3rd Place' },
      { position: 4, studentIds: ['UAI02MBA26011', 'UAI02MBD26048'], teamName: 'Darpan & Pushkar (SOM-PG)', teamSchoolCode: 'SOM-PG', note: 'Carnival Doubles 4th Place' }
    ],
    participantStudentIds: pickByGender(['carnival-badminton-men', 'carnival-badminton'], 'MALE', ['UAI05BT22509', 'UAI05BT12405', 'UAI02MFC2547', 'UAI04BBA2648', 'UAI05BT12421', 'UAI02MFC26008', 'UAI02MBA26011', 'UAI02MBD26048'])
  },
  {
    id: 'carnival-badminton-women',
    parentEventId: 'carnival',
    sportId: 'badminton',
    sport: 'Badminton',
    name: "Carnival: Women's Showcase",
    division: "Women's Exhibition Rounds",
    category: 'WOMEN',
    eventType: 'TEAM',
    status: 'COMPLETED',
    date: 'November 12, 2026',
    venue: 'Main Sports Complex',
    summary: "Carnival Women's Badminton exhibition participation division with 13 active competitors (no podium finishers recorded in exhibition heats).",
    placements: [],
    participantStudentIds: pickByGender(['carnival-badminton-women', 'carnival-badminton'], 'FEMALE')
  },
  {
    id: 'carnival-pool-men',
    parentEventId: 'carnival',
    sportId: 'pool-billiards',
    sport: 'Pool (Billiards)',
    name: 'Carnival: 8-Ball Pool (Men)',
    division: "Men's Singles Knockout",
    category: 'MEN',
    eventType: 'INDIVIDUAL',
    status: 'COMPLETED',
    date: 'November 13, 2026',
    venue: 'Student Activity Center — Billiards Lounge',
    summary: "Men's 8-Ball Pool tournament won by Param Hiteshbhai Shah (SOAIF) ahead of Antas Trivedi.",
    placements: [
      { position: 1, studentIds: ['UAI05BT22527'], note: 'Pool Champion (Gold)' },
      { position: 2, studentIds: ['UAI02MBA26007'], note: 'Pool Runner-Up (Silver)' },
      { position: 3, studentIds: ['UAI02MBA26011'], note: 'Pool 3rd Place (Bronze)' },
      { position: 4, studentIds: ['UAI02MBD26048'], note: 'Pool 4th Place' }
    ],
    participantStudentIds: pickByGender(['carnival-pool-men', 'carnival-pool'], 'MALE', ['UAI05BT22527', 'UAI02MBA26007', 'UAI02MBA26011', 'UAI02MBD26048'])
  },
  {
    id: 'carnival-pool-women',
    parentEventId: 'carnival',
    sportId: 'pool-billiards',
    sport: 'Pool (Billiards)',
    name: 'Carnival: 8-Ball Pool (Women)',
    division: "Women's Knockout",
    category: 'WOMEN',
    eventType: 'INDIVIDUAL',
    status: 'COMPLETED',
    date: 'November 13, 2026',
    venue: 'Student Activity Center — Billiards Lounge',
    summary: "Women's Billiards Lounge showcase heats featuring 13 cueists.",
    placements: [],
    participantStudentIds: pickByGender(['carnival-pool-women', 'carnival-pool'], 'FEMALE')
  },
  {
    id: 'carnival-box-cricket-men',
    parentEventId: 'carnival',
    sportId: 'cricket',
    sport: 'Cricket',
    name: 'Carnival: Box Cricket (Men)',
    division: "Men's 8-a-Side Turf League",
    category: 'MEN',
    eventType: 'TEAM',
    status: 'COMPLETED',
    date: 'November 14–15, 2026',
    venue: 'UAi Campus Floodlit Turf',
    summary: "High-voltage Men's Box Cricket under stadium floodlights won by Shivam Suman Gupta's squad (SOM-UG).",
    placements: [
      { position: 1, studentIds: ['UAI04BBA2428'], teamName: 'SOM-UG Titans (Capt. Shivam)', teamSchoolCode: 'SOM-UG', note: 'Box Cricket Champions (Gold)' },
      { position: 2, studentIds: ['UAI02MBD26017'], teamName: 'SOM-PG Strikers (Capt. Avesh)', teamSchoolCode: 'SOM-PG', note: 'Box Cricket Runners-Up (Silver)' },
      { position: 3, studentIds: ['UAI02MBD26049'], teamName: 'SOM-PG Warriors (Capt. Raj)', teamSchoolCode: 'SOM-PG', note: 'Box Cricket 3rd Place (Bronze)' }
    ],
    participantStudentIds: pickByGender(['carnival-box-cricket-men', 'carnival-box-cricket'], 'MALE', ['UAI04BBA2428', 'UAI02MBD26017', 'UAI02MBD26049'])
  },
  {
    id: 'carnival-box-cricket-women',
    parentEventId: 'carnival',
    sportId: 'cricket',
    sport: 'Cricket',
    name: 'Carnival: Box Cricket (Women)',
    division: "Women's Turf Championship",
    category: 'WOMEN',
    eventType: 'TEAM',
    status: 'COMPLETED',
    date: 'November 14–15, 2026',
    venue: 'UAi Campus Floodlit Turf',
    summary: "Women's Box Cricket floodlit league (fewer than 3 podium squads recorded; led by S Neharika Reddy's squad).",
    placements: [
      { position: 1, studentIds: ['UAI02MBA2534'], teamName: 'SOM-PG Valkyries (Capt. S Neharika)', teamSchoolCode: 'SOM-PG', note: "Women's Box Cricket Champions (Gold)" }
    ],
    participantStudentIds: pickByGender(['carnival-box-cricket-women', 'carnival-box-cricket'], 'FEMALE', ['UAI02MBA2534'])
  },

  // ─── VARSITY SEASON CHAMPIONSHIPS (ALL OTHER SPORTS — SEPARATED M/W) ────────
  {
    id: 'varsity-athletics-100m-men',
    parentEventId: 'varsity-championships',
    sportId: 'athletics',
    sport: 'Athletics',
    name: '100m Sprint (Men)',
    division: 'Track Finals',
    category: 'MEN',
    eventType: 'INDIVIDUAL',
    status: 'SCHEDULED',
    date: 'January 16, 2027',
    venue: 'UAi Main Athletics Track',
    summary: 'Premier 100-meter dash across all six university schools (Men).',
    placements: [],
    participantStudentIds: []
  },
  {
    id: 'varsity-athletics-100m-women',
    parentEventId: 'varsity-championships',
    sportId: 'athletics',
    sport: 'Athletics',
    name: '100m Sprint (Women)',
    division: 'Track Finals',
    category: 'WOMEN',
    eventType: 'INDIVIDUAL',
    status: 'SCHEDULED',
    date: 'January 16, 2027',
    venue: 'UAi Main Athletics Track',
    summary: 'Premier 100-meter dash across all six university schools (Women).',
    placements: [],
    participantStudentIds: []
  },
  {
    id: 'varsity-athletics-relay-men',
    parentEventId: 'varsity-championships',
    sportId: 'athletics',
    sport: 'Athletics',
    name: '4x100m Relay (Men)',
    division: 'Team Relay',
    category: 'MEN',
    eventType: 'TEAM',
    status: 'SCHEDULED',
    date: 'January 17, 2027',
    venue: 'UAi Main Athletics Track',
    summary: '4x100m inter-school men relay championship.',
    placements: [],
    participantStudentIds: []
  },
  {
    id: 'varsity-football-men',
    parentEventId: 'varsity-championships',
    sportId: 'football',
    sport: 'Football',
    name: "Men's Varsity Football Cup",
    division: '11-a-Side Knockout',
    category: 'MEN',
    eventType: 'TEAM',
    status: 'ONGOING',
    date: 'January 20–24, 2027',
    venue: 'UAi Main Arena Turf',
    summary: "Inter-school Men's 11-a-side football knockout cup.",
    placements: [],
    participantStudentIds: []
  },
  {
    id: 'varsity-football-women',
    parentEventId: 'varsity-championships',
    sportId: 'football',
    sport: 'Football',
    name: "Women's Varsity Football Cup",
    division: '7-a-Side Knockout',
    category: 'WOMEN',
    eventType: 'TEAM',
    status: 'SCHEDULED',
    date: 'January 22–24, 2027',
    venue: 'UAi Main Arena Turf',
    summary: "Inter-school Women's football championship.",
    placements: [],
    participantStudentIds: []
  },
  {
    id: 'varsity-basketball-men',
    parentEventId: 'varsity-championships',
    sportId: 'basketball',
    sport: 'Basketball',
    name: "Men's Basketball Championship",
    division: '5-on-5 Court League',
    category: 'MEN',
    eventType: 'TEAM',
    status: 'ONGOING',
    date: 'January 28–30, 2027',
    venue: 'UAi Indoor Basketball Court',
    summary: "Full-court Men's basketball inter-school playoff.",
    placements: [],
    participantStudentIds: []
  },
  {
    id: 'varsity-basketball-women',
    parentEventId: 'varsity-championships',
    sportId: 'basketball',
    sport: 'Basketball',
    name: "Women's Basketball Championship",
    division: '5-on-5 Court League',
    category: 'WOMEN',
    eventType: 'TEAM',
    status: 'SCHEDULED',
    date: 'January 29–30, 2027',
    venue: 'UAi Indoor Basketball Court',
    summary: "Full-court Women's basketball inter-school playoff.",
    placements: [],
    participantStudentIds: []
  },
  {
    id: 'varsity-volleyball-men',
    parentEventId: 'varsity-championships',
    sportId: 'volleyball',
    sport: 'Volleyball',
    name: "Men's Volleyball Open",
    division: '6-a-Side Team Final',
    category: 'MEN',
    eventType: 'TEAM',
    status: 'SCHEDULED',
    date: 'February 2, 2027',
    venue: 'Outdoor Floodlit Volleyball Court',
    summary: "Inter-school Men's 6-a-side volleyball championship.",
    placements: [],
    participantStudentIds: []
  },
  {
    id: 'varsity-volleyball-women',
    parentEventId: 'varsity-championships',
    sportId: 'volleyball',
    sport: 'Volleyball',
    name: "Women's Volleyball Open",
    division: '6-a-Side Team Final',
    category: 'WOMEN',
    eventType: 'TEAM',
    status: 'SCHEDULED',
    date: 'February 3, 2027',
    venue: 'Outdoor Floodlit Volleyball Court',
    summary: "Inter-school Women's 6-a-side volleyball championship.",
    placements: [],
    participantStudentIds: []
  },
  {
    id: 'varsity-kabaddi-men',
    parentEventId: 'varsity-championships',
    sportId: 'kabaddi',
    sport: 'Kabaddi',
    name: "Men's Mat Kabaddi",
    division: 'Team Championship',
    category: 'MEN',
    eventType: 'TEAM',
    status: 'SCHEDULED',
    date: 'February 6, 2027',
    venue: 'UAi Indoor Combat Arena',
    summary: "Men's inter-school mat kabaddi championship.",
    placements: [],
    participantStudentIds: []
  },
  {
    id: 'varsity-khokho-women',
    parentEventId: 'varsity-championships',
    sportId: 'kho-kho',
    sport: 'Kho-Kho',
    name: "Women's Kho-Kho Championship",
    division: 'Team Championship',
    category: 'WOMEN',
    eventType: 'TEAM',
    status: 'SCHEDULED',
    date: 'February 7, 2027',
    venue: 'UAi Central Ground',
    summary: "Women's inter-school Kho-Kho championship.",
    placements: [],
    participantStudentIds: []
  },
  {
    id: 'varsity-tt-men',
    parentEventId: 'varsity-championships',
    sportId: 'table-tennis',
    sport: 'Table Tennis',
    name: "Men's Table Tennis Singles",
    division: 'Singles Draw',
    category: 'MEN',
    eventType: 'INDIVIDUAL',
    status: 'SCHEDULED',
    date: 'February 10, 2027',
    venue: 'Student Activity Center',
    summary: "Men's Table Tennis knockout singles championship.",
    placements: [],
    participantStudentIds: []
  },
  {
    id: 'varsity-tt-women',
    parentEventId: 'varsity-championships',
    sportId: 'table-tennis',
    sport: 'Table Tennis',
    name: "Women's Table Tennis Singles",
    division: 'Singles Draw',
    category: 'WOMEN',
    eventType: 'INDIVIDUAL',
    status: 'SCHEDULED',
    date: 'February 10, 2027',
    venue: 'Student Activity Center',
    summary: "Women's Table Tennis knockout singles championship.",
    placements: [],
    participantStudentIds: []
  },
  {
    id: 'varsity-swimming-men',
    parentEventId: 'varsity-championships',
    sportId: 'swimming',
    sport: 'Swimming',
    name: "Men's 50m Freestyle",
    division: 'Aquatics Heat & Final',
    category: 'MEN',
    eventType: 'INDIVIDUAL',
    status: 'SCHEDULED',
    date: 'February 14, 2027',
    venue: 'UAi Aquatic Center',
    summary: "Men's 50m freestyle sprint championship.",
    placements: [],
    participantStudentIds: []
  },
  {
    id: 'varsity-swimming-women',
    parentEventId: 'varsity-championships',
    sportId: 'swimming',
    sport: 'Swimming',
    name: "Women's 50m Freestyle",
    division: 'Aquatics Heat & Final',
    category: 'WOMEN',
    eventType: 'INDIVIDUAL',
    status: 'SCHEDULED',
    date: 'February 14, 2027',
    venue: 'UAi Aquatic Center',
    summary: "Women's 50m freestyle sprint championship.",
    placements: [],
    participantStudentIds: []
  },
  {
    id: 'varsity-chess-men',
    parentEventId: 'varsity-championships',
    sportId: 'chess',
    sport: 'Chess',
    name: "Men's Rapid Chess Classic",
    division: 'Swiss 7-Round',
    category: 'MEN',
    eventType: 'INDIVIDUAL',
    status: 'SCHEDULED',
    date: 'February 16, 2027',
    venue: 'Academic Seminar Hall B',
    summary: "Men's 7-round Swiss rapid chess championship.",
    placements: [],
    participantStudentIds: []
  },
  {
    id: 'varsity-chess-women',
    parentEventId: 'varsity-championships',
    sportId: 'chess',
    sport: 'Chess',
    name: "Women's Rapid Chess Classic",
    division: 'Swiss 7-Round',
    category: 'WOMEN',
    eventType: 'INDIVIDUAL',
    status: 'SCHEDULED',
    date: 'February 16, 2027',
    venue: 'Academic Seminar Hall B',
    summary: "Women's 7-round Swiss rapid chess championship.",
    placements: [],
    participantStudentIds: []
  },
  {
    id: 'varsity-hockey-men',
    parentEventId: 'varsity-championships',
    sportId: 'hockey',
    sport: 'Hockey',
    name: "Men's Turf Hockey Cup",
    division: 'Team Final',
    category: 'MEN',
    eventType: 'TEAM',
    status: 'SCHEDULED',
    date: 'February 20, 2027',
    venue: 'UAi AstroTurf Field',
    summary: "Men's inter-school turf field hockey championship.",
    placements: [],
    participantStudentIds: []
  }
];

// Validation & Output
let errors = 0;
subEvents.forEach(rec => {
  const placedInEvent = new Set();
  const expectedGender = rec.category === 'MEN' ? 'MALE' : 'FEMALE';

  // Ensure every participant matches event category
  rec.participantStudentIds.forEach(pid => {
    const st = studentMap.get(pid);
    if (!st) {
      console.error(`[Error] Participant ${pid} in ${rec.id} not found in master students!`);
      errors++;
    } else if (st.gender !== expectedGender) {
      console.error(`[Error] Gender mismatch: ${pid} (${st.gender}) in ${rec.id} (${rec.category})!`);
      errors++;
    }
  });

  // Check placements
  rec.placements.forEach(plc => {
    plc.studentIds.forEach(id => {
      const s = studentMap.get(id);
      if (!s) {
        console.error(`[Error] Student ID ${id} in ${rec.id} does not exist in master data!`);
        errors++;
      } else if (s.gender !== expectedGender) {
        console.error(`[Error] Placed student ${id} (${s.gender}) does not match ${rec.id} (${rec.category})!`);
        errors++;
      }
      if (placedInEvent.has(id)) {
        console.error(`[Error] Student ID ${id} placed multiple times in ${rec.id}!`);
        errors++;
      }
      placedInEvent.add(id);
      if (!rec.participantStudentIds.includes(id)) {
        console.error(`[Error] Placed student ${id} missing from participantStudentIds in ${rec.id}!`);
        errors++;
      }
    });
  });
});

if (errors === 0) {
  fs.writeFileSync(path.resolve(__dirname, '../src/data/event_records.json'), JSON.stringify(subEvents, null, 2), 'utf8');
  console.log(`SUCCESS: Wrote ${subEvents.length} strictly category-separated events with 0 errors to src/data/event_records.json!`);
} else {
  console.error(`FAILED with ${errors} validation errors!`);
  process.exit(1);
}

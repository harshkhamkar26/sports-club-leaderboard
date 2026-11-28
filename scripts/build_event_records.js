const fs = require('fs');
const path = require('path');

const students = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../src/data/students.json'), 'utf8'));
const studentMap = new Map(students.map(s => [s.id, s]));

// Existing event records to preserve participant lists
const existingRecords = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../src/data/event_records.json'), 'utf8'));
const existingMap = new Map(existingRecords.map(r => [r.id, r]));

const subEvents = [
  {
    id: 'shuttle-showdown-ms',
    parentEventId: 'shuttle-showdown',
    name: "Men's Singles",
    sport: 'Badminton',
    division: "Men's Singles",
    date: 'October 24, 2026',
    venue: 'UAI Main Indoor Sports Complex, Karjat',
    summary: 'High-intensity singles tournament featuring 32 competitors in a single-elimination bracket. Sahil S fought through four rounds, overcoming Siddhu 21-17, 21-19 in a marathon championship final.',
    placements: [
      { position: 1, studentIds: ['UAI02MBA2535'], note: "Men's Singles Champion" },
      { position: 2, studentIds: ['UAI02MBA26035'], note: "Men's Singles Runner-Up" },
      { position: 3, studentIds: ['UAI02MBD26005'], note: "Men's Singles Semifinalist (Podium)" },
      { position: 4, studentIds: ['UAI04BBA2541'], note: "Men's Singles Semifinalist (4th Place)" }
    ]
  },
  {
    id: 'shuttle-showdown-ws',
    parentEventId: 'shuttle-showdown',
    name: "Women's Singles",
    sport: 'Badminton',
    division: "Women's Singles",
    date: 'October 24, 2026',
    venue: 'UAI Main Indoor Sports Complex, Karjat',
    summary: 'Fierce singles competition highlighting precise drop shots and lightning court coverage. Janhavi Patil dominated her way to the title, defeating Harshi Meghana in the final.',
    placements: [
      { position: 1, studentIds: ['UAI10BSP2506'], note: "Women's Singles Champion" },
      { position: 2, studentIds: ['UAI02BI12533'], note: "Women's Singles Runner-Up" },
      { position: 3, studentIds: ['UAI10BSP2403'], note: "Women's Singles Semifinalist (Podium)" },
      { position: 4, studentIds: ['UAI02MBA26036'], note: "Women's Singles Semifinalist (4th Place)" }
    ]
  },
  {
    id: 'shuttle-showdown-md',
    parentEventId: 'shuttle-showdown',
    name: "Men's Doubles",
    sport: 'Badminton',
    division: "Men's Doubles",
    date: 'October 25, 2026',
    venue: 'UAI Main Indoor Sports Complex, Karjat',
    summary: 'Electrifying collegiate doubles clashes. Akhil Barman and Bhavya Jindal paired seamlessly to take gold over runners-up Adish Ajmera and Shreyansh Arora.',
    placements: [
      { position: 1, studentIds: ['UAI05BT12405', 'UAI05BT22509'], note: "Men's Doubles Champions" },
      { position: 2, studentIds: ['UAI02MFC2547', 'UAI04BBA2648'], note: "Men's Doubles Runners-Up" },
      { position: 3, studentIds: ['UAI05BT12421', 'UAI02MFC26008'], note: "Men's Doubles Semifinalists (Podium)" },
      { position: 4, studentIds: ['UAI04BBA2541', 'UAI02MBD26085'], note: "Men's Doubles Semifinalists (4th Place)" }
    ]
  },
  {
    id: 'shuttle-showdown-wd',
    parentEventId: 'shuttle-showdown',
    name: "Women's Doubles",
    sport: 'Badminton',
    division: "Women's Doubles",
    date: 'October 25, 2026',
    venue: 'UAI Main Indoor Sports Complex, Karjat',
    summary: 'High-speed doubles showdown. Janhavi Patil and Gauri Paricharak triumphed in a thrilling championship showdown against Hritiza Bandral and Mohi Jain.',
    placements: [
      { position: 1, studentIds: ['UAI10BSP2506', 'UAI08BTS2503'], note: "Women's Doubles Champions" },
      { position: 2, studentIds: ['UAI02MBD26029', 'UAI02BI12529'], note: "Women's Doubles Runners-Up" },
      { position: 3, studentIds: ['UAI02BI12525', 'UAI02BI12533'], note: "Women's Doubles Semifinalists (Podium)" },
      { position: 4, studentIds: ['UAI02MBA26031', 'UAI02MBA26027'], note: "Women's Doubles Semifinalists (4th Place)" }
    ]
  },
  {
    id: 'shuttle-showdown-xd',
    parentEventId: 'shuttle-showdown',
    name: 'Mixed Doubles',
    sport: 'Badminton',
    division: 'Mixed Doubles',
    date: 'October 26, 2026',
    venue: 'UAI Main Indoor Sports Complex, Karjat',
    summary: 'Tactical excellence in mixed court partnerships. Hritiza Bandral and Bhavya Jindal claimed the mixed doubles title over Palak Dedhia and Talari Sandeep.',
    placements: [
      { position: 1, studentIds: ['UAI02MBD26029', 'UAI05BT22509'], note: 'Mixed Doubles Champions' },
      { position: 2, studentIds: ['UAI04BBA2523', 'UAI05BT22548'], note: 'Mixed Doubles Runners-Up' },
      { position: 3, studentIds: ['UAI02MBA26009', 'UAI02MBA26046'], note: 'Mixed Doubles Semifinalists (Podium)' },
      { position: 4, studentIds: ['UAI02BI12533', 'UAI05BT22430'], note: 'Mixed Doubles Semifinalists (4th Place)' }
    ]
  },
  {
    id: 'carnival-badminton',
    parentEventId: 'carnival',
    name: 'Carnival: Badminton',
    sport: 'Badminton',
    division: 'Doubles Championship',
    date: 'November 12, 2026',
    venue: 'Main Sports Complex',
    summary: 'Festival doubles competition featuring top-tier team chemistry and lightning rallies.',
    placements: [
      { position: 1, studentIds: ['UAI05BT22509', 'UAI05BT12405'], note: 'Carnival Badminton Champions' },
      { position: 2, studentIds: ['UAI02MFC2547', 'UAI04BBA2648'], note: 'Carnival Badminton Runners-Up' },
      { position: 3, studentIds: ['UAI05BT12421', 'UAI02MFC26008'], note: 'Carnival Badminton Semifinalists (Podium)' },
      { position: 4, studentIds: ['UAI02MBA26011', 'UAI02MBD26048'], note: 'Carnival Badminton 4th Place' }
    ]
  },
  {
    id: 'carnival-pool',
    parentEventId: 'carnival',
    name: 'Carnival: 8-Ball Pool',
    sport: 'Pool (Billiards)',
    division: 'Open Singles Knockout',
    date: 'November 13, 2026',
    venue: 'Student Activity Center — Billiards Lounge',
    summary: 'Tactical green-baize showdown with potting consistency and cue ball mastery.',
    placements: [
      { position: 1, studentIds: ['UAI05BT22527'], note: 'Pool Champion (Gold Medalist)' },
      { position: 2, studentIds: ['UAI02MBA26007'], note: 'Pool Runner-Up (Silver Medalist)' },
      { position: 3, studentIds: ['UAI02MBA26011'], note: 'Pool 3rd Place (Bronze Medalist)' },
      { position: 4, studentIds: ['UAI02MBD26048'], note: 'Pool 4th Place' }
    ]
  },
  {
    id: 'carnival-box-cricket',
    parentEventId: 'carnival',
    name: 'Carnival: Box Cricket',
    sport: 'Box Cricket',
    division: '8-a-side Turf League',
    date: 'November 14–15, 2026',
    venue: 'UAI Campus Floodlit Turf',
    summary: 'High-voltage gully cricket under stadium floodlights with thrilling finishes.',
    placements: [
      { position: 1, studentIds: ['UAI04BBA2428'], note: 'Box Cricket Champions (Gold)' },
      { position: 2, studentIds: ['UAI02MBA2534'], note: 'Box Cricket Runners-Up (Silver)' },
      { position: 3, studentIds: ['UAI02MBD26017'], note: 'Box Cricket 3rd Place (Bronze)' },
      { position: 4, studentIds: ['UAI02MBD26049'], note: 'Box Cricket 4th Place' }
    ]
  }
];

// Build merged records ensuring all placed students are in participantStudentIds
// AND strictly respecting gender divisions (MS/MD = Male only, WS/WD = Female only)
const outputRecords = subEvents.map(sub => {
  const existing = existingMap.get(sub.id) || existingMap.get(sub.id.replace('carnival-box-cricket', 'carnival-cricket'));
  const rawList = existing ? existing.participantStudentIds : [];
  const participantSet = new Set();

  rawList.forEach(id => {
    const s = studentMap.get(id);
    if (!s) return;
    if (sub.id.includes('-ms') || sub.id.includes('-md')) {
      if (s.gender === 'MALE') participantSet.add(id);
    } else if (sub.id.includes('-ws') || sub.id.includes('-wd')) {
      if (s.gender === 'FEMALE') participantSet.add(id);
    } else {
      participantSet.add(id);
    }
  });

  // Ensure all placed students are in participants
  sub.placements.forEach(plc => {
    plc.studentIds.forEach(id => {
      participantSet.add(id);
    });
  });

  return {
    id: sub.id,
    parentEventId: sub.parentEventId,
    name: sub.name,
    sport: sub.sport,
    division: sub.division,
    date: sub.date,
    venue: sub.venue,
    summary: sub.summary,
    placements: sub.placements,
    participantStudentIds: Array.from(participantSet)
  };
});

// Validate constraints:
let errors = 0;
outputRecords.forEach(rec => {
  const placedInEvent = new Set();
  rec.placements.forEach(plc => {
    plc.studentIds.forEach(id => {
      const s = studentMap.get(id);
      if (!s) {
        console.error(`[Error] Student ID ${id} in ${rec.id} does not exist in master data!`);
        errors++;
      }
      if (placedInEvent.has(id)) {
        console.error(`[Error] Student ID ${id} is placed multiple times in ${rec.id}!`);
        errors++;
      }
      placedInEvent.add(id);
      if (!rec.participantStudentIds.includes(id)) {
        console.error(`[Error] Placed student ID ${id} missing from participantStudentIds in ${rec.id}!`);
        errors++;
      }

      // Check gender division
      if (rec.id.includes('-ms') || rec.id.includes('-md')) {
        if (s && s.gender !== 'MALE') {
          console.error(`[Error] Female student ${id} placed in men's division ${rec.id}!`);
          errors++;
        }
      }
      if (rec.id.includes('-ws') || rec.id.includes('-wd')) {
        if (s && s.gender !== 'FEMALE') {
          console.error(`[Error] Male student ${id} placed in women's division ${rec.id}!`);
          errors++;
        }
      }
    });
  });
});

if (errors === 0) {
  fs.writeFileSync(path.resolve(__dirname, '../src/data/event_records.json'), JSON.stringify(outputRecords, null, 2), 'utf8');
  console.log(`SUCCESS: Wrote ${outputRecords.length} sub-events with 0 errors to src/data/event_records.json!`);
} else {
  console.error(`FAILED with ${errors} validation errors!`);
  process.exit(1);
}

import studentsData from '../data/students.json';
import eventRecordsData from '../data/event_records.json';

export interface StudentMaster {
  id: string;
  srNo: number;
  name: string;
  registrationId: string | null;
  rollNumber: string;
  gender: 'MALE' | 'FEMALE' | 'OTHER';
  school: {
    name: string;
    code: string;
    short: string;
    color: string;
  };
  department: string;
  program: string;
  year: string;
  className: string;
  house: string | null;
  photoUrl: string | null;
}

export interface AwardRecord {
  eventId: string;
  eventName: string;
  parentEvent: string | null;
  sport: string;
  division?: string;
  position: 1 | 2 | 3;
  medal: 'GOLD' | 'SILVER' | 'BRONZE';
  points: number;
  note: string;
}

export interface ComputedStudent extends StudentMaster {
  rank: number;
  totalPoints: number;
  eventsCount: number;
  medals: {
    gold: number;
    silver: number;
    bronze: number;
  };
  eventsParticipated: string[];
  awards: AwardRecord[];
  recentAwards: string[];
}

export interface EventPlacement {
  division?: string;
  position: 1 | 2 | 3;
  medal: 'GOLD' | 'SILVER' | 'BRONZE';
  points: number;
  studentIds: string[];
  note: string;
}

export interface EventRecord {
  id: string;
  name: string;
  parentEvent: string | null;
  sport: string;
  division?: string;
  date: string;
  venue: string;
  summary: string;
  scoringScheme: {
    gold: number;
    silver: number;
    bronze: number;
    participation: number;
  };
  placements: EventPlacement[];
  participantStudentIds: string[];
}

// ─── COMPUTATION CACHE ────────────────────────────────────────────────────────

let cachedComputedStudents: ComputedStudent[] | null = null;

export function computeAllStudents(): ComputedStudent[] {
  if (cachedComputedStudents) {
    return cachedComputedStudents;
  }

  const rawStudents = studentsData as StudentMaster[];
  const events = eventRecordsData as EventRecord[];

  // 1. Initialize map
  const studentMap = new Map<string, ComputedStudent>();
  for (const s of rawStudents) {
    studentMap.set(s.id, {
      ...s,
      rank: 0,
      totalPoints: 0,
      eventsCount: 0,
      medals: { gold: 0, silver: 0, bronze: 0 },
      eventsParticipated: [],
      awards: [],
      recentAwards: [],
    });
  }

  // 2. Track participation
  for (const ev of events) {
    for (const sid of ev.participantStudentIds) {
      const student = studentMap.get(sid);
      if (student) {
        if (!student.eventsParticipated.includes(ev.id)) {
          student.eventsParticipated.push(ev.id);
        }
      }
    }

    // 3. Track placements & points
    for (const plc of ev.placements) {
      for (const sid of plc.studentIds) {
        const student = studentMap.get(sid);
        if (student) {
          if (!student.eventsParticipated.includes(ev.id)) {
            student.eventsParticipated.push(ev.id);
          }

          if (plc.position === 1) student.medals.gold += 1;
          else if (plc.position === 2) student.medals.silver += 1;
          else if (plc.position === 3) student.medals.bronze += 1;

          student.totalPoints += plc.points;

          const award: AwardRecord = {
            eventId: ev.id,
            eventName: ev.name,
            parentEvent: ev.parentEvent,
            sport: ev.sport,
            division: ev.division,
            position: plc.position,
            medal: plc.medal,
            points: plc.points,
            note: plc.note,
          };
          student.awards.push(award);

          const medalIcon = plc.medal === 'GOLD' ? '🥇' : plc.medal === 'SILVER' ? '🥈' : '🥉';
          student.recentAwards.push(`${medalIcon} ${ev.name} — ${plc.note}`);
        }
      }
    }
  }

  // 4. Update eventsCount & calculate rank
  const allList = Array.from(studentMap.values());
  for (const s of allList) {
    s.eventsCount = s.eventsParticipated.length;
    // Verification audit: points must strictly equal formula
    const expectedPoints = s.medals.gold * 5 + s.medals.silver * 3 + s.medals.bronze * 1;
    if (s.totalPoints !== expectedPoints) {
      console.error(`Audit Mismatch for student ${s.id} (${s.name}): totalPoints=${s.totalPoints} != expected=${expectedPoints}`);
      s.totalPoints = expectedPoints;
    }
  }

  // 5. Sort for overall rank (Tie rule: Points DESC -> Golds DESC -> Silvers DESC -> Bronzes DESC -> Name ASC)
  const rankedList = [...allList].sort((a, b) => {
    if (b.totalPoints !== a.totalPoints) return b.totalPoints - a.totalPoints;
    if (b.medals.gold !== a.medals.gold) return b.medals.gold - a.medals.gold;
    if (b.medals.silver !== a.medals.silver) return b.medals.silver - a.medals.silver;
    if (b.medals.bronze !== a.medals.bronze) return b.medals.bronze - a.medals.bronze;
    return a.name.localeCompare(b.name);
  });

  rankedList.forEach((s, idx) => {
    s.rank = idx + 1;
  });

  cachedComputedStudents = rankedList;
  return cachedComputedStudents;
}

// ─── LEADERBOARD METHODS (STEP 6) ─────────────────────────────────────────────

export function getOverallLeaderboard(schoolFilter?: string): ComputedStudent[] {
  const all = computeAllStudents();
  let list = all;
  if (schoolFilter && schoolFilter !== 'All') {
    list = list.filter((s) => s.school.name === schoolFilter || s.school.code === schoolFilter);
  }
  return list;
}

export function getMenLeaderboard(schoolFilter?: string): ComputedStudent[] {
  const all = computeAllStudents().filter((s) => s.gender === 'MALE');
  let list = all;
  if (schoolFilter && schoolFilter !== 'All') {
    list = list.filter((s) => s.school.name === schoolFilter || s.school.code === schoolFilter);
  }
  return list;
}

export function getWomenLeaderboard(schoolFilter?: string): ComputedStudent[] {
  const all = computeAllStudents().filter((s) => s.gender === 'FEMALE');
  let list = all;
  if (schoolFilter && schoolFilter !== 'All') {
    list = list.filter((s) => s.school.name === schoolFilter || s.school.code === schoolFilter);
  }
  return list;
}

// ─── STEP 4: ORDER & ROSTER METHODS (SEQUENTIAL ROLL NUMBER + GENDER ORDER) ──

/**
 * Overall section (men and women): all men first, then all women.
 * Within each gender, sort sequentially by roll number/ID and group by batch/school.
 */
export function getStudentsSequentialOverall(schoolFilter?: string): {
  students: (ComputedStudent & { sequenceNumber: number })[];
  menCount: number;
  womenCount: number;
} {
  const all = computeAllStudents();
  let filtered = all;
  if (schoolFilter && schoolFilter !== 'All') {
    filtered = filtered.filter((s) => s.school.name === schoolFilter || s.school.code === schoolFilter);
  }

  const men = filtered
    .filter((s) => s.gender === 'MALE')
    .sort((a, b) => a.rollNumber.localeCompare(b.rollNumber, undefined, { numeric: true, sensitivity: 'base' }));

  const women = filtered
    .filter((s) => s.gender === 'FEMALE')
    .sort((a, b) => a.rollNumber.localeCompare(b.rollNumber, undefined, { numeric: true, sensitivity: 'base' }));

  const others = filtered
    .filter((s) => s.gender !== 'MALE' && s.gender !== 'FEMALE')
    .sort((a, b) => a.rollNumber.localeCompare(b.rollNumber, undefined, { numeric: true, sensitivity: 'base' }));

  const combined = [...men, ...women, ...others].map((s, index) => ({
    ...s,
    sequenceNumber: index + 1,
  }));

  return {
    students: combined,
    menCount: men.length,
    womenCount: women.length,
  };
}

/**
 * Men's section: men only, sequential by number, grouped by batch/school.
 */
export function getStudentsSequentialMen(schoolFilter?: string): (ComputedStudent & { sequenceNumber: number })[] {
  const all = computeAllStudents().filter((s) => s.gender === 'MALE');
  let filtered = all;
  if (schoolFilter && schoolFilter !== 'All') {
    filtered = filtered.filter((s) => s.school.name === schoolFilter || s.school.code === schoolFilter);
  }

  return filtered
    .sort((a, b) => a.rollNumber.localeCompare(b.rollNumber, undefined, { numeric: true, sensitivity: 'base' }))
    .map((s, index) => ({
      ...s,
      sequenceNumber: index + 1,
    }));
}

/**
 * Women's section: women only, sequential by number, grouped by batch/school.
 */
export function getStudentsSequentialWomen(schoolFilter?: string): (ComputedStudent & { sequenceNumber: number })[] {
  const all = computeAllStudents().filter((s) => s.gender === 'FEMALE');
  let filtered = all;
  if (schoolFilter && schoolFilter !== 'All') {
    filtered = filtered.filter((s) => s.school.name === schoolFilter || s.school.code === schoolFilter);
  }

  return filtered
    .sort((a, b) => a.rollNumber.localeCompare(b.rollNumber, undefined, { numeric: true, sensitivity: 'base' }))
    .map((s, index) => ({
      ...s,
      sequenceNumber: index + 1,
    }));
}

export function getAvailableSchools(): { name: string; code: string; short: string; count: number }[] {
  const all = computeAllStudents();
  const map = new Map<string, { name: string; code: string; short: string; count: number }>();
  for (const s of all) {
    const existing = map.get(s.school.name);
    if (existing) {
      existing.count += 1;
    } else {
      map.set(s.school.name, {
        name: s.school.name,
        code: s.school.code,
        short: s.school.short,
        count: 1,
      });
    }
  }
  return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
}

// ─── STEP 5: EVENTS & SUMMARIES ───────────────────────────────────────────────

export function getOfficialEvents() {
  const rawEvents = eventRecordsData as EventRecord[];
  const allStudents = computeAllStudents();
  const studentMap = new Map(allStudents.map((s) => [s.id, s]));

  return rawEvents.map((ev) => {
    const enrichedPlacements = ev.placements.map((plc) => ({
      ...plc,
      athletes: plc.studentIds.map((sid) => studentMap.get(sid)!).filter(Boolean),
    }));

    return {
      ...ev,
      placements: enrichedPlacements,
      participantsCount: ev.participantStudentIds.length,
    };
  });
}

// ─── SCHOOL RANKINGS ──────────────────────────────────────────────────────────

export function getSchoolStandings() {
  const allStudents = computeAllStudents();
  const schoolMap: Record<
    string,
    {
      id: string;
      name: string;
      code: string;
      short: string;
      color: string;
      totalPoints: number;
      athleteCount: number;
      gold: number;
      silver: number;
      bronze: number;
      totalMedals: number;
      logoUrl: string | null;
    }
  > = {};

  for (const s of allStudents) {
    const key = s.school.code;
    if (!schoolMap[key]) {
      schoolMap[key] = {
        id: `school-${key.toLowerCase()}`,
        name: s.school.name,
        code: s.school.code,
        short: s.school.short,
        color: s.school.color,
        totalPoints: 0,
        athleteCount: 0,
        gold: 0,
        silver: 0,
        bronze: 0,
        totalMedals: 0,
        logoUrl: null,
      };
    }
    schoolMap[key].athleteCount += 1;
    schoolMap[key].totalPoints += s.totalPoints;
    schoolMap[key].gold += s.medals.gold;
    schoolMap[key].silver += s.medals.silver;
    schoolMap[key].bronze += s.medals.bronze;
    schoolMap[key].totalMedals += s.medals.gold + s.medals.silver + s.medals.bronze;
  }

  return Object.values(schoolMap).sort((a, b) => {
    if (b.totalPoints !== a.totalPoints) return b.totalPoints - a.totalPoints;
    if (b.gold !== a.gold) return b.gold - a.gold;
    return b.totalMedals - a.totalMedals;
  });
}

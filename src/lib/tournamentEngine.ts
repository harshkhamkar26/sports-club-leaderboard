/**
 * UAI Sports Club — Core Tournament & Scoring Engine
 * Reads scoringConfig.json as the single source of truth for point values and medals.
 * Supports Main Events, Sub-Events, Placements (1st-4th), Participation (1 pt),
 * Leader Intelligence, Multi-tier Standings, and Event/Sub-Event Leaderboard Filtering.
 */

import scoringConfigJson from '../config/scoringConfig.json';
import studentsJson from '../data/students.json';
import mainEventsJson from '../data/main_events.json';
import eventRecordsJson from '../data/event_records.json';

export interface ScoringTier {
  position: number;
  points: number;
  medal: 'GOLD' | 'SILVER' | 'BRONZE' | 'NONE';
  label: string;
}

export interface ScoringConfig {
  first: ScoringTier;
  second: ScoringTier;
  third: ScoringTier;
  fourth: ScoringTier;
  participation: ScoringTier;
}

export const SCORING_CONFIG: ScoringConfig = scoringConfigJson as ScoringConfig;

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

export interface MainEvent {
  id: string;
  name: string;
  sport: string;
  icon: string;
  date: string;
  venue: string;
  summary: string;
}

export interface PlacementRecord {
  position: 1 | 2 | 3 | 4;
  studentIds: string[];
  note: string;
}

export interface SubEventRecord {
  id: string;
  parentEventId: string;
  name: string;
  sport: string;
  division?: string;
  date: string;
  venue: string;
  summary: string;
  placements: PlacementRecord[];
  participantStudentIds: string[];
}

export interface AwardRecord {
  subEventId: string;
  subEventName: string;
  eventName?: string;
  parentEventId: string;
  parentEvent?: string;
  sport: string;
  division?: string;
  position: 1 | 2 | 3 | 4 | 0;
  medal: 'GOLD' | 'SILVER' | 'BRONZE' | 'NONE';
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
  fourthPlaces: number;
  participationsOnly: number;
  eventsParticipated: string[];
  awards: AwardRecord[];
  recentAwards: string[];
  mainEventBreakdown: Record<string, number>;
}

// ─── DATA ACCESS ──────────────────────────────────────────────────────────────

export function getRawStudents(): StudentMaster[] {
  return studentsJson as unknown as StudentMaster[];
}

export function getRawMainEvents(): MainEvent[] {
  return mainEventsJson as unknown as MainEvent[];
}

export function getRawSubEvents(): SubEventRecord[] {
  return eventRecordsJson as unknown as SubEventRecord[];
}

// ─── COMPUTATION ENGINE ───────────────────────────────────────────────────────

let cachedComputedStudents: ComputedStudent[] | null = null;

export function invalidateComputeCache() {
  cachedComputedStudents = null;
}

export function computeAllStudents(): ComputedStudent[] {
  if (cachedComputedStudents) {
    return cachedComputedStudents;
  }

  const rawStudents = getRawStudents();
  const subEvents = getRawSubEvents();
  const config = SCORING_CONFIG;

  const studentMap = new Map<string, ComputedStudent>();
  for (const s of rawStudents) {
    studentMap.set(s.id, {
      ...s,
      rank: 0,
      totalPoints: 0,
      eventsCount: 0,
      medals: { gold: 0, silver: 0, bronze: 0 },
      fourthPlaces: 0,
      participationsOnly: 0,
      eventsParticipated: [],
      awards: [],
      recentAwards: [],
      mainEventBreakdown: {},
    });
  }

  // Iterate over each sub-event
  for (const sub of subEvents) {
    const placedSetInSub = new Set<string>();

    // 1. Process 1st - 4th Placements
    for (const plc of sub.placements) {
      let tier = config.first;
      if (plc.position === 2) tier = config.second;
      else if (plc.position === 3) tier = config.third;
      else if (plc.position === 4) tier = config.fourth;

      for (const sid of plc.studentIds) {
        placedSetInSub.add(sid);
        const student = studentMap.get(sid);
        if (student) {
          if (!student.eventsParticipated.includes(sub.id)) {
            student.eventsParticipated.push(sub.id);
          }

          if (plc.position === 1) student.medals.gold += 1;
          else if (plc.position === 2) student.medals.silver += 1;
          else if (plc.position === 3) student.medals.bronze += 1;
          else if (plc.position === 4) student.fourthPlaces += 1;

          student.totalPoints += tier.points;
          student.mainEventBreakdown[sub.parentEventId] =
            (student.mainEventBreakdown[sub.parentEventId] || 0) + tier.points;

          student.awards.push({
            subEventId: sub.id,
            subEventName: sub.name,
            eventName: sub.name,
            parentEventId: sub.parentEventId,
            parentEvent: sub.parentEventId,
            sport: sub.sport,
            division: sub.division,
            position: plc.position,
            medal: tier.medal,
            points: tier.points,
            note: plc.note,
          });

          const medalIcon =
            tier.medal === 'GOLD' ? '🥇' : tier.medal === 'SILVER' ? '🥈' : tier.medal === 'BRONZE' ? '🥉' : '🎖️';
          student.recentAwards.push(`${medalIcon} ${sub.name} — ${plc.note} (+${tier.points} PTS)`);
        }
      }
    }

    // 2. Process Participants who did not place in top 4 (Participation point: 1 pt)
    for (const sid of sub.participantStudentIds) {
      if (placedSetInSub.has(sid)) continue; // already awarded top 4 placement

      const student = studentMap.get(sid);
      if (student) {
        if (!student.eventsParticipated.includes(sub.id)) {
          student.eventsParticipated.push(sub.id);
        }

        student.participationsOnly += 1;
        student.totalPoints += config.participation.points;
        student.mainEventBreakdown[sub.parentEventId] =
          (student.mainEventBreakdown[sub.parentEventId] || 0) + config.participation.points;

        student.awards.push({
          subEventId: sub.id,
          subEventName: sub.name,
          eventName: sub.name,
          parentEventId: sub.parentEventId,
          parentEvent: sub.parentEventId,
          sport: sub.sport,
          division: sub.division,
          position: 0,
          medal: 'NONE',
          points: config.participation.points,
          note: 'Tournament Participation',
        });
      }
    }
  }

  // 3. Update eventsCount and verify formula
  const allList = Array.from(studentMap.values());
  for (const s of allList) {
    s.eventsCount = s.eventsParticipated.length;
    const verifiedPoints =
      s.medals.gold * config.first.points +
      s.medals.silver * config.second.points +
      s.medals.bronze * config.third.points +
      s.fourthPlaces * config.fourth.points +
      s.participationsOnly * config.participation.points;

    if (s.totalPoints !== verifiedPoints) {
      console.warn(`[Sync Audit Auto-Correction] Student ${s.id} recalculated from ${s.totalPoints} to ${verifiedPoints}`);
      s.totalPoints = verifiedPoints;
    }
  }

  // 4. Overall Sorting & Tie-Breaking Rule:
  // Points (DESC) -> Gold (DESC) -> Silver (DESC) -> Bronze (DESC) -> 4th (DESC) -> Name (ASC)
  const rankedList = [...allList].sort((a, b) => {
    if (b.totalPoints !== a.totalPoints) return b.totalPoints - a.totalPoints;
    if (b.medals.gold !== a.medals.gold) return b.medals.gold - a.medals.gold;
    if (b.medals.silver !== a.medals.silver) return b.medals.silver - a.medals.silver;
    if (b.medals.bronze !== a.medals.bronze) return b.medals.bronze - a.medals.bronze;
    if (b.fourthPlaces !== a.fourthPlaces) return b.fourthPlaces - a.fourthPlaces;
    return a.name.localeCompare(b.name);
  });

  rankedList.forEach((s, idx) => {
    s.rank = idx + 1;
  });

  cachedComputedStudents = rankedList;
  return cachedComputedStudents;
}

// ─── MAIN EVENT ROLLUP & ABOUT OUR EVENTS ─────────────────────────────────────

export interface MainEventRollup extends MainEvent {
  subEvents: SubEventRecord[];
  totalPointsAwarded: number;
  totalMedals: {
    gold: number;
    silver: number;
    bronze: number;
  };
  totalParticipants: number;
  topPerformers: {
    studentId: string;
    studentName: string;
    schoolCode: string;
    points: number;
    medals: { gold: number; silver: number; bronze: number };
  }[];
}

export function getMainEventsRollup(): MainEventRollup[] {
  const mainEvents = getRawMainEvents();
  const subEvents = getRawSubEvents();
  const computedStudents = computeAllStudents();

  return mainEvents.map((me) => {
    const subs = subEvents.filter((s) => s.parentEventId === me.id);
    const participantSet = new Set<string>();
    let totalPoints = 0;
    let goldCount = 0;
    let silverCount = 0;
    let bronzeCount = 0;

    subs.forEach((s) => {
      s.participantStudentIds.forEach((pid) => participantSet.add(pid));
      s.placements.forEach((p) => {
        if (p.position === 1) {
          goldCount += p.studentIds.length;
          totalPoints += p.studentIds.length * SCORING_CONFIG.first.points;
        } else if (p.position === 2) {
          silverCount += p.studentIds.length;
          totalPoints += p.studentIds.length * SCORING_CONFIG.second.points;
        } else if (p.position === 3) {
          bronzeCount += p.studentIds.length;
          totalPoints += p.studentIds.length * SCORING_CONFIG.third.points;
        } else if (p.position === 4) {
          totalPoints += p.studentIds.length * SCORING_CONFIG.fourth.points;
        }
      });
      // Add participation points for non-placers in sub
      const placedSet = new Set(s.placements.flatMap((p) => p.studentIds));
      const nonPlacerCount = s.participantStudentIds.filter((pid) => !placedSet.has(pid)).length;
      totalPoints += nonPlacerCount * SCORING_CONFIG.participation.points;
    });

    // Top performers in this main event
    const performerPoints: { student: ComputedStudent; points: number }[] = [];
    computedStudents.forEach((cs) => {
      const pts = cs.mainEventBreakdown[me.id] || 0;
      if (pts > 0) {
        performerPoints.push({ student: cs, points: pts });
      }
    });

    performerPoints.sort((a, b) => b.points - a.points);
    const topPerformers = performerPoints.slice(0, 5).map((p) => {
      // count medals in this main event
      const mainAwards = p.student.awards.filter((aw) => aw.parentEventId === me.id);
      return {
        studentId: p.student.id,
        studentName: p.student.name,
        schoolCode: p.student.school.code,
        points: p.points,
        medals: {
          gold: mainAwards.filter((a) => a.position === 1).length,
          silver: mainAwards.filter((a) => a.position === 2).length,
          bronze: mainAwards.filter((a) => a.position === 3).length,
        },
      };
    });

    return {
      ...me,
      subEvents: subs,
      totalPointsAwarded: totalPoints,
      totalMedals: {
        gold: goldCount,
        silver: silverCount,
        bronze: bronzeCount,
      },
      totalParticipants: participantSet.size,
      topPerformers,
    };
  });
}

// ─── LEADERBOARD WITH EVENT & SUB-EVENT FILTERING (STEP 6) ───────────────────

export interface FilterOption {
  id: string;
  name: string;
  type: 'ALL' | 'MAIN_EVENT' | 'SUB_EVENT';
}

export function getAvailableEventFilters(): FilterOption[] {
  const mainEvents = getRawMainEvents();
  const subEvents = getRawSubEvents();

  const options: FilterOption[] = [
    { id: 'all', name: 'All Events (Overall University)', type: 'ALL' },
  ];

  mainEvents.forEach((me) => {
    options.push({ id: me.id, name: `${me.name} (All Sub-Events)`, type: 'MAIN_EVENT' });
  });

  subEvents.forEach((se) => {
    options.push({ id: se.id, name: `${se.name}`, type: 'SUB_EVENT' });
  });

  return options;
}

export function getFilteredLeaderboard(
  eventFilterId: string = 'all',
  schoolFilter?: string,
  genderFilter?: 'MALE' | 'FEMALE'
): ComputedStudent[] {
  const allStudents = computeAllStudents();
  const subEvents = getRawSubEvents();
  const mainEvents = getRawMainEvents();

  // If 'all', return overall computation
  if (!eventFilterId || eventFilterId === 'all') {
    let list = allStudents;
    if (genderFilter) {
      list = list.filter((s) => s.gender === genderFilter);
    }
    if (schoolFilter && schoolFilter !== 'All') {
      list = list.filter((s) => s.school.name === schoolFilter || s.school.code === schoolFilter);
    }
    return list;
  }

  // Check if filtering by Main Event
  const isMainEvent = mainEvents.some((me) => me.id === eventFilterId);
  const relevantSubEvents = isMainEvent
    ? subEvents.filter((se) => se.parentEventId === eventFilterId)
    : subEvents.filter((se) => se.id === eventFilterId);

  const subEventIdSet = new Set(relevantSubEvents.map((se) => se.id));

  // Compute standings specifically for this filter
  const filterRanked = allStudents
    .map((s) => {
      const relevantAwards = s.awards.filter((aw) => subEventIdSet.has(aw.subEventId));
      const points = relevantAwards.reduce((acc, curr) => acc + curr.points, 0);
      const golds = relevantAwards.filter((aw) => aw.position === 1).length;
      const silvers = relevantAwards.filter((aw) => aw.position === 2).length;
      const bronzes = relevantAwards.filter((aw) => aw.position === 3).length;
      const fourths = relevantAwards.filter((aw) => aw.position === 4).length;

      return {
        ...s,
        totalPoints: points,
        eventsCount: relevantAwards.length,
        medals: { gold: golds, silver: silvers, bronze: bronzes },
        fourthPlaces: fourths,
        participationsOnly: relevantAwards.filter((aw) => aw.position === 0).length,
      };
    })
    .filter((s) => {
      if (genderFilter && s.gender !== genderFilter) return false;
      if (schoolFilter && schoolFilter !== 'All') {
        if (s.school.name !== schoolFilter && s.school.code !== schoolFilter) return false;
      }
      return true;
    });

  // Sort: Points DESC -> Golds DESC -> Silvers DESC -> Bronzes DESC -> 4th DESC -> Name ASC
  filterRanked.sort((a, b) => {
    if (b.totalPoints !== a.totalPoints) return b.totalPoints - a.totalPoints;
    if (b.medals.gold !== a.medals.gold) return b.medals.gold - a.medals.gold;
    if (b.medals.silver !== a.medals.silver) return b.medals.silver - a.medals.silver;
    if (b.medals.bronze !== a.medals.bronze) return b.medals.bronze - a.medals.bronze;
    if (b.fourthPlaces !== a.fourthPlaces) return b.fourthPlaces - a.fourthPlaces;
    return a.name.localeCompare(b.name);
  });

  filterRanked.forEach((s, idx) => {
    s.rank = idx + 1;
  });

  return filterRanked;
}

export function getOverallLeaderboard(schoolFilter?: string): ComputedStudent[] {
  return getFilteredLeaderboard('all', schoolFilter);
}

export function getMenLeaderboard(schoolFilter?: string): ComputedStudent[] {
  return getFilteredLeaderboard('all', schoolFilter, 'MALE');
}

export function getWomenLeaderboard(schoolFilter?: string): ComputedStudent[] {
  return getFilteredLeaderboard('all', schoolFilter, 'FEMALE');
}

// ─── SEQUENTIAL ROSTER METHODS (STEP 5) ───────────────────────────────────────

export function getStudentsSequentialOverall(schoolFilter?: string): ComputedStudent[] {
  const all = computeAllStudents();
  let list = all;
  if (schoolFilter && schoolFilter !== 'All') {
    list = list.filter((s) => s.school.name === schoolFilter || s.school.code === schoolFilter);
  }

  // All Men first (sorted by rollNumber/ID), then All Women (sorted by rollNumber/ID)
  const men = list
    .filter((s) => s.gender === 'MALE')
    .sort((a, b) => (a.rollNumber || a.id).localeCompare(b.rollNumber || b.id));

  const women = list
    .filter((s) => s.gender === 'FEMALE')
    .sort((a, b) => (a.rollNumber || a.id).localeCompare(b.rollNumber || b.id));

  const others = list
    .filter((s) => s.gender !== 'MALE' && s.gender !== 'FEMALE')
    .sort((a, b) => (a.rollNumber || a.id).localeCompare(b.rollNumber || b.id));

  return [...men, ...women, ...others];
}

export function getStudentsSequentialMen(schoolFilter?: string): ComputedStudent[] {
  const all = computeAllStudents().filter((s) => s.gender === 'MALE');
  let list = all;
  if (schoolFilter && schoolFilter !== 'All') {
    list = list.filter((s) => s.school.name === schoolFilter || s.school.code === schoolFilter);
  }
  return list.sort((a, b) => (a.rollNumber || a.id).localeCompare(b.rollNumber || b.id));
}

export function getStudentsSequentialWomen(schoolFilter?: string): ComputedStudent[] {
  const all = computeAllStudents().filter((s) => s.gender === 'FEMALE');
  let list = all;
  if (schoolFilter && schoolFilter !== 'All') {
    list = list.filter((s) => s.school.name === schoolFilter || s.school.code === schoolFilter);
  }
  return list.sort((a, b) => (a.rollNumber || a.id).localeCompare(b.rollNumber || b.id));
}

export function getAvailableSchools(): { name: string; code: string; short: string; color: string }[] {
  const all = computeAllStudents();
  const map = new Map<string, { name: string; code: string; short: string; color: string }>();
  for (const s of all) {
    if (!map.has(s.school.name)) {
      map.set(s.school.name, s.school);
    }
  }
  return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
}

// ─── STUDENT PROFILE & LEADER INTELLIGENCE (STEP 4) ───────────────────────────

export interface GroupedSubEventItem {
  subEventId: string;
  subEventName: string;
  division?: string;
  sport: string;
  date: string;
  venue: string;
  result: string;
  position: number;
  medal: 'GOLD' | 'SILVER' | 'BRONZE' | 'NONE';
  points: number;
  note: string;
  subEventLink: string;
}

export interface GroupedMainEventHistory {
  mainEventId: string;
  mainEventName: string;
  mainEventSport: string;
  mainEventDate: string;
  mainEventPoints: number;
  subEvents: GroupedSubEventItem[];
}

export interface StudentProfileData {
  student: ComputedStudent;
  ranks: {
    overall: number;
    gender: number;
    genderTotal: number;
    batch: number;
    batchTotal: number;
  };
  leaderStatus: {
    isLeader: boolean;
    isOverallLeader: boolean;
    isGenderLeader: boolean;
    isBatchLeader: boolean;
    leadMargin: number;
    nextCompetitor: { name: string; points: number } | null;
    autoGeneratedHeadline: string | null;
  };
  pointsBreakdown: {
    items: {
      eventTitle: string;
      positionText: string;
      pointsAwarded: number;
      medal: 'GOLD' | 'SILVER' | 'BRONZE' | 'NONE';
      note: string;
    }[];
    total: number;
    equationText: string;
  };
  groupedHistory: GroupedMainEventHistory[];
  participationHistory: GroupedSubEventItem[];
  hasEvents: boolean;
}

export function getStudentProfile(studentId: string): StudentProfileData | null {
  const allStudents = computeAllStudents();
  const student = allStudents.find((s) => s.id === studentId);
  if (!student) return null;

  const rawMainEvents = getRawMainEvents();
  const rawSubEvents = getRawSubEvents();
  const config = SCORING_CONFIG;

  // 1. Calculate 3-tier standing ranks
  const overallRank = student.rank;

  const genderList = allStudents.filter((s) => s.gender === student.gender);
  const genderRank = genderList.findIndex((s) => s.id === studentId) + 1;

  const batchList = allStudents.filter((s) => s.school.name === student.school.name);
  const batchRank = batchList.findIndex((s) => s.id === studentId) + 1;

  // 2. Leader Intelligence Headline
  const isOverallLeader = overallRank === 1;
  const isGenderLeader = genderRank === 1;
  const isBatchLeader = batchRank === 1;
  const isLeader = isOverallLeader || isGenderLeader || isBatchLeader;

  let leadMargin = 0;
  let nextCompetitor: { name: string; points: number } | null = null;
  let autoGeneratedHeadline: string | null = null;

  if (isOverallLeader && allStudents.length > 1) {
    const next = allStudents[1];
    leadMargin = student.totalPoints - next.totalPoints;
    nextCompetitor = { name: next.name, points: next.totalPoints };
    autoGeneratedHeadline = `Leading overall by ${leadMargin} point${leadMargin === 1 ? '' : 's'} ahead of ${next.name} (${next.totalPoints} PTS), with ${student.medals.gold} gold${student.medals.gold === 1 ? '' : 's'} across ${student.eventsCount} sub-events.`;
  } else if (isGenderLeader && genderList.length > 1) {
    const next = genderList[1];
    leadMargin = student.totalPoints - next.totalPoints;
    nextCompetitor = { name: next.name, points: next.totalPoints };
    const categoryName = student.gender === 'MALE' ? "Men's Championship" : "Women's Championship";
    autoGeneratedHeadline = `Leading ${categoryName} by ${leadMargin} point${leadMargin === 1 ? '' : 's'} ahead of ${next.name} (${next.totalPoints} PTS), with ${student.medals.gold} gold${student.medals.gold === 1 ? '' : 's'} across ${student.eventsCount} sub-events.`;
  } else if (isBatchLeader && batchList.length > 1) {
    const next = batchList[1];
    leadMargin = student.totalPoints - next.totalPoints;
    nextCompetitor = { name: next.name, points: next.totalPoints };
    autoGeneratedHeadline = `Top athlete in ${student.school.short} by ${leadMargin} point${leadMargin === 1 ? '' : 's'} ahead of ${next.name} (${next.totalPoints} PTS).`;
  }

  // 3. Mathematical Points Breakdown
  const breakdownItems = student.awards.map((aw) => ({
    eventTitle: aw.subEventName,
    positionText:
      aw.position === 1
        ? '1st Place (Gold)'
        : aw.position === 2
        ? '2nd Place (Silver)'
        : aw.position === 3
        ? '3rd Place (Bronze)'
        : aw.position === 4
        ? '4th Place'
        : 'Participation Credit',
    pointsAwarded: aw.points,
    medal: aw.medal,
    note: aw.note,
  }));

  let equationText = 'No competitive events recorded yet (0 PTS)';
  if (breakdownItems.length > 0) {
    const parts = breakdownItems.map(
      (b) => `${b.eventTitle} ${b.positionText} = ${b.pointsAwarded} PTS`
    );
    equationText = `${parts.join(' + ')} → Total = ${student.totalPoints} PTS`;
  }

  // 4. Grouped Participation History by MAIN EVENT
  const historyList: GroupedSubEventItem[] = [];
  const mainEventGroupMap = new Map<string, GroupedMainEventHistory>();

  for (const me of rawMainEvents) {
    mainEventGroupMap.set(me.id, {
      mainEventId: me.id,
      mainEventName: me.name,
      mainEventSport: me.sport,
      mainEventDate: me.date,
      mainEventPoints: 0,
      subEvents: [],
    });
  }

  for (const sub of rawSubEvents) {
    const isParticipant = sub.participantStudentIds.includes(student.id);
    if (!isParticipant) continue;

    // Check if placed in top 4
    let placedRecord: PlacementRecord | null = null;
    for (const plc of sub.placements) {
      if (plc.studentIds.includes(student.id)) {
        placedRecord = plc;
        break;
      }
    }

    let item: GroupedSubEventItem;
    if (placedRecord) {
      let tier = config.first;
      if (placedRecord.position === 2) tier = config.second;
      else if (placedRecord.position === 3) tier = config.third;
      else if (placedRecord.position === 4) tier = config.fourth;

      item = {
        subEventId: sub.id,
        subEventName: sub.name,
        division: sub.division,
        sport: sub.sport,
        date: sub.date,
        venue: sub.venue,
        result: tier.label,
        position: placedRecord.position,
        medal: tier.medal,
        points: tier.points,
        note: placedRecord.note,
        subEventLink: `/events#${sub.id}`,
      };
    } else {
      item = {
        subEventId: sub.id,
        subEventName: sub.name,
        division: sub.division,
        sport: sub.sport,
        date: sub.date,
        venue: sub.venue,
        result: 'Participated',
        position: 0,
        medal: 'NONE',
        points: config.participation.points,
        note: 'Tournament Participation Credit',
        subEventLink: `/events#${sub.id}`,
      };
    }

    historyList.push(item);

    const group = mainEventGroupMap.get(sub.parentEventId);
    if (group) {
      group.subEvents.push(item);
      group.mainEventPoints += item.points;
    }
  }

  // Filter out main events where student had 0 participation
  const activeGroupedHistory = Array.from(mainEventGroupMap.values()).filter(
    (g) => g.subEvents.length > 0
  );

  return {
    student,
    ranks: {
      overall: overallRank,
      gender: genderRank,
      genderTotal: genderList.length,
      batch: batchRank,
      batchTotal: batchList.length,
    },
    leaderStatus: {
      isLeader,
      isOverallLeader,
      isGenderLeader,
      isBatchLeader,
      leadMargin,
      nextCompetitor,
      autoGeneratedHeadline,
    },
    pointsBreakdown: {
      items: breakdownItems,
      total: student.totalPoints,
      equationText,
    },
    groupedHistory: activeGroupedHistory,
    participationHistory: historyList,
    hasEvents: historyList.length > 0,
  };
}

// ─── SCHOOL STANDINGS ─────────────────────────────────────────────────────────

export interface SchoolStanding {
  id: string;
  name: string;
  code: string;
  short: string;
  color: string;
  logoUrl: string | null;
  totalPoints: number;
  athleteCount: number;
  gold: number;
  silver: number;
  bronze: number;
  fourth: number;
  totalMedals: number;
}

export function getSchoolStandings(): SchoolStanding[] {
  const students = computeAllStudents();
  const schoolMap = new Map<string, SchoolStanding>();

  for (const s of students) {
    const code = s.school?.code || 'GEN';
    if (!schoolMap.has(code)) {
      schoolMap.set(code, {
        id: code,
        name: s.school?.name || 'General Campus',
        code: code,
        short: s.school?.short || code,
        color: s.school?.color || '#3B82F6',
        logoUrl: null,
        totalPoints: 0,
        athleteCount: 0,
        gold: 0,
        silver: 0,
        bronze: 0,
        fourth: 0,
        totalMedals: 0,
      });
    }

    const school = schoolMap.get(code)!;
    school.athleteCount += 1;
    school.totalPoints += s.totalPoints;
    school.gold += s.medals.gold;
    school.silver += s.medals.silver;
    school.bronze += s.medals.bronze;
    school.fourth += s.fourthPlaces;
    school.totalMedals += (s.medals.gold + s.medals.silver + s.medals.bronze);
  }

  return Array.from(schoolMap.values()).sort((a, b) => {
    if (b.totalPoints !== a.totalPoints) return b.totalPoints - a.totalPoints;
    if (b.gold !== a.gold) return b.gold - a.gold;
    if (b.silver !== a.silver) return b.silver - a.silver;
    if (b.bronze !== a.bronze) return b.bronze - a.bronze;
    return a.name.localeCompare(b.name);
  });
}

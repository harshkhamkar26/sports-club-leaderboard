/**
 * UAi Sports Club — Core Tournament, Medals, Schools Drill-Down & Category Engine
 * - Reads scoringConfig.json as the single source of truth for point values & medals.
 * - Strictly separates MEN and WOMEN categories (NO mixed Overall Standings anywhere).
 * - Team events award 1 medal per team in school/sport/event tallies; Individual events award 1 per athlete.
 * - Ranking order: Gold (DESC) -> Silver (DESC) -> Bronze (DESC) -> Total Points (DESC) -> Name (ASC).
 * - Multi-level medal reconciliation: Event -> Sport -> School -> Category Totals.
 */

import scoringConfigJson from '../config/scoringConfig.json';
import studentsJson from '../data/students.json';
import mainEventsJson from '../data/main_events.json';
import eventRecordsJson from '../data/event_records.json';
import sportsCatalogJson from '../data/sports_catalog.json';

export type EventCategory = 'MEN' | 'WOMEN';
export type EventType = 'INDIVIDUAL' | 'TEAM';
export type EventStatus = 'SCHEDULED' | 'ONGOING' | 'COMPLETED';

export const TIE_BREAK_RULE_TEXT =
  'Gold Medals (DESC) → Silver Medals (DESC) → Bronze Medals (DESC) → Total Points (DESC) → Alphabetical Name (ASC)';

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
  gender: 'MALE' | 'FEMALE';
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

export interface SportCatalogItem {
  id: string;
  slug: string;
  name: string;
  icon: string;
  image?: string;
  description: string;
  isTeamSport: boolean;
  isActive: boolean;
  displayOrder: number;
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
  teamName?: string;
  teamSchoolCode?: string;
  note: string;
}

export interface SubEventRecord {
  id: string;
  parentEventId: string;
  sportId?: string;
  name: string;
  sport: string;
  division?: string;
  category: EventCategory;
  eventType: EventType;
  status: EventStatus;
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
  category: EventCategory;
  eventType: EventType;
  division?: string;
  position: 1 | 2 | 3 | 4 | 0;
  medal: 'GOLD' | 'SILVER' | 'BRONZE' | 'NONE';
  points: number;
  note: string;
}

export interface ComputedStudent extends StudentMaster {
  categoryRank: number;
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
  sportsParticipated: string[];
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

export function getRawSports(): SportCatalogItem[] {
  return [...(sportsCatalogJson as unknown as SportCatalogItem[])].sort(
    (a, b) => a.displayOrder - b.displayOrder || a.name.localeCompare(b.name)
  );
}

// ─── COMPARATOR (TASK 4: GOLD -> SILVER -> BRONZE -> POINTS -> NAME) ──────────

export function compareStandings(
  a: { medals: { gold: number; silver: number; bronze: number }; totalPoints: number; fourthPlaces?: number; name: string },
  b: { medals: { gold: number; silver: number; bronze: number }; totalPoints: number; fourthPlaces?: number; name: string }
): number {
  if (b.medals.gold !== a.medals.gold) return b.medals.gold - a.medals.gold;
  if (b.medals.silver !== a.medals.silver) return b.medals.silver - a.medals.silver;
  if (b.medals.bronze !== a.medals.bronze) return b.medals.bronze - a.medals.bronze;
  if (b.totalPoints !== a.totalPoints) return b.totalPoints - a.totalPoints;
  if ((b.fourthPlaces || 0) !== (a.fourthPlaces || 0)) return (b.fourthPlaces || 0) - (a.fourthPlaces || 0);
  return a.name.localeCompare(b.name);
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
      categoryRank: 0,
      totalPoints: 0,
      eventsCount: 0,
      medals: { gold: 0, silver: 0, bronze: 0 },
      fourthPlaces: 0,
      participationsOnly: 0,
      eventsParticipated: [],
      sportsParticipated: [],
      awards: [],
      recentAwards: [],
      mainEventBreakdown: {},
    });
  }

  for (const sub of subEvents) {
    const placedSetInSub = new Set<string>();
    const expectedGender = sub.category === 'WOMEN' ? 'FEMALE' : 'MALE';

    // 1. Process 1st - 4th Placements
    for (const plc of sub.placements) {
      let tier = config.first;
      if (plc.position === 2) tier = config.second;
      else if (plc.position === 3) tier = config.third;
      else if (plc.position === 4) tier = config.fourth;

      for (const sid of plc.studentIds) {
        const student = studentMap.get(sid);
        if (!student || student.gender !== expectedGender) continue;

        placedSetInSub.add(sid);
        if (!student.eventsParticipated.includes(sub.id)) {
          student.eventsParticipated.push(sub.id);
        }
        if (!student.sportsParticipated.includes(sub.sport)) {
          student.sportsParticipated.push(sub.sport);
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
          category: sub.category,
          eventType: sub.eventType,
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

    // 2. Process Non-Placer Participants (Participation: 1 PT)
    for (const sid of sub.participantStudentIds) {
      if (placedSetInSub.has(sid)) continue;

      const student = studentMap.get(sid);
      if (!student || student.gender !== expectedGender) continue;

      if (!student.eventsParticipated.includes(sub.id)) {
        student.eventsParticipated.push(sub.id);
      }
      if (!student.sportsParticipated.includes(sub.sport)) {
        student.sportsParticipated.push(sub.sport);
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
        category: sub.category,
        eventType: sub.eventType,
        division: sub.division,
        position: 0,
        medal: 'NONE',
        points: config.participation.points,
        note: 'Tournament Participation',
      });
    }
  }

  // 3. Verify counts and assign independent categoryRank (NEVER mixed across Men & Women!)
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
      s.totalPoints = verifiedPoints;
    }
  }

  const menList = allList.filter((s) => s.gender === 'MALE').sort(compareStandings);
  menList.forEach((s, idx) => {
    s.categoryRank = idx + 1;
  });

  const womenList = allList.filter((s) => s.gender === 'FEMALE').sort(compareStandings);
  womenList.forEach((s, idx) => {
    s.categoryRank = idx + 1;
  });

  cachedComputedStudents = allList;
  return cachedComputedStudents;
}

// ─── INDEPENDENT CATEGORY LEADERBOARDS (TASK 4 — NO COMBINED STANDINGS) ─────

export interface FilterOption {
  id: string;
  name: string;
  category: EventCategory | 'BOTH';
  type: 'ALL' | 'MAIN_EVENT' | 'SUB_EVENT';
}

export function getAvailableEventFilters(category?: EventCategory): FilterOption[] {
  const mainEvents = getRawMainEvents();
  const subEvents = getRawSubEvents();

  const options: FilterOption[] = [
    {
      id: 'all',
      name: category === 'MEN' ? "All Men's Events" : category === 'WOMEN' ? "All Women's Events" : 'All Category Events',
      category: category || 'BOTH',
      type: 'ALL',
    },
  ];

  mainEvents.forEach((me) => {
    options.push({
      id: me.id,
      name: `${me.name}`,
      category: 'BOTH',
      type: 'MAIN_EVENT',
    });
  });

  subEvents
    .filter((se) => !category || se.category === category)
    .forEach((se) => {
      options.push({
        id: se.id,
        name: se.name,
        category: se.category,
        type: 'SUB_EVENT',
      });
    });

  return options;
}

export function getCategoryLeaderboard(
  category: EventCategory,
  eventFilterId: string = 'all',
  schoolFilter?: string
): ComputedStudent[] {
  const expectedGender = category === 'MEN' ? 'MALE' : 'FEMALE';
  const allCategoryStudents = computeAllStudents().filter((s) => s.gender === expectedGender);
  const subEvents = getRawSubEvents();
  const mainEvents = getRawMainEvents();

  let list = allCategoryStudents;

  if (eventFilterId && eventFilterId !== 'all') {
    const isMainEvent = mainEvents.some((me) => me.id === eventFilterId);
    const relevantSubEvents = isMainEvent
      ? subEvents.filter((se) => se.parentEventId === eventFilterId && se.category === category)
      : subEvents.filter((se) => se.id === eventFilterId && se.category === category);

    const subEventIdSet = new Set(relevantSubEvents.map((se) => se.id));

    list = allCategoryStudents.map((s) => {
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
    });
  }

  if (schoolFilter && schoolFilter !== 'All') {
    list = list.filter((s) => s.school.name === schoolFilter || s.school.code === schoolFilter);
  }

  const sorted = [...list].sort(compareStandings);
  return sorted.map((s, idx) => ({ ...s, categoryRank: idx + 1 }));
}

export function getMenLeaderboard(eventFilterId: string = 'all', schoolFilter?: string): ComputedStudent[] {
  return getCategoryLeaderboard('MEN', eventFilterId, schoolFilter);
}

export function getWomenLeaderboard(eventFilterId: string = 'all', schoolFilter?: string): ComputedStudent[] {
  return getCategoryLeaderboard('WOMEN', eventFilterId, schoolFilter);
}

// ─── SEQUENTIAL ROSTER METHODS (SEPARATED BY GENDER) ────────────────────────

export function getStudentsSequentialMen(schoolFilter?: string): ComputedStudent[] {
  let list = computeAllStudents().filter((s) => s.gender === 'MALE');
  if (schoolFilter && schoolFilter !== 'All') {
    list = list.filter((s) => s.school.name === schoolFilter || s.school.code === schoolFilter);
  }
  return list.sort((a, b) => (a.rollNumber || a.id).localeCompare(b.rollNumber || b.id, undefined, { numeric: true }));
}

export function getStudentsSequentialWomen(schoolFilter?: string): ComputedStudent[] {
  let list = computeAllStudents().filter((s) => s.gender === 'FEMALE');
  if (schoolFilter && schoolFilter !== 'All') {
    list = list.filter((s) => s.school.name === schoolFilter || s.school.code === schoolFilter);
  }
  return list.sort((a, b) => (a.rollNumber || a.id).localeCompare(b.rollNumber || b.id, undefined, { numeric: true }));
}

export function getAvailableSchools(): { name: string; code: string; short: string; color: string }[] {
  const all = computeAllStudents();
  const map = new Map<string, { name: string; code: string; short: string; color: string }>();
  for (const s of all) {
    if (!map.has(s.school.code)) {
      map.set(s.school.code, s.school);
    }
  }
  return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
}

// ─── MAIN EVENT ROLLUP (WITH MEN/WOMEN COUNTS) ───────────────────────────────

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
    gender: 'MALE' | 'FEMALE';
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
        const medalUnits = s.eventType === 'TEAM' ? 1 : p.studentIds.length;
        if (p.position === 1) {
          goldCount += medalUnits;
          totalPoints += p.studentIds.length * SCORING_CONFIG.first.points;
        } else if (p.position === 2) {
          silverCount += medalUnits;
          totalPoints += p.studentIds.length * SCORING_CONFIG.second.points;
        } else if (p.position === 3) {
          bronzeCount += medalUnits;
          totalPoints += p.studentIds.length * SCORING_CONFIG.third.points;
        } else if (p.position === 4) {
          totalPoints += p.studentIds.length * SCORING_CONFIG.fourth.points;
        }
      });
      const placedSet = new Set(s.placements.flatMap((p) => p.studentIds));
      const nonPlacerCount = s.participantStudentIds.filter((pid) => !placedSet.has(pid)).length;
      totalPoints += nonPlacerCount * SCORING_CONFIG.participation.points;
    });

    const performerPoints: { student: ComputedStudent; points: number }[] = [];
    computedStudents.forEach((cs) => {
      const pts = cs.mainEventBreakdown[me.id] || 0;
      if (pts > 0) {
        performerPoints.push({ student: cs, points: pts });
      }
    });

    performerPoints.sort((a, b) => {
      const diff = b.points - a.points;
      if (diff !== 0) return diff;
      return compareStandings(a.student, b.student);
    });

    const topPerformers = performerPoints.slice(0, 6).map((p) => {
      const mainAwards = p.student.awards.filter((aw) => aw.parentEventId === me.id);
      return {
        studentId: p.student.id,
        studentName: p.student.name,
        gender: p.student.gender,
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
      totalMedals: { gold: goldCount, silver: silverCount, bronze: bronzeCount },
      totalParticipants: participantSet.size,
      topPerformers,
    };
  });
}

// ─── STUDENT PROFILE & CATEGORY INTELLIGENCE ─────────────────────────────────

export interface GroupedSubEventItem {
  subEventId: string;
  subEventName: string;
  category: EventCategory;
  eventType: EventType;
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
  category: EventCategory;
  categoryLabel: string;
  ranks: {
    categoryRank: number;
    categoryTotal: number;
    batchRank: number;
    batchTotal: number;
  };
  leaderStatus: {
    isLeader: boolean;
    isCategoryLeader: boolean;
    isBatchLeader: boolean;
    leadMargin: number;
    nextCompetitor: { name: string; points: number; golds: number } | null;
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
  const student = allStudents.find((s) => s.id === studentId || s.rollNumber === studentId);
  if (!student) return null;

  const category: EventCategory = student.gender === 'FEMALE' ? 'WOMEN' : 'MEN';
  const categoryLabel = category === 'MEN' ? "Men's Standings" : "Women's Standings";

  const rawMainEvents = getRawMainEvents();
  const rawSubEvents = getRawSubEvents();
  const config = SCORING_CONFIG;

  const categoryList = allStudents.filter((s) => s.gender === student.gender).sort(compareStandings);
  const categoryRank = categoryList.findIndex((s) => s.id === student.id) + 1;

  const batchList = categoryList.filter((s) => s.school.code === student.school.code);
  const batchRank = batchList.findIndex((s) => s.id === student.id) + 1;

  const isCategoryLeader = categoryRank === 1;
  const isBatchLeader = batchRank === 1;
  const isLeader = isCategoryLeader || isBatchLeader;

  let leadMargin = 0;
  let nextCompetitor: { name: string; points: number; golds: number } | null = null;
  let autoGeneratedHeadline: string | null = null;

  if (isCategoryLeader && categoryList.length > 1) {
    const next = categoryList[1];
    leadMargin = student.totalPoints - next.totalPoints;
    nextCompetitor = { name: next.name, points: next.totalPoints, golds: next.medals.gold };
    autoGeneratedHeadline = `Ranked #1 in ${categoryLabel} with ${student.medals.gold} Gold, ${student.medals.silver} Silver, ${student.medals.bronze} Bronze (${student.totalPoints} PTS) ahead of ${next.name} (${next.medals.gold}G / ${next.totalPoints} PTS).`;
  } else if (isBatchLeader && batchList.length > 1) {
    const next = batchList[1];
    leadMargin = student.totalPoints - next.totalPoints;
    nextCompetitor = { name: next.name, points: next.totalPoints, golds: next.medals.gold };
    autoGeneratedHeadline = `Top ${category === 'MEN' ? "Men's" : "Women's"} athlete in ${student.school.short} with ${student.medals.gold}G ${student.medals.silver}S ${student.medals.bronze}B (${student.totalPoints} PTS).`;
  }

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
    const parts = breakdownItems.map((b) => `${b.eventTitle} ${b.positionText} = ${b.pointsAwarded} PTS`);
    equationText = `${parts.join(' + ')} → Total = ${student.totalPoints} PTS`;
  }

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
    if (!sub.participantStudentIds.includes(student.id)) continue;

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
        category: sub.category,
        eventType: sub.eventType,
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
        category: sub.category,
        eventType: sub.eventType,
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

  const activeGroupedHistory = Array.from(mainEventGroupMap.values()).filter((g) => g.subEvents.length > 0);

  return {
    student,
    category,
    categoryLabel,
    ranks: {
      categoryRank,
      categoryTotal: categoryList.length,
      batchRank,
      batchTotal: batchList.length,
    },
    leaderStatus: {
      isLeader,
      isCategoryLeader,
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

// ─── SCHOOLS DRILL-DOWN, MEDAL RECONCILIATION & PARTICIPATION ENGINE ─────────

export interface MedalTally {
  gold: number;
  silver: number;
  bronze: number;
  total: number;
}

export interface EventResultEntry {
  position: 1 | 2 | 3 | 4;
  medal: 'GOLD' | 'SILVER' | 'BRONZE' | 'NONE';
  pointsPerAthlete: number;
  isTeamPlacement: boolean;
  teamName?: string;
  schoolCode: string;
  schoolName: string;
  winners: {
    id: string;
    rollNumber: string;
    name: string;
    schoolCode: string;
    schoolName: string;
  }[];
  note: string;
}

export interface EventDetailSummary {
  id: string;
  parentEventId: string;
  sportId: string;
  sportName: string;
  name: string;
  division?: string;
  category: EventCategory;
  eventType: EventType;
  status: EventStatus;
  date: string;
  venue: string;
  summary: string;
  totalParticipantsCount: number;
  participants: {
    id: string;
    rollNumber: string;
    name: string;
    className: string;
    schoolCode: string;
    schoolName: string;
    gender: 'MALE' | 'FEMALE';
  }[];
  results: EventResultEntry[];
  medalsAwarded: MedalTally;
}

export interface SchoolSportDrilldown {
  sport: SportCatalogItem;
  events: EventDetailSummary[];
  menMedals: MedalTally;
  womenMedals: MedalTally;
  schoolActiveStudentsInSport: number;
}

export interface SchoolStudentRegisterRow {
  id: string;
  rollNumber: string;
  name: string;
  className: string;
  year: string;
  department: string;
  gender: 'MALE' | 'FEMALE';
  category: EventCategory;
  isActive: boolean;
  eventsCount: number;
  sportsParticipated: string[];
  eventNames: string[];
  medals: MedalTally;
  totalPoints: number;
}

export interface SchoolDrillDownCard {
  id: string;
  code: string;
  name: string;
  short: string;
  color: string;
  totalRegistered: number;
  menRegistered: number;
  womenRegistered: number;
  activeCount: number;
  menActiveCount: number;
  womenActiveCount: number;
  inactiveCount: number;
  participationPct: number;
  menMedals: MedalTally;
  womenMedals: MedalTally;
  menPoints: number;
  womenPoints: number;
  sports: SchoolSportDrilldown[];
  studentRegister: SchoolStudentRegisterRow[];
}

export interface CategorySchoolStandingRow {
  rank: number;
  id: string;
  code: string;
  name: string;
  short: string;
  color: string;
  category: EventCategory;
  gold: number;
  silver: number;
  bronze: number;
  totalMedals: number;
  totalPoints: number;
  activeAthletes: number;
}

export interface ReconciliationValidationReport {
  isValid: boolean;
  errors: string[];
  menTotals: {
    byEvent: MedalTally;
    bySport: MedalTally;
    bySchool: MedalTally;
  };
  womenTotals: {
    byEvent: MedalTally;
    bySport: MedalTally;
    bySchool: MedalTally;
  };
}

export interface SchoolsFullSummary {
  schools: SchoolDrillDownCard[];
  sportsCatalog: SportCatalogItem[];
  menSchoolStandings: CategorySchoolStandingRow[];
  womenSchoolStandings: CategorySchoolStandingRow[];
  reconciliation: ReconciliationValidationReport;
}

function emptyTally(): MedalTally {
  return { gold: 0, silver: 0, bronze: 0, total: 0 };
}

function addTally(target: MedalTally, pos: 1 | 2 | 3 | 4, units: number = 1) {
  if (pos === 1) target.gold += units;
  else if (pos === 2) target.silver += units;
  else if (pos === 3) target.bronze += units;
  target.total = target.gold + target.silver + target.bronze;
}

function talliesEqual(a: MedalTally, b: MedalTally): boolean {
  return a.gold === b.gold && a.silver === b.silver && a.bronze === b.bronze && a.total === b.total;
}

export function getSchoolsDrillDownSummary(
  overrideSports?: SportCatalogItem[],
  overrideSubEvents?: SubEventRecord[]
): SchoolsFullSummary {
  const computedStudents = computeAllStudents();
  const studentMap = new Map(computedStudents.map((s) => [s.id, s]));
  const sportsCatalog = overrideSports || getRawSports();
  const subEvents = overrideSubEvents || getRawSubEvents();
  const config = SCORING_CONFIG;

  const schoolMetaMap = new Map<string, { code: string; name: string; short: string; color: string }>();
  for (const s of computedStudents) {
    if (!schoolMetaMap.has(s.school.code)) {
      schoolMetaMap.set(s.school.code, {
        code: s.school.code,
        name: s.school.name,
        short: s.school.short,
        color: s.school.color,
      });
    }
  }

  // Track exact reconciliation buckets
  const categoryEventTotals: Record<EventCategory, MedalTally> = { MEN: emptyTally(), WOMEN: emptyTally() };
  const categorySportTotals: Record<EventCategory, MedalTally> = { MEN: emptyTally(), WOMEN: emptyTally() };
  const categorySchoolTotals: Record<EventCategory, MedalTally> = { MEN: emptyTally(), WOMEN: emptyTally() };
  const validationErrors: string[] = [];

  // Per school & category medal buckets (derived strictly from event results: 1 per team / 1 per individual)
  const schoolMedalsByCat: Record<string, Record<EventCategory, MedalTally>> = {};
  const schoolSportMedals: Record<string, Record<string, Record<EventCategory, MedalTally>>> = {};
  for (const code of schoolMetaMap.keys()) {
    schoolMedalsByCat[code] = { MEN: emptyTally(), WOMEN: emptyTally() };
    schoolSportMedals[code] = {};
    for (const sp of sportsCatalog) {
      schoolSportMedals[code][sp.id] = { MEN: emptyTally(), WOMEN: emptyTally() };
    }
  }

  // Sport-level aggregate buckets for reconciliation check
  const sportMedalsByCat: Record<string, Record<EventCategory, MedalTally>> = {};
  for (const sp of sportsCatalog) {
    sportMedalsByCat[sp.id] = { MEN: emptyTally(), WOMEN: emptyTally() };
  }

  // Build canonical EventDetailSummary objects
  const eventSummaries: EventDetailSummary[] = subEvents.map((sub) => {
    const sportObj =
      sportsCatalog.find((sp) => sp.id === sub.sportId || sp.name.toLowerCase() === sub.sport.toLowerCase()) ||
      sportsCatalog[0];
    const sportId = sportObj ? sportObj.id : sub.sportId || 'other';
    if (!sportMedalsByCat[sportId]) {
      sportMedalsByCat[sportId] = { MEN: emptyTally(), WOMEN: emptyTally() };
    }

    const expectedGender = sub.category === 'MEN' ? 'MALE' : 'FEMALE';
    const validParticipants: EventDetailSummary['participants'] = [];

    for (const pid of sub.participantStudentIds) {
      const st = studentMap.get(pid);
      if (!st) {
        validationErrors.push(`Unknown participant ID ${pid} in event ${sub.id}`);
        continue;
      }
      if (st.gender !== expectedGender) {
        validationErrors.push(`Gender mismatch in ${sub.name} (${sub.category}): ${st.name} (${st.gender})`);
        continue;
      }
      validParticipants.push({
        id: st.id,
        rollNumber: st.rollNumber,
        name: st.name,
        className: st.className,
        schoolCode: st.school.code,
        schoolName: st.school.name,
        gender: st.gender,
      });
    }

    const eventMedals = emptyTally();
    const results: EventResultEntry[] = [];

    for (const plc of sub.placements) {
      const winners = plc.studentIds
        .map((id) => studentMap.get(id))
        .filter((st): st is ComputedStudent => Boolean(st));

      winners.forEach((w) => {
        if (w.gender !== expectedGender) {
          validationErrors.push(`Result gender mismatch in ${sub.name}: ${w.name} (${w.gender})`);
        }
      });

      const tier =
        plc.position === 1
          ? config.first
          : plc.position === 2
          ? config.second
          : plc.position === 3
          ? config.third
          : config.fourth;

      if (sub.eventType === 'TEAM') {
        // TEAM EVENT: strictly 1 medal per team (NOT per member) in school tally!
        const leadWinner = winners[0];
        const schoolCode = plc.teamSchoolCode || leadWinner?.school.code || 'GEN';
        const schoolName = schoolMetaMap.get(schoolCode)?.name || leadWinner?.school.name || schoolCode;

        results.push({
          position: plc.position,
          medal: tier.medal,
          pointsPerAthlete: tier.points,
          isTeamPlacement: true,
          teamName: plc.teamName || `${schoolCode} Squad`,
          schoolCode,
          schoolName,
          winners: winners.map((w) => ({
            id: w.id,
            rollNumber: w.rollNumber,
            name: w.name,
            schoolCode: w.school.code,
            schoolName: w.school.name,
          })),
          note: plc.note,
        });

        if (plc.position <= 3) {
          addTally(eventMedals, plc.position, 1);
          addTally(categoryEventTotals[sub.category], plc.position, 1);
          addTally(sportMedalsByCat[sportId][sub.category], plc.position, 1);
          addTally(categorySportTotals[sub.category], plc.position, 1);
          if (schoolMedalsByCat[schoolCode]) {
            addTally(schoolMedalsByCat[schoolCode][sub.category], plc.position, 1);
            addTally(categorySchoolTotals[sub.category], plc.position, 1);
            if (!schoolSportMedals[schoolCode][sportId]) {
              schoolSportMedals[schoolCode][sportId] = { MEN: emptyTally(), WOMEN: emptyTally() };
            }
            addTally(schoolSportMedals[schoolCode][sportId][sub.category], plc.position, 1);
          }
        }
      } else {
        // INDIVIDUAL EVENT: 1 medal per placed athlete (supports ties cleanly!)
        winners.forEach((w) => {
          results.push({
            position: plc.position,
            medal: tier.medal,
            pointsPerAthlete: tier.points,
            isTeamPlacement: false,
            schoolCode: w.school.code,
            schoolName: w.school.name,
            winners: [
              {
                id: w.id,
                rollNumber: w.rollNumber,
                name: w.name,
                schoolCode: w.school.code,
                schoolName: w.school.name,
              },
            ],
            note: plc.note,
          });

          if (plc.position <= 3) {
            addTally(eventMedals, plc.position, 1);
            addTally(categoryEventTotals[sub.category], plc.position, 1);
            addTally(sportMedalsByCat[sportId][sub.category], plc.position, 1);
            addTally(categorySportTotals[sub.category], plc.position, 1);
            if (schoolMedalsByCat[w.school.code]) {
              addTally(schoolMedalsByCat[w.school.code][sub.category], plc.position, 1);
              addTally(categorySchoolTotals[sub.category], plc.position, 1);
              if (!schoolSportMedals[w.school.code][sportId]) {
                schoolSportMedals[w.school.code][sportId] = { MEN: emptyTally(), WOMEN: emptyTally() };
              }
              addTally(schoolSportMedals[w.school.code][sportId][sub.category], plc.position, 1);
            }
          }
        });
      }
    }

    return {
      id: sub.id,
      parentEventId: sub.parentEventId,
      sportId,
      sportName: sub.sport,
      name: sub.name,
      division: sub.division,
      category: sub.category,
      eventType: sub.eventType,
      status: sub.status,
      date: sub.date,
      venue: sub.venue,
      summary: sub.summary,
      totalParticipantsCount: validParticipants.length,
      participants: validParticipants,
      results: results.sort((a, b) => a.position - b.position),
      medalsAwarded: eventMedals,
    };
  });

  // Verify Reconciliation across Event -> Sport -> School -> Category
  (['MEN', 'WOMEN'] as EventCategory[]).forEach((cat) => {
    if (!talliesEqual(categoryEventTotals[cat], categorySportTotals[cat])) {
      validationErrors.push(`${cat} reconciliation mismatch between Events and Sports`);
    }
    if (!talliesEqual(categoryEventTotals[cat], categorySchoolTotals[cat])) {
      validationErrors.push(`${cat} reconciliation mismatch between Events and Schools`);
    }
  });

  // Build per-school DrillDownCards
  const eventNameMap = new Map(subEvents.map((e) => [e.id, e.name]));

  const schools: SchoolDrillDownCard[] = Array.from(schoolMetaMap.values()).map((meta) => {
    const schoolStudents = computedStudents.filter((s) => s.school.code === meta.code);
    const menStudents = schoolStudents.filter((s) => s.gender === 'MALE');
    const womenStudents = schoolStudents.filter((s) => s.gender === 'FEMALE');

    const activeStudents = schoolStudents.filter((s) => s.eventsCount > 0);
    const menActive = menStudents.filter((s) => s.eventsCount > 0);
    const womenActive = womenStudents.filter((s) => s.eventsCount > 0);

    const menPoints = menStudents.reduce((sum, s) => sum + s.totalPoints, 0);
    const womenPoints = womenStudents.reduce((sum, s) => sum + s.totalPoints, 0);

    const sportsDrilldown: SchoolSportDrilldown[] = sportsCatalog
      .filter((sp) => sp.isActive)
      .map((sp) => {
        const sportEvents = eventSummaries.filter((es) => es.sportId === sp.id);
        const activeInSport = new Set<string>();
        sportEvents.forEach((ev) => {
          ev.participants.forEach((p) => {
            if (p.schoolCode === meta.code) activeInSport.add(p.id);
          });
        });

        return {
          sport: sp,
          events: sportEvents,
          menMedals: schoolSportMedals[meta.code]?.[sp.id]?.MEN || emptyTally(),
          womenMedals: schoolSportMedals[meta.code]?.[sp.id]?.WOMEN || emptyTally(),
          schoolActiveStudentsInSport: activeInSport.size,
        };
      });

    const studentRegister: SchoolStudentRegisterRow[] = schoolStudents
      .map((s) => ({
        id: s.id,
        rollNumber: s.rollNumber,
        name: s.name,
        className: s.className,
        year: s.year,
        department: s.department,
        gender: s.gender,
        category: (s.gender === 'FEMALE' ? 'WOMEN' : 'MEN') as EventCategory,
        isActive: s.eventsCount > 0,
        eventsCount: s.eventsCount,
        sportsParticipated: s.sportsParticipated,
        eventNames: s.eventsParticipated.map((eid) => eventNameMap.get(eid) || eid),
        medals: {
          gold: s.medals.gold,
          silver: s.medals.silver,
          bronze: s.medals.bronze,
          total: s.medals.gold + s.medals.silver + s.medals.bronze,
        },
        totalPoints: s.totalPoints,
      }))
      .sort((a, b) => Number(b.isActive) - Number(a.isActive) || a.name.localeCompare(b.name));

    const totalRegistered = schoolStudents.length;
    const activeCount = activeStudents.length;
    const inactiveCount = totalRegistered - activeCount;
    const participationPct = totalRegistered > 0 ? Math.round((activeCount / totalRegistered) * 1000) / 10 : 0;

    return {
      id: meta.code,
      code: meta.code,
      name: meta.name,
      short: meta.short,
      color: meta.color,
      totalRegistered,
      menRegistered: menStudents.length,
      womenRegistered: womenStudents.length,
      activeCount,
      menActiveCount: menActive.length,
      womenActiveCount: womenActive.length,
      inactiveCount,
      participationPct,
      menMedals: schoolMedalsByCat[meta.code].MEN,
      womenMedals: schoolMedalsByCat[meta.code].WOMEN,
      menPoints,
      womenPoints,
      sports: sportsDrilldown,
      studentRegister,
    };
  });

  // Sort Schools List by total active & medals (no combined overall trophy)
  schools.sort((a, b) => b.activeCount - a.activeCount || a.name.localeCompare(b.name));

  // Build independent Men's & Women's School Standings (Gold -> Silver -> Bronze -> Points)
  const buildCategorySchoolStandings = (category: EventCategory): CategorySchoolStandingRow[] => {
    const rows = schools.map((sc) => {
      const m = category === 'MEN' ? sc.menMedals : sc.womenMedals;
      const pts = category === 'MEN' ? sc.menPoints : sc.womenPoints;
      const active = category === 'MEN' ? sc.menActiveCount : sc.womenActiveCount;
      return {
        rank: 0,
        id: sc.code,
        code: sc.code,
        name: sc.name,
        short: sc.short,
        color: sc.color,
        category,
        gold: m.gold,
        silver: m.silver,
        bronze: m.bronze,
        totalMedals: m.total,
        totalPoints: pts,
        activeAthletes: active,
      };
    });

    rows.sort((a, b) => {
      if (b.gold !== a.gold) return b.gold - a.gold;
      if (b.silver !== a.silver) return b.silver - a.silver;
      if (b.bronze !== a.bronze) return b.bronze - a.bronze;
      if (b.totalPoints !== a.totalPoints) return b.totalPoints - a.totalPoints;
      return a.name.localeCompare(b.name);
    });

    return rows.map((r, i) => ({ ...r, rank: i + 1 }));
  };

  return {
    schools,
    sportsCatalog,
    menSchoolStandings: buildCategorySchoolStandings('MEN'),
    womenSchoolStandings: buildCategorySchoolStandings('WOMEN'),
    reconciliation: {
      isValid: validationErrors.length === 0,
      errors: validationErrors,
      menTotals: {
        byEvent: categoryEventTotals.MEN,
        bySport: categorySportTotals.MEN,
        bySchool: categorySchoolTotals.MEN,
      },
      womenTotals: {
        byEvent: categoryEventTotals.WOMEN,
        bySport: categorySportTotals.WOMEN,
        bySchool: categorySchoolTotals.WOMEN,
      },
    },
  };
}

// ---------------------------------------------------------------------------
// SPORT DIRECTORY OVERVIEW & PER-SPORT DETAIL DRILL-DOWN (King / Queen + Students)
// ---------------------------------------------------------------------------

export interface SportStudentRow {
  rank: number;
  id: string;
  rollNumber: string;
  name: string;
  className: string;
  year: string;
  department: string;
  schoolCode: string;
  schoolName: string;
  schoolColor: string;
  gender: 'MALE' | 'FEMALE';
  category: EventCategory;
  eventsPlayed: number;
  eventNames: string[];
  bestPosition: 1 | 2 | 3 | 4 | 0;
  medals: MedalTally;
  sportPoints: number;
}

export interface SportOverviewCard {
  sport: SportCatalogItem;
  eventsCount: number;
  completedEventsCount: number;
  totalParticipants: number;
  menParticipants: number;
  womenParticipants: number;
  totalMedals: number;
  menLeader: SportStudentRow | null;
  womenLeader: SportStudentRow | null;
}

export interface SportSchoolBreakdownRow {
  schoolCode: string;
  schoolName: string;
  schoolColor: string;
  menParticipants: number;
  womenParticipants: number;
  totalParticipants: number;
  totalPoints: number;
  medals: MedalTally;
}

export interface SportDetailSummary {
  sport: SportCatalogItem;
  menEvents: EventDetailSummary[];
  womenEvents: EventDetailSummary[];
  menLeader: SportStudentRow | null;
  womenLeader: SportStudentRow | null;
  menStudents: SportStudentRow[];
  womenStudents: SportStudentRow[];
  menMedals: MedalTally;
  womenMedals: MedalTally;
  schoolBreakdown: SportSchoolBreakdownRow[];
}

function buildSportStudents(
  sport: SportCatalogItem,
  sportSubEvents: SubEventRecord[],
  studentMap: Map<string, ComputedStudent>
): { menStudents: SportStudentRow[]; womenStudents: SportStudentRow[] } {
  const config = SCORING_CONFIG;
  const accum = new Map<
    string,
    {
      student: ComputedStudent;
      eventNames: string[];
      bestPosition: 1 | 2 | 3 | 4 | 0;
      medals: MedalTally;
      sportPoints: number;
    }
  >();

  for (const sub of sportSubEvents) {
    const placedPosByStudent = new Map<string, 1 | 2 | 3 | 4>();
    for (const plc of sub.placements) {
      for (const sid of plc.studentIds) {
        if (!placedPosByStudent.has(sid)) {
          placedPosByStudent.set(sid, plc.position);
        }
      }
    }

    const allInSub = new Set<string>([
      ...sub.participantStudentIds,
      ...Array.from(placedPosByStudent.keys()),
    ]);

    for (const sid of allInSub) {
      const st = studentMap.get(sid);
      if (!st) continue;
      const expectedGender = sub.category === 'WOMEN' ? 'FEMALE' : 'MALE';
      if (st.gender !== expectedGender) continue;

      const pos = placedPosByStudent.get(sid) || 0;
      const tier =
        pos === 1
          ? config.first
          : pos === 2
          ? config.second
          : pos === 3
          ? config.third
          : pos === 4
          ? config.fourth
          : config.participation;

      if (!accum.has(sid)) {
        accum.set(sid, {
          student: st,
          eventNames: [],
          bestPosition: pos,
          medals: emptyTally(),
          sportPoints: 0,
        });
      }

      const rec = accum.get(sid)!;
      rec.eventNames.push(sub.name);
      rec.sportPoints += tier.points;
      if (pos > 0 && (rec.bestPosition === 0 || pos < rec.bestPosition)) {
        rec.bestPosition = pos;
      }
      if (pos === 1 || pos === 2 || pos === 3) {
        addTally(rec.medals, pos, 1);
      }
    }
  }

  const sortRows = (rows: SportStudentRow[]) =>
    rows
      .sort((a, b) => {
        if (b.medals.gold !== a.medals.gold) return b.medals.gold - a.medals.gold;
        if (b.medals.silver !== a.medals.silver) return b.medals.silver - a.medals.silver;
        if (b.medals.bronze !== a.medals.bronze) return b.medals.bronze - a.medals.bronze;
        if (b.sportPoints !== a.sportPoints) return b.sportPoints - a.sportPoints;
        return a.name.localeCompare(b.name);
      })
      .map((r, idx) => ({ ...r, rank: idx + 1 }));

  const menRows: SportStudentRow[] = [];
  const womenRows: SportStudentRow[] = [];

  for (const item of accum.values()) {
    const s = item.student;
    const row: SportStudentRow = {
      rank: 0,
      id: s.id,
      rollNumber: s.rollNumber,
      name: s.name,
      className: s.className,
      year: s.year,
      department: s.department,
      schoolCode: s.school.code,
      schoolName: s.school.name,
      schoolColor: s.school.color,
      gender: s.gender,
      category: s.gender === 'FEMALE' ? 'WOMEN' : 'MEN',
      eventsPlayed: item.eventNames.length,
      eventNames: item.eventNames,
      bestPosition: item.bestPosition,
      medals: item.medals,
      sportPoints: item.sportPoints,
    };
    if (s.gender === 'FEMALE') womenRows.push(row);
    else menRows.push(row);
  }

  return {
    menStudents: sortRows(menRows),
    womenStudents: sortRows(womenRows),
  };
}

export function getAllSportsOverview(
  overrideSports?: SportCatalogItem[],
  overrideSubEvents?: SubEventRecord[]
): SportOverviewCard[] {
  const sportsCatalog = (overrideSports || getRawSports())
    .filter((sp) => sp.isActive)
    .sort((a, b) => a.displayOrder - b.displayOrder || a.name.localeCompare(b.name));
  const subEvents = overrideSubEvents || getRawSubEvents();
  const computedStudents = computeAllStudents();
  const studentMap = new Map(computedStudents.map((s) => [s.id, s]));

  return sportsCatalog.map((sport) => {
    const matchingEvents = subEvents.filter(
      (e) => e.sportId === sport.id || e.sport.toLowerCase() === sport.name.toLowerCase()
    );
    const { menStudents, womenStudents } = buildSportStudents(sport, matchingEvents, studentMap);
    const totalMedals =
      menStudents.reduce((sum, s) => sum + s.medals.total, 0) +
      womenStudents.reduce((sum, s) => sum + s.medals.total, 0);

    return {
      sport,
      eventsCount: matchingEvents.length,
      completedEventsCount: matchingEvents.filter((e) => e.status === 'COMPLETED').length,
      totalParticipants: menStudents.length + womenStudents.length,
      menParticipants: menStudents.length,
      womenParticipants: womenStudents.length,
      totalMedals,
      menLeader: menStudents[0] || null,
      womenLeader: womenStudents[0] || null,
    };
  });
}

export function getSportDetailSummary(
  sportId: string,
  overrideSports?: SportCatalogItem[],
  overrideSubEvents?: SubEventRecord[]
): SportDetailSummary | null {
  const sportsCatalog = overrideSports || getRawSports();
  const subEvents = overrideSubEvents || getRawSubEvents();
  const cleanId = sportId.trim().toLowerCase();

  const sport = sportsCatalog.find(
    (sp) => sp.id.toLowerCase() === cleanId || sp.slug.toLowerCase() === cleanId
  );
  if (!sport) return null;

  const computedStudents = computeAllStudents();
  const studentMap = new Map(computedStudents.map((s) => [s.id, s]));
  const summary = getSchoolsDrillDownSummary(sportsCatalog, subEvents);

  const matchingSubEvents = subEvents.filter(
    (e) => e.sportId === sport.id || e.sport.toLowerCase() === sport.name.toLowerCase()
  );

  const allEventSummaries =
    summary.schools[0]?.sports.find((sp) => sp.sport.id === sport.id)?.events ||
    [];

  const menEvents = allEventSummaries.filter((e) => e.category === 'MEN');
  const womenEvents = allEventSummaries.filter((e) => e.category === 'WOMEN');

  const { menStudents, womenStudents } = buildSportStudents(sport, matchingSubEvents, studentMap);

  const menMedals = emptyTally();
  const womenMedals = emptyTally();
  menEvents.forEach((ev) => {
    menMedals.gold += ev.medalsAwarded.gold;
    menMedals.silver += ev.medalsAwarded.silver;
    menMedals.bronze += ev.medalsAwarded.bronze;
    menMedals.total = menMedals.gold + menMedals.silver + menMedals.bronze;
  });
  womenEvents.forEach((ev) => {
    womenMedals.gold += ev.medalsAwarded.gold;
    womenMedals.silver += ev.medalsAwarded.silver;
    womenMedals.bronze += ev.medalsAwarded.bronze;
    womenMedals.total = womenMedals.gold + womenMedals.silver + womenMedals.bronze;
  });

  const schoolBreakdown: SportSchoolBreakdownRow[] = summary.schools
    .map((sc) => {
      const spData = sc.sports.find((sp) => sp.sport.id === sport.id);
      const menInSchool = menStudents.filter((s) => s.schoolCode === sc.code);
      const womenInSchool = womenStudents.filter((s) => s.schoolCode === sc.code);
      const medals = emptyTally();
      if (spData) {
        medals.gold = spData.menMedals.gold + spData.womenMedals.gold;
        medals.silver = spData.menMedals.silver + spData.womenMedals.silver;
        medals.bronze = spData.menMedals.bronze + spData.womenMedals.bronze;
        medals.total = medals.gold + medals.silver + medals.bronze;
      }
      return {
        schoolCode: sc.code,
        schoolName: sc.name,
        schoolColor: sc.color,
        menParticipants: menInSchool.length,
        womenParticipants: womenInSchool.length,
        totalParticipants: menInSchool.length + womenInSchool.length,
        totalPoints:
          menInSchool.reduce((s, r) => s + r.sportPoints, 0) +
          womenInSchool.reduce((s, r) => s + r.sportPoints, 0),
        medals,
      };
    })
    .sort((a, b) => b.totalParticipants - a.totalParticipants || b.totalPoints - a.totalPoints || a.schoolName.localeCompare(b.schoolName));

  return {
    sport,
    menEvents,
    womenEvents,
    menLeader: menStudents[0] || null,
    womenLeader: womenStudents[0] || null,
    menStudents,
    womenStudents,
    menMedals,
    womenMedals,
    schoolBreakdown,
  };
}

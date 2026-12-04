import { prisma } from "./prisma";
import { getMaleRankings, getFemaleRankings } from "./rankings";
import { getCategorySchoolRankings } from "./analytics";

/**
 * UAI SPORTS LIVE — Centralized configuration for the TV/venue display.
 * Men's and Women's standings and school medal tables are always strictly separated.
 */

export const LIVE_DISPLAY_CONFIG = {
  maleDuration: 8000,
  femaleDuration: 8000,
  schoolDuration: 10000,
  refreshInterval: 30000,
  tickerEnabled: true,
  showScores: true,
  showEventBanner: true,
};

export interface LiveAthlete {
  id: string;
  name: string;
  rollNumber: string;
  gender: string | null;
  photoUrl: string | null;
  totalPoints: number;
  eventsCount: number;
  medals: { gold: number; silver: number; bronze: number };
  podiums: number;
  sport: { name: string; icon: string | null } | null;
  school: { name: string; code: string; color: string | null } | null;
  department: { name: string; code: string } | null;
  rank: number;
}

export interface LiveSchool {
  id: string;
  name: string;
  code: string;
  color: string | null;
  totalPoints: number;
  athleteCount: number;
  gold: number;
  silver: number;
  bronze: number;
  totalMedals: number;
  rank: number;
}

export interface LiveEventInfo {
  id: string;
  name: string;
  category: string | null;
  venue: string | null;
  sport: { name: string; icon: string | null } | null;
  status: string;
  startTime: Date | null;
  score?: { teamA: string; scoreA: number; teamB: string; scoreB: number } | null;
}

export interface LiveDisplayData {
  maleLeader: LiveAthlete | null;
  femaleLeader: LiveAthlete | null;
  menSchools: LiveSchool[];
  womenSchools: LiveSchool[];
  activeEvent: LiveEventInfo | null;
}

export async function getLiveDisplayData(): Promise<LiveDisplayData> {
  const [maleRankings, femaleRankings, rawMenSchools, rawWomenSchools] = await Promise.all([
    getMaleRankings(),
    getFemaleRankings(),
    getCategorySchoolRankings("MEN"),
    getCategorySchoolRankings("WOMEN"),
  ]);

  const maleLeaderRaw = maleRankings.length > 0 ? maleRankings[0] : null;
  const maleLeader: LiveAthlete | null = maleLeaderRaw
    ? {
        id: maleLeaderRaw.id,
        name: maleLeaderRaw.name,
        rollNumber: maleLeaderRaw.rollNumber,
        gender: maleLeaderRaw.gender,
        photoUrl: maleLeaderRaw.photoUrl,
        totalPoints: maleLeaderRaw.totalPoints,
        eventsCount: maleLeaderRaw.eventsCount,
        medals: maleLeaderRaw.medals,
        podiums: maleLeaderRaw.medals.gold + maleLeaderRaw.medals.silver + maleLeaderRaw.medals.bronze,
        sport: maleLeaderRaw.sport || null,
        school: maleLeaderRaw.school || null,
        department: maleLeaderRaw.department || null,
        rank: maleLeaderRaw.rank,
      }
    : null;

  const femaleLeaderRaw = femaleRankings.length > 0 ? femaleRankings[0] : null;
  const femaleLeader: LiveAthlete | null = femaleLeaderRaw
    ? {
        id: femaleLeaderRaw.id,
        name: femaleLeaderRaw.name,
        rollNumber: femaleLeaderRaw.rollNumber,
        gender: femaleLeaderRaw.gender,
        photoUrl: femaleLeaderRaw.photoUrl,
        totalPoints: femaleLeaderRaw.totalPoints,
        eventsCount: femaleLeaderRaw.eventsCount,
        medals: femaleLeaderRaw.medals,
        podiums: femaleLeaderRaw.medals.gold + femaleLeaderRaw.medals.silver + femaleLeaderRaw.medals.bronze,
        sport: femaleLeaderRaw.sport || null,
        school: femaleLeaderRaw.school || null,
        department: femaleLeaderRaw.department || null,
        rank: femaleLeaderRaw.rank,
      }
    : null;

  const mapSchools = (arr: any[]): LiveSchool[] =>
    arr.map((s: any, i: number) => ({
      id: s.id,
      name: s.name,
      code: s.code,
      color: s.color,
      totalPoints: s.totalPoints,
      athleteCount: s.activeAthletes,
      gold: s.gold,
      silver: s.silver,
      bronze: s.bronze,
      totalMedals: s.totalMedals,
      rank: i + 1,
    }));

  const menSchools = mapSchools(rawMenSchools);
  const womenSchools = mapSchools(rawWomenSchools);

  let activeEvent: LiveEventInfo | null = null;
  try {
    const activeEventRaw = await prisma.broadcast.findFirst({
      where: { status: "LIVE" },
      include: { event: { include: { sport: true } } },
    });

    if (activeEventRaw?.event) {
      activeEvent = {
        id: activeEventRaw.event.id,
        name: activeEventRaw.event.name,
        category: activeEventRaw.event.category,
        venue: activeEventRaw.event.venue,
        sport: activeEventRaw.event.sport,
        status: activeEventRaw.status,
        startTime: activeEventRaw.event.startTime,
        score: null,
      };
    }
  } catch {
    // Graceful fallback if DB is temporarily unreachable
  }

  return { maleLeader, femaleLeader, menSchools, womenSchools, activeEvent };
}

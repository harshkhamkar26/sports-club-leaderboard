import { prisma } from "./prisma";
import { computeAllStudents, getOverallLeaderboard, getMenLeaderboard, getWomenLeaderboard, ComputedStudent } from "./tournamentEngine";

export type RankedStudent = {
  id: string;
  name: string;
  rollNumber: string;
  className: string;
  house: string | null;
  photoUrl: string | null;
  gender: string | null;
  totalPoints: number;
  eventsCount: number;
  rank: number;
  sport?: { name: string; icon: string | null } | null;
  school: { name: string; code: string; color: string | null } | null;
  department?: { name: string; code: string } | null;
  medals: { gold: number; silver: number; bronze: number };
  recentAwards?: string[];
};

export async function getRankings(filters: any = {}): Promise<RankedStudent[]> {
  // Primary engine: dynamically computed single source of truth (students.json + event_records.json)
  let list = computeAllStudents();

  if (filters.gender) {
    list = list.filter(
      (a) => a.gender?.toUpperCase() === filters.gender.toUpperCase()
    );
  }

  if (filters.schoolId) {
    list = list.filter((a) => a.school?.code === filters.schoolId || a.school?.name === filters.schoolId);
  }

  return list.map((a, i) => ({
    ...a,
    sport: { name: "Multi-Sport", icon: "sports" },
    department: { name: a.department || "General", code: a.department || "GEN" },
    school: {
      name: a.school.name,
      code: a.school.code,
      color: a.school.color,
    },
    rank: i + 1,
  })) as RankedStudent[];
}

export async function getMaleRankings() {
  const men = getMenLeaderboard();
  return men.map((a, i) => ({
    ...a,
    sport: { name: "Multi-Sport", icon: "sports" },
    department: { name: a.department || "General", code: a.department || "GEN" },
    school: {
      name: a.school.name,
      code: a.school.code,
      color: a.school.color,
    },
    rank: i + 1,
  })) as RankedStudent[];
}

export async function getFemaleRankings() {
  const women = getWomenLeaderboard();
  return women.map((a, i) => ({
    ...a,
    sport: { name: "Multi-Sport", icon: "sports" },
    department: { name: a.department || "General", code: a.department || "GEN" },
    school: {
      name: a.school.name,
      code: a.school.code,
      color: a.school.color,
    },
    rank: i + 1,
  })) as RankedStudent[];
}

export async function getSportRankings(sportId: string) {
  // To rank by a specific sport, we need students who have points in events linked to that sport
  const students = await prisma.student.findMany({
    where: {
      pointEntries: {
        some: {
          event: {
            sportId: sportId
          }
        }
      }
    },
    include: {
      pointEntries: {
        where: {
          event: {
            sportId: sportId
          }
        },
        include: {
          event: true
        }
      }
    }
  });

  const leaderboard = students.map((s) => {
    const totalPoints = s.pointEntries.reduce((sum, entry) => sum + entry.points, 0);
    let gold = 0, silver = 0, bronze = 0;
    s.pointEntries.forEach((entry) => {
      if (entry.position === 1) gold++;
      if (entry.position === 2) silver++;
      if (entry.position === 3) bronze++;
    });

    const { pointEntries, ...studentData } = s;
    return {
      ...studentData,
      totalPoints,
      eventsCount: s.pointEntries.length,
      medals: { gold, silver, bronze },
    };
  });

  leaderboard.sort((a, b) => {
    if (b.totalPoints !== a.totalPoints) return b.totalPoints - a.totalPoints;
    if (b.medals.gold !== a.medals.gold) return b.medals.gold - a.medals.gold;
    return a.name.localeCompare(b.name);
  });

  leaderboard.forEach((s, index) => {
    (s as any).rank = index + 1;
  });

  return leaderboard;
}

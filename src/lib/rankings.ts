import {
  getMenLeaderboard,
  getWomenLeaderboard,
  EventCategory,
} from './tournamentEngine';

export type RankedStudent = {
  id: string;
  name: string;
  rollNumber: string;
  className: string;
  house: string | null;
  photoUrl: string | null;
  gender: 'MALE' | 'FEMALE';
  categoryRank: number;
  totalPoints: number;
  eventsCount: number;
  rank: number;
  sport?: { name: string; icon: string | null } | null;
  school: { name: string; code: string; short?: string; color: string | null } | null;
  department?: { name: string; code: string } | null;
  medals: { gold: number; silver: number; bronze: number };
  fourthPlaces?: number;
  participationsOnly?: number;
  recentAwards?: string[];
};

function mapStudents(list: ReturnType<typeof getMenLeaderboard>): RankedStudent[] {
  return list.map((a, i) => ({
    ...a,
    sport: { name: a.sportsParticipated[0] || 'Multi-Sport', icon: 'sports' },
    department: { name: a.department || 'General', code: a.department || 'GEN' },
    school: {
      name: a.school.name,
      code: a.school.code,
      short: a.school.short,
      color: a.school.color,
    },
    rank: i + 1,
  }));
}

export async function getCategoryRankings(
  category: EventCategory,
  filters: { schoolId?: string; eventId?: string } = {}
): Promise<RankedStudent[]> {
  const list =
    category === 'MEN'
      ? getMenLeaderboard(filters.eventId || 'all', filters.schoolId)
      : getWomenLeaderboard(filters.eventId || 'all', filters.schoolId);
  return mapStudents(list);
}

export async function getMaleRankings(filters: { schoolId?: string; eventId?: string } = {}): Promise<RankedStudent[]> {
  return getCategoryRankings('MEN', filters);
}

export async function getFemaleRankings(filters: { schoolId?: string; eventId?: string } = {}): Promise<RankedStudent[]> {
  return getCategoryRankings('WOMEN', filters);
}

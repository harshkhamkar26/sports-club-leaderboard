import type { NextApiRequest, NextApiResponse } from 'next';
import {
  getMenLeaderboard,
  getSchoolsDrillDownSummary,
  TIE_BREAK_RULE_TEXT,
} from '@/lib/tournamentEngine';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', ['GET']);
    return res.status(405).end(`Method ${req.method} Not Allowed`);
  }

  try {
    const eventId = (req.query.eventId as string) || 'all';
    const school = (req.query.school as string) || undefined;

    const athleteStandings = getMenLeaderboard(eventId, school);
    const summary = getSchoolsDrillDownSummary();

    res.setHeader('Cache-Control', 's-maxage=30, stale-while-revalidate=60');
    return res.status(200).json({
      category: 'MEN',
      trophyTitle: "Men's Champion Trophy",
      tieBreakRule: TIE_BREAK_RULE_TEXT,
      champion: athleteStandings[0] || null,
      athleteStandings,
      schoolMedalTable: summary.menSchoolStandings,
      categoryTotals: summary.reconciliation.menTotals.bySchool,
    });
  } catch (error) {
    console.error("Failed to fetch Men's standings:", error);
    return res.status(500).json({ error: "Failed to fetch Men's standings." });
  }
}

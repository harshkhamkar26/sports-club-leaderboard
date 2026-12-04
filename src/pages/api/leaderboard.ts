import type { NextApiRequest, NextApiResponse } from 'next';
import { getMaleRankings, getFemaleRankings } from '@/lib/rankings';
import { TIE_BREAK_RULE_TEXT } from '@/lib/tournamentEngine';

/**
 * Standings API (Men & Women strictly separated — no combined standings).
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', ['GET']);
    return res.status(405).end(`Method ${req.method} Not Allowed`);
  }

  try {
    const category = ((req.query.category as string) || '').toUpperCase();
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 25;
    const search = ((req.query.search as string) || '').toLowerCase();
    const school = req.query.school as string | undefined;
    const eventId = (req.query.eventId as string) || 'all';

    const applySearch = <T extends { name: string; rollNumber: string }>(list: T[]) =>
      search
        ? list.filter((s) => s.name.toLowerCase().includes(search) || s.rollNumber.toLowerCase().includes(search))
        : list;

    res.setHeader('Cache-Control', 's-maxage=30, stale-while-revalidate=60');

    if (category === 'MEN') {
      const filtered = applySearch(await getMaleRankings({ schoolId: school, eventId }));
      const skip = (page - 1) * limit;
      return res.status(200).json({
        category: 'MEN',
        trophyTitle: "Men's Champion Trophy",
        tieBreakRule: TIE_BREAK_RULE_TEXT,
        data: filtered.slice(skip, skip + limit),
        totalCount: filtered.length,
        totalPages: Math.ceil(filtered.length / limit),
        currentPage: page,
      });
    }

    if (category === 'WOMEN') {
      const filtered = applySearch(await getFemaleRankings({ schoolId: school, eventId }));
      const skip = (page - 1) * limit;
      return res.status(200).json({
        category: 'WOMEN',
        trophyTitle: "Women's Champion Trophy",
        tieBreakRule: TIE_BREAK_RULE_TEXT,
        data: filtered.slice(skip, skip + limit),
        totalCount: filtered.length,
        totalPages: Math.ceil(filtered.length / limit),
        currentPage: page,
      });
    }

    // Default: return both separated lists (NEVER merged!)
    const [menAll, womenAll] = await Promise.all([
      getMaleRankings({ schoolId: school, eventId }),
      getFemaleRankings({ schoolId: school, eventId }),
    ]);

    const menFiltered = applySearch(menAll);
    const womenFiltered = applySearch(womenAll);
    const skip = (page - 1) * limit;

    return res.status(200).json({
      tieBreakRule: TIE_BREAK_RULE_TEXT,
      men: {
        category: 'MEN',
        trophyTitle: "Men's Champion Trophy",
        data: menFiltered.slice(skip, skip + limit),
        totalCount: menFiltered.length,
      },
      women: {
        category: 'WOMEN',
        trophyTitle: "Women's Champion Trophy",
        data: womenFiltered.slice(skip, skip + limit),
        totalCount: womenFiltered.length,
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Failed to fetch category standings.' });
  }
}

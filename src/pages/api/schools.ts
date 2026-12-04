import type { NextApiRequest, NextApiResponse } from 'next';
import { getHouseRankings, getSchoolsSummary } from '@/lib/analytics';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', ['GET']);
    return res.status(405).end(`Method ${req.method} Not Allowed`);
  }

  try {
    const type = req.query.type as string;
    const category = (req.query.category as string)?.toUpperCase();

    if (type === 'houses') {
      const houses = await getHouseRankings();
      return res.status(200).json({ data: houses });
    }

    const summary = await getSchoolsSummary();
    res.setHeader('Cache-Control', 's-maxage=30, stale-while-revalidate=60');

    if (category === 'MEN') {
      return res.status(200).json({ category: 'MEN', data: summary.menSchoolStandings });
    }
    if (category === 'WOMEN') {
      return res.status(200).json({ category: 'WOMEN', data: summary.womenSchoolStandings });
    }

    return res.status(200).json({
      data: summary.schools.map((s) => ({
        id: s.code,
        code: s.code,
        name: s.name,
        short: s.short,
        color: s.color,
        totalRegistered: s.totalRegistered,
        activeCount: s.activeCount,
        inactiveCount: s.inactiveCount,
        participationPct: s.participationPct,
        menMedals: s.menMedals,
        womenMedals: s.womenMedals,
      })),
      menStandings: summary.menSchoolStandings,
      womenStandings: summary.womenSchoolStandings,
      reconciliation: summary.reconciliation,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Failed to fetch school summary.' });
  }
}

import type { NextApiRequest, NextApiResponse } from 'next';
import { getSchoolsDrillDownSummary } from '@/lib/tournamentEngine';
import { readSportsCatalogLive, readEventRecordsLive } from '@/lib/dataStore';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', ['GET']);
    return res.status(405).end(`Method ${req.method} Not Allowed`);
  }

  try {
    const schoolCode = req.query.schoolCode as string | undefined;
    const sports = readSportsCatalogLive();
    const events = readEventRecordsLive();
    const summary = getSchoolsDrillDownSummary(sports, events);

    if (schoolCode) {
      const target = summary.schools.find(
        (s) => s.code.toLowerCase() === schoolCode.toLowerCase() || s.name.toLowerCase() === schoolCode.toLowerCase()
      );
      if (!target) {
        return res.status(404).json({ error: `School "${schoolCode}" not found.` });
      }
      return res.status(200).json({
        school: target,
        sportsCatalog: summary.sportsCatalog,
        reconciliation: summary.reconciliation,
      });
    }

    res.setHeader('Cache-Control', 's-maxage=30, stale-while-revalidate=60');
    return res.status(200).json(summary);
  } catch (error) {
    console.error('Failed to build schools summary:', error);
    return res.status(500).json({ error: 'Failed to load schools summary.' });
  }
}

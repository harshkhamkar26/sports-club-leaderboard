import type { NextApiRequest, NextApiResponse } from 'next';
import { getSchoolsDrillDownSummary } from '@/lib/tournamentEngine';
import { readSportsCatalogLive, readEventRecordsLive } from '@/lib/dataStore';

function escapeCsv(val: string | number): string {
  const s = String(val ?? '');
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', ['GET']);
    return res.status(405).end(`Method ${req.method} Not Allowed`);
  }

  try {
    const schoolCode = (req.query.schoolCode as string) || 'ALL';
    const sportFilter = (req.query.sport as string) || 'ALL';
    const categoryFilter = (req.query.category as string) || 'ALL';
    const statusFilter = (req.query.status as string) || 'ALL'; // ALL | active | inactive
    const search = ((req.query.search as string) || '').trim().toLowerCase();
    const format = (req.query.format as string) || 'json';

    const sports = readSportsCatalogLive();
    const events = readEventRecordsLive();
    const summary = getSchoolsDrillDownSummary(sports, events);

    const targetSchools =
      schoolCode === 'ALL'
        ? summary.schools
        : summary.schools.filter((s) => s.code.toLowerCase() === schoolCode.toLowerCase());

    let rows = targetSchools.flatMap((sc) =>
      sc.studentRegister.map((st) => ({
        schoolCode: sc.code,
        schoolName: sc.name,
        ...st,
      }))
    );

    if (categoryFilter === 'MEN' || categoryFilter === 'WOMEN') {
      rows = rows.filter((r) => r.category === categoryFilter);
    }
    if (sportFilter !== 'ALL') {
      rows = rows.filter((r) =>
        r.sportsParticipated.some((sp) => sp.toLowerCase() === sportFilter.toLowerCase())
      );
    }
    if (statusFilter === 'active') {
      rows = rows.filter((r) => r.isActive);
    } else if (statusFilter === 'inactive') {
      rows = rows.filter((r) => !r.isActive);
    }
    if (search) {
      rows = rows.filter(
        (r) =>
          r.name.toLowerCase().includes(search) ||
          r.rollNumber.toLowerCase().includes(search) ||
          r.className.toLowerCase().includes(search)
      );
    }

    if (format === 'csv') {
      const headers = [
        'School Code',
        'School Name',
        'Student ID',
        'Name',
        'Class',
        'Gender',
        'Category',
        'Participation Status',
        'Events Count',
        'Sports Participated',
        'Gold',
        'Silver',
        'Bronze',
        'Total Points',
      ];
      const csvLines = [
        headers.join(','),
        ...rows.map((r) =>
          [
            r.schoolCode,
            r.schoolName,
            r.rollNumber,
            r.name,
            r.className,
            r.gender,
            r.category,
            r.isActive ? 'Active' : 'Inactive',
            r.eventsCount,
            r.sportsParticipated.join('; '),
            r.medals.gold,
            r.medals.silver,
            r.medals.bronze,
            r.totalPoints,
          ]
            .map(escapeCsv)
            .join(',')
        ),
      ];
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="uai-participation-${schoolCode.toLowerCase()}.csv"`);
      return res.status(200).send(csvLines.join('\n'));
    }

    return res.status(200).json({
      totalMatching: rows.length,
      activeCount: rows.filter((r) => r.isActive).length,
      inactiveCount: rows.filter((r) => !r.isActive).length,
      data: rows,
    });
  } catch (error) {
    console.error('Failed to generate participation report:', error);
    return res.status(500).json({ error: 'Failed to generate participation report.' });
  }
}

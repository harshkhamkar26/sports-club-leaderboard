import type { NextApiRequest, NextApiResponse } from 'next';
import fs from 'fs';
import path from 'path';
import defaultFixtures from '@/data/sport_fixtures.json';
import { requireAdmin, safeAuditLog } from '@/lib/auth';

export interface ScoringEventLog {
  id: string;
  timeLabel: string;
  teamSide: 'A' | 'B';
  teamName: string;
  playerName: string;
  action: string;
  pointsDelta: number;
  runningScore: string;
}

export interface PlayerMatchStat {
  playerId?: string;
  name: string;
  roleOrPos: string;
  primaryStatLabel: string;
  primaryStatValue: string;
  secondaryStatLabel: string;
  secondaryStatValue: string;
  efficiency?: string;
}

export interface SportMatchFixture {
  id: string;
  sportId: string;
  title: string;
  division: 'MEN' | 'WOMEN';
  scheduleBucket: 'TODAY_LIVE' | 'NEXT_WEEKEND' | 'COMPLETED';
  dateLabel: string;
  venue: string;
  status: 'LIVE' | 'UPCOMING' | 'COMPLETED';
  isSamplePreview?: boolean;
  referee: string;
  assistantOfficials: string;
  teamA: {
    name: string;
    schoolCode: string;
    score: number;
    periodScores: string[];
    players: PlayerMatchStat[];
  };
  teamB: {
    name: string;
    schoolCode: string;
    score: number;
    periodScores: string[];
    players: PlayerMatchStat[];
  };
  unitLabel: string;
  keyHighlights: string[];
  timeline: ScoringEventLog[];
}

const FIXTURES_PATH = path.resolve(process.cwd(), 'src/data/sport_fixtures.json');

export function readSportFixturesLive(): SportMatchFixture[] {
  try {
    if (fs.existsSync(FIXTURES_PATH)) {
      return JSON.parse(fs.readFileSync(FIXTURES_PATH, 'utf-8')) as SportMatchFixture[];
    }
  } catch {
    // fallback
  }
  return defaultFixtures as SportMatchFixture[];
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'GET') {
    const sportId = String(req.query.sportId || '').trim().toLowerCase();
    const list = readSportFixturesLive();
    const filtered = sportId ? list.filter((f) => f.sportId.toLowerCase() === sportId) : list;
    return res.status(200).json({ data: filtered });
  }

  // Admin-only mutation for updating live scores & fixtures
  const admin = await requireAdmin(req, res);
  if (!admin) return;

  if (req.method === 'POST' || req.method === 'PATCH') {
    try {
      const { fixtureId, teamAScore, teamBScore, status, newLog } = req.body as {
        fixtureId: string;
        teamAScore?: number;
        teamBScore?: number;
        status?: 'LIVE' | 'UPCOMING' | 'COMPLETED';
        newLog?: ScoringEventLog;
      };

      const fixtures = readSportFixturesLive();
      const idx = fixtures.findIndex((f) => f.id === fixtureId);
      if (idx === -1) {
        return res.status(404).json({ error: 'Fixture not found.' });
      }

      const target = { ...fixtures[idx] };
      if (typeof teamAScore === 'number') target.teamA = { ...target.teamA, score: teamAScore };
      if (typeof teamBScore === 'number') target.teamB = { ...target.teamB, score: teamBScore };
      if (status) target.status = status;
      if (newLog) target.timeline = [newLog, ...target.timeline];

      fixtures[idx] = target;

      try {
        fs.writeFileSync(FIXTURES_PATH, JSON.stringify(fixtures, null, 2), 'utf-8');
      } catch {
        // read-only serverless disk
      }

      await safeAuditLog({
        adminId: admin.id,
        action: 'UPDATE_FIXTURE_SCORE',
        entityType: 'SportMatchFixture',
        entityId: fixtureId,
        details: { teamAScore: target.teamA.score, teamBScore: target.teamB.score, status: target.status },
      });

      return res.status(200).json({ data: target });
    } catch (error) {
      console.error('Failed to update fixture score:', error);
      return res.status(500).json({ error: 'Failed to update fixture.' });
    }
  }

  res.setHeader('Allow', ['GET', 'POST', 'PATCH']);
  return res.status(405).end(`Method ${req.method} Not Allowed`);
}

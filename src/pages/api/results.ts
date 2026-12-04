import type { NextApiRequest, NextApiResponse } from 'next';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';
import { readEventRecordsLive, writeEventRecordsLive } from '@/lib/dataStore';
import { getRawStudents, SCORING_CONFIG, PlacementRecord } from '@/lib/tournamentEngine';

/**
 * Results CRUD API
 * - Validates position (1..4), maps 1=GOLD, 2=SILVER, 3=BRONZE, 4=NONE
 * - Validates student gender matches event category ('MEN' -> 'MALE', 'WOMEN' -> 'FEMALE')
 * - Ensures all placed students exist in event participants (auto-enrolls if valid)
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const method = req.method;

  if (method === 'GET') {
    try {
      const eventId = req.query.eventId as string | undefined;
      const category = req.query.category as string | undefined;

      let records = readEventRecordsLive();
      if (eventId) {
        records = records.filter((r) => r.id === eventId);
      }
      if (category === 'MEN' || category === 'WOMEN') {
        records = records.filter((r) => r.category === category);
      }

      const results = records.map((r) => ({
        eventId: r.id,
        eventName: r.name,
        sport: r.sport,
        category: r.category,
        eventType: r.eventType,
        status: r.status,
        placements: r.placements,
      }));

      return res.status(200).json({ data: results });
    } catch (error) {
      console.error('Failed to fetch results:', error);
      return res.status(500).json({ error: 'Failed to fetch event results.' });
    }
  }

  const admin = await requireAdmin(req, res);
  if (!admin) return;

  if (method === 'POST' || method === 'PUT') {
    try {
      const { eventId, placements, status } = req.body as {
        eventId: string;
        placements: PlacementRecord[];
        status?: 'SCHEDULED' | 'ONGOING' | 'COMPLETED';
      };

      if (!eventId || !Array.isArray(placements)) {
        return res.status(400).json({ error: 'eventId and placements array are required.' });
      }

      const events = readEventRecordsLive();
      const idx = events.findIndex((e) => e.id === eventId);
      if (idx === -1) {
        return res.status(404).json({ error: `Event "${eventId}" not found.` });
      }

      const targetEvent = events[idx];
      const expectedGender = targetEvent.category === 'WOMEN' ? 'FEMALE' : 'MALE';
      const studentMap = new Map(getRawStudents().map((s) => [s.id, s]));
      const participantSet = new Set(targetEvent.participantStudentIds);
      const seenPlacedIds = new Set<string>();

      for (const plc of placements) {
        if (![1, 2, 3, 4].includes(plc.position)) {
          return res.status(400).json({ error: `Invalid position ${plc.position}. Must be 1, 2, 3, or 4.` });
        }
        if (!Array.isArray(plc.studentIds) || plc.studentIds.length === 0) {
          return res.status(400).json({ error: `Placement position ${plc.position} must have at least one studentId.` });
        }

        for (const sid of plc.studentIds) {
          const st = studentMap.get(sid);
          if (!st) {
            return res.status(404).json({ error: `Student ID "${sid}" not found in master roster.` });
          }
          if (st.gender !== expectedGender) {
            return res.status(400).json({
              error: `Gender/Category violation: ${st.name} (${st.gender}) cannot be placed in ${targetEvent.name} (${targetEvent.category}).`,
            });
          }
          if (seenPlacedIds.has(sid)) {
            return res.status(409).json({
              error: `Duplicate placement: ${st.name} cannot hold multiple positions in the same event.`,
            });
          }
          seenPlacedIds.add(sid);
          participantSet.add(sid);
        }
      }

      targetEvent.placements = placements;
      targetEvent.participantStudentIds = Array.from(participantSet);
      if (status) {
        targetEvent.status = status;
      }

      events[idx] = targetEvent;
      writeEventRecordsLive(events);

      // Sync to PostgreSQL Result table if event exists in DB
      try {
        const dbEvent = await prisma.event.findFirst({ where: { slug: eventId } });
        if (dbEvent) {
          await prisma.result.deleteMany({ where: { eventId: dbEvent.id } });
          for (const plc of placements) {
            const tier =
              plc.position === 1
                ? SCORING_CONFIG.first
                : plc.position === 2
                ? SCORING_CONFIG.second
                : plc.position === 3
                ? SCORING_CONFIG.third
                : SCORING_CONFIG.fourth;

            for (const sid of plc.studentIds) {
              const dbStudent = await prisma.student.findFirst({ where: { rollNumber: sid }, include: { school: true } });
              if (dbStudent) {
                await prisma.result.create({
                  data: {
                    eventId: dbEvent.id,
                    position: plc.position,
                    medal: tier.medal,
                    studentId: dbStudent.id,
                    schoolId: dbStudent.schoolId,
                    points: tier.points,
                    note: plc.note,
                  },
                });
              }
            }
          }
        }
      } catch {
        // Non-fatal
      }

      return res.status(200).json({ data: targetEvent });
    } catch (error) {
      console.error('Failed to save results:', error);
      return res.status(500).json({ error: 'Failed to update event results.' });
    }
  }

  if (method === 'DELETE') {
    try {
      const eventId = (req.query.eventId as string) || req.body?.eventId;
      if (!eventId) {
        return res.status(400).json({ error: 'eventId is required.' });
      }

      const events = readEventRecordsLive();
      const idx = events.findIndex((e) => e.id === eventId);
      if (idx === -1) {
        return res.status(404).json({ error: `Event "${eventId}" not found.` });
      }

      events[idx].placements = [];
      writeEventRecordsLive(events);

      return res.status(200).json({ success: true, eventId });
    } catch (error) {
      console.error('Failed to delete results:', error);
      return res.status(500).json({ error: 'Failed to clear event results.' });
    }
  }

  res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE']);
  return res.status(405).end(`Method ${method} Not Allowed`);
}

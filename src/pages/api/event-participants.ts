import type { NextApiRequest, NextApiResponse } from 'next';
import { prisma } from '@/lib/prisma';
import { requireAdmin, resolveDbAdminId, safeAuditLog } from '@/lib/auth';
import { readEventRecordsLive, writeEventRecordsLive } from '@/lib/dataStore';
import { getRawStudents } from '@/lib/tournamentEngine';

/**
 * Event Participants CRUD API
 * - Enforces unique participant per event
 * - Strictly validates student gender matches event category ('MEN' -> 'MALE', 'WOMEN' -> 'FEMALE')
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const method = req.method;

  if (method === 'GET') {
    try {
      const eventId = req.query.eventId as string | undefined;
      const studentId = req.query.studentId as string | undefined;

      // Support JSON-backed sub-event query directly
      const jsonEvents = readEventRecordsLive();
      const matchedJsonEvent = eventId ? jsonEvents.find((e) => e.id === eventId) : null;
      if (matchedJsonEvent) {
        const studentMap = new Map(getRawStudents().map((s) => [s.id, s]));
        const participants = matchedJsonEvent.participantStudentIds
          .map((pid) => studentMap.get(pid))
          .filter(Boolean);
        return res.status(200).json({ data: participants, event: matchedJsonEvent });
      }

      const where: any = {};
      if (eventId) where.eventId = eventId;
      if (studentId) where.studentId = studentId;

      const participants = await prisma.eventParticipant.findMany({
        where,
        include: {
          student: { include: { school: true, department: true, sport: true } },
          event: true,
        },
        orderBy: { createdAt: 'desc' },
      });

      return res.status(200).json({ data: participants });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Failed to fetch participants.' });
    }
  }

  const admin = await requireAdmin(req, res);
  if (!admin) return;

  if (method === 'POST') {
    try {
      const { studentId, eventId, status, placement, points } = req.body;
      if (!studentId || !eventId) {
        return res.status(400).json({ error: 'studentId and eventId are required.' });
      }

      // Check JSON catalog first for instant campus event enrollment
      const events = readEventRecordsLive();
      const eventIdx = events.findIndex((e) => e.id === eventId);
      if (eventIdx !== -1) {
        const targetEvent = events[eventIdx];
        const student = getRawStudents().find((s) => s.id === studentId || s.rollNumber === studentId);
        if (!student) {
          return res.status(404).json({ error: `Student "${studentId}" not found in master roster.` });
        }

        const expectedGender = targetEvent.category === 'WOMEN' ? 'FEMALE' : 'MALE';
        if (student.gender !== expectedGender) {
          return res.status(400).json({
            error: `Category violation: ${student.name} (${student.gender}) cannot enter ${targetEvent.name} (${targetEvent.category}).`,
          });
        }

        if (targetEvent.participantStudentIds.includes(student.id)) {
          return res.status(409).json({
            error: `Duplicate entry: ${student.name} is already registered in ${targetEvent.name}.`,
          });
        }

        targetEvent.participantStudentIds.push(student.id);
        events[eventIdx] = targetEvent;
        writeEventRecordsLive(events);
        return res.status(201).json({ data: { eventId: targetEvent.id, studentId: student.id } });
      }

      // Fallback to Prisma DB event with strict gender validation
      const [dbStudent, dbEvent] = await Promise.all([
        prisma.student.findUnique({ where: { id: studentId } }),
        prisma.event.findUnique({ where: { id: eventId } }),
      ]);

      if (!dbStudent || !dbEvent) {
        return res.status(404).json({ error: 'Student or Event not found.' });
      }

      const expectedDbGender = dbEvent.category === 'WOMEN' ? 'FEMALE' : 'MALE';
      if (dbStudent.gender !== expectedDbGender) {
        return res.status(400).json({
          error: `Category violation: ${dbStudent.name} (${dbStudent.gender}) cannot participate in ${dbEvent.name} (${dbEvent.category}).`,
        });
      }

      const existing = await prisma.eventParticipant.findUnique({
        where: { studentId_eventId: { studentId, eventId } },
      });
      if (existing) {
        return res.status(409).json({ error: 'Student is already registered for this event.' });
      }

      const participant = await prisma.eventParticipant.create({
        data: {
          studentId,
          eventId,
          status: status || 'REGISTERED',
          placement: placement || null,
          points: points || 0,
        },
      });

      if (points > 0) {
        const dbAdminId = await resolveDbAdminId(admin.id);
        if (dbAdminId) {
          await prisma.pointEntry.upsert({
            where: { studentId_eventId: { studentId, eventId } },
            update: { points, position: placement || null, enteredById: dbAdminId },
            create: { studentId, eventId, points, position: placement || null, enteredById: dbAdminId },
          });
        }
      }

      await safeAuditLog({
        adminId: admin.id,
        action: 'CREATE',
        entityType: 'EventParticipant',
        entityId: participant.id,
        details: { studentId, eventId, status, placement, points },
      });

      return res.status(201).json(participant);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Failed to add participant.' });
    }
  }

  if (method === 'PUT') {
    try {
      const { id, status, placement, points } = req.body;
      if (!id) return res.status(400).json({ error: 'Participant id is required.' });

      const existing = await prisma.eventParticipant.findUnique({ where: { id } });
      if (!existing) return res.status(404).json({ error: 'Participant record not found.' });

      const updated = await prisma.eventParticipant.update({
        where: { id },
        data: {
          status: status || existing.status,
          placement: placement !== undefined ? placement : existing.placement,
          points: points !== undefined ? points : existing.points,
        },
      });

      return res.status(200).json(updated);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Failed to update participant.' });
    }
  }

  if (method === 'DELETE') {
    try {
      const id = req.query.id as string;
      const eventId = req.query.eventId as string;
      const studentId = req.query.studentId as string;

      if (eventId && studentId) {
        const events = readEventRecordsLive();
        const idx = events.findIndex((e) => e.id === eventId);
        if (idx !== -1) {
          events[idx].participantStudentIds = events[idx].participantStudentIds.filter((pid) => pid !== studentId);
          events[idx].placements = events[idx].placements
            .map((p) => ({ ...p, studentIds: p.studentIds.filter((sid) => sid !== studentId) }))
            .filter((p) => p.studentIds.length > 0);
          writeEventRecordsLive(events);
          return res.status(200).json({ success: true });
        }
      }

      if (!id) return res.status(400).json({ error: 'Participant ID or eventId+studentId required.' });
      await prisma.eventParticipant.delete({ where: { id } });
      return res.status(200).json({ success: true });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Failed to remove participant.' });
    }
  }

  res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE']);
  return res.status(405).end(`Method ${method} Not Allowed`);
}

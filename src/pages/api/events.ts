import type { NextApiRequest, NextApiResponse } from 'next';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';
import { readEventRecordsLive, readSportsCatalogLive, writeEventRecordsLive } from '@/lib/dataStore';
import { SubEventRecord } from '@/lib/tournamentEngine';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const method = req.method;

  if (method === 'GET') {
    try {
      const status = req.query.status as string | undefined;
      const sportId = req.query.sportId as string | undefined;
      const category = (req.query.category as string)?.toUpperCase();
      const source = req.query.source as string | undefined;

      if (source === 'catalog' || category === 'MEN' || category === 'WOMEN') {
        let records = readEventRecordsLive();
        if (status) records = records.filter((r) => r.status === status);
        if (sportId) records = records.filter((r) => r.sportId === sportId);
        if (category === 'MEN' || category === 'WOMEN') {
          records = records.filter((r) => r.category === category);
        }
        return res.status(200).json({ data: records });
      }

      const where: any = {};
      if (status) where.status = status;
      if (sportId) where.sportId = sportId;
      if (category === 'MEN' || category === 'WOMEN') where.category = category;

      let dbEvents: any[] = [];
      try {
        dbEvents = await prisma.event.findMany({
          where,
          include: {
            sport: true,
            broadcasts: { where: { status: 'LIVE' } },
          },
          orderBy: { date: 'desc' },
        });
      } catch {
        // fallback cleanly to catalog events
        dbEvents = [];
      }

      return res.status(200).json({
        data: dbEvents,
        catalogEvents: readEventRecordsLive(),
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Failed to fetch events.' });
    }
  }

  const admin = await requireAdmin(req, res);
  if (!admin) return;

  if (method === 'POST') {
    try {
      const { name, date, sportId, category, eventType, venue, summary, status, parentEventId } = req.body;
      if (!name || !date) {
        return res.status(400).json({ error: 'Name and date are required.' });
      }

      const cleanCategory = category === 'WOMEN' ? 'WOMEN' : 'MEN';
      const cleanType = eventType === 'TEAM' ? 'TEAM' : 'INDIVIDUAL';
      const cleanStatus = ['SCHEDULED', 'ONGOING', 'COMPLETED'].includes(status) ? status : 'SCHEDULED';

      const sports = readSportsCatalogLive();
      const sportObj = sports.find((s) => s.id === sportId || s.slug === sportId || s.name.toLowerCase() === String(sportId || '').toLowerCase());

      const slug = `${name}-${cleanCategory}`
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');

      const events = readEventRecordsLive();
      if (!events.some((e) => e.id === slug)) {
        const newRec: SubEventRecord = {
          id: slug,
          parentEventId: parentEventId || 'varsity-championships',
          sportId: sportObj ? sportObj.id : sportId || 'other',
          sport: sportObj ? sportObj.name : String(sportId || 'Athletics'),
          name: String(name).trim(),
          division: cleanType === 'TEAM' ? 'Team Division' : 'Individual Division',
          category: cleanCategory,
          eventType: cleanType,
          status: cleanStatus as any,
          date: String(date),
          venue: venue || 'UAI Sports Complex, Karjat',
          summary: summary || `${name} (${cleanCategory}) official university tournament.`,
          placements: [],
          participantStudentIds: [],
        };
        events.push(newRec);
        writeEventRecordsLive(events);
      }

      let dbEvent: any = null;
      try {
        dbEvent = await prisma.event.create({
          data: {
            slug,
            name: String(name).trim(),
            date: new Date(date),
            category: cleanCategory,
            eventType: cleanType,
            venue: venue || 'UAI Sports Complex',
            summary: summary || null,
            status: cleanStatus,
          },
        });
      } catch {
        // Non-fatal if DB record uses date string
      }

      return res.status(201).json({ data: dbEvent || events.find((e) => e.id === slug) });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Failed to create event.' });
    }
  }

  if (method === 'PUT' || method === 'PATCH') {
    try {
      const { id, ...data } = req.body;
      if (!id) return res.status(400).json({ error: 'Event ID is required.' });

      const events = readEventRecordsLive();
      const idx = events.findIndex((e) => e.id === id);
      if (idx !== -1) {
        events[idx] = {
          ...events[idx],
          ...data,
          category: data.category === 'WOMEN' || data.category === 'MEN' ? data.category : events[idx].category,
          eventType: data.eventType === 'TEAM' || data.eventType === 'INDIVIDUAL' ? data.eventType : events[idx].eventType,
        };
        writeEventRecordsLive(events);
        return res.status(200).json({ data: events[idx] });
      }

      const updateData: any = { ...data };
      if (updateData.date) updateData.date = new Date(updateData.date);
      const event = await prisma.event.update({ where: { id }, data: updateData });
      return res.status(200).json({ data: event });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Failed to update event.' });
    }
  }

  if (method === 'DELETE') {
    try {
      const id = (req.query.id as string) || req.body?.id;
      if (!id) return res.status(400).json({ error: 'Event ID is required.' });

      const events = readEventRecordsLive();
      const exists = events.some((e) => e.id === id);
      if (exists) {
        writeEventRecordsLive(events.filter((e) => e.id !== id));
        return res.status(200).json({ success: true });
      }

      await prisma.event.delete({ where: { id } });
      return res.status(200).json({ success: true });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Failed to delete event.' });
    }
  }

  res.setHeader('Allow', ['GET', 'POST', 'PUT', 'PATCH', 'DELETE']);
  return res.status(405).end(`Method ${method} Not Allowed`);
}

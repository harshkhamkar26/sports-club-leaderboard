import type { NextApiRequest, NextApiResponse } from 'next';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';
import { readSportsCatalogLive, writeSportsCatalogLive } from '@/lib/dataStore';
import { SportCatalogItem } from '@/lib/tournamentEngine';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const method = req.method;

  if (method === 'GET') {
    try {
      const includeInactive = req.query.includeInactive === 'true';
      let sports = readSportsCatalogLive();

      // Merge any custom DB-created sports if Postgres is online
      try {
        const dbSports = await prisma.sport.findMany({ orderBy: { displayOrder: 'asc' } });
        if (dbSports.length > 0) {
          const map = new Map(sports.map((s) => [s.slug, s]));
          dbSports.forEach((ds) => {
            if (!map.has(ds.slug)) {
              map.set(ds.slug, {
                id: ds.slug,
                slug: ds.slug,
                name: ds.name,
                icon: ds.icon || 'emoji_events',
                description: ds.description || '',
                isTeamSport: ds.isTeamSport,
                isActive: ds.isActive,
                displayOrder: ds.displayOrder,
              });
            }
          });
          sports = Array.from(map.values()).sort((a, b) => a.displayOrder - b.displayOrder || a.name.localeCompare(b.name));
        }
      } catch {
        // Offline / fallback to JSON catalog cleanly
      }

      const filtered = includeInactive ? sports : sports.filter((s) => s.isActive);
      res.setHeader('Cache-Control', 's-maxage=15, stale-while-revalidate=30');
      return res.status(200).json({ data: filtered });
    } catch (error) {
      console.error('Failed to fetch sports:', error);
      return res.status(500).json({ error: 'Failed to fetch sports catalog.' });
    }
  }

  // Admin-only mutations
  const admin = await requireAdmin(req, res);
  if (!admin) return;

  if (method === 'POST') {
    try {
      const { name, icon, description, isTeamSport, isActive, displayOrder } = req.body;
      if (!name || typeof name !== 'string' || !name.trim()) {
        return res.status(400).json({ error: 'Sport name is required.' });
      }

      const cleanName = name.trim();
      const slug = cleanName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');

      const sports = readSportsCatalogLive();
      if (sports.some((s) => s.slug === slug || s.name.toLowerCase() === cleanName.toLowerCase())) {
        return res.status(409).json({ error: `Sport "${cleanName}" already exists.` });
      }

      const newSport: SportCatalogItem = {
        id: slug,
        slug,
        name: cleanName,
        icon: icon || 'emoji_events',
        description: description || `${cleanName} inter-school championship division.`,
        isTeamSport: Boolean(isTeamSport),
        isActive: isActive !== undefined ? Boolean(isActive) : true,
        displayOrder: Number(displayOrder) || sports.length + 1,
      };

      sports.push(newSport);
      writeSportsCatalogLive(sports);

      // Persist in PostgreSQL as well if connected
      try {
        await prisma.sport.upsert({
          where: { slug },
          update: {
            name: newSport.name,
            icon: newSport.icon,
            description: newSport.description,
            isTeamSport: newSport.isTeamSport,
            isActive: newSport.isActive,
            displayOrder: newSport.displayOrder,
          },
          create: {
            slug,
            name: newSport.name,
            icon: newSport.icon,
            description: newSport.description,
            isTeamSport: newSport.isTeamSport,
            isActive: newSport.isActive,
            displayOrder: newSport.displayOrder,
          },
        });
      } catch {
        // Non-fatal if DB connection is unavailable locally
      }

      return res.status(201).json({ data: newSport });
    } catch (error) {
      console.error('Failed to create sport:', error);
      return res.status(500).json({ error: 'Failed to create sport.' });
    }
  }

  if (method === 'PUT' || method === 'PATCH') {
    try {
      const { id, name, icon, description, isTeamSport, isActive, displayOrder } = req.body;
      if (!id) {
        return res.status(400).json({ error: 'Sport ID or slug is required.' });
      }

      const sports = readSportsCatalogLive();
      const idx = sports.findIndex((s) => s.id === id || s.slug === id);
      if (idx === -1) {
        return res.status(404).json({ error: `Sport "${id}" not found.` });
      }

      const updated: SportCatalogItem = {
        ...sports[idx],
        name: name !== undefined ? String(name).trim() : sports[idx].name,
        icon: icon !== undefined ? String(icon) : sports[idx].icon,
        description: description !== undefined ? String(description) : sports[idx].description,
        isTeamSport: isTeamSport !== undefined ? Boolean(isTeamSport) : sports[idx].isTeamSport,
        isActive: isActive !== undefined ? Boolean(isActive) : sports[idx].isActive,
        displayOrder: displayOrder !== undefined ? Number(displayOrder) : sports[idx].displayOrder,
      };

      sports[idx] = updated;
      writeSportsCatalogLive(sports);

      try {
        await prisma.sport.updateMany({
          where: { slug: updated.slug },
          data: {
            name: updated.name,
            icon: updated.icon,
            description: updated.description,
            isTeamSport: updated.isTeamSport,
            isActive: updated.isActive,
            displayOrder: updated.displayOrder,
          },
        });
      } catch {
        // Non-fatal
      }

      return res.status(200).json({ data: updated });
    } catch (error) {
      console.error('Failed to update sport:', error);
      return res.status(500).json({ error: 'Failed to update sport.' });
    }
  }

  if (method === 'DELETE') {
    try {
      const id = (req.query.id as string) || req.body?.id;
      if (!id) {
        return res.status(400).json({ error: 'Sport ID is required.' });
      }

      const sports = readSportsCatalogLive();
      const target = sports.find((s) => s.id === id || s.slug === id);
      if (!target) {
        return res.status(404).json({ error: `Sport "${id}" not found.` });
      }

      const nextList = sports.filter((s) => s.id !== target.id);
      writeSportsCatalogLive(nextList);

      try {
        await prisma.sport.deleteMany({ where: { slug: target.slug } });
      } catch {
        // Non-fatal
      }

      return res.status(200).json({ success: true, deletedId: target.id });
    } catch (error) {
      console.error('Failed to delete sport:', error);
      return res.status(500).json({ error: 'Failed to delete sport.' });
    }
  }

  res.setHeader('Allow', ['GET', 'POST', 'PUT', 'PATCH', 'DELETE']);
  return res.status(405).end(`Method ${method} Not Allowed`);
}

import type { NextApiRequest, NextApiResponse } from 'next';
import fs from 'fs';
import path from 'path';
import defaultMedia from '@/data/sport_media.json';
import { requireAdmin, safeAuditLog } from '@/lib/auth';

export interface SportMediaItem {
  id: string;
  sportId: string;
  kind: 'HIGHLIGHT' | 'STUDENT_REEL';
  title: string;
  studentName: string;
  studentId?: string;
  videoUrl: string;
  poster?: string;
  duration?: string;
  caption?: string;
  keyPoints?: string[];
  matchScoreSummary?: string;
  winnerMargin?: string;
  createdAt?: string;
}

export const config = {
  api: {
    bodyParser: {
      sizeLimit: '12mb',
    },
  },
};

const MEDIA_PATH = path.resolve(process.cwd(), 'src/data/sport_media.json');
const UPLOAD_DIR = path.resolve(process.cwd(), 'public/uploads/sports');

export function readSportMediaLive(): SportMediaItem[] {
  try {
    if (fs.existsSync(MEDIA_PATH)) {
      return JSON.parse(fs.readFileSync(MEDIA_PATH, 'utf-8')) as SportMediaItem[];
    }
  } catch {
    // fallback
  }
  return defaultMedia as SportMediaItem[];
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'GET') {
    const sportId = String(req.query.sportId || '').trim().toLowerCase();
    const list = readSportMediaLive();
    const filtered = sportId ? list.filter((m) => m.sportId.toLowerCase() === sportId) : list;
    return res.status(200).json({ data: filtered });
  }

  if (req.method === 'POST') {
    const admin = await requireAdmin(req, res);
    if (!admin) return;

    try {
      const {
        sportId,
        kind,
        title,
        studentName,
        studentId,
        videoUrl,
        fileBase64,
        fileExt,
        caption,
        duration,
        keyPoints,
        matchScoreSummary,
        winnerMargin,
      } = req.body as {
        sportId: string;
        kind?: 'HIGHLIGHT' | 'STUDENT_REEL';
        title: string;
        studentName?: string;
        studentId?: string;
        videoUrl?: string;
        fileBase64?: string;
        fileExt?: string;
        caption?: string;
        duration?: string;
        keyPoints?: string[];
        matchScoreSummary?: string;
        winnerMargin?: string;
      };

      if (!sportId || !title?.trim()) {
        return res.status(400).json({ error: 'Sport ID and video title are required.' });
      }

      const id = `vid-${sportId}-${Date.now()}`;
      let resolvedUrl = String(videoUrl || '').trim();
      let persistedOnServer = false;

      if (fileBase64 && fileBase64.includes('base64,')) {
        const cleanExt = String(fileExt || 'mp4')
          .replace(/[^a-z0-9]/gi, '')
          .toLowerCase() || 'mp4';
        const base64Data = fileBase64.split('base64,')[1];
        try {
          fs.mkdirSync(UPLOAD_DIR, { recursive: true });
          const filename = `${id}.${cleanExt}`;
          fs.writeFileSync(path.join(UPLOAD_DIR, filename), Buffer.from(base64Data, 'base64'));
          resolvedUrl = `/uploads/sports/${filename}`;
        } catch {
          // On read-only serverless filesystems, return a playable data URL so client playback works
          resolvedUrl = fileBase64;
        }
      }

      if (!resolvedUrl) {
        return res.status(400).json({ error: 'Please upload a video file or provide a valid video URL.' });
      }

      const item: SportMediaItem = {
        id,
        sportId: sportId.toLowerCase(),
        kind: kind === 'STUDENT_REEL' ? 'STUDENT_REEL' : 'HIGHLIGHT',
        title: title.trim(),
        studentName: String(studentName || 'UAi Sports Athlete').trim(),
        studentId: studentId ? String(studentId).trim() : undefined,
        videoUrl: resolvedUrl,
        poster: `/images/sports/${sportId.toLowerCase()}.jpg`,
        duration: duration || 'Clip',
        caption: caption ? String(caption).trim() : 'Official campus sports highlight clip',
        keyPoints: Array.isArray(keyPoints) ? keyPoints : [],
        matchScoreSummary: matchScoreSummary || undefined,
        winnerMargin: winnerMargin || undefined,
        createdAt: new Date().toISOString(),
      };

      try {
        const existing = readSportMediaLive();
        existing.unshift(item);
        fs.writeFileSync(MEDIA_PATH, JSON.stringify(existing, null, 2), 'utf-8');
        persistedOnServer = true;
      } catch {
        persistedOnServer = false;
      }

      await safeAuditLog({
        adminId: admin.id,
        action: 'UPLOAD_SPORT_VIDEO',
        entityType: 'SportMedia',
        entityId: id,
        details: { sportId, title: item.title, kind: item.kind },
      });

      return res.status(201).json({ data: item, persistedOnServer });
    } catch (error) {
      console.error('Failed to upload/save sport video:', error);
      return res.status(500).json({ error: 'Failed to save sport video.' });
    }
  }

  res.setHeader('Allow', ['GET', 'POST']);
  return res.status(405).end(`Method ${req.method} Not Allowed`);
}

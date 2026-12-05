import type { NextApiRequest, NextApiResponse } from 'next';
import { prisma } from '@/lib/prisma';
import { requireAdmin, safeAuditLog } from '@/lib/auth';
import { readStudentsLive, resolveSchoolMeta, writeStudentsLive } from '@/lib/dataStore';
import { computeAllStudents, StudentMaster } from '@/lib/tournamentEngine';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const admin = await requireAdmin(req, res);
  if (!admin) return;

  const method = req.method;

  if (method === 'GET') {
    try {
      const page = Math.max(1, parseInt(req.query.page as string, 10) || 1);
      const limit = Math.min(200, Math.max(10, parseInt(req.query.limit as string, 10) || 50));
      const search = String(req.query.search || '').trim().toLowerCase();
      const genderFilter = String(req.query.gender || '').trim().toUpperCase();
      const schoolFilter = String(req.query.school || '').trim().toUpperCase();

      // Merge tournament scores into live master roster so admin sees exact points + Excel fields
      const computedMap = new Map(computeAllStudents().map((c) => [c.id, c]));
      let masterList = readStudentsLive().map((st) => {
        const comp = computedMap.get(st.id);
        return {
          ...st,
          totalPoints: comp?.totalPoints ?? 0,
          eventsCount: comp?.eventsCount ?? 0,
          medals: comp?.medals ?? { gold: 0, silver: 0, bronze: 0 },
        };
      });

      // Fallback or append DB-only created records if any exist
      try {
        const dbStudents = await prisma.student.findMany({
          include: { school: true, department: true, sport: true },
        });
        const existingIds = new Set(masterList.map((s) => s.rollNumber.toUpperCase()));
        for (const ds of dbStudents) {
          if (!existingIds.has(ds.rollNumber.toUpperCase())) {
            masterList.push({
              id: ds.id,
              srNo: masterList.length + 1,
              name: ds.name,
              registrationId: ds.rollNumber,
              rollNumber: ds.rollNumber,
              gender: ds.gender === 'FEMALE' ? 'FEMALE' : 'MALE',
              school: ds.school
                ? {
                    name: ds.school.name,
                    code: ds.school.code,
                    short: ds.school.short || ds.school.name,
                    color: ds.school.color || '#64748B',
                  }
                : resolveSchoolMeta('School of AI & Future Technologies'),
              department: ds.department?.name || 'General',
              program: 'UG',
              year: ds.className,
              className: ds.className,
              house: ds.house || 'Phoenix House',
              photoUrl: ds.photoUrl,
              totalPoints: 0,
              eventsCount: 0,
              medals: { gold: 0, silver: 0, bronze: 0 },
            });
          }
        }
      } catch {
        // DB offline — JSON master roster still serves all 927+ athletes seamlessly
      }

      if (search) {
        masterList = masterList.filter(
          (s) =>
            s.name.toLowerCase().includes(search) ||
            s.rollNumber.toLowerCase().includes(search) ||
            (s.department || '').toLowerCase().includes(search) ||
            s.school.name.toLowerCase().includes(search)
        );
      }
      if (genderFilter === 'MALE' || genderFilter === 'FEMALE') {
        masterList = masterList.filter((s) => s.gender === genderFilter);
      }
      if (schoolFilter && schoolFilter !== 'ALL') {
        masterList = masterList.filter((s) => s.school.code.toUpperCase() === schoolFilter);
      }

      masterList.sort((a, b) => (a.srNo || 9999) - (b.srNo || 9999) || a.name.localeCompare(b.name));

      const total = masterList.length;
      const totalPages = Math.max(1, Math.ceil(total / limit));
      const skip = (page - 1) * limit;
      const paged = masterList.slice(skip, skip + limit);

      return res.status(200).json({
        data: paged,
        totalCount: total,
        totalPages,
        currentPage: page,
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Failed to fetch students.' });
    }
  }

  if (method === 'POST') {
    try {
      const {
        rollNumber,
        registrationId,
        name,
        gender,
        schoolName,
        schoolId,
        department,
        program,
        year,
        className,
        house,
        photoUrl,
        departmentId,
        sportId,
      } = req.body;

      const regId = String(registrationId || rollNumber || '').trim();
      const cleanName = String(name || '').trim();
      if (!regId || !cleanName) {
        return res.status(400).json({ error: 'Registration Id and Student Name are required.' });
      }

      const cleanGender: 'MALE' | 'FEMALE' =
        String(gender || '').toUpperCase().startsWith('F') ? 'FEMALE' : 'MALE';
      const schoolMeta = resolveSchoolMeta(schoolName || schoolId || '');
      const cleanDept = String(department || 'General').trim();
      const cleanProg = String(program || 'UG').trim();
      const cleanYear = String(year || className || '1st Year').trim();
      const fullClassName = className ? String(className).trim() : `${cleanYear} • ${cleanDept}`;

      const list = readStudentsLive();
      if (list.some((s) => s.id.toUpperCase() === regId.toUpperCase() || s.rollNumber.toUpperCase() === regId.toUpperCase())) {
        return res.status(409).json({ error: `Student "${regId}" already exists in master roster.` });
      }

      const nextSrNo = list.reduce((max, s) => Math.max(max, s.srNo || 0), 0) + 1;
      const newMaster: StudentMaster = {
        id: regId,
        srNo: nextSrNo,
        name: cleanName,
        registrationId: regId,
        rollNumber: regId,
        gender: cleanGender,
        school: schoolMeta,
        department: cleanDept,
        program: cleanProg,
        year: cleanYear,
        className: fullClassName,
        house: house || 'Phoenix House',
        photoUrl: photoUrl || null,
      };
      list.push(newMaster);
      writeStudentsLive(list);

      let dbStudent: any = null;
      try {
        dbStudent = await prisma.student.create({
          data: {
            rollNumber: regId,
            name: cleanName,
            className: fullClassName,
            house: house || 'Phoenix House',
            photoUrl: photoUrl || null,
            gender: cleanGender,
            schoolId: schoolId || undefined,
            departmentId: departmentId || undefined,
            sportId: sportId || undefined,
          },
        });
      } catch {
        // Keep master JSON update even if DB schema ID mismatch or offline
      }

      await safeAuditLog({
        adminId: admin.id,
        action: 'CREATE',
        entityType: 'Student',
        entityId: dbStudent?.id || regId,
        details: { rollNumber: regId, name: cleanName },
      });

      return res.status(201).json(newMaster);
    } catch (error: any) {
      console.error(error);
      return res.status(500).json({ error: 'Failed to create student.' });
    }
  }

  if (method === 'PUT' || method === 'PATCH') {
    try {
      const { id, rollNumber, name, gender, schoolName, department, program, year, className, house, photoUrl } =
        req.body;
      const lookupId = String(id || rollNumber || '').trim();
      if (!lookupId) return res.status(400).json({ error: 'Missing student ID or Registration Id.' });

      const list = readStudentsLive();
      const idx = list.findIndex(
        (s) => s.id === lookupId || s.rollNumber.toUpperCase() === lookupId.toUpperCase()
      );
      if (idx !== -1) {
        const current = list[idx];
        const cleanDept = department !== undefined ? String(department).trim() : current.department;
        const cleanYear = year !== undefined ? String(year).trim() : current.year;
        list[idx] = {
          ...current,
          name: name ? String(name).trim() : current.name,
          gender: gender
            ? String(gender).toUpperCase().startsWith('F')
              ? 'FEMALE'
              : 'MALE'
            : current.gender,
          school: schoolName ? resolveSchoolMeta(schoolName) : current.school,
          department: cleanDept,
          program: program !== undefined ? String(program).trim() : current.program,
          year: cleanYear,
          className: className ? String(className).trim() : `${cleanYear} • ${cleanDept}`,
          house: house ?? current.house,
          photoUrl: photoUrl !== undefined ? photoUrl : current.photoUrl,
        };
        writeStudentsLive(list);
      }

      try {
        await prisma.student.updateMany({
          where: { OR: [{ id: lookupId }, { rollNumber: lookupId }] },
          data: {
            ...(name ? { name: String(name).trim() } : {}),
            ...(gender ? { gender: String(gender).toUpperCase().startsWith('F') ? 'FEMALE' : 'MALE' } : {}),
            ...(className ? { className: String(className).trim() } : {}),
            ...(house !== undefined ? { house } : {}),
          },
        });
      } catch {
        // Optional DB sync
      }

      await safeAuditLog({
        adminId: admin.id,
        action: 'UPDATE',
        entityType: 'Student',
        entityId: lookupId,
        details: { updatedFields: Object.keys(req.body) },
      });

      return res.status(200).json(idx !== -1 ? list[idx] : { id: lookupId, updated: true });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Failed to update student.' });
    }
  }

  if (method === 'DELETE') {
    try {
      const id = String(req.query.id || '');
      if (!id) return res.status(400).json({ error: 'Missing student ID.' });

      const list = readStudentsLive();
      const filtered = list.filter((s) => s.id !== id && s.rollNumber !== id);
      if (filtered.length !== list.length) {
        writeStudentsLive(filtered);
      }

      try {
        await prisma.student.deleteMany({
          where: { OR: [{ id }, { rollNumber: id }] },
        });
      } catch {
        // Optional DB delete
      }

      await safeAuditLog({
        adminId: admin.id,
        action: 'DELETE',
        entityType: 'Student',
        entityId: id,
        details: { deletedAt: new Date().toISOString() },
      });

      return res.status(200).json({ success: true });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Failed to delete student.' });
    }
  }

  res.setHeader('Allow', ['GET', 'POST', 'PUT', 'PATCH', 'DELETE']);
  return res.status(405).end(`Method ${method} Not Allowed`);
}

import type { NextApiRequest, NextApiResponse } from 'next';
import * as XLSX from 'xlsx';
import { prisma } from '@/lib/prisma';
import { requireAdmin, safeAuditLog } from '@/lib/auth';
import { readStudentsLive, resolveSchoolMeta, writeStudentsLive } from '@/lib/dataStore';
import { StudentMaster } from '@/lib/tournamentEngine';

export const config = {
  api: {
    bodyParser: {
      sizeLimit: '6mb',
    },
  },
};

/**
 * Exact column headers from Student_Data_for_Website.xlsx (preserving exact spelling & spacing).
 */
export const MASTER_EXCEL_HEADERS = [
  'Sr. No',
  'Name ',
  'Registration Id',
  'Gender',
  'School Name',
  'Department ',
  'Program',
  'Year',
] as const;

function readCell(row: Record<string, any>, candidates: string[]): string {
  for (const key of candidates) {
    if (row[key] !== undefined && row[key] !== null && String(row[key]).trim() !== '') {
      return String(row[key]).trim();
    }
  }
  const normalizedEntries = Object.entries(row).map(([k, v]) => [k.trim().toLowerCase(), v] as const);
  for (const key of candidates) {
    const target = key.trim().toLowerCase();
    const hit = normalizedEntries.find(([nk]) => nk === target);
    if (hit && hit[1] !== undefined && hit[1] !== null && String(hit[1]).trim() !== '') {
      return String(hit[1]).trim();
    }
  }
  return '';
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const admin = await requireAdmin(req, res);
  if (!admin) return;

  if (req.method === 'GET') {
    const mode = req.query.mode === 'template' ? 'template' : 'export';

    const rows =
      mode === 'template'
        ? [
            {
              'Sr. No': 1,
              'Name ': 'Aakansha S. Rathore',
              'Registration Id': 'UAI02BI12501',
              Gender: 'Female',
              'School Name': 'School of Management PG',
              'Department ': 'MBA',
              Program: 'PG',
              Year: '2nd Year PG',
            },
            {
              'Sr. No': 2,
              'Name ': 'Aarav Sharma',
              'Registration Id': 'UAI01AI12501',
              Gender: 'Male',
              'School Name': 'School of AI & Future Technologies',
              'Department ': 'B.Tech AI',
              Program: 'UG',
              Year: '1st Year UG',
            },
          ]
        : readStudentsLive().map((st, idx) => ({
            'Sr. No': st.srNo || idx + 1,
            'Name ': st.name,
            'Registration Id': st.registrationId || st.rollNumber,
            Gender: st.gender === 'FEMALE' ? 'Female' : 'Male',
            'School Name': st.school.name,
            'Department ': st.department || 'General',
            Program: st.program || 'UG',
            Year: st.year || st.className,
          }));

    const worksheet = XLSX.utils.json_to_sheet(rows, {
      header: [...MASTER_EXCEL_HEADERS],
    });
    worksheet['!cols'] = [
      { wch: 8 },
      { wch: 28 },
      { wch: 18 },
      { wch: 10 },
      { wch: 46 },
      { wch: 20 },
      { wch: 10 },
      { wch: 16 },
    ];

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');
    const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' }) as Buffer;

    const filename =
      mode === 'template' ? 'UAi_Student_Master_Template.xlsx' : 'UAi_Student_Data_Master_Export.xlsx';

    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    return res.status(200).send(buffer);
  }

  if (req.method === 'POST') {
    try {
      const { rows, mode } = req.body as {
        rows: Record<string, any>[];
        mode?: 'upsert' | 'skip-existing';
      };

      if (!Array.isArray(rows) || rows.length === 0) {
        return res.status(400).json({ error: 'No Excel rows supplied.' });
      }
      if (rows.length > 5000) {
        return res.status(400).json({ error: 'Maximum 5,000 student rows per upload.' });
      }

      const updateExisting = mode !== 'skip-existing';
      const existing = readStudentsLive();
      const indexByRegId = new Map<string, number>();
      existing.forEach((s, i) => {
        if (s.registrationId) indexByRegId.set(s.registrationId.toUpperCase(), i);
        indexByRegId.set(s.rollNumber.toUpperCase(), i);
      });

      const errors: { row: number; message: string }[] = [];
      let added = 0;
      let updated = 0;
      let skipped = 0;
      const syncedItems: StudentMaster[] = [];

      rows.forEach((rawRow, i) => {
        const rowNum = i + 2; // Excel data rows start at row 2 beneath header
        const srNoStr = readCell(rawRow, ['Sr. No', 'Sr No', 'SrNo', 'S.No']);
        const name = readCell(rawRow, ['Name ', 'Name', 'Student Name', 'Full Name']);
        const regId = readCell(rawRow, ['Registration Id', 'Registration ID', 'Roll Number', 'ID']);
        const genderRaw = readCell(rawRow, ['Gender', 'Sex']);
        const schoolRaw = readCell(rawRow, ['School Name', 'School']);
        const deptRaw = readCell(rawRow, ['Department ', 'Department', 'Dept']);
        const programRaw = readCell(rawRow, ['Program', 'Programme']);
        const yearRaw = readCell(rawRow, ['Year', 'Class', 'Batch']);

        if (!name && !regId) {
          return; // Skip blank trailing Excel rows cleanly
        }
        if (!regId) {
          errors.push({ row: rowNum, message: `Missing "Registration Id" for ${name || 'row'}.` });
          return;
        }
        if (!name) {
          errors.push({ row: rowNum, message: `Missing "Name " for Registration Id ${regId}.` });
          return;
        }

        const gUpper = genderRaw.toUpperCase();
        if (gUpper && !gUpper.startsWith('M') && !gUpper.startsWith('F')) {
          errors.push({
            row: rowNum,
            message: `Invalid Gender "${genderRaw}" for ${regId}. Expected "Male" or "Female".`,
          });
          return;
        }

        const gender: 'MALE' | 'FEMALE' = gUpper.startsWith('F') ? 'FEMALE' : 'MALE';
        const schoolMeta = resolveSchoolMeta(schoolRaw);
        const dept = deptRaw || 'General';
        const program = programRaw || (schoolMeta.code === 'SOM-PG' ? 'PG' : 'UG');
        const year = yearRaw || (program === 'PG' ? '1st Year PG' : '1st Year UG');
        const srNo = parseInt(srNoStr, 10) || existing.length + added + 1;
        const className = `${year} • ${dept}`;

        const record: StudentMaster = {
          id: regId,
          srNo,
          name,
          registrationId: regId,
          rollNumber: regId,
          gender,
          school: schoolMeta,
          department: dept,
          program,
          year,
          className,
          house: 'Phoenix House',
          photoUrl: null,
        };

        const existingIdx = indexByRegId.get(regId.toUpperCase());
        if (existingIdx !== undefined) {
          if (updateExisting) {
            existing[existingIdx] = {
              ...existing[existingIdx],
              ...record,
              id: existing[existingIdx].id,
              photoUrl: existing[existingIdx].photoUrl,
            };
            updated++;
            syncedItems.push(existing[existingIdx]);
          } else {
            skipped++;
          }
        } else {
          indexByRegId.set(regId.toUpperCase(), existing.length);
          existing.push(record);
          added++;
          syncedItems.push(record);
        }
      });

      if (errors.length > 0 && syncedItems.length === 0) {
        return res.status(400).json({
          error: 'Excel validation failed. Fix the highlighted rows and retry.',
          details: errors.slice(0, 25),
        });
      }

      const persistedToJson = writeStudentsLive(existing);

      // Best-effort sync to PostgreSQL so Supabase stays up-to-date when online
      let dbSynced = 0;
      try {
        const schools = await prisma.school.findMany();
        const schoolByCode = new Map(schools.map((s) => [s.code.toUpperCase(), s.id]));

        for (const item of syncedItems.slice(0, 1200)) {
          let sId = schoolByCode.get(item.school.code.toUpperCase());
          if (!sId) {
            const upSchool = await prisma.school.upsert({
              where: { code: item.school.code },
              update: { name: item.school.name, short: item.school.short, color: item.school.color },
              create: {
                name: item.school.name,
                code: item.school.code,
                short: item.school.short,
                color: item.school.color,
              },
            });
            sId = upSchool.id;
            schoolByCode.set(item.school.code.toUpperCase(), sId);
          }

          await prisma.student.upsert({
            where: { rollNumber: item.rollNumber },
            update: {
              name: item.name,
              className: item.className,
              gender: item.gender,
              schoolId: sId,
            },
            create: {
              rollNumber: item.rollNumber,
              name: item.name,
              className: item.className,
              gender: item.gender,
              schoolId: sId,
              house: item.house || 'Phoenix House',
            },
          });
          dbSynced++;
        }
      } catch (err) {
        console.warn('Postgres Excel sync skipped/partial:', err);
      }

      await safeAuditLog({
        adminId: admin.id,
        action: 'EXCEL_IMPORT',
        entityType: 'Student',
        entityId: 'MASTER_ROSTER',
        details: { added, updated, skipped, errorCount: errors.length, dbSynced, persistedToJson },
      });

      return res.status(200).json({
        success: true,
        added,
        updated,
        skipped,
        dbSynced,
        persistedToJson,
        totalRosterCount: existing.length,
        warnings: errors.slice(0, 15),
      });
    } catch (error) {
      console.error('Excel import error:', error);
      return res.status(500).json({ error: 'Failed to process master Excel import.' });
    }
  }

  res.setHeader('Allow', ['GET', 'POST']);
  return res.status(405).end(`Method ${req.method} Not Allowed`);
}

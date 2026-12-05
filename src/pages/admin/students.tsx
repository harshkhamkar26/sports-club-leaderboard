import React, { useState, useEffect, useRef } from 'react';
import * as XLSX from 'xlsx';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import AdminLayout from '@/components/AdminLayout';
import { SCHOOL_CATALOG } from '@/lib/schoolsCatalog';

interface StudentRow {
  id: string;
  srNo?: number;
  name: string;
  registrationId?: string;
  rollNumber: string;
  gender: 'MALE' | 'FEMALE';
  school: { name: string; code: string; short?: string; color?: string };
  department?: string;
  program?: string;
  year?: string;
  className: string;
  totalPoints?: number;
  eventsCount?: number;
  medals?: { gold: number; silver: number; bronze: number };
}

export default function StudentManagement() {
  const { status } = useSession({
    required: true,
    onUnauthenticated() {
      router.push('/admin/login');
    },
  });
  const router = useRouter();

  const [students, setStudents] = useState<StudentRow[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [genderFilter, setGenderFilter] = useState<'ALL' | 'MALE' | 'FEMALE'>('ALL');
  const [schoolFilter, setSchoolFilter] = useState('ALL');
  const [isLoading, setIsLoading] = useState(true);

  // Add/Edit modal
  const [editingStudent, setEditingStudent] = useState<StudentRow | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({
    rollNumber: '',
    name: '',
    gender: 'MALE',
    schoolName: SCHOOL_CATALOG[0].name as string,
    department: '',
    program: 'UG',
    year: '1st Year UG',
  });

  // Master Excel Import state
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [excelFilename, setExcelFilename] = useState('');
  const [parsedRows, setParsedRows] = useState<Record<string, any>[]>([]);
  const [importMode, setImportMode] = useState<'upsert' | 'skip-existing'>('upsert');
  const [isImporting, setIsImporting] = useState(false);
  const [importReport, setImportReport] = useState<{
    type: 'success' | 'error';
    message: string;
    details?: string[];
  } | null>(null);

  const fetchStudents = async (targetPage = page) => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(targetPage),
        limit: '40',
        search,
        gender: genderFilter === 'ALL' ? '' : genderFilter,
        school: schoolFilter,
      });
      const res = await fetch(`/api/students?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setStudents(data.data || []);
        setTotalCount(data.totalCount || 0);
        setTotalPages(data.totalPages || 1);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (status === 'authenticated') {
      setPage(1);
      fetchStudents(1);
    }
  }, [status, search, genderFilter, schoolFilter]);

  useEffect(() => {
    if (status === 'authenticated') {
      fetchStudents(page);
    }
  }, [page]);

  const handleExcelFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportReport(null);
    setExcelFilename(file.name);
    try {
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: 'array' });
      const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json<Record<string, any>>(firstSheet, { defval: '' });
      setParsedRows(rows);
      if (rows.length === 0) {
        setImportReport({
          type: 'error',
          message: 'The selected spreadsheet has no data rows.',
        });
      }
    } catch {
      setParsedRows([]);
      setImportReport({
        type: 'error',
        message: 'Could not read Excel/CSV file. Please use the official .xlsx template.',
      });
    }
  };

  const handleConfirmImport = async () => {
    if (parsedRows.length === 0) return;
    setIsImporting(true);
    setImportReport(null);
    try {
      const res = await fetch('/api/students/excel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rows: parsedRows, mode: importMode }),
      });
      const data = await res.json();
      if (!res.ok) {
        setImportReport({
          type: 'error',
          message: data.error || 'Import failed.',
          details: Array.isArray(data.details)
            ? data.details.map((d: any) => `Row ${d.row}: ${d.message}`)
            : undefined,
        });
      } else {
        setImportReport({
          type: 'success',
          message: `Synced ${parsedRows.length} rows cleanly: ${data.added} added, ${data.updated} updated, ${data.skipped} skipped. Total roster: ${data.totalRosterCount}.`,
          details: Array.isArray(data.warnings) && data.warnings.length > 0
            ? data.warnings.map((w: any) => `Row ${w.row}: ${w.message}`)
            : undefined,
        });
        setParsedRows([]);
        setExcelFilename('');
        if (fileInputRef.current) fileInputRef.current.value = '';
        fetchStudents(1);
      }
    } catch {
      setImportReport({ type: 'error', message: 'Network error while uploading Excel rows.' });
    } finally {
      setIsImporting(false);
    }
  };

  const handleCreate = () => {
    setEditingStudent(null);
    setFormData({
      rollNumber: '',
      name: '',
      gender: 'MALE',
      schoolName: SCHOOL_CATALOG[0].name,
      department: '',
      program: 'UG',
      year: '1st Year UG',
    });
    setIsModalOpen(true);
  };

  const handleEdit = (student: StudentRow) => {
    setEditingStudent(student);
    setFormData({
      rollNumber: student.rollNumber || '',
      name: student.name || '',
      gender: student.gender || 'MALE',
      schoolName: student.school?.name || SCHOOL_CATALOG[0].name,
      department: student.department || '',
      program: student.program || 'UG',
      year: student.year || student.className || '1st Year UG',
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Remove ${name} (${id}) from the roster?`)) return;
    try {
      const res = await fetch(`/api/students?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
      if (res.ok) {
        fetchStudents(page);
      } else {
        alert('Failed to delete student.');
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const method = editingStudent ? 'PUT' : 'POST';
      const payload = editingStudent
        ? { id: editingStudent.id, ...formData }
        : { registrationId: formData.rollNumber, ...formData };

      const res = await fetch('/api/students', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setIsModalOpen(false);
        fetchStudents(page);
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to save student.');
      }
    } catch {
      alert('Network error saving student.');
    } finally {
      setIsSaving(false);
    }
  };

  if (status === 'loading') {
    return (
      <AdminLayout title="Athletes & Excel | UAi Sports Club">
        <div className="py-20 text-center text-sm font-semibold text-[var(--text-muted)]">
          Loading student roster...
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="Athletes & Master Excel | UAi Sports Club">
      <div className="space-y-8">
        {/* HEADER */}
        <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[var(--text-primary)]">
              Athletes &amp; Master Excel Manager
            </h1>
            <p className="text-sm text-[var(--text-secondary)] mt-1">
              Manage all {totalCount} students using the exact <span className="font-mono text-xs px-1.5 py-0.5 rounded bg-[var(--bg-raised)]">Student_Data_for_Website.xlsx</span> schema.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href="/api/students/excel?mode=template"
              download
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-card)] hover:bg-[var(--bg-raised)] text-xs font-bold text-[var(--text-primary)] transition-colors"
            >
              <span className="material-symbols-outlined text-base text-[var(--accent-blue)]">download</span>
              Download Excel Template
            </a>
            <a
              href="/api/students/excel?mode=export"
              download
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-card)] hover:bg-[var(--bg-raised)] text-xs font-bold text-[var(--text-primary)] transition-colors"
            >
              <span className="material-symbols-outlined text-base text-[var(--status-success)]">table_view</span>
              Export Full Excel ({totalCount})
            </a>
            <button
              onClick={handleCreate}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[var(--accent-gold)] text-[var(--on-accent)] text-xs font-black uppercase tracking-wider shadow-sm hover:opacity-95 transition-opacity"
            >
              <span className="material-symbols-outlined text-base">person_add</span>
              Add Student
            </button>
          </div>
        </header>

        {/* EXCEL BULK UPLOAD PANEL */}
        <section className="rounded-2xl border border-[var(--accent-blue-border)] bg-[var(--bg-card)] p-5 sm:p-6 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-base font-black text-[var(--text-primary)] flex items-center gap-2">
                <span className="material-symbols-outlined text-[var(--accent-blue)]">upload_file</span>
                Master Excel Upload (<span className="normal-case">UAi</span> Standard Schema)
              </h2>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                Required exact columns:{' '}
                <code className="font-mono text-[11px] bg-[var(--bg-raised)] px-2 py-0.5 rounded border border-[var(--border-subtle)]">
                  Sr. No | Name  | Registration Id | Gender | School Name | Department  | Program | Year
                </code>
              </p>
            </div>
            <select
              value={importMode}
              onChange={(e) => setImportMode(e.target.value as 'upsert' | 'skip-existing')}
              className="px-3.5 py-2 rounded-xl bg-[var(--bg-input)] border border-[var(--border-strong)] text-xs font-bold text-[var(--text-primary)] outline-none focus:ring-2 focus:ring-[var(--accent-blue)]"
            >
              <option value="upsert">Update Existing + Add New</option>
              <option value="skip-existing">Skip Existing IDs (Add New Only)</option>
            </select>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={handleExcelFileChange}
              className="flex-1 text-xs text-[var(--text-secondary)] file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-[var(--bg-raised)] file:text-[var(--text-primary)] hover:file:bg-[var(--accent-blue-tint)] bg-[var(--bg-input)] border border-[var(--border-strong)] rounded-xl p-1.5 cursor-pointer"
            />
            <button
              type="button"
              onClick={handleConfirmImport}
              disabled={parsedRows.length === 0 || isImporting}
              className="px-5 py-3 rounded-xl bg-[var(--accent-blue)] text-[var(--on-accent)] text-xs font-black uppercase tracking-wider disabled:opacity-45 hover:opacity-95 transition-opacity shrink-0"
            >
              {isImporting
                ? 'Importing Roster...'
                : parsedRows.length > 0
                ? `Import ${parsedRows.length} Rows`
                : 'Select Excel File First'}
            </button>
          </div>

          {excelFilename && parsedRows.length > 0 && (
            <div className="mt-4 rounded-xl bg-[var(--bg-raised)] border border-[var(--border-subtle)] p-3 text-xs">
              <p className="font-bold text-[var(--text-primary)] mb-2">
                Previewing &ldquo;{excelFilename}&rdquo; ({parsedRows.length} rows ready — showing first 3):
              </p>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-[11px]">
                  <thead>
                    <tr className="text-[var(--text-muted)] border-b border-[var(--border-subtle)]">
                      {Object.keys(parsedRows[0]).slice(0, 8).map((k) => (
                        <th key={k} className="py-1.5 px-2 font-bold">
                          {k}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {parsedRows.slice(0, 3).map((r, idx) => (
                      <tr key={idx} className="border-b border-[var(--border-subtle)]/50">
                        {Object.values(r).slice(0, 8).map((val, vi) => (
                          <td key={vi} className="py-1.5 px-2 text-[var(--text-secondary)]">
                            {String(val)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {importReport && (
            <div
              className={`mt-4 rounded-xl p-3.5 border text-xs ${
                importReport.type === 'success'
                  ? 'bg-[var(--status-success-tint)] border-[var(--status-success)]/40 text-[var(--text-primary)]'
                  : 'bg-[var(--status-live-tint)] border-[var(--status-live)]/40 text-[var(--text-primary)]'
              }`}
            >
              <p className="font-bold">{importReport.message}</p>
              {importReport.details && importReport.details.length > 0 && (
                <ul className="mt-2 list-disc list-inside space-y-0.5 text-[11px] text-[var(--text-secondary)]">
                  {importReport.details.map((d, idx) => (
                    <li key={idx}>{d}</li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </section>

        {/* FILTER & ROSTER TABLE */}
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] overflow-hidden shadow-sm">
          <div className="p-4 sm:p-5 border-b border-[var(--border-subtle)] bg-[var(--bg-raised)] flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
            <div className="flex flex-col sm:flex-row flex-1 gap-3">
              <input
                type="text"
                placeholder="Search by Name, Registration Id, School, Department..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="flex-1 bg-[var(--bg-input)] border border-[var(--border-strong)] rounded-xl px-4 py-2.5 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-blue)]"
              />
              <select
                value={genderFilter}
                onChange={(e) => setGenderFilter(e.target.value as any)}
                className="bg-[var(--bg-input)] border border-[var(--border-strong)] rounded-xl px-3.5 py-2.5 text-xs font-bold text-[var(--text-primary)]"
              >
                <option value="ALL">All Divisions (Men &amp; Women)</option>
                <option value="MALE">Men&apos;s Division (Male)</option>
                <option value="FEMALE">Women&apos;s Division (Female)</option>
              </select>
              <select
                value={schoolFilter}
                onChange={(e) => setSchoolFilter(e.target.value)}
                className="bg-[var(--bg-input)] border border-[var(--border-strong)] rounded-xl px-3.5 py-2.5 text-xs font-bold text-[var(--text-primary)]"
              >
                <option value="ALL">All 6 Schools</option>
                {SCHOOL_CATALOG.map((sc) => (
                  <option key={sc.code} value={sc.code}>
                    {sc.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="text-xs font-bold text-[var(--text-muted)] shrink-0">
              Showing {students.length} of {totalCount} students
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[var(--bg-raised)]/60 text-[11px] font-black tracking-wider text-[var(--text-muted)] uppercase border-b border-[var(--border-subtle)]">
                  <th className="py-3.5 px-4">Sr.</th>
                  <th className="py-3.5 px-4">Registration Id</th>
                  <th className="py-3.5 px-4">Student Name</th>
                  <th className="py-3.5 px-4">Division</th>
                  <th className="py-3.5 px-4">School &amp; Department</th>
                  <th className="py-3.5 px-4">Program / Year</th>
                  <th className="py-3.5 px-4 text-right">Points</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="text-sm divide-y divide-[var(--border-subtle)]">
                {isLoading ? (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-[var(--text-muted)]">
                      Loading master student roster...
                    </td>
                  </tr>
                ) : students.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-[var(--text-muted)]">
                      No matching students found.
                    </td>
                  </tr>
                ) : (
                  students.map((st, idx) => (
                    <tr key={st.id} className="hover:bg-[var(--bg-raised)]/40 transition-colors">
                      <td className="py-3 px-4 text-xs font-semibold text-[var(--text-muted)] tabular-nums">
                        {st.srNo || (page - 1) * 40 + idx + 1}
                      </td>
                      <td className="py-3 px-4 font-mono text-xs font-bold text-[var(--accent-blue)]">
                        {st.rollNumber}
                      </td>
                      <td className="py-3 px-4 font-bold text-[var(--text-primary)]">{st.name}</td>
                      <td className="py-3 px-4">
                        <span
                          className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full border ${
                            st.gender === 'FEMALE'
                              ? 'bg-[var(--accent-gold-tint)] text-[var(--accent-gold)] border-[var(--accent-gold-border)]'
                              : 'bg-[var(--accent-blue-tint)] text-[var(--accent-blue)] border-[var(--accent-blue-border)]'
                          }`}
                        >
                          {st.gender === 'FEMALE' ? 'Female' : 'Male'}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="text-xs font-bold text-[var(--text-primary)]">{st.school?.name}</div>
                        <div className="text-[11px] text-[var(--text-muted)]">{st.department || '-'}</div>
                      </td>
                      <td className="py-3 px-4 text-xs text-[var(--text-secondary)]">
                        {st.program || '-'} • {st.year || st.className}
                      </td>
                      <td className="py-3 px-4 text-right font-black tabular-nums text-[var(--accent-gold)]">
                        {st.totalPoints || 0}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <button
                          onClick={() => handleEdit(st)}
                          className="text-xs font-bold text-[var(--accent-blue)] hover:underline mr-3"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(st.id, st.name)}
                          className="text-xs font-bold text-[var(--status-live)] hover:underline"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="p-4 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs">
              <span className="font-semibold text-[var(--text-muted)]">
                Page {page} of {totalPages}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="px-3 py-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-raised)] text-[var(--text-primary)] font-bold disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="px-3 py-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-raised)] text-[var(--text-primary)] font-bold disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* ADD / EDIT STUDENT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[var(--bg-overlay)] backdrop-blur-sm">
          <div className="bg-[var(--bg-card)] border border-[var(--border-strong)] rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl">
            <div className="p-5 border-b border-[var(--border-subtle)] flex justify-between items-center bg-[var(--bg-raised)]">
              <h2 className="text-lg font-black text-[var(--text-primary)]">
                {editingStudent ? 'Edit Master Student Record' : 'Add Student to Master Roster'}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-[var(--text-muted)] hover:text-[var(--text-primary)] text-lg font-bold"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-1">
                    Registration Id
                  </label>
                  <input
                    required
                    disabled={!!editingStudent}
                    type="text"
                    value={formData.rollNumber}
                    onChange={(e) => setFormData({ ...formData, rollNumber: e.target.value })}
                    placeholder="UAI02BI12501"
                    className="w-full bg-[var(--bg-input)] border border-[var(--border-strong)] rounded-xl px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-blue)] disabled:opacity-60"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-1">
                    Student Name
                  </label>
                  <input
                    required
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full bg-[var(--bg-input)] border border-[var(--border-strong)] rounded-xl px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-blue)]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-1">
                    Gender
                  </label>
                  <select
                    value={formData.gender}
                    onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                    className="w-full bg-[var(--bg-input)] border border-[var(--border-strong)] rounded-xl px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-blue)]"
                  >
                    <option value="MALE">Male</option>
                    <option value="FEMALE">Female</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-1">
                    School Name
                  </label>
                  <select
                    value={formData.schoolName}
                    onChange={(e) => setFormData({ ...formData, schoolName: e.target.value })}
                    className="w-full bg-[var(--bg-input)] border border-[var(--border-strong)] rounded-xl px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-blue)]"
                  >
                    {SCHOOL_CATALOG.map((s) => (
                      <option key={s.code} value={s.name}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-1">
                    Department
                  </label>
                  <input
                    required
                    type="text"
                    placeholder="MBA / B.Tech AI / B.Des"
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    className="w-full bg-[var(--bg-input)] border border-[var(--border-strong)] rounded-xl px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-blue)]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-1">
                      Program
                    </label>
                    <select
                      value={formData.program}
                      onChange={(e) => setFormData({ ...formData, program: e.target.value })}
                      className="w-full bg-[var(--bg-input)] border border-[var(--border-strong)] rounded-xl px-3 py-2.5 text-sm text-[var(--text-primary)]"
                    >
                      <option value="UG">UG</option>
                      <option value="PG">PG</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-1">
                      Year
                    </label>
                    <input
                      required
                      type="text"
                      value={formData.year}
                      onChange={(e) => setFormData({ ...formData, year: e.target.value })}
                      placeholder="1st Year UG"
                      className="w-full bg-[var(--bg-input)] border border-[var(--border-strong)] rounded-xl px-3 py-2.5 text-sm text-[var(--text-primary)]"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-3 border-t border-[var(--border-subtle)]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-[var(--border-strong)] text-xs font-bold text-[var(--text-secondary)] hover:bg-[var(--bg-raised)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2 rounded-xl bg-[var(--accent-gold)] text-[var(--on-accent)] text-xs font-black uppercase tracking-wider disabled:opacity-50"
                >
                  {isSaving ? 'Saving...' : 'Save Student'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

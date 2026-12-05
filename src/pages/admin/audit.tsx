import React, { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import AdminLayout from '@/components/AdminLayout';

interface MedalTally {
  gold: number;
  silver: number;
  bronze: number;
  total: number;
}

interface ReconciliationCheck {
  isValid: boolean;
  errors: string[];
  menTotals: {
    byEvent: MedalTally;
    bySport: MedalTally;
    bySchool: MedalTally;
  };
  womenTotals: {
    byEvent: MedalTally;
    bySport: MedalTally;
    bySchool: MedalTally;
  };
}

export default function AdminAudit() {
  const { status } = useSession({
    required: true,
    onUnauthenticated() {
      router.push('/admin/login');
    },
  });
  const router = useRouter();

  const [reconciliation, setReconciliation] = useState<ReconciliationCheck | null>(null);
  const [schoolCount, setSchoolCount] = useState(0);
  const [sportsCount, setSportsCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const loadAudit = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/schools/summary');
      if (res.ok) {
        const data = await res.json();
        setReconciliation(data.reconciliation || null);
        setSchoolCount((data.schools || []).length);
        setSportsCount((data.sportsCatalog || []).length);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (status === 'authenticated') {
      loadAudit();
    }
  }, [status]);

  if (status === 'loading') {
    return (
      <AdminLayout title="Audit Logs | UAi Sports Club">
        <div className="py-20 text-center text-sm font-semibold text-[var(--text-muted)]">
          Running live mathematical audit...
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="Data Integrity & Audit Logs | UAi Sports Club">
      <div className="space-y-8">
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[var(--text-primary)]">
              Mathematical Reconciliation &amp; Integrity Audit
            </h1>
            <p className="text-sm text-[var(--text-secondary)] mt-1">
              Live cross-verification ensuring event, sport, and school medal tallies match identically in both Men&apos;s and Women&apos;s divisions.
            </p>
          </div>
          <button
            onClick={loadAudit}
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--accent-blue)] text-[var(--on-accent)] text-xs font-black uppercase tracking-wider"
          >
            <span className="material-symbols-outlined text-base">refresh</span>
            {loading ? 'Auditing...' : 'Re-Run Live Audit'}
          </button>
        </header>

        {reconciliation ? (
          <div className="space-y-6">
            <div
              className={`rounded-2xl border p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                reconciliation.isValid
                  ? 'bg-[var(--status-success-tint)] border-[var(--status-success)]/40'
                  : 'bg-[var(--status-live-tint)] border-[var(--status-live)]/40'
              }`}
            >
              <div className="flex items-start gap-3">
                <span
                  className={`material-symbols-outlined text-3xl ${
                    reconciliation.isValid ? 'text-[var(--status-success)]' : 'text-[var(--status-live)]'
                  }`}
                >
                  {reconciliation.isValid ? 'verified' : 'error'}
                </span>
                <div>
                  <h2 className="text-lg font-black text-[var(--text-primary)]">
                    {reconciliation.isValid
                      ? 'All Championship Calculations Reconciled (0 Errors)'
                      : 'Reconciliation Discrepancies Detected'}
                  </h2>
                  <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                    Verified {sportsCount} active sports across {schoolCount} university schools against master student IDs.
                  </p>
                </div>
              </div>
              <span className="text-xs font-black uppercase tracking-widest px-3 py-1.5 rounded-full bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-primary)]">
                {reconciliation.isValid ? 'PASS' : 'CHECK REQUIRED'}
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {[
                { label: "Men's Division Reconciliation", totals: reconciliation.menTotals, accent: 'text-[var(--accent-blue)]' },
                { label: "Women's Division Reconciliation", totals: reconciliation.womenTotals, accent: 'text-[var(--accent-gold)]' },
              ].map((div) => (
                <section
                  key={div.label}
                  className="rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] p-5 shadow-sm space-y-3"
                >
                  <h3 className={`text-sm font-black uppercase tracking-wider ${div.accent}`}>{div.label}</h3>
                  <div className="grid grid-cols-3 gap-3 text-xs">
                    {[
                      { key: 'By Sub-Event', val: div.totals.byEvent },
                      { key: 'By Sport', val: div.totals.bySport },
                      { key: 'By School', val: div.totals.bySchool },
                    ].map((col) => (
                      <div
                        key={col.key}
                        className="rounded-xl bg-[var(--bg-raised)] border border-[var(--border-subtle)] p-3"
                      >
                        <p className="text-[10px] font-bold uppercase text-[var(--text-muted)]">{col.key}</p>
                        <p className="text-xl font-black text-[var(--text-primary)] tabular-nums mt-1">
                          {col.val.total}
                        </p>
                        <p className="text-[11px] font-semibold text-[var(--text-secondary)] mt-0.5">
                          {col.val.gold}G / {col.val.silver}S / {col.val.bronze}B
                        </p>
                      </div>
                    ))}
                  </div>
                </section>
              ))}
            </div>

            {reconciliation.errors.length > 0 && (
              <div className="rounded-2xl bg-[var(--bg-card)] border border-[var(--status-live)]/40 p-5">
                <h3 className="text-sm font-black text-[var(--status-live)] mb-2">Detected Issues</h3>
                <ul className="list-disc list-inside text-xs text-[var(--text-secondary)] space-y-1">
                  {reconciliation.errors.map((err, i) => (
                    <li key={i}>{err}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ) : (
          <div className="rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] p-10 text-center text-sm text-[var(--text-muted)]">
            {loading ? 'Auditing...' : 'No reconciliation payload returned.'}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}

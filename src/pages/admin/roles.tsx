import React from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import AdminLayout from '@/components/AdminLayout';

export default function AdminRoles() {
  const { data: session, status } = useSession({
    required: true,
    onUnauthenticated() {
      router.push('/admin/login');
    },
  });
  const router = useRouter();

  if (status === 'loading') {
    return (
      <AdminLayout title="Access Control | UAi Sports Club">
        <div className="py-20 text-center text-sm font-semibold text-[var(--text-muted)]">
          Loading access settings...
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="Access Control & Perpetual Demo | UAi Sports Club">
      <div className="space-y-8">
        <header className="border-b border-[var(--border-subtle)] pb-6">
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[var(--text-primary)]">
            Access Control &amp; Committee Handover
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            Role structure, perpetual presentation access, and active session details for incoming <span className="normal-case font-bold">UAi</span> Sports batches.
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Active Session */}
          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-black text-[var(--text-primary)]">Current Signed-In Session</h2>
              <span className="text-[11px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full bg-[var(--status-success-tint)] text-[var(--status-success)]">
                Authenticated
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-[var(--bg-raised)] border border-[var(--border-subtle)]">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  Admin Name
                </span>
                <span className="font-bold text-sm text-[var(--text-primary)]">
                  {session?.user?.name || 'Admin'}
                </span>
              </div>
              <div className="p-3.5 rounded-xl bg-[var(--bg-raised)] border border-[var(--border-subtle)]">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  Role Level
                </span>
                <span className="font-bold text-sm text-[var(--accent-gold)]">
                  {session?.user?.role || 'SUPER_ADMIN'}
                </span>
              </div>
              <div className="sm:col-span-2 p-3.5 rounded-xl bg-[var(--bg-raised)] border border-[var(--border-subtle)]">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  Account Email
                </span>
                <span className="font-mono font-bold text-sm text-[var(--text-primary)]">
                  {session?.user?.email}
                </span>
              </div>
            </div>
          </section>

          {/* Perpetual Presentation Account */}
          <section className="rounded-2xl border border-[var(--accent-gold-border)] bg-[var(--accent-gold-tint)] p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-black text-[var(--text-primary)] flex items-center gap-2">
                <span className="material-symbols-outlined text-[var(--accent-gold)]">bolt</span>
                Perpetual Presentation Admin
              </h2>
              <span className="text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full bg-[var(--bg-card)] text-[var(--accent-gold)] border border-[var(--accent-gold-border)]">
                Runs Forever
              </span>
            </div>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              This dedicated presentation &amp; handover account works independently even if Supabase PostgreSQL pauses or resets. Use it anytime to demonstrate the portal or onboard next year&apos;s Sports Committee.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-[var(--bg-card)] rounded-xl p-4 border border-[var(--border-subtle)]">
              <div>
                <span className="block text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  Login Email
                </span>
                <code className="font-mono text-sm font-black text-[var(--text-primary)] select-all">
                  demo@uaiu.edu
                </code>
              </div>
              <div>
                <span className="block text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  Password
                </span>
                <code className="font-mono text-sm font-black text-[var(--text-primary)] select-all">
                  UAiSports@2026
                </code>
              </div>
            </div>
          </section>
        </div>

        {/* Role Permissions Matrix */}
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] overflow-hidden shadow-sm">
          <div className="p-5 border-b border-[var(--border-subtle)] bg-[var(--bg-raised)]">
            <h2 className="text-base font-black text-[var(--text-primary)]">Role Capabilities</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)] uppercase font-black">
                  <th className="py-3.5 px-5">Module</th>
                  <th className="py-3.5 px-5">Super Admin / Demo Admin</th>
                  <th className="py-3.5 px-5">Event Coordinator</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)] text-[var(--text-secondary)]">
                {[
                  ['Master Excel Import / Export', 'Full Access', 'View Only'],
                  ['Sports & Events Management', 'Create / Edit / Delete', 'Update Schedule'],
                  ['Match Podium Results & Medals', 'Full Access', 'Enter / Edit'],
                  ['Live Broadcast Control', 'Start / End / Moderation', 'Update Stream'],
                  ['Point Rules & Mathematical Audit', 'Full View & Audit', 'View Only'],
                ].map(([mod, superPerm, coordPerm]) => (
                  <tr key={mod}>
                    <td className="py-3.5 px-5 font-bold text-[var(--text-primary)]">{mod}</td>
                    <td className="py-3.5 px-5 font-semibold text-[var(--status-success)]">{superPerm}</td>
                    <td className="py-3.5 px-5">{coordPerm}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </AdminLayout>
  );
}

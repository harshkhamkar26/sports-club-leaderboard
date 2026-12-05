import React, { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import AdminLayout from '@/components/AdminLayout';

interface BroadcastItem {
  id: string;
  title: string;
  description: string | null;
  streamUrl: string | null;
  status: string;
  viewerCount: number;
  event?: { id: string; name: string } | null;
}

export default function AdminBroadcasts() {
  const router = useRouter();
  const { status } = useSession({
    required: true,
    onUnauthenticated() {
      router.push('/admin/login');
    },
  });

  const [broadcasts, setBroadcasts] = useState<BroadcastItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    title: '',
    description: '',
    streamUrl: '',
    status: 'LIVE',
  });

  const loadBroadcasts = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/broadcasts');
      if (res.ok) {
        const d = await res.json();
        setBroadcasts(d.data || []);
      }
    } catch {
      setBroadcasts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (status === 'authenticated') {
      loadBroadcasts();
    }
  }, [status]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/broadcasts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        setShowModal(false);
        setForm({ title: '', description: '', streamUrl: '', status: 'LIVE' });
        loadBroadcasts();
      } else {
        const err = await res.json();
        alert(err.error || 'Could not create broadcast.');
      }
    } catch {
      alert('Broadcast update unavailable while database is offline.');
    }
  };

  const toggleStatus = async (b: BroadcastItem) => {
    const nextStatus = b.status === 'LIVE' ? 'ENDED' : 'LIVE';
    try {
      const res = await fetch('/api/broadcasts', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: b.id, status: nextStatus }),
      });
      if (res.ok) loadBroadcasts();
    } catch {
      // ignore
    }
  };

  if (status === 'loading') {
    return (
      <AdminLayout title="Broadcasts | UAi Sports Club">
        <div className="py-20 text-center text-sm font-semibold text-[var(--text-muted)]">
          Loading broadcast studio...
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="Broadcast Studio | UAi Sports Club">
      <div className="space-y-8">
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[var(--text-primary)]">
              Live Broadcast &amp; Arena Stream Studio
            </h1>
            <p className="text-sm text-[var(--text-secondary)] mt-1">
              Manage YouTube / RTSP live match streams displayed on the public Broadcast Arena.
            </p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[var(--accent-blue)] text-[var(--on-accent)] text-xs font-black uppercase tracking-wider"
          >
            <span className="material-symbols-outlined text-base">live_tv</span>
            New Broadcast
          </button>
        </header>

        {loading ? (
          <div className="py-16 text-center text-sm text-[var(--text-muted)]">Loading streams...</div>
        ) : broadcasts.length === 0 ? (
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-10 text-center space-y-2">
            <span className="material-symbols-outlined text-4xl text-[var(--accent-gold)]">podcasts</span>
            <h2 className="text-lg font-black text-[var(--text-primary)]">No Active Streams Scheduled</h2>
            <p className="text-xs text-[var(--text-secondary)] max-w-md mx-auto">
              Create a new live broadcast anytime using an embeddable stream URL, and toggle it Live during championship finals.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {broadcasts.map((b) => (
              <div
                key={b.id}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 shadow-sm flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span
                      className={`text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-full ${
                        b.status === 'LIVE'
                          ? 'bg-[var(--status-live-tint)] text-[var(--status-live)]'
                          : 'bg-[var(--bg-raised)] text-[var(--text-muted)]'
                      }`}
                    >
                      {b.status}
                    </span>
                    <span className="text-xs font-bold text-[var(--text-muted)]">
                      {b.viewerCount} viewers
                    </span>
                  </div>
                  <h3 className="text-base font-black text-[var(--text-primary)]">{b.title}</h3>
                  <p className="text-xs text-[var(--text-secondary)] mt-1">{b.description || 'Official match coverage'}</p>
                  {b.streamUrl && (
                    <p className="text-[11px] font-mono text-[var(--accent-blue)] mt-2 truncate">{b.streamUrl}</p>
                  )}
                </div>

                <div className="pt-3 border-t border-[var(--border-subtle)] flex justify-end">
                  <button
                    onClick={() => toggleStatus(b)}
                    className="px-3.5 py-1.5 rounded-lg bg-[var(--bg-raised)] hover:border-[var(--accent-gold-border)] border border-[var(--border-strong)] text-xs font-bold text-[var(--text-primary)]"
                  >
                    {b.status === 'LIVE' ? 'End Stream' : 'Go Live'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[var(--bg-overlay)] backdrop-blur-sm">
          <div className="bg-[var(--bg-card)] border border-[var(--border-strong)] rounded-2xl w-full max-w-md overflow-hidden shadow-2xl">
            <div className="p-5 border-b border-[var(--border-subtle)] bg-[var(--bg-raised)] flex justify-between items-center">
              <h2 className="text-lg font-black text-[var(--text-primary)]">Schedule Broadcast</h2>
              <button onClick={() => setShowModal(false)} className="text-lg font-bold text-[var(--text-muted)]">
                &times;
              </button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-[var(--text-secondary)] uppercase mb-1">Title</label>
                <input
                  required
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Shuttle Showdown Finals Court 1"
                  className="w-full bg-[var(--bg-input)] border border-[var(--border-strong)] rounded-xl px-3.5 py-2.5 text-sm text-[var(--text-primary)]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[var(--text-secondary)] uppercase mb-1">Stream URL</label>
                <input
                  type="url"
                  value={form.streamUrl}
                  onChange={(e) => setForm({ ...form, streamUrl: e.target.value })}
                  placeholder="https://youtube.com/embed/..."
                  className="w-full bg-[var(--bg-input)] border border-[var(--border-strong)] rounded-xl px-3.5 py-2.5 text-sm text-[var(--text-primary)]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[var(--text-secondary)] uppercase mb-1">Status</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                  className="w-full bg-[var(--bg-input)] border border-[var(--border-strong)] rounded-xl px-3 py-2.5 text-sm text-[var(--text-primary)]"
                >
                  <option value="LIVE">LIVE Now</option>
                  <option value="SCHEDULED">Scheduled</option>
                  <option value="DRAFT">Draft</option>
                </select>
              </div>
              <div className="pt-3 flex justify-end gap-3 border-t border-[var(--border-subtle)]">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-xl border border-[var(--border-strong)] text-xs font-bold text-[var(--text-secondary)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[var(--accent-blue)] text-[var(--on-accent)] text-xs font-black uppercase"
                >
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

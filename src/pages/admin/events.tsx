import React, { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import AdminLayout from '@/components/AdminLayout';

interface SportItem {
  id: string;
  slug: string;
  name: string;
  icon?: string;
  description?: string;
  isTeamSport: boolean;
  isActive: boolean;
  displayOrder: number;
}

interface CatalogEvent {
  id: string;
  parentEventId: string;
  sportId: string;
  sport: string;
  name: string;
  division: string;
  category: 'MEN' | 'WOMEN';
  eventType: 'INDIVIDUAL' | 'TEAM';
  status: 'SCHEDULED' | 'ONGOING' | 'COMPLETED';
  date: string;
  venue: string;
  summary: string;
  placements: { position: number; medal: string; studentIds: string[] }[];
  participantStudentIds: string[];
}

export default function AdminEvents() {
  const router = useRouter();
  const { status } = useSession({
    required: true,
    onUnauthenticated() {
      router.push('/admin/login');
    },
  });

  const [tab, setTab] = useState<'EVENTS' | 'SPORTS'>('EVENTS');
  const [events, setEvents] = useState<CatalogEvent[]>([]);
  const [sports, setSports] = useState<SportItem[]>([]);
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | 'MEN' | 'WOMEN'>('ALL');
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState('');

  // Event creation modal
  const [showEventModal, setShowEventModal] = useState(false);
  const [eventForm, setEventForm] = useState({
    name: '',
    sportId: '',
    category: 'MEN' as 'MEN' | 'WOMEN',
    eventType: 'INDIVIDUAL' as 'INDIVIDUAL' | 'TEAM',
    status: 'SCHEDULED' as 'SCHEDULED' | 'ONGOING' | 'COMPLETED',
    date: '2026-02-20',
    venue: 'UAi Sports Complex, Karjat',
    summary: '',
  });

  // Sport creation modal
  const [showSportModal, setShowSportModal] = useState(false);
  const [sportForm, setSportForm] = useState({
    name: '',
    icon: 'sports',
    description: '',
    isTeamSport: false,
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [evRes, spRes] = await Promise.all([
        fetch('/api/events?source=catalog'),
        fetch('/api/sports?includeInactive=true'),
      ]);
      if (evRes.ok) {
        const d = await evRes.json();
        setEvents(d.data || []);
      }
      if (spRes.ok) {
        const d = await spRes.json();
        setSports(d.data || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (status === 'authenticated') {
      fetchData();
    }
  }, [status]);

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback('');
    try {
      const res = await fetch('/api/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(eventForm),
      });
      const data = await res.json();
      if (res.ok) {
        setShowEventModal(false);
        setEventForm({
          name: '',
          sportId: sports[0]?.id || '',
          category: 'MEN',
          eventType: 'INDIVIDUAL',
          status: 'SCHEDULED',
          date: '2026-02-20',
          venue: 'UAi Sports Complex, Karjat',
          summary: '',
        });
        setFeedback('Event created cleanly.');
        fetchData();
      } else {
        alert(data.error || 'Failed to create event.');
      }
    } catch {
      alert('Network error creating event.');
    }
  };

  const handleCreateSport = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback('');
    try {
      const res = await fetch('/api/sports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(sportForm),
      });
      const data = await res.json();
      if (res.ok) {
        setShowSportModal(false);
        setSportForm({ name: '', icon: 'sports', description: '', isTeamSport: false });
        setFeedback(`Sport "${data.name}" added to catalog.`);
        fetchData();
      } else {
        alert(data.error || 'Failed to add sport.');
      }
    } catch {
      alert('Network error adding sport.');
    }
  };

  const filteredEvents = events.filter(
    (ev) => categoryFilter === 'ALL' || ev.category === categoryFilter
  );

  if (status === 'loading') {
    return (
      <AdminLayout title="Sports & Events | UAi Sports Club">
        <div className="py-20 text-center text-sm font-semibold text-[var(--text-muted)]">
          Loading sports &amp; events...
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="Sports & Events | UAi Sports Club">
      <div className="space-y-8">
        <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[var(--text-primary)]">
              Sports Catalog &amp; Division Events
            </h1>
            <p className="text-sm text-[var(--text-secondary)] mt-1">
              Every sub-event is strictly assigned to Men&apos;s or Women&apos;s division across all university sports.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => setShowSportModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-card)] hover:bg-[var(--bg-raised)] text-xs font-bold text-[var(--text-primary)]"
            >
              <span className="material-symbols-outlined text-base text-[var(--accent-blue)]">add_circle</span>
              Add Sport
            </button>
            <button
              onClick={() => {
                setEventForm((f) => ({ ...f, sportId: f.sportId || sports[0]?.id || 'badminton' }));
                setShowEventModal(true);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[var(--accent-gold)] text-[var(--on-accent)] text-xs font-black uppercase tracking-wider shadow-sm"
            >
              <span className="material-symbols-outlined text-base">event_available</span>
              Create Sub-Event
            </button>
          </div>
        </header>

        {feedback && (
          <div className="rounded-xl border border-[var(--status-success)]/40 bg-[var(--status-success-tint)] px-4 py-3 text-xs font-bold text-[var(--text-primary)]">
            {feedback}
          </div>
        )}

        {/* Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-xl bg-[var(--bg-card)] p-1 border border-[var(--border-subtle)]">
            <button
              onClick={() => setTab('EVENTS')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors ${
                tab === 'EVENTS'
                  ? 'bg-[var(--accent-blue)] text-[var(--on-accent)]'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              Sub-Events ({events.length})
            </button>
            <button
              onClick={() => setTab('SPORTS')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors ${
                tab === 'SPORTS'
                  ? 'bg-[var(--accent-blue)] text-[var(--on-accent)]'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              Active Sports ({sports.length})
            </button>
          </div>

          {tab === 'EVENTS' && (
            <div className="inline-flex rounded-xl bg-[var(--bg-card)] p-1 border border-[var(--border-subtle)]">
              {(['ALL', 'MEN', 'WOMEN'] as const).map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                    categoryFilter === cat
                      ? 'bg-[var(--accent-gold)] text-[var(--on-accent)]'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  {cat === 'ALL' ? 'All Divisions' : cat === 'MEN' ? "Men's" : "Women's"}
                </button>
              ))}
            </div>
          )}
        </div>

        {loading ? (
          <div className="py-16 text-center text-sm text-[var(--text-muted)]">Loading...</div>
        ) : tab === 'EVENTS' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredEvents.map((ev) => (
              <div
                key={ev.id}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 shadow-sm flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span
                      className={`text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-full border ${
                        ev.category === 'WOMEN'
                          ? 'bg-[var(--accent-gold-tint)] text-[var(--accent-gold)] border-[var(--accent-gold-border)]'
                          : 'bg-[var(--accent-blue-tint)] text-[var(--accent-blue)] border-[var(--accent-blue-border)]'
                      }`}
                    >
                      {ev.category} • {ev.eventType}
                    </span>
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-[var(--bg-raised)] text-[var(--text-muted)]">
                      {ev.status}
                    </span>
                  </div>
                  <h3 className="text-base font-black text-[var(--text-primary)]">{ev.name}</h3>
                  <p className="text-xs font-bold text-[var(--accent-gold)] mt-0.5">{ev.sport}</p>
                  <p className="text-xs text-[var(--text-secondary)] mt-2 line-clamp-2">{ev.summary}</p>
                </div>

                <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                  <span>{ev.date}</span>
                  <span>{ev.participantStudentIds.length} athletes</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {sports.map((sp) => (
              <div
                key={sp.id}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 shadow-sm flex items-start justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="material-symbols-outlined text-lg text-[var(--accent-gold)]">
                      {sp.icon || 'sports'}
                    </span>
                    <h3 className="text-base font-black text-[var(--text-primary)]">{sp.name}</h3>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)]">{sp.description}</p>
                  <div className="mt-3 flex items-center gap-2">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[var(--bg-raised)] text-[var(--text-muted)] border border-[var(--border-subtle)]">
                      {sp.isTeamSport ? 'Team Sport' : 'Individual / Brackets'}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        sp.isActive
                          ? 'bg-[var(--status-success-tint)] text-[var(--status-success)]'
                          : 'bg-[var(--status-live-tint)] text-[var(--status-live)]'
                      }`}
                    >
                      {sp.isActive ? 'Active' : 'Archived'}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create Event Modal */}
      {showEventModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[var(--bg-overlay)] backdrop-blur-sm">
          <div className="bg-[var(--bg-card)] border border-[var(--border-strong)] rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl">
            <div className="p-5 border-b border-[var(--border-subtle)] bg-[var(--bg-raised)] flex justify-between items-center">
              <h2 className="text-lg font-black text-[var(--text-primary)]">Create New Sub-Event</h2>
              <button onClick={() => setShowEventModal(false)} className="text-lg font-bold text-[var(--text-muted)]">
                &times;
              </button>
            </div>
            <form onSubmit={handleCreateEvent} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-[var(--text-secondary)] uppercase mb-1">
                  Event Title
                </label>
                <input
                  required
                  type="text"
                  placeholder="e.g., Football 7-a-side"
                  value={eventForm.name}
                  onChange={(e) => setEventForm({ ...eventForm, name: e.target.value })}
                  className="w-full bg-[var(--bg-input)] border border-[var(--border-strong)] rounded-xl px-3.5 py-2.5 text-sm text-[var(--text-primary)]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[var(--text-secondary)] uppercase mb-1">
                    Sport
                  </label>
                  <select
                    value={eventForm.sportId}
                    onChange={(e) => setEventForm({ ...eventForm, sportId: e.target.value })}
                    className="w-full bg-[var(--bg-input)] border border-[var(--border-strong)] rounded-xl px-3 py-2.5 text-sm text-[var(--text-primary)]"
                  >
                    {sports.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[var(--text-secondary)] uppercase mb-1">
                    Division (Strictly Isolated)
                  </label>
                  <select
                    value={eventForm.category}
                    onChange={(e) => setEventForm({ ...eventForm, category: e.target.value as 'MEN' | 'WOMEN' })}
                    className="w-full bg-[var(--bg-input)] border border-[var(--border-strong)] rounded-xl px-3 py-2.5 text-sm text-[var(--text-primary)]"
                  >
                    <option value="MEN">Men&apos;s Division (MEN)</option>
                    <option value="WOMEN">Women&apos;s Division (WOMEN)</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[var(--text-secondary)] uppercase mb-1">
                    Event Type
                  </label>
                  <select
                    value={eventForm.eventType}
                    onChange={(e) =>
                      setEventForm({ ...eventForm, eventType: e.target.value as 'INDIVIDUAL' | 'TEAM' })
                    }
                    className="w-full bg-[var(--bg-input)] border border-[var(--border-strong)] rounded-xl px-3 py-2.5 text-sm text-[var(--text-primary)]"
                  >
                    <option value="INDIVIDUAL">Individual</option>
                    <option value="TEAM">Team</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[var(--text-secondary)] uppercase mb-1">
                    Date
                  </label>
                  <input
                    required
                    type="date"
                    value={eventForm.date}
                    onChange={(e) => setEventForm({ ...eventForm, date: e.target.value })}
                    className="w-full bg-[var(--bg-input)] border border-[var(--border-strong)] rounded-xl px-3 py-2.5 text-sm text-[var(--text-primary)]"
                  />
                </div>
              </div>
              <div className="pt-3 flex justify-end gap-3 border-t border-[var(--border-subtle)]">
                <button
                  type="button"
                  onClick={() => setShowEventModal(false)}
                  className="px-4 py-2 rounded-xl border border-[var(--border-strong)] text-xs font-bold text-[var(--text-secondary)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[var(--accent-gold)] text-[var(--on-accent)] text-xs font-black uppercase"
                >
                  Create Event
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Sport Modal */}
      {showSportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[var(--bg-overlay)] backdrop-blur-sm">
          <div className="bg-[var(--bg-card)] border border-[var(--border-strong)] rounded-2xl w-full max-w-md overflow-hidden shadow-2xl">
            <div className="p-5 border-b border-[var(--border-subtle)] bg-[var(--bg-raised)] flex justify-between items-center">
              <h2 className="text-lg font-black text-[var(--text-primary)]">Add Sport to Catalog</h2>
              <button onClick={() => setShowSportModal(false)} className="text-lg font-bold text-[var(--text-muted)]">
                &times;
              </button>
            </div>
            <form onSubmit={handleCreateSport} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-[var(--text-secondary)] uppercase mb-1">
                  Sport Name
                </label>
                <input
                  required
                  type="text"
                  placeholder="e.g., Basketball, Chess, Swimming"
                  value={sportForm.name}
                  onChange={(e) => setSportForm({ ...sportForm, name: e.target.value })}
                  className="w-full bg-[var(--bg-input)] border border-[var(--border-strong)] rounded-xl px-3.5 py-2.5 text-sm text-[var(--text-primary)]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[var(--text-secondary)] uppercase mb-1">
                  Description
                </label>
                <input
                  type="text"
                  placeholder="Inter-school university tournament"
                  value={sportForm.description}
                  onChange={(e) => setSportForm({ ...sportForm, description: e.target.value })}
                  className="w-full bg-[var(--bg-input)] border border-[var(--border-strong)] rounded-xl px-3.5 py-2.5 text-sm text-[var(--text-primary)]"
                />
              </div>
              <label className="flex items-center gap-2.5 text-xs font-bold text-[var(--text-secondary)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={sportForm.isTeamSport}
                  onChange={(e) => setSportForm({ ...sportForm, isTeamSport: e.target.checked })}
                />
                Team Sport (Multiple players share podium placement)
              </label>
              <div className="pt-3 flex justify-end gap-3 border-t border-[var(--border-subtle)]">
                <button
                  type="button"
                  onClick={() => setShowSportModal(false)}
                  className="px-4 py-2 rounded-xl border border-[var(--border-strong)] text-xs font-bold text-[var(--text-secondary)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[var(--accent-blue)] text-[var(--on-accent)] text-xs font-black uppercase"
                >
                  Save Sport
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

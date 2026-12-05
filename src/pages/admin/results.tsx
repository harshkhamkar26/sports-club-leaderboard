import React, { useState, useEffect, useMemo } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import AdminLayout from '@/components/AdminLayout';
import { SCORING_CONFIG } from '@/lib/tournamentEngine';

interface CatalogEvent {
  id: string;
  name: string;
  sport: string;
  category: 'MEN' | 'WOMEN';
  eventType: 'INDIVIDUAL' | 'TEAM';
  status: string;
  date: string;
  placements: { position: number; medal: string; studentIds: string[] }[];
  participantStudentIds: string[];
}

interface RosterStudent {
  id: string;
  name: string;
  rollNumber: string;
  gender: 'MALE' | 'FEMALE';
  school: { name: string; code: string };
}

export default function ResultsManagement() {
  const router = useRouter();
  const { status } = useSession({
    required: true,
    onUnauthenticated() {
      router.push('/admin/login');
    },
  });

  const [events, setEvents] = useState<CatalogEvent[]>([]);
  const [students, setStudents] = useState<RosterStudent[]>([]);
  const [selectedEventId, setSelectedEventId] = useState('');
  const [eventSearch, setEventSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Editable placement assignments by position 1..4
  const [pos1, setPos1] = useState('');
  const [pos2, setPos2] = useState('');
  const [pos3, setPos3] = useState('');
  const [pos4, setPos4] = useState('');

  const loadAll = async () => {
    setIsLoading(true);
    try {
      const [evRes, stRes] = await Promise.all([
        fetch('/api/events?source=catalog'),
        fetch('/api/students?limit=200&page=1'),
      ]);
      if (evRes.ok) {
        const d = await evRes.json();
        const evList: CatalogEvent[] = d.data || [];
        setEvents(evList);
        if (!selectedEventId && evList.length > 0) {
          setSelectedEventId(evList[0].id);
        }
      }
      // Also pull remaining pages cleanly so dropdowns contain full roster
      if (stRes.ok) {
        const first = await stRes.json();
        let all: RosterStudent[] = first.data || [];
        const totalPages = first.totalPages || 1;
        if (totalPages > 1) {
          const rest = await Promise.all(
            Array.from({ length: totalPages - 1 }, (_, i) =>
              fetch(`/api/students?limit=200&page=${i + 2}`).then((r) => (r.ok ? r.json() : { data: [] }))
            )
          );
          rest.forEach((p) => {
            if (Array.isArray(p.data)) all = all.concat(p.data);
          });
        }
        setStudents(all);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (status === 'authenticated') {
      loadAll();
    }
  }, [status]);

  const selectedEvent = useMemo(
    () => events.find((e) => e.id === selectedEventId) || null,
    [events, selectedEventId]
  );

  useEffect(() => {
    if (!selectedEvent) return;
    setSaveMessage(null);
    const p1 = selectedEvent.placements.find((p) => p.position === 1)?.studentIds[0] || '';
    const p2 = selectedEvent.placements.find((p) => p.position === 2)?.studentIds[0] || '';
    const p3 = selectedEvent.placements.find((p) => p.position === 3)?.studentIds[0] || '';
    const p4 = selectedEvent.placements.find((p) => p.position === 4)?.studentIds[0] || '';
    setPos1(p1);
    setPos2(p2);
    setPos3(p3);
    setPos4(p4);
  }, [selectedEvent]);

  const studentById = useMemo(() => new Map(students.map((s) => [s.id, s])), [students]);

  // Enforce Gender Isolation in dropdown options
  const eligibleStudents = useMemo(() => {
    if (!selectedEvent) return [];
    const expectedGender = selectedEvent.category === 'WOMEN' ? 'FEMALE' : 'MALE';
    return students
      .filter((s) => s.gender === expectedGender)
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [students, selectedEvent]);

  const handleSavePodium = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEvent) return;
    setSaving(true);
    setSaveMessage(null);

    const placements: { position: number; medal: string; studentIds: string[] }[] = [];
    if (pos1) placements.push({ position: 1, medal: 'GOLD', studentIds: [pos1] });
    if (pos2) placements.push({ position: 2, medal: 'SILVER', studentIds: [pos2] });
    if (pos3) placements.push({ position: 3, medal: 'BRONZE', studentIds: [pos3] });
    if (pos4) placements.push({ position: 4, medal: 'NONE', studentIds: [pos4] });

    try {
      const res = await fetch('/api/results', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventId: selectedEvent.id,
          placements,
          status: placements.length > 0 ? 'COMPLETED' : selectedEvent.status,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setSaveMessage({
          type: 'ok',
          text: `Saved podium placements for ${selectedEvent.name} cleanly.`,
        });
        loadAll();
      } else {
        setSaveMessage({ type: 'err', text: data.error || 'Validation error.' });
      }
    } catch {
      setSaveMessage({ type: 'err', text: 'Failed to save results.' });
    } finally {
      setSaving(false);
    }
  };

  if (status === 'loading' || isLoading) {
    return (
      <AdminLayout title="Results & Medals | UAi Sports Club">
        <div className="py-20 text-center text-sm font-semibold text-[var(--text-muted)]">
          Loading events and athlete registry...
        </div>
      </AdminLayout>
    );
  }

  const visibleEvents = events.filter(
    (e) =>
      e.name.toLowerCase().includes(eventSearch.toLowerCase()) ||
      e.sport.toLowerCase().includes(eventSearch.toLowerCase())
  );

  return (
    <AdminLayout title="Results & Medals | UAi Sports Club">
      <div className="space-y-8">
        <header className="border-b border-[var(--border-subtle)] pb-6">
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[var(--text-primary)]">
            Results &amp; Podium Verification
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            Assign 1st (Gold • {SCORING_CONFIG.first.points} pts), 2nd (Silver • {SCORING_CONFIG.second.points} pts), 3rd (Bronze • {SCORING_CONFIG.third.points} pts), and 4th ({SCORING_CONFIG.fourth.points} pts). Gender separation is enforced automatically.
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Event Picker */}
          <section className="lg:col-span-1 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 shadow-sm flex flex-col gap-3">
            <h2 className="text-sm font-black uppercase tracking-wider text-[var(--text-primary)]">
              1. Select Sub-Event ({events.length})
            </h2>
            <input
              type="text"
              placeholder="Filter event or sport..."
              value={eventSearch}
              onChange={(e) => setEventSearch(e.target.value)}
              className="w-full bg-[var(--bg-input)] border border-[var(--border-strong)] rounded-xl px-3.5 py-2 text-xs text-[var(--text-primary)] placeholder-[var(--text-muted)]"
            />
            <div className="space-y-2 max-h-[540px] overflow-y-auto pr-1">
              {visibleEvents.map((ev) => {
                const active = ev.id === selectedEventId;
                return (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={() => setSelectedEventId(ev.id)}
                    className={`w-full text-left p-3.5 rounded-xl border transition-all ${
                      active
                        ? 'bg-[var(--accent-gold-tint)] border-[var(--accent-gold)]'
                        : 'bg-[var(--bg-raised)] border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-wider mb-1">
                      <span
                        className={
                          ev.category === 'WOMEN' ? 'text-[var(--accent-gold)]' : 'text-[var(--accent-blue)]'
                        }
                      >
                        {ev.category} • {ev.sport}
                      </span>
                      <span className="text-[var(--text-muted)]">{ev.placements.length} placed</span>
                    </div>
                    <p className="text-sm font-bold text-[var(--text-primary)]">{ev.name}</p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Podium Editor */}
          <section className="lg:col-span-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 shadow-sm space-y-6">
            {!selectedEvent ? (
              <div className="py-20 text-center text-sm text-[var(--text-muted)]">
                Select an event on the left to inspect or update podium placements.
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
                  <div>
                    <span className="text-[11px] font-black uppercase tracking-widest text-[var(--accent-gold)]">
                      {selectedEvent.category} Division • {selectedEvent.sport}
                    </span>
                    <h2 className="text-xl font-black text-[var(--text-primary)]">{selectedEvent.name}</h2>
                  </div>
                  <span className="text-xs font-bold px-3 py-1 rounded-full bg-[var(--bg-raised)] border border-[var(--border-subtle)] text-[var(--text-secondary)]">
                    {eligibleStudents.length} eligible {selectedEvent.category === 'WOMEN' ? 'Female' : 'Male'} athletes
                  </span>
                </div>

                {saveMessage && (
                  <div
                    className={`rounded-xl p-3.5 border text-xs font-bold ${
                      saveMessage.type === 'ok'
                        ? 'bg-[var(--status-success-tint)] border-[var(--status-success)]/40 text-[var(--text-primary)]'
                        : 'bg-[var(--status-live-tint)] border-[var(--status-live)]/40 text-[var(--text-primary)]'
                    }`}
                  >
                    {saveMessage.text}
                  </div>
                )}

                <form onSubmit={handleSavePodium} className="space-y-4">
                  {[
                    {
                      label: `1st Place — Gold (+${SCORING_CONFIG.first.points} pts)`,
                      val: pos1,
                      setter: setPos1,
                      accent: 'text-[var(--medal-gold)]',
                    },
                    {
                      label: `2nd Place — Silver (+${SCORING_CONFIG.second.points} pts)`,
                      val: pos2,
                      setter: setPos2,
                      accent: 'text-[var(--medal-silver)]',
                    },
                    {
                      label: `3rd Place — Bronze (+${SCORING_CONFIG.third.points} pts)`,
                      val: pos3,
                      setter: setPos3,
                      accent: 'text-[var(--medal-bronze)]',
                    },
                    {
                      label: `4th Place — No Medal (+${SCORING_CONFIG.fourth.points} pts)`,
                      val: pos4,
                      setter: setPos4,
                      accent: 'text-[var(--accent-blue)]',
                    },
                  ].map((slot) => (
                    <div
                      key={slot.label}
                      className="rounded-xl bg-[var(--bg-raised)] border border-[var(--border-subtle)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <label className={`text-xs font-black uppercase tracking-wider shrink-0 ${slot.accent}`}>
                        {slot.label}
                      </label>
                      <select
                        value={slot.val}
                        onChange={(e) => slot.setter(e.target.value)}
                        className="sm:w-80 bg-[var(--bg-input)] border border-[var(--border-strong)] rounded-xl px-3.5 py-2.5 text-xs font-semibold text-[var(--text-primary)]"
                      >
                        <option value="">-- Unassigned / Clear --</option>
                        {eligibleStudents.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.name} ({s.rollNumber} • {s.school?.code})
                          </option>
                        ))}
                      </select>
                    </div>
                  ))}

                  <div className="flex justify-end pt-2">
                    <button
                      type="submit"
                      disabled={saving}
                      className="px-6 py-3 rounded-xl bg-[var(--accent-gold)] text-[var(--on-accent)] text-xs font-black uppercase tracking-wider shadow-sm disabled:opacity-50"
                    >
                      {saving ? 'Saving Podium...' : 'Save & Recalculate Standings'}
                    </button>
                  </div>
                </form>

                {/* Enrolled Participants List */}
                <div className="pt-4 border-t border-[var(--border-subtle)]">
                  <h3 className="text-xs font-black uppercase tracking-wider text-[var(--text-muted)] mb-3">
                    All Recorded Participants in {selectedEvent.name} ({selectedEvent.participantStudentIds.length})
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedEvent.participantStudentIds.map((sid) => {
                      const st = studentById.get(sid);
                      return (
                        <span
                          key={sid}
                          className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-[var(--bg-raised)] border border-[var(--border-subtle)] text-[var(--text-secondary)]"
                        >
                          {st ? `${st.name} (${st.rollNumber})` : sid}
                        </span>
                      );
                    })}
                  </div>
                </div>
              </>
            )}
          </section>
        </div>
      </div>
    </AdminLayout>
  );
}

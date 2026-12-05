import React, { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import AdminLayout from '@/components/AdminLayout';
import sportsCatalog from '@/data/sports_catalog.json';

interface BroadcastItem {
  id: string;
  title: string;
  description: string | null;
  streamUrl: string | null;
  status: string;
  viewerCount: number;
}

interface SportVideoItem {
  id: string;
  sportId: string;
  kind: 'HIGHLIGHT' | 'STUDENT_REEL';
  title: string;
  studentName: string;
  studentId?: string;
  videoUrl: string;
  matchScoreSummary?: string;
  winnerMargin?: string;
  keyPoints?: string[];
}

export default function AdminBroadcasts() {
  const router = useRouter();
  const { status } = useSession({
    required: true,
    onUnauthenticated() {
      router.push('/admin/login');
    },
  });

  const [tab, setTab] = useState<'VIDEOS' | 'STREAMS'>('VIDEOS');
  const [broadcasts, setBroadcasts] = useState<BroadcastItem[]>([]);
  const [videos, setVideos] = useState<SportVideoItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Stream modal
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    title: '',
    description: '',
    streamUrl: '',
    status: 'LIVE',
  });

  // Sport Video Upload Modal (Admin Only!)
  const [showVideoModal, setShowVideoModal] = useState(false);
  const [videoForm, setVideoForm] = useState({
    sportId: 'badminton',
    kind: 'HIGHLIGHT' as 'HIGHLIGHT' | 'STUDENT_REEL',
    title: '',
    studentName: '',
    studentId: '',
    videoUrl: '',
    matchScoreSummary: '',
    winnerMargin: '',
    keyPointsText: '',
    caption: '',
  });
  const [fileBase64, setFileBase64] = useState('');
  const [fileExt, setFileExt] = useState('mp4');
  const [fileName, setFileName] = useState('');
  const [savingVideo, setSavingVideo] = useState(false);
  const [feedback, setFeedback] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const [bRes, vRes] = await Promise.all([fetch('/api/broadcasts'), fetch('/api/sports/videos')]);
      if (bRes.ok) {
        const d = await bRes.json();
        setBroadcasts(d.data || []);
      }
      if (vRes.ok) {
        const d = await vRes.json();
        setVideos(d.data || []);
      }
    } catch {
      // ignore offline DB
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (status === 'authenticated') {
      loadData();
    }
  }, [status]);

  const handleSaveStream = async (e: React.FormEvent) => {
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
        loadData();
      } else {
        const err = await res.json();
        alert(err.error || 'Could not create broadcast.');
      }
    } catch {
      alert('Broadcast creation unavailable while database is offline.');
    }
  };

  const handleVideoFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 9 * 1024 * 1024) {
      alert('Please choose a video clip under 9 MB or paste a YouTube URL.');
      return;
    }
    setFileName(file.name);
    setFileExt(file.name.split('.').pop()?.toLowerCase() || 'mp4');
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setFileBase64(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleUploadSportVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingVideo(true);
    setFeedback('');
    try {
      const keyPoints = videoForm.keyPointsText
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean);
      const res = await fetch('/api/sports/videos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sportId: videoForm.sportId,
          kind: videoForm.kind,
          title: videoForm.title,
          studentName: videoForm.studentName || 'UAi Sports Athlete',
          studentId: videoForm.studentId,
          videoUrl: videoForm.videoUrl,
          fileBase64: fileBase64 || undefined,
          fileExt,
          matchScoreSummary: videoForm.matchScoreSummary,
          winnerMargin: videoForm.winnerMargin,
          keyPoints,
          caption: videoForm.caption,
        }),
      });
      const payload = await res.json();
      if (!res.ok) {
        alert(payload.error || 'Upload failed.');
      } else {
        setShowVideoModal(false);
        setVideoForm({
          sportId: 'badminton',
          kind: 'HIGHLIGHT',
          title: '',
          studentName: '',
          studentId: '',
          videoUrl: '',
          matchScoreSummary: '',
          winnerMargin: '',
          keyPointsText: '',
          caption: '',
        });
        setFileBase64('');
        setFileName('');
        setFeedback(`Uploaded "${payload.data.title}" (${payload.data.sportId}).`);
        loadData();
      }
    } catch {
      alert('Error saving sport video.');
    } finally {
      setSavingVideo(false);
    }
  };

  if (status === 'loading') {
    return (
      <AdminLayout title="Broadcast & Media | UAi Sports Club">
        <div className="py-20 text-center text-sm font-semibold text-[var(--text-muted)]">
          Loading studio...
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="Broadcasts & Highlight Videos | UAi Sports Club">
      <div className="space-y-8">
        <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[var(--text-primary)]">
              Media Studio: Highlights, Student Videos &amp; Live Streams
            </h1>
            <p className="text-sm text-[var(--text-secondary)] mt-1">
              Admin-only upload studio for match highlights, student gameplay reels, key turning points, and live broadcast streams.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => setShowVideoModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[var(--accent-gold)] text-[var(--on-accent)] text-xs font-black uppercase tracking-wider shadow-sm"
            >
              <span className="material-symbols-outlined text-base">video_call</span>
              Upload Highlight / Student Video
            </button>
            <button
              onClick={() => setShowModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[var(--accent-blue)] text-[var(--on-accent)] text-xs font-black uppercase tracking-wider"
            >
              <span className="material-symbols-outlined text-base">live_tv</span>
              New Live Stream
            </button>
          </div>
        </header>

        {feedback && (
          <div className="rounded-xl border border-[var(--status-success)]/40 bg-[var(--status-success-tint)] px-4 py-3 text-xs font-bold text-[var(--text-primary)]">
            {feedback}
          </div>
        )}

        <div className="inline-flex rounded-xl bg-[var(--bg-card)] p-1 border border-[var(--border-subtle)]">
          <button
            onClick={() => setTab('VIDEOS')}
            className={`px-4 py-2 rounded-lg text-xs font-bold ${
              tab === 'VIDEOS' ? 'bg-[var(--accent-gold)] text-[var(--on-accent)]' : 'text-[var(--text-secondary)]'
            }`}
          >
            Sport Highlights &amp; Reels ({videos.length})
          </button>
          <button
            onClick={() => setTab('STREAMS')}
            className={`px-4 py-2 rounded-lg text-xs font-bold ${
              tab === 'STREAMS' ? 'bg-[var(--accent-blue)] text-[var(--on-accent)]' : 'text-[var(--text-secondary)]'
            }`}
          >
            Live Broadcast Streams ({broadcasts.length})
          </button>
        </div>

        {loading ? (
          <div className="py-16 text-center text-sm text-[var(--text-muted)]">Loading media...</div>
        ) : tab === 'VIDEOS' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {videos.map((v) => (
              <div
                key={v.id}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 shadow-sm flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[var(--accent-blue-tint)] text-[var(--accent-blue)] border border-[var(--accent-blue-border)]">
                      {v.sportId}
                    </span>
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-[var(--bg-raised)] text-[var(--accent-gold)]">
                      {v.kind === 'STUDENT_REEL' ? 'Student Reel' : 'Match Highlight'}
                    </span>
                  </div>
                  <h3 className="text-sm font-black text-[var(--text-primary)]">{v.title}</h3>
                  <p className="text-xs font-semibold text-[var(--text-secondary)] mt-1">{v.studentName}</p>
                  {v.winnerMargin && (
                    <p className="text-[11px] font-bold text-[var(--status-success)] mt-1">{v.winnerMargin}</p>
                  )}
                  <p className="text-[11px] font-mono text-[var(--text-muted)] mt-2 truncate">{v.videoUrl}</p>
                </div>
              </div>
            ))}
          </div>
        ) : broadcasts.length === 0 ? (
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-10 text-center space-y-2">
            <span className="material-symbols-outlined text-4xl text-[var(--accent-gold)]">podcasts</span>
            <h2 className="text-lg font-black text-[var(--text-primary)]">No Live Broadcasts Active</h2>
            <p className="text-xs text-[var(--text-secondary)]">Create a stream link when a tournament court goes live.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {broadcasts.map((b) => (
              <div
                key={b.id}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 shadow-sm space-y-2"
              >
                <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-[var(--bg-raised)] text-[var(--accent-gold)]">
                  {b.status}
                </span>
                <h3 className="text-base font-black text-[var(--text-primary)]">{b.title}</h3>
                <p className="text-xs text-[var(--text-secondary)]">{b.description || 'Official coverage'}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Upload Highlight / Student Video Modal (Admin Only) */}
      {showVideoModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[var(--bg-overlay)] backdrop-blur-sm overflow-y-auto">
          <div className="bg-[var(--bg-card)] border border-[var(--border-strong)] rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl my-auto">
            <div className="p-5 border-b border-[var(--border-subtle)] bg-[var(--bg-raised)] flex justify-between items-center">
              <h2 className="text-lg font-black text-[var(--text-primary)]">Upload Sport Highlight Video</h2>
              <button onClick={() => setShowVideoModal(false)} className="text-lg font-bold text-[var(--text-muted)]">
                &times;
              </button>
            </div>
            <form onSubmit={handleUploadSportVideo} className="p-6 space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[var(--text-secondary)] uppercase mb-1">Sport</label>
                  <select
                    value={videoForm.sportId}
                    onChange={(e) => setVideoForm({ ...videoForm, sportId: e.target.value })}
                    className="w-full bg-[var(--bg-input)] border border-[var(--border-strong)] rounded-xl px-3 py-2 text-xs font-bold text-[var(--text-primary)]"
                  >
                    {sportsCatalog
                      .filter((s) => s.isActive)
                      .map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name}
                        </option>
                      ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[var(--text-secondary)] uppercase mb-1">Type</label>
                  <select
                    value={videoForm.kind}
                    onChange={(e) =>
                      setVideoForm({ ...videoForm, kind: e.target.value as 'HIGHLIGHT' | 'STUDENT_REEL' })
                    }
                    className="w-full bg-[var(--bg-input)] border border-[var(--border-strong)] rounded-xl px-3 py-2 text-xs font-bold text-[var(--text-primary)]"
                  >
                    <option value="HIGHLIGHT">Match Highlight</option>
                    <option value="STUDENT_REEL">Student Gameplay Video</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--text-secondary)] uppercase mb-1">Title</label>
                <input
                  required
                  type="text"
                  value={videoForm.title}
                  onChange={(e) => setVideoForm({ ...videoForm, title: e.target.value })}
                  placeholder="Shuttle Showdown Semi-Final Clutch Rally"
                  className="w-full bg-[var(--bg-input)] border border-[var(--border-strong)] rounded-xl px-3 py-2 text-xs text-[var(--text-primary)]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[var(--text-secondary)] uppercase mb-1">
                    Student / Team
                  </label>
                  <input
                    type="text"
                    value={videoForm.studentName}
                    onChange={(e) => setVideoForm({ ...videoForm, studentName: e.target.value })}
                    placeholder="Player / Team Name"
                    className="w-full bg-[var(--bg-input)] border border-[var(--border-strong)] rounded-xl px-3 py-2 text-xs text-[var(--text-primary)]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[var(--text-secondary)] uppercase mb-1">
                    Winning Margin
                  </label>
                  <input
                    type="text"
                    value={videoForm.winnerMargin}
                    onChange={(e) => setVideoForm({ ...videoForm, winnerMargin: e.target.value })}
                    placeholder="Won by 21-14, 21-17"
                    className="w-full bg-[var(--bg-input)] border border-[var(--border-strong)] rounded-xl px-3 py-2 text-xs text-[var(--text-primary)]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--text-secondary)] uppercase mb-1">
                  YouTube / Video URL
                </label>
                <input
                  type="url"
                  value={videoForm.videoUrl}
                  onChange={(e) => setVideoForm({ ...videoForm, videoUrl: e.target.value })}
                  placeholder="https://www.youtube.com/watch?v=..."
                  className="w-full bg-[var(--bg-input)] border border-[var(--border-strong)] rounded-xl px-3 py-2 text-xs text-[var(--text-primary)]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--text-secondary)] uppercase mb-1">
                  Or Upload Video File (.mp4 / .webm)
                </label>
                <input
                  type="file"
                  accept="video/mp4,video/webm,video/quicktime"
                  onChange={handleVideoFile}
                  className="w-full bg-[var(--bg-input)] border border-[var(--border-strong)] rounded-xl p-1.5 text-xs text-[var(--text-secondary)]"
                />
                {fileName && <p className="text-[11px] font-bold text-[var(--status-success)] mt-1">{fileName}</p>}
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--text-secondary)] uppercase mb-1">
                  Key Highlight Points (one per line)
                </label>
                <textarea
                  rows={3}
                  value={videoForm.keyPointsText}
                  onChange={(e) => setVideoForm({ ...videoForm, keyPointsText: e.target.value })}
                  placeholder="Turnaround 6-point streak in 2nd Set&#10;Match-clinching cross-court smash"
                  className="w-full bg-[var(--bg-input)] border border-[var(--border-strong)] rounded-xl px-3 py-2 text-xs text-[var(--text-primary)]"
                />
              </div>

              <div className="pt-3 flex justify-end gap-3 border-t border-[var(--border-subtle)]">
                <button
                  type="button"
                  onClick={() => setShowVideoModal(false)}
                  className="px-4 py-2 rounded-xl border border-[var(--border-strong)] text-xs font-bold text-[var(--text-secondary)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingVideo}
                  className="px-5 py-2 rounded-xl bg-[var(--accent-gold)] text-[var(--on-accent)] text-xs font-black uppercase"
                >
                  {savingVideo ? 'Uploading...' : 'Publish Video'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Live Stream Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[var(--bg-overlay)] backdrop-blur-sm">
          <div className="bg-[var(--bg-card)] border border-[var(--border-strong)] rounded-2xl w-full max-w-md overflow-hidden shadow-2xl">
            <div className="p-5 border-b border-[var(--border-subtle)] bg-[var(--bg-raised)] flex justify-between items-center">
              <h2 className="text-lg font-black text-[var(--text-primary)]">Schedule Live Stream</h2>
              <button onClick={() => setShowModal(false)} className="text-lg font-bold text-[var(--text-muted)]">
                &times;
              </button>
            </div>
            <form onSubmit={handleSaveStream} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-[var(--text-secondary)] uppercase mb-1">Title</label>
                <input
                  required
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Arena Finals Court 1"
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

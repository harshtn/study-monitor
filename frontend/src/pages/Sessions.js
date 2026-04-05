import React, { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import { Play, Square, Trash2, Zap } from 'lucide-react';

const fmtTimer = (s) => {
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  return `${h > 0 ? String(h).padStart(2,'0') + ':' : ''}${String(m).padStart(2,'0')}:${String(sec).padStart(2,'0')}`;
};

const fmtDuration = (m) => m >= 60 ? `${Math.floor(m/60)}h ${m%60}m` : `${m}m`;

const fmtDate = (d) => new Date(d).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });

const MOODS = [
  { value: 'great', emoji: '🚀', label: 'Great' },
  { value: 'good', emoji: '😊', label: 'Good' },
  { value: 'okay', emoji: '😐', label: 'Okay' },
  { value: 'bad', emoji: '😓', label: 'Bad' },
];

export default function Sessions() {
  const [subjects, setSubjects] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [activeSession, setActiveSession] = useState(null);
  const [elapsed, setElapsed] = useState(0);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [notes, setNotes] = useState('');
  const [showStop, setShowStop] = useState(false);
  const [stopForm, setStopForm] = useState({ mood: 'good', productivity: 4, notes: '' });
  const intervalRef = useRef(null);

  useEffect(() => {
    Promise.all([
      axios.get('/api/subjects'),
      axios.get('/api/sessions?limit=20'),
      axios.get('/api/sessions/active')
    ]).then(([sub, ses, active]) => {
      setSubjects(sub.data);
      setSessions(ses.data);
      setActiveSession(active.data);
      if (sub.data.length) setSelectedSubject(sub.data[0]._id);
    });
    return () => clearInterval(intervalRef.current);
  }, []);

  useEffect(() => {
    if (activeSession) {
      const start = new Date(activeSession.startTime).getTime();
      intervalRef.current = setInterval(() => setElapsed(Math.floor((Date.now() - start) / 1000)), 1000);
    } else { clearInterval(intervalRef.current); setElapsed(0); }
    return () => clearInterval(intervalRef.current);
  }, [activeSession]);

  const start = async () => {
    if (!selectedSubject) return;
    const { data } = await axios.post('/api/sessions/start', { subjectId: selectedSubject, notes });
    setActiveSession(data);
    setNotes('');
  };

  const stop = async () => {
    const { data } = await axios.put(`/api/sessions/${activeSession._id}/stop`, stopForm);
    setActiveSession(null);
    setSessions([data, ...sessions]);
    setShowStop(false);
    setStopForm({ mood: 'good', productivity: 4, notes: '' });
  };

  const deleteSession = async (id) => {
    if (!window.confirm('Delete this session?')) return;
    await axios.delete(`/api/sessions/${id}`);
    setSessions(sessions.filter(s => s._id !== id));
  };

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Study Sessions</h1>
          <p className="page-subtitle">Track your focused study time</p>
        </div>
      </div>

      <div className="page-body">
        <div className="grid-2" style={{ gridTemplateColumns: '380px 1fr', gap: 20 }}>
          {/* Timer panel */}
          <div className="timer-card">
            {activeSession ? (
              <>
                <div style={{ fontSize: 13, color: 'var(--green)', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--green)', display: 'inline-block', boxShadow: '0 0 8px var(--green)' }} />
                  Session in progress
                </div>
                <div className="timer-big">{fmtTimer(elapsed)}</div>
                <div style={{ fontSize: 16, marginTop: 8, marginBottom: 20 }}>
                  {activeSession.subject?.icon} {activeSession.subject?.name}
                </div>
                <button className="btn btn-danger w-full" onClick={() => setShowStop(true)} style={{ justifyContent: 'center' }}>
                  <Square size={15} /> End Session
                </button>
              </>
            ) : (
              <>
                <Zap size={28} style={{ color: 'var(--accent)', marginBottom: 12 }} />
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700, marginBottom: 4 }}>New Session</h3>
                <p style={{ fontSize: 13, color: 'var(--text-2)', marginBottom: 20 }}>Select a subject and start focusing</p>

                <div className="form-group mb-4">
                  <label className="form-label">Subject</label>
                  <select className="form-input" value={selectedSubject} onChange={e => setSelectedSubject(e.target.value)}>
                    {subjects.length === 0 && <option value="">Add subjects first</option>}
                    {subjects.map(s => <option key={s._id} value={s._id}>{s.icon} {s.name}</option>)}
                  </select>
                </div>

                <div className="form-group mb-4">
                  <label className="form-label">Session goal (optional)</label>
                  <input className="form-input" placeholder="What will you study today?"
                    value={notes} onChange={e => setNotes(e.target.value)} />
                </div>

                <button className="btn btn-primary w-full" onClick={start} disabled={!selectedSubject}
                  style={{ justifyContent: 'center' }}>
                  <Play size={16} /> Start Focusing
                </button>
              </>
            )}
          </div>

          {/* Session history */}
          <div className="card">
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 700, marginBottom: 16 }}>
              Recent Sessions
            </h2>

            {sessions.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">⏰</div>
                <div className="empty-state-text">No sessions yet</div>
                <div className="empty-state-sub">Start your first study session</div>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                {sessions.map(s => (
                  <div key={s._id} className="session-item">
                    <div className="session-dot" style={{ background: s.subject?.color || 'var(--accent)' }} />
                    <div style={{ flex: 1 }}>
                      <div className="flex items-center gap-2">
                        <span style={{ fontSize: 14, fontWeight: 600 }}>
                          {s.subject?.icon} {s.subject?.name}
                        </span>
                        {s.notes && <span style={{ fontSize: 12, color: 'var(--text-3)' }}>— {s.notes}</span>}
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 2 }}>{fmtDate(s.startTime)}</div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--accent-2)' }}>
                        {fmtDuration(s.duration)}
                      </span>
                      <span style={{ fontSize: 18 }}>{MOODS.find(m => m.value === s.mood)?.emoji || '😊'}</span>
                      <button className="btn btn-danger btn-icon btn-sm" onClick={() => deleteSession(s._id)}>
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Stop modal */}
      {showStop && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowStop(false)}>
          <div className="modal">
            <div className="modal-header">
              <h2 className="modal-title">End Session</h2>
            </div>
            <div className="modal-form">
              <div style={{ textAlign: 'center', padding: '8px 0' }}>
                <div className="timer-big" style={{ fontSize: 48 }}>{fmtTimer(elapsed)}</div>
                <div style={{ color: 'var(--text-2)', marginTop: 4 }}>
                  {activeSession?.subject?.icon} {activeSession?.subject?.name}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">How did it go?</label>
                <div className="flex gap-2">
                  {MOODS.map(m => (
                    <button key={m.value} type="button"
                      onClick={() => setStopForm({ ...stopForm, mood: m.value })}
                      style={{
                        flex: 1, padding: '10px 6px', borderRadius: 8, cursor: 'pointer',
                        border: `2px solid ${stopForm.mood === m.value ? 'var(--accent)' : 'var(--border)'}`,
                        background: stopForm.mood === m.value ? 'var(--accent-glow)' : 'var(--bg-3)',
                        fontSize: 22, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4
                      }}>
                      {m.emoji}
                      <span style={{ fontSize: 11, color: 'var(--text-2)' }}>{m.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Productivity (1-5): {stopForm.productivity} ⭐</label>
                <input type="range" min={1} max={5} step={1}
                  value={stopForm.productivity}
                  onChange={e => setStopForm({ ...stopForm, productivity: +e.target.value })}
                  style={{ width: '100%', accentColor: 'var(--accent)' }} />
              </div>

              <div className="form-group">
                <label className="form-label">Notes</label>
                <input className="form-input" placeholder="What did you accomplish?"
                  value={stopForm.notes} onChange={e => setStopForm({ ...stopForm, notes: e.target.value })} />
              </div>

              <div className="modal-actions">
                <button className="btn btn-ghost" onClick={() => setShowStop(false)}>Continue</button>
                <button className="btn btn-primary" onClick={stop}>Save Session</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

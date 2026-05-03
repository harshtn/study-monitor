import React, { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Play, Square, Flame, Clock, CheckCircle, BookOpen, TrendingUp } from 'lucide-react';

const fmtTime = (minutes) => {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
};

const fmtTimer = (seconds) => {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return `${h > 0 ? String(h).padStart(2,'0') + ':' : ''}${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
};

const DAYS = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [subjects, setSubjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [activeSession, setActiveSession] = useState(null);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [elapsed, setElapsed] = useState(0);
  const [loading, setLoading] = useState(true);
  const intervalRef = useRef(null);

  useEffect(() => {
    fetchAll();
    return () => clearInterval(intervalRef.current);
  }, []);

  useEffect(() => {
    if (activeSession) {
      const start = new Date(activeSession.startTime).getTime();
      intervalRef.current = setInterval(() => {
        setElapsed(Math.floor((Date.now() - start) / 1000));
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
      setElapsed(0);
    }
    return () => clearInterval(intervalRef.current);
  }, [activeSession]);

  const fetchAll = async () => {
    try {
      const [statsRes, subjectsRes, tasksRes, activeRes] = await Promise.all([
        axios.get('/api/stats/dashboard'),
        axios.get('/api/subjects'),
        axios.get('/api/tasks?status=todo&limit=5'),
        axios.get('/api/sessions/active')
      ]);
      setStats(statsRes.data);
      setSubjects(subjectsRes.data);
      setTasks(tasksRes.data);
      setActiveSession(activeRes.data);
      if (subjectsRes.data.length) setSelectedSubject(subjectsRes.data[0]._id);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const startSession = async () => {
    if (!selectedSubject) return;
    try {
      const { data } = await axios.post('/api/sessions/start', { subjectId: selectedSubject });
      setActiveSession(data);
    } catch (err) { console.error(err); }
  };

  const stopSession = async () => {
    if (!activeSession) return;
    try {
      await axios.put(`/api/sessions/${activeSession._id}/stop`, { mood: 'good', productivity: 4 });
      setActiveSession(null);
      fetchAll();
    } catch (err) { console.error(err); }
  };

  const toggleTask = async (task) => {
    try {
      await axios.put(`/api/tasks/${task._id}`, { completed: !task.completed, status: !task.completed ? 'done' : 'todo' });
      setTasks(tasks.map(t => t._id === task._id ? { ...t, completed: !t.completed } : t));
    } catch {}
  };

  if (loading) return <div className="loader-screen"><div className="spinner" /></div>;

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const weeklyData = (() => {
    const last7 = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i);
      const key = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
      const found = stats?.weeklyData?.find(w => w._id === key);
      last7.push({ day: DAYS[d.getDay()], minutes: found?.totalMinutes || 0 });
    }
    return last7;
  })();

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload?.length) {
      return (
        <div style={{ background: 'var(--surface)', border: '1px solid var(--border-2)', borderRadius: 8, padding: '8px 12px', fontSize: 13 }}>
          <div style={{ color: 'var(--text-2)' }}>{label}</div>
          <div style={{ color: 'var(--accent-2)', fontWeight: 600 }}>{fmtTime(payload[0].value)}</div>
        </div>
      );
    }
    return null;
  };

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">{greeting()}, {user?.name?.split(' ')[0]} 👋</h1>
          <p className="page-subtitle">Here's your study overview for today</p>
        </div>
      </div>

      <div className="page-body">
        {/* Stats row */}
        <div className="grid-4 mb-6">
          <div className="stat-card" style={{ '--card-color': 'var(--accent)', '--card-bg': 'var(--accent-glow)' }}>
            <div className="stat-icon">⏱️</div>
            <div className="stat-value">{fmtTime(stats?.todayMinutes || 0)}</div>
            <div className="stat-label">Today's Study Time</div>
          </div>
          <div className="stat-card" style={{ '--card-color': 'var(--green)', '--card-bg': 'var(--green-dim)' }}>
            <div className="stat-icon">🔥</div>
            <div className="stat-value">{stats?.streak || 0}</div>
            <div className="stat-label">Day Streak</div>
          </div>
          <div className="stat-card" style={{ '--card-color': 'var(--yellow)', '--card-bg': 'var(--yellow-dim)' }}>
            <div className="stat-icon">✅</div>
            <div className="stat-value">{stats?.tasks?.completed || 0}/{stats?.tasks?.total || 0}</div>
            <div className="stat-label">Tasks Done</div>
          </div>
          <div className="stat-card" style={{ '--card-color': 'var(--blue)', '--card-bg': 'var(--blue-dim)' }}>
            <div className="stat-icon">📚</div>
            <div className="stat-value">{Math.round((stats?.total?.totalMinutes || 0) / 60)}h</div>
            <div className="stat-label">Total Hours</div>
          </div>
        </div>

        <div className="grid-2 mb-6" style={{ gridTemplateColumns: '1fr 320px', gap: 20 }}>
          {/* Weekly chart */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 700 }}>Weekly Progress</h2>
              <span className="badge badge-accent">Last 7 days</span>
            </div>
            <div style={{ height: 180 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyData} barSize={28}>
                  <XAxis dataKey="day" tick={{ fill: 'var(--text-3)', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis hide />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(124,111,247,0.08)' }} />
                  <Bar dataKey="minutes" radius={[6, 6, 0, 0]}>
                    {weeklyData.map((entry, i) => (
                      <Cell key={i} fill={entry.minutes > 0 ? 'var(--accent)' : 'var(--bg-3)'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Timer */}
          <div className="timer-card">
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 700, marginBottom: 16 }}>
              {activeSession ? '🟢 Session Active' : 'Start Session'}
            </h2>

            {activeSession ? (
              <>
                <div className="timer-big">{fmtTimer(elapsed)}</div>
                <div className="timer-sub" style={{ marginTop: 8, marginBottom: 16 }}>
                  {activeSession.subject?.icon} {activeSession.subject?.name}
                </div>
                <button className="btn btn-danger w-full" onClick={stopSession} style={{ justifyContent: 'center' }}>
                  <Square size={15} /> Stop Session
                </button>
              </>
            ) : (
              <>
                <div className="timer-big" style={{ fontSize: 36, marginBottom: 16 }}>00:00</div>
                <div className="form-group mb-4">
                  <select className="form-input" value={selectedSubject} onChange={e => setSelectedSubject(e.target.value)}>
                    {subjects.length === 0 && <option value="">Add subjects first</option>}
                    {subjects.map(s => (
                      <option key={s._id} value={s._id}>{s.icon} {s.name}</option>
                    ))}
                  </select>
                </div>
                <button className="btn btn-primary w-full" onClick={startSession} disabled={!selectedSubject} style={{ justifyContent: 'center' }}>
                  <Play size={15} /> Start Studying
                </button>
              </>
            )}
          </div>
        </div>

        <div className="grid-2" style={{ gridTemplateColumns: '1fr 1fr', gap: 20 }}>
          {/* Subject breakdown */}
          <div className="card">
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Subject Breakdown</h2>
            {stats?.subjectStats?.length === 0 && (
              <div className="empty-state" style={{ padding: 24 }}>
                <div className="empty-state-icon">📊</div>
                <div className="empty-state-text">No data yet</div>
                <div className="empty-state-sub">Start a study session to see stats</div>
              </div>
            )}
            <div className="flex flex-col gap-3">
              {stats?.subjectStats?.slice(0, 5).map((s, i) => (
                <div key={i}>
                  <div className="flex items-center justify-between mb-1">
                    <span style={{ fontSize: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span>{s.icon}</span> {s.name}
                    </span>
                    <span style={{ fontSize: 13, color: 'var(--text-2)' }}>{fmtTime(s.totalMinutes)}</span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{
                      width: `${Math.min(100, (s.totalMinutes / (stats.total.totalMinutes || 1)) * 100)}%`,
                      background: s.color
                    }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Upcoming tasks */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 700 }}>Pending Tasks</h2>
              <span className="badge badge-red">{stats?.tasks?.pending || 0} left</span>
            </div>
            {tasks.length === 0 ? (
              <div className="empty-state" style={{ padding: 24 }}>
                <div className="empty-state-icon">🎉</div>
                <div className="empty-state-text">All done!</div>
                <div className="empty-state-sub">No pending tasks</div>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                {tasks.slice(0, 5).map(task => (
                  <div key={task._id} className={`task-item ${task.completed ? 'done' : ''}`}>
                    <div className={`checkbox ${task.completed ? 'checked' : ''}`} onClick={() => toggleTask(task)}>
                      {task.completed && <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="2,6 5,9 10,3" /></svg>}
                    </div>
                    <div className="flex-1">
                      <div style={{ fontSize: 14, fontWeight: 500, textDecoration: task.completed ? 'line-through' : 'none' }}>{task.title}</div>
                      {task.subject && <div style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 2 }}>{task.subject.icon} {task.subject.name}</div>}
                    </div>
                    <span className={`badge ${task.priority === 'high' ? 'badge-red' : task.priority === 'medium' ? 'badge-yellow' : 'badge-blue'}`}>
                      {task.priority}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

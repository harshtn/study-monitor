import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, BarChart, Bar, CartesianGrid, Legend
} from 'recharts';

const fmtTime = (m) => m >= 60 ? `${Math.floor(m/60)}h ${m%60}m` : `${m}m`;
const DAYS = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

export default function Analytics() {
  const [stats, setStats] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      axios.get('/api/stats/dashboard'),
      axios.get('/api/sessions?limit=100')
    ]).then(([s, sess]) => {
      setStats(s.data);
      setSessions(sess.data);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loader-screen"><div className="spinner" /></div>;

  // Weekly trend (last 4 weeks)
  const weeklyTrend = (() => {
    const weeks = [];
    for (let w = 3; w >= 0; w--) {
      let total = 0;
      for (let d = 0; d < 7; d++) {
        const date = new Date();
        date.setDate(date.getDate() - (w * 7 + d));
        const key = date.toISOString().split('T')[0];
        const found = stats?.weeklyData?.find(x => x._id === key);
        total += found?.totalMinutes || 0;
      }
      weeks.push({ week: `Week ${4 - w}`, hours: +(total / 60).toFixed(1) });
    }
    return weeks;
  })();

  // Daily pattern (average by day of week)
  const dailyPattern = (() => {
    const dayMap = {};
    DAYS.forEach(d => { dayMap[d] = { count: 0, total: 0 }; });
    sessions.forEach(s => {
      if (!s.startTime) return;
      const day = DAYS[new Date(s.startTime).getDay()];
      dayMap[day].total += s.duration;
      dayMap[day].count++;
    });
    return DAYS.map(d => ({
      day: d,
      avg: dayMap[d].count ? Math.round(dayMap[d].total / dayMap[d].count) : 0
    }));
  })();

  // Subject pie data
  const pieData = stats?.subjectStats?.map(s => ({
    name: `${s.icon} ${s.name}`,
    value: s.totalMinutes,
    color: s.color
  })) || [];

  // Productivity trend
  const productivityData = sessions.slice(0, 20).reverse().map((s, i) => ({
    n: i + 1,
    prod: s.productivity || 0,
    dur: Math.round(s.duration / 60 * 10) / 10
  }));

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload?.length) {
      return (
        <div style={{ background: 'var(--surface)', border: '1px solid var(--border-2)', borderRadius: 8, padding: '10px 14px', fontSize: 13 }}>
          <div style={{ color: 'var(--text-2)', marginBottom: 4 }}>{label}</div>
          {payload.map((p, i) => (
            <div key={i} style={{ color: p.color || 'var(--accent-2)', fontWeight: 600 }}>
              {p.name}: {p.value}{p.name === 'hours' ? 'h' : p.name === 'avg' ? 'm' : ''}
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  const totalSessions = sessions.length;
  const avgDuration = totalSessions ? Math.round(sessions.reduce((s, x) => s + x.duration, 0) / totalSessions) : 0;
  const avgProductivity = totalSessions ? (sessions.reduce((s, x) => s + (x.productivity || 0), 0) / totalSessions).toFixed(1) : 0;

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Analytics</h1>
          <p className="page-subtitle">Deep dive into your study patterns</p>
        </div>
      </div>

      <div className="page-body">
        {/* Summary cards */}
        <div className="grid-4 mb-6">
          <div className="stat-card" style={{ '--card-color': 'var(--accent)' }}>
            <div className="stat-icon">📊</div>
            <div className="stat-value">{totalSessions}</div>
            <div className="stat-label">Total Sessions</div>
          </div>
          <div className="stat-card" style={{ '--card-color': 'var(--green)' }}>
            <div className="stat-icon">⌛</div>
            <div className="stat-value">{fmtTime(avgDuration)}</div>
            <div className="stat-label">Avg Session Length</div>
          </div>
          <div className="stat-card" style={{ '--card-color': 'var(--yellow)' }}>
            <div className="stat-icon">⭐</div>
            <div className="stat-value">{avgProductivity}</div>
            <div className="stat-label">Avg Productivity</div>
          </div>
          <div className="stat-card" style={{ '--card-color': 'var(--red)' }}>
            <div className="stat-icon">🔥</div>
            <div className="stat-value">{stats?.streak || 0}</div>
            <div className="stat-label">Day Streak</div>
          </div>
        </div>

        <div className="grid-2 mb-6">
          {/* Weekly hours trend */}
          <div className="card">
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 700, marginBottom: 16 }}>
              Weekly Hours Trend
            </h2>
            <div style={{ height: 200 }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={weeklyTrend}>
                  <defs>
                    <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--accent)" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="var(--accent)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="week" tick={{ fill: 'var(--text-3)', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: 'var(--text-3)', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area type="monotone" dataKey="hours" stroke="var(--accent)" fill="url(#areaGrad)" strokeWidth={2} name="hours" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Subject pie */}
          <div className="card">
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 700, marginBottom: 16 }}>
              Time by Subject
            </h2>
            {pieData.length === 0 ? (
              <div className="empty-state" style={{ padding: 40 }}>
                <div className="empty-state-text">No data yet</div>
              </div>
            ) : (
              <div className="flex items-center gap-4">
                <PieChart width={160} height={160}>
                  <Pie data={pieData} cx={75} cy={75} innerRadius={50} outerRadius={75} dataKey="value" paddingAngle={3}>
                    {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Pie>
                </PieChart>
                <div className="flex flex-col gap-2 flex-1">
                  {pieData.map((entry, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <div style={{ width: 10, height: 10, borderRadius: 2, background: entry.color, flexShrink: 0 }} />
                      <span style={{ fontSize: 13, flex: 1 }}>{entry.name}</span>
                      <span style={{ fontSize: 13, color: 'var(--text-2)' }}>{fmtTime(entry.value)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="grid-2">
          {/* Day of week pattern */}
          <div className="card">
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 700, marginBottom: 16 }}>
              Avg Study by Day
            </h2>
            <div style={{ height: 200 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dailyPattern} barSize={28}>
                  <XAxis dataKey="day" tick={{ fill: 'var(--text-3)', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis hide />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="avg" name="avg" radius={[6,6,0,0]} fill="var(--green)" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Productivity over sessions */}
          <div className="card">
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 700, marginBottom: 16 }}>
              Productivity Over Time
            </h2>
            <div style={{ height: 200 }}>
              {productivityData.length === 0 ? (
                <div className="empty-state" style={{ padding: 40 }}>
                  <div className="empty-state-text">No sessions yet</div>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={productivityData}>
                    <defs>
                      <linearGradient id="prodGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="var(--yellow)" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="var(--yellow)" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="n" tick={{ fill: 'var(--text-3)', fontSize: 12 }} axisLine={false} tickLine={false} label={{ value: 'Session #', fill: 'var(--text-3)', fontSize: 11, position: 'insideBottom', offset: -5 }} />
                    <YAxis domain={[0, 5]} ticks={[1,2,3,4,5]} tick={{ fill: 'var(--text-3)', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <Tooltip content={<CustomTooltip />} />
                    <Area type="monotone" dataKey="prod" stroke="var(--yellow)" fill="url(#prodGrad)" strokeWidth={2} name="productivity" />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

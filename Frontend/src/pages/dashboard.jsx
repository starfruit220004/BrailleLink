import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../utils/api';
import { StatCard, Card } from '../components/ui';
import { TrendingUp, Activity } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  LineChart, Line, CartesianGrid,
} from 'recharts';

const MOCK_TREND = [
  { date: 'May 23', avg_score: 62 }, { date: 'May 24', avg_score: 70 },
  { date: 'May 25', avg_score: 75 }, { date: 'May 26', avg_score: 68 },
  { date: 'May 27', avg_score: 80 }, { date: 'May 28', avg_score: 85 },
  { date: 'May 29', avg_score: 82 },
];
const MOCK_CAT = [
  { category: 'Letters',  avg_score: 78 },
  { category: 'Numbers',  avg_score: 85 },
  { category: 'Special',  avg_score: 62 },
];

const QUICK_LINKS = [
  { to: '/learners',    label: 'Add new learner',   icon: '👤' },
  { to: '/schedules',   label: 'Manage schedules',  icon: '📅' },
  { to: '/lessons',     label: 'View lessons',      icon: '📖' },
  { to: '/attendance',  label: 'Take attendance',   icon: '✅' },
];

const tooltipStyle = {
  contentStyle: { background: '#fff', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 },
  cursor: { fill: 'rgba(14,165,233,0.06)' },
};

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [topPerformers, setTopPerformers] = useState([]);
  const [trend, setTrend] = useState(MOCK_TREND);
  const [catData, setCatData] = useState(MOCK_CAT);

  useEffect(() => {
    api.get('/analytics/overview').then(setStats).catch(() =>
      setStats({ total_learners: 0, total_sessions: 0, avg_score: 0, top_lesson: 'N/A' })
    );
    api.get('/analytics/top-performers').then(setTopPerformers).catch(() => setTopPerformers([]));
    api.get('/analytics/trend').then(d => d.length && setTrend(
      d.map(r => ({ date: r.date?.slice(5, 10), avg_score: Math.round(r.avg_score) }))
    )).catch(() => {});
    api.get('/analytics/by-category').then(d => d.length && setCatData(
      d.map(r => ({ ...r, avg_score: Math.round(r.avg_score) }))
    )).catch(() => {});
  }, []);

  return (
    <div>
      {/* Page heading */}
      <div style={{ marginBottom: 22 }}>
        <h1 style={{ fontSize: 18, fontWeight: 700, color: 'var(--text)', letterSpacing: '-0.3px' }}>Dashboard</h1>
        <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 3 }}>
          Overview of learner activity and performance
        </p>
      </div>

      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 24 }}>
        <StatCard label="Total learners"   value={stats?.total_learners ?? '—'} sub="Active students" />
        <StatCard label="IoT sessions"     value={stats?.total_sessions ?? '—'} sub="↑ 14% this week" trend="up" />
        <StatCard label="Avg. score"       value={stats?.avg_score ? `${stats.avg_score}%` : '—'} sub="↑ 5pts vs last week" trend="up" />
        <StatCard label="Top lesson"       value={stats?.top_lesson ?? '—'} sub="Most practiced" />
      </div>

      {/* Charts row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
        <Card style={{ padding: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
            <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--text)' }}>Score trend — 7 days</p>
            <TrendingUp size={16} style={{ color: 'var(--primary)' }} />
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={trend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} domain={[0, 100]} axisLine={false} tickLine={false} />
              <Tooltip formatter={v => [`${v}%`, 'Avg score']} {...tooltipStyle} />
              <Line
                type="monotone" dataKey="avg_score"
                stroke="var(--primary)" strokeWidth={2.5}
                dot={{ fill: 'var(--primary)', r: 4, strokeWidth: 0 }}
                activeDot={{ r: 6, stroke: '#fff', strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        <Card style={{ padding: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
            <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--text)' }}>Performance by category</p>
            <Activity size={16} style={{ color: 'var(--primary)' }} />
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={catData} barSize={32}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis dataKey="category" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} domain={[0, 100]} axisLine={false} tickLine={false} />
              <Tooltip formatter={v => [`${v}%`, 'Avg score']} {...tooltipStyle} />
              <Bar dataKey="avg_score" fill="var(--primary)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Bottom row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 280px', gap: 16 }}>

        {/* Top performers */}
        <div style={{ gridColumn: '1 / 3' }}>
          <Card style={{ padding: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
              <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--text)' }}>Top performers</p>
              <Link to="/performance" style={{ fontSize: 12, color: 'var(--primary)', fontWeight: 600 }}>
                View all →
              </Link>
            </div>

            {topPerformers.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)' }}>
                <p style={{ fontSize: 32, opacity: 0.2, marginBottom: 12 }}>⠿</p>
                <p style={{ fontSize: 14 }}>No performance data yet</p>
              </div>
            ) : topPerformers.map((p, i) => (
              <div key={p.id} style={{
                display: 'flex', alignItems: 'center', gap: 14,
                padding: '12px 0',
                borderBottom: i < topPerformers.length - 1 ? '1px solid var(--border)' : 'none',
              }}>
                <span style={{ fontSize: 12, color: 'var(--text-muted)', width: 20, textAlign: 'center', fontWeight: 700 }}>
                  {i + 1}
                </span>
                <div style={{
                  width: 36, height: 36, borderRadius: '50%',
                  background: p.avatar_color || 'var(--primary)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 12, fontWeight: 700, color: '#fff', flexShrink: 0,
                }}>
                  {p.name?.slice(0, 2).toUpperCase()}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {p.name}
                  </p>
                  <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>{p.sessions} sessions</p>
                </div>
                <div style={{ flexShrink: 0, textAlign: 'right', minWidth: 100 }}>
                  <p style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)', marginBottom: 6 }}>
                    {Math.round(p.avg_score)}%
                  </p>
                  <div style={{ width: '100%', height: 4, borderRadius: 2, background: 'var(--bg-app)' }}>
                    <div style={{
                      height: '100%', borderRadius: 2,
                      background: 'var(--primary)',
                      width: `${Math.round(p.avg_score)}%`,
                    }} />
                  </div>
                </div>
              </div>
            ))}
          </Card>
        </div>

        {/* Quick actions */}
        <Card style={{ padding: '20px' }}>
          <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--text)', marginBottom: 16 }}>Quick actions</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {QUICK_LINKS.map(({ to, label, icon }) => (
              <Link
                key={to} to={to}
                style={{
                  display: 'flex', alignItems: 'center', gap: 12,
                  padding: '12px', borderRadius: 10,
                  background: 'var(--bg-app)', textDecoration: 'none',
                  fontSize: 13, fontWeight: 500, color: 'var(--text)',
                  transition: 'all 0.15s',
                  border: '1px solid transparent',
                }}
                onMouseEnter={e => { 
                  e.currentTarget.style.background = 'var(--primary-light)'; 
                  e.currentTarget.style.color = 'var(--primary-dark)';
                  e.currentTarget.style.borderColor = 'rgba(14,165,233,0.1)';
                }}
                onMouseLeave={e => { 
                  e.currentTarget.style.background = 'var(--bg-app)'; 
                  e.currentTarget.style.color = 'var(--text)';
                  e.currentTarget.style.borderColor = 'transparent';
                }}
              >
                <span style={{
                  width: 30, height: 30, borderRadius: 8,
                  background: 'var(--bg-card)', border: '1px solid var(--border)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 14, flexShrink: 0,
                }}>{icon}</span>
                {label}
              </Link>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
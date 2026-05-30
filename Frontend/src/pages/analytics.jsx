import { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { PageHeader, Card } from '../components/ui';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  LineChart, Line, CartesianGrid, PieChart, Pie, Cell, Legend,
} from 'recharts';

const PIE_COLORS = ['#0ea5e9', '#818cf8', '#34d399', '#f472b6'];
const MOCK_ATTENDANCE = [
  { week: 'Week 1', present: 18, absent: 2 },
  { week: 'Week 2', present: 20, absent: 0 },
  { week: 'Week 3', present: 16, absent: 4 },
  { week: 'Week 4', present: 19, absent: 1 },
  { week: 'Week 5', present: 17, absent: 3 },
];

const tip = {
  contentStyle: { background: '#fff', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 },
};

const KPI_ITEMS = (ov) => [
  { label: 'Active learners', value: ov?.total_learners ?? '—' },
  { label: 'Total sessions',  value: ov?.total_sessions ?? '—' },
  { label: 'Overall avg',     value: ov?.avg_score ? `${ov.avg_score}%` : '—' },
  { label: 'Top lesson',      value: ov?.top_lesson ?? '—' },
];

export default function Analytics() {
  const [overview, setOverview]         = useState(null);
  const [catData, setCatData]           = useState([]);
  const [trend, setTrend]               = useState([]);
  const [topPerformers, setTopPerformers] = useState([]);
  const [attendance, setAttendance]     = useState(MOCK_ATTENDANCE);

  useEffect(() => {
    api.get('/analytics/overview').then(setOverview).catch(() => {});
    api.get('/analytics/by-category').then(d =>
      setCatData(d.map(r => ({
        name: r.category.replace('_', ' '),
        value: parseFloat(r.avg_score?.toFixed(1)) || 0,
      })))
    ).catch(() => {});
    api.get('/analytics/trend').then(d =>
      setTrend(d.map(r => ({ date: r.date?.slice(5, 10), score: Math.round(r.avg_score) })))
    ).catch(() => {});
    api.get('/analytics/top-performers').then(setTopPerformers).catch(() => {});
    api.get('/analytics/attendance').then(d =>
      d.length && setAttendance(d.map((r, i) => ({
        week: `Week ${i + 1}`,
        present: parseInt(r.present),
        absent: parseInt(r.absent),
      })))
    ).catch(() => {});
  }, []);

  return (
    <div>
      <PageHeader title="Analytics" subtitle="Insights into learner progress and engagement" />

      {/* KPI row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 24 }}>
        {KPI_ITEMS(overview).map(k => (
          <Card key={k.label} style={{ padding: '16px 20px' }}>
            <p style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>
              {k.label}
            </p>
            <p style={{ fontSize: 24, fontWeight: 700, color: 'var(--text)', letterSpacing: '-0.02em' }}>
              {k.value}
            </p>
          </Card>
        ))}
      </div>

      {/* Charts top */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
        <Card style={{ padding: '20px' }}>
          <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--text)', marginBottom: 20 }}>Score trend — 30 days</p>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={trend.length ? trend : [{ date: '—', score: 0 }]}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} domain={[0, 100]} axisLine={false} tickLine={false} />
              <Tooltip formatter={v => [`${v}%`, 'Avg score']} {...tip} />
              <Line type="monotone" dataKey="score" stroke="var(--primary)" strokeWidth={2.5}
                dot={{ fill: 'var(--primary)', r: 4, strokeWidth: 0 }} activeDot={{ r: 6, stroke: '#fff', strokeWidth: 2 }} />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        <Card style={{ padding: '20px' }}>
          <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--text)', marginBottom: 20 }}>Score by category</p>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={catData.length ? catData : [{ name: 'No data', value: 1 }]}
                cx="50%" cy="50%" innerRadius={58} outerRadius={88}
                dataKey="value" nameKey="name" paddingAngle={4}
              >
                {(catData.length ? catData : [{}]).map((_, i) => (
                  <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={v => [`${v}%`, 'Avg score']} {...tip} />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, fontWeight: 500, paddingTop: 10 }} />
            </PieChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Charts bottom */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <Card style={{ padding: '20px' }}>
          <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--text)', marginBottom: 20 }}>Weekly attendance</p>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={attendance} barSize={20}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis dataKey="week" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <Tooltip {...tip} />
              <Bar dataKey="present" fill="var(--success)" radius={[4, 4, 0, 0]} name="Present" />
              <Bar dataKey="absent"  fill="var(--danger)" radius={[4, 4, 0, 0]} name="Absent" opacity={0.8} />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, fontWeight: 500, paddingTop: 10 }} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Leaderboard */}
        <Card style={{ padding: '20px' }}>
          <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--text)', marginBottom: 20 }}>Leaderboard</p>

          {topPerformers.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)' }}>
              <p style={{ fontSize: 32, opacity: 0.2, marginBottom: 12 }}>⠿</p>
              <p style={{ fontSize: 14 }}>No performance data yet</p>
            </div>
          ) : topPerformers.map((p, i) => (
            <div key={p.id} style={{
              display: 'flex', alignItems: 'center', gap: 12,
              padding: '10px 0',
              borderBottom: i < topPerformers.length - 1 ? '1px solid var(--border)' : 'none',
            }}>
              <span style={{ width: 22, fontSize: 13, fontWeight: 700, color: 'var(--text-muted)', textAlign: 'center' }}>
                {i + 1}
              </span>
              <div style={{
                width: 32, height: 32, borderRadius: '50%',
                background: p.avatar_color || 'var(--primary)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 11, fontWeight: 700, color: '#fff', flexShrink: 0,
              }}>
                {p.name?.slice(0, 2).toUpperCase()}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {p.name}
                </p>
                <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>{p.sessions} sessions</p>
              </div>
              <div style={{ flexShrink: 0, textAlign: 'right', minWidth: 80 }}>
                <p style={{ fontSize: 13, fontWeight: 700, color: 'var(--text)', marginBottom: 4 }}>
                  {Math.round(p.avg_score)}%
                </p>
                <div style={{ width: '100%', height: 3, borderRadius: 2, background: 'var(--bg-app)' }}>
                  <div style={{ height: '100%', borderRadius: 2, background: 'var(--primary)', width: `${Math.round(p.avg_score)}%` }} />
                </div>
              </div>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}
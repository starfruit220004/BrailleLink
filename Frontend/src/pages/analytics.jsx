import { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { PageHeader, Card } from '../components/ui';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  LineChart, Line, CartesianGrid, PieChart, Pie, Cell, Legend
} from 'recharts';

const PIE_COLORS = ['#38bdf8', '#818cf8', '#34d399', '#f472b6'];
const MOCK_ATTENDANCE = [
  { week: 'Week 1', present: 18, absent: 2 },
  { week: 'Week 2', present: 20, absent: 0 },
  { week: 'Week 3', present: 16, absent: 4 },
  { week: 'Week 4', present: 19, absent: 1 },
  { week: 'Week 5', present: 17, absent: 3 },
];

export default function Analytics() {
  const [overview, setOverview] = useState(null);
  const [catData, setCatData] = useState([]);
  const [trend, setTrend] = useState([]);
  const [topPerformers, setTopPerformers] = useState([]);
  const [attendance, setAttendance] = useState(MOCK_ATTENDANCE);

  useEffect(() => {
    api.get('/analytics/overview').then(setOverview).catch(() => {});
    api.get('/analytics/by-category').then(d => setCatData(d.map(r => ({ name: r.category.replace('_', ' '), value: parseFloat(r.avg_score?.toFixed(1)) || 0, attempts: r.attempts })))).catch(() => {});
    api.get('/analytics/trend').then(d => setTrend(d.map(r => ({ date: r.date?.slice(5, 10), score: Math.round(r.avg_score), sessions: r.sessions })))).catch(() => {});
    api.get('/analytics/top-performers').then(setTopPerformers).catch(() => {});
    api.get('/analytics/attendance').then(d => d.length && setAttendance(d.map((r, i) => ({ week: `Week ${i + 1}`, present: parseInt(r.present), absent: parseInt(r.absent) })))).catch(() => {});
  }, []);

  return (
    <div className="animate-fade-in">
      <PageHeader title="📊 Analytics" subtitle="Deep insights into learner progress and engagement" />

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
        {[
          { label: 'Active Learners', value: overview?.total_learners ?? '—', icon: '👥', bg: '#e0f2fe' },
          { label: 'Total Sessions', value: overview?.total_sessions ?? '—', icon: '🔌', bg: '#f0fdf4' },
          { label: 'Overall Avg', value: overview?.avg_score ? `${overview.avg_score}%` : '—', icon: '🎯', bg: '#fef9c3' },
          { label: 'Top Lesson', value: overview?.top_lesson ?? '—', icon: '🏅', bg: '#fce7f3' },
        ].map(k => (
          <div key={k.label} className="rounded-2xl p-4 card-hover" style={{ background: k.bg }}>
            <div className="text-2xl mb-1">{k.icon}</div>
            <p className="font-800 text-lg" style={{ fontFamily: 'Fredoka' }}>{k.value}</p>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{k.label}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-4 mb-4">
        {/* Trend */}
        <Card>
          <h3 className="font-700 mb-4" style={{ fontFamily: 'Fredoka', fontSize: '1.1rem' }}>📈 Score Trend (30 Days)</h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={trend.length ? trend : [{ date: '-', score: 0 }]}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="date" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} domain={[0, 100]} />
              <Tooltip formatter={v => [`${v}%`, 'Avg Score']} />
              <Line type="monotone" dataKey="score" stroke="#0ea5e9" strokeWidth={2.5}
                dot={{ fill: '#0ea5e9', r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        {/* Category pie */}
        <Card>
          <h3 className="font-700 mb-4" style={{ fontFamily: 'Fredoka', fontSize: '1.1rem' }}>🍩 Score by Category</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={catData.length ? catData : [{ name: 'No data', value: 1 }]}
                cx="50%" cy="50%" innerRadius={55} outerRadius={85}
                dataKey="value" nameKey="name" paddingAngle={3}>
                {(catData.length ? catData : [{}]).map((_, i) => (
                  <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={v => [`${v}%`, 'Avg Score']} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        {/* Attendance */}
        <Card>
          <h3 className="font-700 mb-4" style={{ fontFamily: 'Fredoka', fontSize: '1.1rem' }}>✅ Weekly Attendance</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={attendance}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="week" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip />
              <Bar dataKey="present" fill="#34d399" radius={[4, 4, 0, 0]} name="Present" />
              <Bar dataKey="absent" fill="#f87171" radius={[4, 4, 0, 0]} name="Absent" />
              <Legend />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Top performers */}
        <Card>
          <h3 className="font-700 mb-4" style={{ fontFamily: 'Fredoka', fontSize: '1.1rem' }}>🏆 Leaderboard</h3>
          {topPerformers.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-32 text-center" style={{ color: 'var(--text-muted)' }}>
              <div className="text-3xl mb-2">⠿</div>
              <p className="text-sm">No performance data yet</p>
            </div>
          ) : topPerformers.map((p, i) => (
            <div key={p.id} className="flex items-center gap-3 py-2.5 border-b last:border-0" style={{ borderColor: 'var(--border)' }}>
              <span className="text-lg w-7">{['🥇', '🥈', '🥉', '4️⃣', '5️⃣'][i]}</span>
              <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-700"
                style={{ background: p.avatar_color || '#38bdf8' }}>
                {p.name?.slice(0, 2).toUpperCase()}
              </div>
              <div className="flex-1">
                <p className="text-sm font-700">{p.name}</p>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{p.sessions} sessions</p>
              </div>
              <div className="w-24">
                <div className="flex items-center justify-between mb-0.5">
                  <span className="text-xs font-700">{Math.round(p.avg_score)}%</span>
                </div>
                <div className="h-1.5 rounded-full bg-slate-100">
                  <div className="h-full rounded-full" style={{ width: `${Math.round(p.avg_score)}%`, background: '#38bdf8' }} />
                </div>
              </div>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}
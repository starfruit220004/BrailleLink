import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../utils/api';
import { StatCard, Card } from '../components/ui';
import { Users, Zap, Star, BookOpen, TrendingUp, Activity } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid } from 'recharts';

const MOCK_TREND = [
  { date: 'May 23', avg_score: 62 }, { date: 'May 24', avg_score: 70 },
  { date: 'May 25', avg_score: 75 }, { date: 'May 26', avg_score: 68 },
  { date: 'May 27', avg_score: 80 }, { date: 'May 28', avg_score: 85 },
  { date: 'May 29', avg_score: 82 },
];
const MOCK_CAT = [
  { category: 'Letters', avg_score: 78, attempts: 24 },
  { category: 'Numbers', avg_score: 85, attempts: 18 },
  { category: 'Special', avg_score: 62, attempts: 10 },
];

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [topPerformers, setTopPerformers] = useState([]);
  const [trend, setTrend] = useState(MOCK_TREND);
  const [catData, setCatData] = useState(MOCK_CAT);

  useEffect(() => {
    api.get('/analytics/overview').then(setStats).catch(() => {
      setStats({ total_learners: 0, total_sessions: 0, avg_score: 0, top_lesson: 'N/A' });
    });
    api.get('/analytics/top-performers').then(setTopPerformers).catch(() => setTopPerformers([]));
    api.get('/analytics/trend').then(d => d.length && setTrend(d.map(r => ({ date: r.date?.slice(5, 10), avg_score: Math.round(r.avg_score) })))).catch(() => {});
    api.get('/analytics/by-category').then(d => d.length && setCatData(d.map(r => ({ ...r, avg_score: Math.round(r.avg_score) })))).catch(() => {});
  }, []);

  const brailleChars = ['⠁','⠃','⠉','⠙','⠑','⠋','⠛','⠓'];

  return (
    <div className="animate-fade-in">
      {/* Hero Banner */}
      <div className="rounded-2xl p-6 mb-6 relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #0284c7 0%, #38bdf8 100%)' }}>
        <div className="absolute right-6 top-1/2 -translate-y-1/2 flex gap-3 opacity-20">
          {brailleChars.map((b, i) => <span key={i} className="text-white text-4xl">{b}</span>)}
        </div>
        <div className="relative z-10">
          <p className="text-sky-100 text-sm font-600 mb-1">🎓 BrailleLink Dashboard</p>
          <h2 className="logo-text text-3xl text-white mb-2">Learning through Touch</h2>
          <p className="text-sky-100 text-sm max-w-md">Monitor your visually impaired learners' progress with the IoT braille device. Every keystroke is a step forward.</p>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard icon="👥" label="Total Learners" value={stats?.total_learners ?? '—'} sub="Active students" color="#38bdf8" />
        <StatCard icon="⚡" label="IoT Sessions" value={stats?.total_sessions ?? '—'} sub="Total attempts" color="#818cf8" trend="up" />
        <StatCard icon="⭐" label="Avg. Score" value={stats?.avg_score ? `${stats.avg_score}%` : '—'} sub="All learners" color="#10b981" trend="up" />
        <StatCard icon="📖" label="Top Lesson" value={stats?.top_lesson ?? '—'} sub="Most practiced" color="#f59e0b" />
      </div>

      {/* Charts row */}
      <div className="grid lg:grid-cols-2 gap-4 mb-6">
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-700" style={{ fontFamily: 'Fredoka', fontSize: '1.1rem' }}>Score Trend (7 days)</h3>
            <TrendingUp size={18} style={{ color: 'var(--primary)' }} />
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={trend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} domain={[0, 100]} />
              <Tooltip formatter={v => [`${v}%`, 'Avg Score']} />
              <Line type="monotone" dataKey="avg_score" stroke="#0ea5e9" strokeWidth={2.5}
                dot={{ fill: '#0ea5e9', r: 4 }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-700" style={{ fontFamily: 'Fredoka', fontSize: '1.1rem' }}>Performance by Category</h3>
            <Activity size={18} style={{ color: 'var(--primary)' }} />
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={catData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="category" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} domain={[0, 100]} />
              <Tooltip formatter={v => [`${v}%`, 'Avg Score']} />
              <Bar dataKey="avg_score" fill="#38bdf8" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Top performers + Quick links */}
      <div className="grid lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <Card>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-700" style={{ fontFamily: 'Fredoka', fontSize: '1.1rem' }}>🏆 Top Performers</h3>
              <Link to="/performance" className="text-xs font-700" style={{ color: 'var(--primary-dark)' }}>View all →</Link>
            </div>
            {topPerformers.length === 0 ? (
              <div className="text-center py-8" style={{ color: 'var(--text-muted)' }}>
                <div className="text-3xl mb-2">⠿</div>
                <p className="text-sm">No performance data yet</p>
              </div>
            ) : topPerformers.map((p, i) => (
              <div key={p.id} className="flex items-center gap-3 py-3 border-b last:border-0"
                style={{ borderColor: 'var(--border)' }}>
                <span className="text-lg w-6 text-center">{['🥇','🥈','🥉','4️⃣','5️⃣'][i]}</span>
                <div className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-700 shrink-0"
                  style={{ background: p.avatar_color || '#38bdf8' }}>
                  {p.name?.slice(0,2).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-700 truncate">{p.name}</p>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{p.sessions} sessions</p>
                </div>
                <div className="text-right">
                  <span className="px-2 py-0.5 rounded-full text-xs font-700"
                    style={{ background: '#dcfce7', color: '#15803d' }}>
                    {Math.round(p.avg_score)}%
                  </span>
                </div>
              </div>
            ))}
          </Card>
        </div>

        <Card>
          <h3 className="font-700 mb-4" style={{ fontFamily: 'Fredoka', fontSize: '1.1rem' }}>Quick Actions</h3>
          <div className="flex flex-col gap-2">
            {[
              { to: '/learners', icon: '👥', label: 'Add New Learner', color: '#e0f2fe' },
              { to: '/schedules', icon: '📅', label: 'Manage Schedules', color: '#f0fdf4' },
              { to: '/lessons', icon: '📖', label: 'View Lessons', color: '#fef9c3' },
              { to: '/attendance', icon: '✅', label: 'Take Attendance', color: '#fce7f3' },
            ].map(({ to, icon, label, color }) => (
              <Link key={to} to={to}
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all hover:scale-[1.02]"
                style={{ background: color }}>
                <span className="text-xl">{icon}</span>
                <span className="text-sm font-600">{label}</span>
              </Link>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
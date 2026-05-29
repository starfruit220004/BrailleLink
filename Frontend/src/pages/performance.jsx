import { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { PageHeader, Card, ScoreBadge, Avatar } from '../components/ui';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, Radar } from 'recharts';

export default function Performance() {
  const [records, setRecords] = useState([]);
  const [learners, setLearners] = useState([]);
  const [selected, setSelected] = useState('');
  const [summary, setSummary] = useState(null);
  const [weekly, setWeekly] = useState([]);

  useEffect(() => {
    api.get('/learners').then(setLearners).catch(() => {});
    api.get('/performance').then(setRecords).catch(() => {});
  }, []);

  useEffect(() => {
    if (selected) {
      api.get(`/performance?learner_id=${selected}`).then(setRecords).catch(() => {});
      api.get(`/performance/summary/${selected}`).then(setSummary).catch(() => {});
      api.get(`/performance/weekly/${selected}`).then(d => setWeekly(d.map(r => ({ day: r.day?.trim(), score: Math.round(r.avg_score) })))).catch(() => {});
    } else {
      api.get('/performance').then(setRecords).catch(() => {});
      setSummary(null); setWeekly([]);
    }
  }, [selected]);

  const selectedLearner = learners.find(l => l.id == selected);

  return (
    <div className="animate-fade-in">
      <PageHeader title="📈 Performance" subtitle="Track IoT device scores from braille practice sessions" />

      {/* Filter */}
      <div className="flex items-center gap-3 mb-5">
        <select value={selected} onChange={e => setSelected(e.target.value)}
          className="px-4 py-2.5 rounded-xl text-sm outline-none"
          style={{ border: '1.5px solid var(--border)', background: 'white', fontFamily: 'Nunito', minWidth: 220 }}>
          <option value="">All Learners</option>
          {learners.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
        </select>
        {selected && selectedLearner && (
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl" style={{ background: 'var(--primary-light)' }}>
            <Avatar name={selectedLearner.name} color={selectedLearner.avatar_color} size={26} />
            <span className="text-sm font-700" style={{ color: 'var(--accent)' }}>{selectedLearner.name}</span>
          </div>
        )}
      </div>

      {/* Summary cards */}
      {summary && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
          {[
            { label: 'Avg Score', value: `${Math.round(summary.avg_score || 0)}%`, icon: '⭐' },
            { label: 'Best Score', value: `${Math.round(summary.best_score || 0)}%`, icon: '🏆' },
            { label: 'Sessions', value: summary.total_sessions || 0, icon: '🎯' },
            { label: 'Lessons Done', value: summary.lessons_attempted || 0, icon: '📖' },
          ].map(s => (
            <div key={s.label} className="rounded-xl p-4 text-center card-hover"
              style={{ background: 'white', border: '1px solid var(--border)' }}>
              <div className="text-2xl mb-1">{s.icon}</div>
              <p className="text-xl font-800" style={{ fontFamily: 'Fredoka' }}>{s.value}</p>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{s.label}</p>
            </div>
          ))}
        </div>
      )}

      {weekly.length > 0 && (
        <Card className="mb-5">
          <h3 className="font-700 mb-4" style={{ fontFamily: 'Fredoka', fontSize: '1.1rem' }}>Weekly Activity</h3>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={weekly}>
              <XAxis dataKey="day" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} domain={[0, 100]} />
              <Tooltip formatter={v => [`${v}%`, 'Score']} />
              <Bar dataKey="score" fill="#38bdf8" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      )}

      {/* Records table */}
      <Card className="p-0 overflow-hidden">
        <div className="px-5 py-4 border-b" style={{ borderColor: 'var(--border)' }}>
          <h3 className="font-700" style={{ fontFamily: 'Fredoka', fontSize: '1.1rem' }}>
            Session Records <span className="ml-2 text-sm font-500" style={{ color: 'var(--text-muted)' }}>({records.length})</span>
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ background: 'var(--bg)' }}>
                {['Learner', 'Lesson', 'Category', 'Score', 'Time', 'Date'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-700 uppercase tracking-wide"
                    style={{ color: 'var(--text-muted)', borderBottom: '1px solid var(--border)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {records.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-10" style={{ color: 'var(--text-muted)' }}>
                  <div className="text-3xl mb-2">⠿</div>No performance records yet
                </td></tr>
              ) : records.map(r => (
                <tr key={r.id} className="border-b hover:bg-sky-50 transition-colors" style={{ borderColor: 'var(--border)' }}>
                  <td className="px-4 py-3 font-600">{r.learner_name}</td>
                  <td className="px-4 py-3">{r.lesson_title}</td>
                  <td className="px-4 py-3">
                    <span className="px-2 py-0.5 rounded-full text-xs font-700 capitalize"
                      style={{ background: 'var(--primary-light)', color: 'var(--accent)' }}>{r.category}</span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span className="font-700">{r.score}/{r.total_items}</span>
                      <ScoreBadge score={r.percentage} />
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs" style={{ color: 'var(--text-muted)' }}>
                    {r.time_taken ? `${Math.floor(r.time_taken/60)}m ${r.time_taken%60}s` : '—'}
                  </td>
                  <td className="px-4 py-3 text-xs" style={{ color: 'var(--text-muted)' }}>
                    {new Date(r.completed_at).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
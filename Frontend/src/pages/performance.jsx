import { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { PageHeader, Card, ScoreBadge, Avatar } from '../components/ui';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
} from 'recharts';

const tip = {
  contentStyle: { background: '#fff', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 },
};

export default function Performance() {
  const [records, setRecords]   = useState([]);
  const [learners, setLearners] = useState([]);
  const [selected, setSelected] = useState('');
  const [summary, setSummary]   = useState(null);
  const [weekly, setWeekly]     = useState([]);

  useEffect(() => {
    api.get('/learners').then(setLearners).catch(() => {});
    api.get('/performance').then(setRecords).catch(() => {});
  }, []);

  useEffect(() => {
    if (selected) {
      api.get(`/performance?learner_id=${selected}`).then(setRecords).catch(() => {});
      api.get(`/performance/summary/${selected}`).then(setSummary).catch(() => {});
      api.get(`/performance/weekly/${selected}`).then(d =>
        setWeekly(d.map(r => ({ day: r.day?.trim(), score: Math.round(r.avg_score) })))
      ).catch(() => {});
    } else {
      api.get('/performance').then(setRecords).catch(() => {});
      setSummary(null); setWeekly([]);
    }
  }, [selected]);

  const selectedLearner = learners.find(l => l.id == selected);

  return (
    <div>
      <PageHeader title="Performance" subtitle="Track IoT device scores from braille practice sessions" />

      {/* Filter */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
        <select
          value={selected} onChange={e => setSelected(e.target.value)}
          style={{
            padding: '10px 14px', borderRadius: 10, border: '1px solid var(--border)',
            background: 'var(--bg-card)', color: 'var(--text)', fontSize: 14,
            outline: 'none', fontFamily: 'inherit', minWidth: 240,
            transition: 'border-color 0.15s',
          }}
          onFocus={e => e.target.style.borderColor = 'var(--primary)'}
          onBlur={e => e.target.style.borderColor = 'var(--border)'}
        >
          <option value="">All learners</option>
          {learners.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
        </select>

        {selectedLearner && (
          <div style={{
            display: 'flex', alignItems: 'center', gap: 8,
            padding: '8px 14px', borderRadius: 10,
            background: 'var(--primary-light)',
            border: '1px solid rgba(0,0,0,0.02)',
          }}>
            <Avatar name={selectedLearner.name} color={selectedLearner.avatar_color} size={24} />
            <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--primary-dark)' }}>
              {selectedLearner.name}
            </span>
          </div>
        )}
      </div>

      {/* Summary cards */}
      {summary && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 24 }}>
          {[
            { label: 'Avg score',      value: `${Math.round(summary.avg_score || 0)}%` },
            { label: 'Best score',     value: `${Math.round(summary.best_score || 0)}%` },
            { label: 'Sessions',       value: summary.total_sessions || 0 },
            { label: 'Lessons done',   value: summary.lessons_attempted || 0 },
          ].map(s => (
            <Card key={s.label} style={{ padding: '16px 20px' }}>
              <p style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>
                {s.label}
              </p>
              <p style={{ fontSize: 24, fontWeight: 700, color: 'var(--text)', letterSpacing: '-0.02em' }}>
                {s.value}
              </p>
            </Card>
          ))}
        </div>
      )}

      {/* Weekly chart */}
      {weekly.length > 0 && (
        <Card style={{ marginBottom: 24, padding: '20px' }}>
          <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--text)', marginBottom: 20 }}>Weekly activity</p>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={weekly} barSize={32}>
              <XAxis dataKey="day"   tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} domain={[0, 100]} axisLine={false} tickLine={false} />
              <Tooltip formatter={v => [`${v}%`, 'Score']} {...tip} />
              <Bar dataKey="score" fill="var(--primary)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      )}

      {/* Records table */}
      <Card style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', background: 'var(--bg-card)' }}>
          <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--text)' }}>
            Session records{' '}
            <span style={{ fontSize: 12, fontWeight: 400, color: 'var(--text-muted)' }}>({records.length})</span>
          </p>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
            <thead>
              <tr style={{ background: 'var(--bg-app)' }}>
                {['Learner', 'Lesson', 'Category', 'Score', 'Time', 'Date'].map(h => (
                  <th key={h} style={{
                    textAlign: 'left', padding: '12px 16px',
                    fontSize: 11, fontWeight: 600, color: 'var(--text-muted)',
                    textTransform: 'uppercase', letterSpacing: '0.05em',
                    borderBottom: '1px solid var(--border)',
                  }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {records.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)' }}>
                    <p style={{ fontSize: 28, opacity: 0.25, marginBottom: 8 }}>⠿</p>
                    <p style={{ fontSize: 13 }}>No performance records yet</p>
                  </td>
                </tr>
              ) : records.map((r, idx) => (
                <tr key={r.id} style={{ borderBottom: idx < records.length - 1 ? '1px solid var(--border)' : 'none' }}>
                  <td style={{ padding: '11px 16px', fontWeight: 600, color: 'var(--text)' }}>{r.learner_name}</td>
                  <td style={{ padding: '11px 16px', color: 'var(--text)' }}>{r.lesson_title}</td>
                  <td style={{ padding: '11px 16px' }}>
                    <span style={{
                      padding: '2px 8px', borderRadius: 20, fontSize: 11, fontWeight: 600,
                      background: 'var(--primary-light)', color: 'var(--primary-dark)',
                      textTransform: 'capitalize',
                    }}>{r.category}</span>
                  </td>
                  <td style={{ padding: '11px 16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontWeight: 600, color: 'var(--text)' }}>{r.score}/{r.total_items}</span>
                      <ScoreBadge score={r.percentage} />
                    </div>
                  </td>
                  <td style={{ padding: '11px 16px', fontSize: 12, color: 'var(--text-muted)' }}>
                    {r.time_taken ? `${Math.floor(r.time_taken / 60)}m ${r.time_taken % 60}s` : '—'}
                  </td>
                  <td style={{ padding: '11px 16px', fontSize: 12, color: 'var(--text-muted)' }}>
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
import { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { PageHeader, Card, Btn } from '../components/ui';
import { CheckCircle2, XCircle, Save } from 'lucide-react';

export default function Attendance() {
  const [schedules, setSchedules]     = useState([]);
  const [learners, setLearners]       = useState([]);
  const [selectedSched, setSelectedSched] = useState('');
  const [date, setDate]               = useState(new Date().toISOString().slice(0, 10));
  const [attendance, setAttendance]   = useState({});
  const [saving, setSaving]           = useState(false);
  const [saved, setSaved]             = useState(false);

  useEffect(() => {
    api.get('/schedules').then(setSchedules).catch(() => {});
    api.get('/learners').then(setLearners).catch(() => {});
  }, []);

  useEffect(() => {
    if (selectedSched && date) {
      api.get(`/attendance?schedule_id=${selectedSched}&date=${date}`)
        .then(recs => {
          const map = {};
          recs.forEach(r => { map[r.learner_id] = r.status; });
          learners.forEach(l => { if (!map[l.id]) map[l.id] = 'present'; });
          setAttendance(map);
        }).catch(() => {});
    }
  }, [selectedSched, date, learners]);

  const toggle = id =>
    setAttendance(a => ({ ...a, [id]: a[id] === 'present' ? 'absent' : 'present' }));

  const saveAll = async () => {
    if (!selectedSched) return;
    setSaving(true);
    try {
      await Promise.all(learners.map(l =>
        api.post('/attendance', {
          learner_id: l.id, schedule_id: selectedSched,
          date, status: attendance[l.id] || 'present',
        })
      ));
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch {}
    finally { setSaving(false); }
  };

  const sched = schedules.find(s => s.id == selectedSched);
  const presentCount = learners.filter(l => attendance[l.id] === 'present').length;
  const absentCount  = learners.filter(l => attendance[l.id] === 'absent').length;

  return (
    <div>
      <PageHeader title="Attendance" subtitle="Track learner attendance per session" />

      {/* Controls */}
      <Card style={{ marginBottom: 20 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 14, alignItems: 'end' }}>
          <div>
            <label style={labelStyle}>Schedule</label>
            <select
              value={selectedSched} onChange={e => setSelectedSched(e.target.value)}
              style={selectStyle}
            >
              <option value="">— Select schedule —</option>
              {schedules.map(s => (
                <option key={s.id} value={s.id}>{s.title} ({s.day_of_week})</option>
              ))}
            </select>
          </div>
          <div>
            <label style={labelStyle}>Date</label>
            <input
              type="date" value={date} onChange={e => setDate(e.target.value)}
              style={selectStyle}
            />
          </div>
          <Btn onClick={saveAll} disabled={!selectedSched || saving}>
            <Save size={14} />
            {saving ? 'Saving…' : saved ? '✓ Saved' : 'Save'}
          </Btn>
        </div>

        {sched && (
          <div style={{
            display: 'flex', gap: 20, marginTop: 14, paddingTop: 14,
            borderTop: '1px solid var(--border)',
          }}>
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>📍 {sched.room || 'No room'}</span>
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>🏫 {sched.class_name}</span>
            <span style={{ fontSize: 12, fontWeight: 600, color: '#15803d' }}>Present: {presentCount}</span>
            <span style={{ fontSize: 12, fontWeight: 600, color: '#b91c1c' }}>Absent: {absentCount}</span>
          </div>
        )}
      </Card>

      {/* Learner grid */}
      {selectedSched ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
          {learners.map(l => {
            const isPresent = (attendance[l.id] || 'present') === 'present';
            return (
              <button
                key={l.id}
                onClick={() => toggle(l.id)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  padding: '12px 14px', borderRadius: 10, cursor: 'pointer',
                  border: `1.5px solid ${isPresent ? '#86efac' : '#fca5a5'}`,
                  background: isPresent ? '#f0fdf4' : '#fef2f2',
                  textAlign: 'left', transition: 'all 0.15s',
                }}
              >
                <div style={{
                  width: 34, height: 34, borderRadius: '50%', flexShrink: 0,
                  background: l.avatar_color || 'var(--primary)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 11, fontWeight: 700, color: '#fff',
                }}>
                  {l.name?.slice(0, 2).toUpperCase()}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {l.name}
                  </p>
                  <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>{l.student_id || l.email}</p>
                </div>
                {isPresent
                  ? <CheckCircle2 size={18} style={{ color: '#16a34a', flexShrink: 0 }} />
                  : <XCircle     size={18} style={{ color: '#dc2626', flexShrink: 0 }} />
                }
              </button>
            );
          })}

          {learners.length === 0 && (
            <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)' }}>
              <p style={{ fontSize: 28, opacity: 0.25, marginBottom: 8 }}>⠿</p>
              <p style={{ fontSize: 13 }}>No learners found. Add learners first.</p>
            </div>
          )}
        </div>
      ) : (
        <Card style={{ textAlign: 'center', padding: '52px 24px', color: 'var(--text-muted)' }}>
          <p style={{ fontSize: 32, marginBottom: 10 }}>📅</p>
          <p style={{ fontSize: 13, fontWeight: 500 }}>Select a schedule and date to take attendance</p>
        </Card>
      )}
    </div>
  );
}

const labelStyle = {
  display: 'block', fontSize: 11, fontWeight: 600,
  color: 'var(--text-muted)', textTransform: 'uppercase',
  letterSpacing: '0.4px', marginBottom: 6,
};

const selectStyle = {
  width: '100%', padding: '9px 12px',
  borderRadius: 8, border: '1px solid var(--border)',
  background: '#fff', color: 'var(--text)',
  fontSize: 13, outline: 'none', fontFamily: 'inherit',
};
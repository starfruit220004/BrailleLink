import { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { PageHeader, Card, Badge, Btn } from '../components/ui';
import { CheckCircle2, XCircle, Save } from 'lucide-react';

export default function Attendance() {
  const [schedules, setSchedules] = useState([]);
  const [learners, setLearners] = useState([]);
  const [selectedSched, setSelectedSched] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [attendance, setAttendance] = useState({});
  const [existing, setExisting] = useState([]);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    api.get('/schedules').then(setSchedules).catch(() => {});
    api.get('/learners').then(setLearners).catch(() => {});
  }, []);

  useEffect(() => {
    if (selectedSched && date) {
      api.get(`/attendance?schedule_id=${selectedSched}&date=${date}`)
        .then(recs => {
          setExisting(recs);
          const map = {};
          recs.forEach(r => { map[r.learner_id] = r.status; });
          // Default all learners to present
          learners.forEach(l => { if (!map[l.id]) map[l.id] = 'present'; });
          setAttendance(map);
        }).catch(() => {});
    }
  }, [selectedSched, date, learners]);

  const toggle = (id) => {
    setAttendance(a => ({ ...a, [id]: a[id] === 'present' ? 'absent' : 'present' }));
  };

  const saveAll = async () => {
    if (!selectedSched) return;
    setSaving(true);
    try {
      await Promise.all(
        learners.map(l =>
          api.post('/attendance', {
            learner_id: l.id,
            schedule_id: selectedSched,
            date,
            status: attendance[l.id] || 'present'
          })
        )
      );
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch {}
    finally { setSaving(false); }
  };

  const sched = schedules.find(s => s.id == selectedSched);
  const presentCount = learners.filter(l => attendance[l.id] === 'present').length;
  const absentCount = learners.filter(l => attendance[l.id] === 'absent').length;

  return (
    <div className="animate-fade-in">
      <PageHeader title="✅ Attendance" subtitle="Track learner attendance per session" />

      {/* Controls */}
      <Card className="mb-5">
        <div className="grid sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-700 mb-1.5 uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>Schedule</label>
            <select value={selectedSched} onChange={e => setSelectedSched(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl text-sm outline-none"
              style={{ border: '1.5px solid var(--border)', background: 'var(--bg)', fontFamily: 'Nunito' }}>
              <option value="">-- Select schedule --</option>
              {schedules.map(s => <option key={s.id} value={s.id}>{s.title} ({s.day_of_week})</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-700 mb-1.5 uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>Date</label>
            <input type="date" value={date} onChange={e => setDate(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl text-sm outline-none"
              style={{ border: '1.5px solid var(--border)', background: 'var(--bg)', fontFamily: 'Nunito' }} />
          </div>
          <div className="flex items-end">
            <Btn onClick={saveAll} disabled={!selectedSched || saving} className="w-full justify-center">
              <Save size={15} /> {saving ? 'Saving...' : saved ? '✓ Saved!' : 'Save Attendance'}
            </Btn>
          </div>
        </div>

        {sched && (
          <div className="flex gap-4 mt-4 pt-3 border-t" style={{ borderColor: 'var(--border)' }}>
            <span className="text-sm" style={{ color: 'var(--text-muted)' }}>📍 {sched.room || 'No room'}</span>
            <span className="text-sm" style={{ color: 'var(--text-muted)' }}>🏫 {sched.class_name}</span>
            <span className="text-sm text-green-600 font-700">Present: {presentCount}</span>
            <span className="text-sm text-red-500 font-700">Absent: {absentCount}</span>
          </div>
        )}
      </Card>

      {/* Learner attendance grid */}
      {selectedSched ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {learners.map(l => {
            const status = attendance[l.id] || 'present';
            const isPresent = status === 'present';
            return (
              <button
                key={l.id}
                onClick={() => toggle(l.id)}
                className="flex items-center gap-3 p-3.5 rounded-2xl transition-all text-left cursor-pointer"
                style={{
                  background: isPresent ? '#f0fdf4' : '#fef2f2',
                  border: `2px solid ${isPresent ? '#86efac' : '#fca5a5'}`,
                  transform: 'scale(1)',
                }}>
                <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-700 shrink-0"
                  style={{ background: l.avatar_color || '#38bdf8' }}>
                  {l.name?.slice(0, 2).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-700 text-sm truncate">{l.name}</p>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{l.student_id || l.email}</p>
                </div>
                {isPresent
                  ? <CheckCircle2 size={20} className="shrink-0" style={{ color: '#16a34a' }} />
                  : <XCircle size={20} className="shrink-0" style={{ color: '#dc2626' }} />
                }
              </button>
            );
          })}
          {learners.length === 0 && (
            <div className="col-span-3 text-center py-10" style={{ color: 'var(--text-muted)' }}>
              <div className="text-3xl mb-2">⠿</div>
              <p>No learners found. Add learners first.</p>
            </div>
          )}
        </div>
      ) : (
        <Card className="text-center py-14" style={{ color: 'var(--text-muted)' }}>
          <div className="text-4xl mb-3">📅</div>
          <p className="font-600">Select a schedule and date to take attendance</p>
        </Card>
      )}
    </div>
  );
}
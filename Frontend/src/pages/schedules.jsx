import { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { PageHeader, Card, Modal, Input, Select, Btn, Badge } from '../components/ui';
import { Plus, Trash2, Clock, Users } from 'lucide-react';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const EMPTY_CLASS = { name: '', max_learners: 20, description: '' };
const EMPTY_SCHED = { class_id: '', title: '', day_of_week: 'Monday', start_time: '08:00', end_time: '09:00', room: '', max_slots: 20 };

export default function Schedules() {
  const [schedules, setSchedules]         = useState([]);
  const [classes, setClasses]             = useState([]);
  const [showAddClass, setShowAddClass]   = useState(false);
  const [showAddSched, setShowAddSched]   = useState(false);
  const [classForm, setClassForm]         = useState(EMPTY_CLASS);
  const [schedForm, setSchedForm]         = useState(EMPTY_SCHED);
  const [error, setError]                 = useState('');
  const [loading, setLoading]             = useState(false);

  const load = () => {
    api.get('/schedules').then(setSchedules).catch(() => {});
    api.get('/schedules/classes').then(setClasses).catch(() => {});
  };
  useEffect(() => { load(); }, []);

  const handleAddClass = async (e) => {
    e.preventDefault(); setError(''); setLoading(true);
    try {
      await api.post('/schedules/classes', classForm);
      setShowAddClass(false); setClassForm(EMPTY_CLASS); load();
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  };

  const handleAddSched = async (e) => {
    e.preventDefault(); setError(''); setLoading(true);
    try {
      await api.post('/schedules', schedForm);
      setShowAddSched(false); setSchedForm(EMPTY_SCHED); load();
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  };

  const deleteSched = async (id) => {
    if (!confirm('Delete this schedule?')) return;
    await api.del(`/schedules/${id}`).catch(() => {});
    load();
  };

  const byDay = DAYS.reduce((acc, d) => {
    acc[d] = schedules.filter(s => s.day_of_week === d);
    return acc;
  }, {});

  return (
    <div>
      <PageHeader
        title="Schedules"
        subtitle="Manage class timetables and slot availability"
        action={
          <div style={{ display: 'flex', gap: 8 }}>
            <Btn variant="ghost" onClick={() => setShowAddClass(true)}><Plus size={14} /> New class</Btn>
            <Btn onClick={() => setShowAddSched(true)}><Plus size={14} /> Add schedule</Btn>
          </div>
        }
      />

      {/* Classes */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 24 }}>
        {classes.map(c => {
          const pct = Math.min(100, (parseInt(c.enrolled) / c.max_learners) * 100);
          const full = parseInt(c.enrolled) >= c.max_learners;
          return (
            <div key={c.id} style={{
              background: '#fff', border: '1px solid var(--border)',
              borderRadius: 12, padding: '14px 16px',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 }}>
                <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>{c.name}</p>
                <Badge color={full ? 'red' : 'green'}>{full ? 'Full' : 'Open'}</Badge>
              </div>
              {c.description && (
                <p style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 10 }}>{c.description}</p>
              )}
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 10 }}>
                <div style={{ flex: 1, height: 4, borderRadius: 2, background: 'var(--bg)' }}>
                  <div style={{
                    height: '100%', borderRadius: 2,
                    background: full ? '#fca5a5' : '#34d399',
                    width: `${pct}%`, transition: 'width 0.3s',
                  }} />
                </div>
                <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', flexShrink: 0 }}>
                  {c.enrolled}/{c.max_learners}
                </span>
              </div>
            </div>
          );
        })}
        {classes.length === 0 && (
          <div style={{
            gridColumn: '1 / -1', textAlign: 'center', padding: '32px 0',
            background: '#fff', border: '1px solid var(--border)', borderRadius: 12,
            color: 'var(--text-muted)', fontSize: 13,
          }}>
            No classes yet — create your first class.
          </div>
        )}
      </div>

      {/* Timetable */}
      <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', marginBottom: 12 }}>Weekly timetable</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
        {DAYS.map(day => (
          <Card key={day} style={{ padding: '14px 14px' }}>
            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              paddingBottom: 10, marginBottom: 10,
              borderBottom: '1px solid var(--border)',
            }}>
              <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--text)' }}>{day}</p>
              <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>{byDay[day].length} sessions</span>
            </div>

            {byDay[day].length === 0 ? (
              <p style={{ fontSize: 11, color: 'var(--text-muted)', textAlign: 'center', padding: '12px 0' }}>No sessions</p>
            ) : byDay[day].map(s => (
              <div key={s.id} style={{
                marginBottom: 8, padding: '10px 10px', borderRadius: 8,
                background: s.is_full ? '#fef2f2' : 'var(--primary-light)',
                border: `1px solid ${s.is_full ? '#fca5a5' : 'var(--border)'}`,
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 }}>
                  <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--text)' }}>{s.title}</p>
                  <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
                    <Badge color={s.is_full ? 'red' : 'blue'}>{s.is_full ? 'Full' : `${s.available_slots} left`}</Badge>
                    <button
                      onClick={() => deleteSched(s.id)}
                      style={{
                        width: 20, height: 20, borderRadius: 4, border: 'none',
                        background: 'transparent', cursor: 'pointer', color: '#fca5a5',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                      }}
                      onMouseEnter={e => e.currentTarget.style.color = '#ef4444'}
                      onMouseLeave={e => e.currentTarget.style.color = '#fca5a5'}
                    >
                      <Trash2 size={11} />
                    </button>
                  </div>
                </div>
                <p style={{ fontSize: 11, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
                  <Clock size={10} /> {s.start_time?.slice(0,5)} – {s.end_time?.slice(0,5)}
                  {s.room && <span style={{ marginLeft: 6 }}>· {s.room}</span>}
                </p>
                <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2, display: 'flex', alignItems: 'center', gap: 4 }}>
                  <Users size={10} /> {s.class_name} · {s.enrolled_count}/{s.max_slots}
                </p>
              </div>
            ))}
          </Card>
        ))}
      </div>

      {/* Add Class Modal */}
      <Modal open={showAddClass} onClose={() => { setShowAddClass(false); setError(''); }} title="Create new class">
        {error && <div style={{ marginBottom: 12, padding: '9px 12px', borderRadius: 8, background: '#fee2e2', color: '#b91c1c', fontSize: 13 }}>{error}</div>}
        <form onSubmit={handleAddClass}>
          <Input label="Class name" required value={classForm.name} onChange={e => setClassForm({ ...classForm, name: e.target.value })} placeholder="Braille Beginners A" />
          <Input label="Max learners" type="number" min={1} max={50} value={classForm.max_learners} onChange={e => setClassForm({ ...classForm, max_learners: parseInt(e.target.value) })} />
          <div style={{ marginBottom: 16 }}>
            <label style={labelStyle}>Description</label>
            <textarea value={classForm.description} onChange={e => setClassForm({ ...classForm, description: e.target.value })}
              rows={2} style={textareaStyle} />
          </div>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <Btn variant="ghost" onClick={() => setShowAddClass(false)}>Cancel</Btn>
            <Btn type="submit" disabled={loading}>{loading ? 'Creating…' : 'Create class'}</Btn>
          </div>
        </form>
      </Modal>

      {/* Add Schedule Modal */}
      <Modal open={showAddSched} onClose={() => { setShowAddSched(false); setError(''); }} title="Add schedule">
        {error && <div style={{ marginBottom: 12, padding: '9px 12px', borderRadius: 8, background: '#fee2e2', color: '#b91c1c', fontSize: 13 }}>{error}</div>}
        <form onSubmit={handleAddSched}>
          <Select label="Class" required value={schedForm.class_id} onChange={e => setSchedForm({ ...schedForm, class_id: e.target.value })}>
            <option value="">— Select class —</option>
            {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </Select>
          <Input label="Session title" required value={schedForm.title} onChange={e => setSchedForm({ ...schedForm, title: e.target.value })} placeholder="Alphabet practice" />
          <Select label="Day" value={schedForm.day_of_week} onChange={e => setSchedForm({ ...schedForm, day_of_week: e.target.value })}>
            {DAYS.map(d => <option key={d}>{d}</option>)}
          </Select>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Input label="Start time" type="time" value={schedForm.start_time} onChange={e => setSchedForm({ ...schedForm, start_time: e.target.value })} />
            <Input label="End time"   type="time" value={schedForm.end_time}   onChange={e => setSchedForm({ ...schedForm, end_time: e.target.value })} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Input label="Room"      value={schedForm.room}      onChange={e => setSchedForm({ ...schedForm, room: e.target.value })}      placeholder="Room 101" />
            <Input label="Max slots" type="number" min={1} value={schedForm.max_slots} onChange={e => setSchedForm({ ...schedForm, max_slots: parseInt(e.target.value) })} />
          </div>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <Btn variant="ghost" onClick={() => setShowAddSched(false)}>Cancel</Btn>
            <Btn type="submit" disabled={loading}>{loading ? 'Saving…' : 'Add schedule'}</Btn>
          </div>
        </form>
      </Modal>
    </div>
  );
}

const labelStyle = {
  display: 'block', fontSize: 11, fontWeight: 600,
  color: 'var(--text-muted)', textTransform: 'uppercase',
  letterSpacing: '0.4px', marginBottom: 6,
};

const textareaStyle = {
  width: '100%', padding: '9px 12px', borderRadius: 8,
  border: '1px solid var(--border)', background: '#fff',
  color: 'var(--text)', fontSize: 13, outline: 'none',
  fontFamily: 'inherit', resize: 'none', boxSizing: 'border-box',
};
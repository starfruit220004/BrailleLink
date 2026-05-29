import { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { PageHeader, Card, Modal, Input, Select, Btn, Badge } from '../components/ui';
import { Plus, Trash2, CalendarDays, Clock, Users } from 'lucide-react';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export default function Schedules() {
  const [schedules, setSchedules] = useState([]);
  const [classes, setClasses] = useState([]);
  const [showAddClass, setShowAddClass] = useState(false);
  const [showAddSched, setShowAddSched] = useState(false);
  const [classForm, setClassForm] = useState({ name: '', max_learners: 20, description: '' });
  const [schedForm, setSchedForm] = useState({ class_id: '', title: '', day_of_week: 'Monday', start_time: '08:00', end_time: '09:00', room: '', max_slots: 20 });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const load = () => {
    api.get('/schedules').then(setSchedules).catch(() => {});
    api.get('/schedules/classes').then(setClasses).catch(() => {});
  };

  useEffect(() => { load(); }, []);

  const handleAddClass = async (e) => {
    e.preventDefault(); setError(''); setLoading(true);
    try {
      await api.post('/schedules/classes', classForm);
      setShowAddClass(false); setClassForm({ name: '', max_learners: 20, description: '' }); load();
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  };

  const handleAddSched = async (e) => {
    e.preventDefault(); setError(''); setLoading(true);
    try {
      await api.post('/schedules', schedForm);
      setShowAddSched(false); setSchedForm({ class_id: '', title: '', day_of_week: 'Monday', start_time: '08:00', end_time: '09:00', room: '', max_slots: 20 }); load();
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
    <div className="animate-fade-in">
      <PageHeader title="📅 Schedules"
        subtitle="Manage class timetables and slot availability"
        action={
          <div className="flex gap-2">
            <Btn variant="secondary" onClick={() => setShowAddClass(true)}><Plus size={15} /> New Class</Btn>
            <Btn onClick={() => setShowAddSched(true)}><Plus size={15} /> Add Schedule</Btn>
          </div>
        }
      />

      {/* Classes overview */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-6">
        {classes.map(c => (
          <div key={c.id} className="rounded-2xl p-4 card-hover"
            style={{ background: 'white', border: '1px solid var(--border)' }}>
            <div className="flex items-start justify-between mb-2">
              <div>
                <p className="font-700">{c.name}</p>
                {c.description && <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{c.description}</p>}
              </div>
              <Badge color={parseInt(c.enrolled) >= c.max_learners ? 'red' : 'green'}>
                {parseInt(c.enrolled) >= c.max_learners ? 'Full' : 'Open'}
              </Badge>
            </div>
            <div className="flex items-center gap-3 mt-3">
              <div className="flex-1 h-2 rounded-full bg-slate-100">
                <div className="h-full rounded-full transition-all"
                  style={{
                    width: `${Math.min(100, (parseInt(c.enrolled) / c.max_learners) * 100)}%`,
                    background: parseInt(c.enrolled) >= c.max_learners ? '#f87171' : '#34d399'
                  }} />
              </div>
              <span className="text-xs font-700 shrink-0" style={{ color: 'var(--text-muted)' }}>
                {c.enrolled}/{c.max_learners}
              </span>
            </div>
          </div>
        ))}
        {classes.length === 0 && (
          <div className="col-span-3 text-center py-8 rounded-2xl" style={{ background: 'white', border: '1px solid var(--border)', color: 'var(--text-muted)' }}>
            No classes yet — create your first class!
          </div>
        )}
      </div>

      {/* Weekly view */}
      <h3 className="font-700 mb-3" style={{ fontFamily: 'Fredoka', fontSize: '1.1rem' }}>Weekly Timetable</h3>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {DAYS.map(day => (
          <Card key={day}>
            <div className="flex items-center gap-2 mb-3 pb-2 border-b" style={{ borderColor: 'var(--border)' }}>
              <CalendarDays size={16} style={{ color: 'var(--primary)' }} />
              <h4 className="font-700 text-sm">{day}</h4>
              <span className="ml-auto text-xs" style={{ color: 'var(--text-muted)' }}>{byDay[day].length} sessions</span>
            </div>
            {byDay[day].length === 0 ? (
              <p className="text-xs text-center py-3" style={{ color: 'var(--text-muted)' }}>No sessions</p>
            ) : byDay[day].map(s => (
              <div key={s.id} className="mb-2 p-2.5 rounded-xl"
                style={{ background: s.is_full ? '#fee2e2' : 'var(--primary-light)' }}>
                <div className="flex items-start justify-between">
                  <p className="text-xs font-700">{s.title}</p>
                  <div className="flex gap-1">
                    <Badge color={s.is_full ? 'red' : 'blue'}>{s.is_full ? 'Full' : `${s.available_slots} left`}</Badge>
                    <button onClick={() => deleteSched(s.id)} className="ml-1 text-red-400 hover:text-red-600">
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
                <p className="text-xs mt-1 flex items-center gap-1" style={{ color: 'var(--text-muted)' }}>
                  <Clock size={11} /> {s.start_time?.slice(0,5)} – {s.end_time?.slice(0,5)}
                  {s.room && <span className="ml-2">📍 {s.room}</span>}
                </p>
                <p className="text-xs mt-0.5 flex items-center gap-1" style={{ color: 'var(--text-muted)' }}>
                  <Users size={11} /> {s.class_name} • {s.enrolled_count}/{s.max_slots}
                </p>
              </div>
            ))}
          </Card>
        ))}
      </div>

      {/* Add Class Modal */}
      <Modal open={showAddClass} onClose={() => { setShowAddClass(false); setError(''); }} title="Create New Class">
        {error && <div className="mb-3 px-3 py-2 rounded-lg text-sm" style={{ background: '#fee2e2', color: '#b91c1c' }}>{error}</div>}
        <form onSubmit={handleAddClass}>
          <Input label="Class Name" required value={classForm.name} onChange={e => setClassForm({ ...classForm, name: e.target.value })} placeholder="Braille Beginners A" />
          <Input label="Max Learners" type="number" min={1} max={50} value={classForm.max_learners} onChange={e => setClassForm({ ...classForm, max_learners: parseInt(e.target.value) })} />
          <div className="mb-4">
            <label className="block text-xs font-700 mb-1.5 uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>Description</label>
            <textarea value={classForm.description} onChange={e => setClassForm({ ...classForm, description: e.target.value })}
              rows={2} className="w-full px-3.5 py-2.5 rounded-xl text-sm outline-none"
              style={{ border: '1.5px solid var(--border)', background: 'var(--bg)', fontFamily: 'Nunito', resize: 'none' }} />
          </div>
          <div className="flex gap-2 justify-end">
            <Btn variant="ghost" onClick={() => setShowAddClass(false)}>Cancel</Btn>
            <Btn type="submit" disabled={loading}>{loading ? 'Creating...' : 'Create Class'}</Btn>
          </div>
        </form>
      </Modal>

      {/* Add Schedule Modal */}
      <Modal open={showAddSched} onClose={() => { setShowAddSched(false); setError(''); }} title="Add Schedule">
        {error && <div className="mb-3 px-3 py-2 rounded-lg text-sm" style={{ background: '#fee2e2', color: '#b91c1c' }}>{error}</div>}
        <form onSubmit={handleAddSched}>
          <Select label="Class" required value={schedForm.class_id} onChange={e => setSchedForm({ ...schedForm, class_id: e.target.value })}>
            <option value="">-- Select class --</option>
            {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </Select>
          <Input label="Session Title" required value={schedForm.title} onChange={e => setSchedForm({ ...schedForm, title: e.target.value })} placeholder="Alphabet Practice" />
          <Select label="Day" value={schedForm.day_of_week} onChange={e => setSchedForm({ ...schedForm, day_of_week: e.target.value })}>
            {DAYS.map(d => <option key={d}>{d}</option>)}
          </Select>
          <div className="grid grid-cols-2 gap-3">
            <Input label="Start Time" type="time" value={schedForm.start_time} onChange={e => setSchedForm({ ...schedForm, start_time: e.target.value })} />
            <Input label="End Time" type="time" value={schedForm.end_time} onChange={e => setSchedForm({ ...schedForm, end_time: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input label="Room" value={schedForm.room} onChange={e => setSchedForm({ ...schedForm, room: e.target.value })} placeholder="Room 101" />
            <Input label="Max Slots" type="number" min={1} value={schedForm.max_slots} onChange={e => setSchedForm({ ...schedForm, max_slots: parseInt(e.target.value) })} />
          </div>
          <div className="flex gap-2 justify-end">
            <Btn variant="ghost" onClick={() => setShowAddSched(false)}>Cancel</Btn>
            <Btn type="submit" disabled={loading}>{loading ? 'Saving...' : 'Add Schedule'}</Btn>
          </div>
        </form>
      </Modal>
    </div>
  );
}
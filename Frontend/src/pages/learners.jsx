import { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { PageHeader, Card, Modal, Input, Select, Btn, Badge, Avatar } from '../components/ui';
import { UserPlus, Search, Pencil, Trash2, BookOpen } from 'lucide-react';

export default function Learners() {
  const [learners, setLearners] = useState([]);
  const [classes, setClasses] = useState([]);
  const [search, setSearch] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [showEnroll, setShowEnroll] = useState(null);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', password: '', student_id: '', grade_level: '', disability_notes: '' });
  const [enrollClassId, setEnrollClassId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const load = () => {
    api.get('/learners').then(setLearners).catch(() => {});
    api.get('/schedules/classes').then(setClasses).catch(() => {});
  };

  useEffect(() => { load(); }, []);

  const filtered = learners.filter(l =>
    l.name?.toLowerCase().includes(search.toLowerCase()) ||
    l.email?.toLowerCase().includes(search.toLowerCase()) ||
    l.student_id?.toLowerCase().includes(search.toLowerCase())
  );

  const handleSubmit = async (e) => {
    e.preventDefault(); setError(''); setLoading(true);
    try {
      if (editId) {
        await api.put(`/learners/${editId}`, form);
      } else {
        await api.post('/learners', form);
      }
      setShowAdd(false); setEditId(null);
      setForm({ name: '', email: '', password: '', student_id: '', grade_level: '', disability_notes: '' });
      load();
    } catch (err) { setError(err.message || 'Failed'); }
    finally { setLoading(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Remove this learner?')) return;
    await api.del(`/learners/${id}`).catch(() => {});
    load();
  };

  const handleEnroll = async () => {
    if (!enrollClassId) return;
    await api.post(`/learners/${showEnroll}/enroll`, { class_id: enrollClassId }).catch(err => alert(err.message));
    setShowEnroll(null); setEnrollClassId('');
  };

  const openEdit = (l) => {
    setEditId(l.id);
    setForm({ name: l.name, email: l.email, password: '(unchanged)', student_id: l.student_id || '', grade_level: l.grade_level || '', disability_notes: l.disability_notes || '' });
    setShowAdd(true);
  };

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="👥 Learners"
        subtitle="Manage visually impaired students enrolled in your program"
        action={
          <Btn onClick={() => { setShowAdd(true); setEditId(null); setForm({ name: '', email: '', password: '', student_id: '', grade_level: '', disability_notes: '' }); }}>
            <UserPlus size={16} /> Add Learner
          </Btn>
        }
      />

      {/* Search */}
      <div className="relative mb-5">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
        <input
          value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search by name, email or student ID..."
          className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm outline-none"
          style={{ border: '1.5px solid var(--border)', background: 'white', fontFamily: 'Nunito' }}
        />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 mb-5">
        {[
          { label: 'Total', value: learners.length, color: '#e0f2fe' },
          { label: 'Active', value: learners.filter(l => l.is_active).length, color: '#dcfce7' },
          { label: 'Inactive', value: learners.filter(l => !l.is_active).length, color: '#fee2e2' },
        ].map(s => (
          <div key={s.label} className="rounded-xl px-4 py-3 text-center" style={{ background: s.color }}>
            <p className="text-xl font-800" style={{ fontFamily: 'Fredoka' }}>{s.value}</p>
            <p className="text-xs font-600" style={{ color: 'var(--text-muted)' }}>{s.label}</p>
          </div>
        ))}
      </div>

      {/* Table */}
      <Card className="overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ background: 'var(--bg)' }}>
                {['Learner', 'Student ID', 'Grade', 'Avg Score', 'Sessions', 'Status', 'Actions'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-700 uppercase tracking-wide"
                    style={{ color: 'var(--text-muted)', borderBottom: '1px solid var(--border)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-10" style={{ color: 'var(--text-muted)' }}>
                  <div className="text-3xl mb-2">⠿</div>No learners found
                </td></tr>
              ) : filtered.map(l => (
                <tr key={l.id} className="hover:bg-sky-50 transition-colors border-b" style={{ borderColor: 'var(--border)' }}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <Avatar name={l.name} color={l.avatar_color} size={34} />
                      <div>
                        <p className="font-700">{l.name}</p>
                        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{l.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs font-600">{l.student_id || '—'}</td>
                  <td className="px-4 py-3 text-xs">{l.grade_level || '—'}</td>
                  <td className="px-4 py-3">
                    {l.avg_score != null ? (
                      <span className="px-2 py-0.5 rounded-full text-xs font-700"
                        style={{
                          background: l.avg_score >= 80 ? '#dcfce7' : l.avg_score >= 60 ? '#fef9c3' : '#fee2e2',
                          color: l.avg_score >= 80 ? '#15803d' : l.avg_score >= 60 ? '#854d0e' : '#b91c1c'
                        }}>
                        {Math.round(l.avg_score)}%
                      </span>
                    ) : <span style={{ color: 'var(--text-muted)' }}>—</span>}
                  </td>
                  <td className="px-4 py-3 text-xs">{l.total_sessions || 0}</td>
                  <td className="px-4 py-3">
                    <Badge color={l.is_active ? 'green' : 'gray'}>{l.is_active ? 'Active' : 'Inactive'}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      <button onClick={() => setShowEnroll(l.id)} className="p-1.5 rounded-lg hover:bg-sky-100 transition-colors"
                        style={{ color: 'var(--primary)' }} title="Enroll in class"><BookOpen size={15} /></button>
                      <button onClick={() => openEdit(l)} className="p-1.5 rounded-lg hover:bg-sky-100 transition-colors"
                        style={{ color: 'var(--text-muted)' }} title="Edit"><Pencil size={15} /></button>
                      <button onClick={() => handleDelete(l.id)} className="p-1.5 rounded-lg hover:bg-red-50 transition-colors"
                        style={{ color: '#ef4444' }} title="Delete"><Trash2 size={15} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Add/Edit Modal */}
      <Modal open={showAdd} onClose={() => { setShowAdd(false); setEditId(null); setError(''); }}
        title={editId ? 'Edit Learner' : 'Add New Learner'}>
        {error && <div className="mb-3 px-3 py-2 rounded-lg text-sm" style={{ background: '#fee2e2', color: '#b91c1c' }}>{error}</div>}
        <form onSubmit={handleSubmit}>
          <Input label="Full Name" required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Juan dela Cruz" />
          <Input label="Email" type="email" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="juan@school.edu" />
          {!editId && <Input label="Password" type="password" required value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder="Min. 8 characters" />}
          <div className="grid grid-cols-2 gap-3">
            <Input label="Student ID" value={form.student_id} onChange={e => setForm({ ...form, student_id: e.target.value })} placeholder="2024-0001" />
            <Input label="Grade Level" value={form.grade_level} onChange={e => setForm({ ...form, grade_level: e.target.value })} placeholder="Grade 7" />
          </div>
          <div className="mb-4">
            <label className="block text-xs font-700 mb-1.5 uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>Disability Notes</label>
            <textarea value={form.disability_notes} onChange={e => setForm({ ...form, disability_notes: e.target.value })}
              rows={2} placeholder="Any relevant notes..." className="w-full px-3.5 py-2.5 rounded-xl text-sm outline-none"
              style={{ border: '1.5px solid var(--border)', background: 'var(--bg)', fontFamily: 'Nunito', resize: 'none' }} />
          </div>
          <div className="flex gap-2 justify-end">
            <Btn variant="ghost" onClick={() => setShowAdd(false)}>Cancel</Btn>
            <Btn type="submit" disabled={loading}>{loading ? 'Saving...' : editId ? 'Update' : 'Add Learner'}</Btn>
          </div>
        </form>
      </Modal>

      {/* Enroll Modal */}
      <Modal open={!!showEnroll} onClose={() => setShowEnroll(null)} title="Enroll in Class">
        <Select label="Select Class" value={enrollClassId} onChange={e => setEnrollClassId(e.target.value)}>
          <option value="">-- Choose a class --</option>
          {classes.map(c => (
            <option key={c.id} value={c.id}>
              {c.name} ({c.enrolled}/{c.max_learners} enrolled)
            </option>
          ))}
        </Select>
        <div className="flex gap-2 justify-end mt-2">
          <Btn variant="ghost" onClick={() => setShowEnroll(null)}>Cancel</Btn>
          <Btn onClick={handleEnroll} disabled={!enrollClassId}>Enroll</Btn>
        </div>
      </Modal>
    </div>
  );
}


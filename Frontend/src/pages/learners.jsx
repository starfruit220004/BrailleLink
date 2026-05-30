import { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { PageHeader, Card, Modal, Input, Select, Btn, Badge, Avatar } from '../components/ui';
import { UserPlus, Search, Pencil, Trash2, BookOpen } from 'lucide-react';

const EMPTY_FORM = { name: '', email: '', password: '', student_id: '', grade_level: '', disability_notes: '' };

export default function Learners() {
  const [learners, setLearners]     = useState([]);
  const [classes, setClasses]       = useState([]);
  const [search, setSearch]         = useState('');
  const [showAdd, setShowAdd]       = useState(false);
  const [showEnroll, setShowEnroll] = useState(null);
  const [editId, setEditId]         = useState(null);
  const [form, setForm]             = useState(EMPTY_FORM);
  const [enrollClassId, setEnrollClassId] = useState('');
  const [loading, setLoading]       = useState(false);
  const [error, setError]           = useState('');

  const load = () => {
    api.get('/learners').then(setLearners).catch(() => {});
    api.get('/schedules/classes').then(setClasses).catch(() => {});
  };
  useEffect(() => { load(); }, []);

  const filtered = learners.filter(l =>
    [l.name, l.email, l.student_id].some(v => v?.toLowerCase().includes(search.toLowerCase()))
  );

  const handleSubmit = async (e) => {
    e.preventDefault(); setError(''); setLoading(true);
    try {
      if (editId) await api.put(`/learners/${editId}`, form);
      else        await api.post('/learners', form);
      setShowAdd(false); setEditId(null); setForm(EMPTY_FORM); load();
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
    <div>
      <PageHeader
        title="Learners"
        subtitle="Manage visually impaired students enrolled in your program"
        action={
          <Btn onClick={() => { setShowAdd(true); setEditId(null); setForm(EMPTY_FORM); }}>
            <UserPlus size={14} /> Add learner
          </Btn>
        }
      />

      {/* Summary pills */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 24 }}>
        {[
          { label: 'Total',    count: learners.length,                        bg: 'var(--primary-light)', text: 'var(--primary-dark)' },
          { label: 'Active',   count: learners.filter(l => l.is_active).length,  bg: '#dcfce7', text: '#15803d' },
          { label: 'Inactive', count: learners.filter(l => !l.is_active).length, bg: '#fee2e2', text: '#b91c1c' },
        ].map(s => (
          <div key={s.label} style={{ padding: '8px 16px', borderRadius: 20, background: s.bg, border: '1px solid rgba(0,0,0,0.02)' }}>
            <span style={{ fontSize: 13, fontWeight: 700, color: s.text }}>{s.count} {s.label}</span>
          </div>
        ))}
      </div>

      {/* Search */}
      <div style={{ position: 'relative', marginBottom: 20 }}>
        <Search size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
        <input
          value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search by name, email or student ID…"
          style={{
            width: '100%', padding: '12px 14px 12px 42px',
            borderRadius: 12, border: '1px solid var(--border)',
            background: 'var(--bg-card)', color: 'var(--text)',
            fontSize: 14, outline: 'none', fontFamily: 'inherit',
            boxSizing: 'border-box',
            transition: 'all 0.15s',
          }}
          onFocus={e => {
            e.target.style.borderColor = 'var(--primary)';
            e.target.style.boxShadow = '0 0 0 3px var(--primary-light)';
          }}
          onBlur={e => {
            e.target.style.borderColor = 'var(--border)';
            e.target.style.boxShadow = 'none';
          }}
        />
      </div>

      {/* Table */}
      <Card style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
            <thead>
              <tr style={{ background: 'var(--bg-app)' }}>
                {['Learner', 'Student ID', 'Grade', 'Avg score', 'Sessions', 'Status', 'Actions'].map(h => (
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
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)' }}>
                    <p style={{ fontSize: 28, opacity: 0.25, marginBottom: 8 }}>⠿</p>
                    <p style={{ fontSize: 13 }}>No learners found</p>
                  </td>
                </tr>
              ) : filtered.map((l, idx) => (
                <tr key={l.id} style={{ borderBottom: idx < filtered.length - 1 ? '1px solid var(--border)' : 'none' }}>
                  <td style={{ padding: '12px 16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <Avatar name={l.name} color={l.avatar_color} size={30} />
                      <div>
                        <p style={{ fontWeight: 600, color: 'var(--text)' }}>{l.name}</p>
                        <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>{l.email}</p>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '12px 16px', fontSize: 12, color: 'var(--text-muted)' }}>{l.student_id || '—'}</td>
                  <td style={{ padding: '12px 16px', fontSize: 12, color: 'var(--text-muted)' }}>{l.grade_level || '—'}</td>
                  <td style={{ padding: '12px 16px' }}>
                    {l.avg_score != null ? (
                      <Badge color={l.avg_score >= 80 ? 'green' : l.avg_score >= 60 ? 'yellow' : 'red'}>
                        {Math.round(l.avg_score)}%
                      </Badge>
                    ) : <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>—</span>}
                  </td>
                  <td style={{ padding: '12px 16px', fontSize: 12, color: 'var(--text-muted)' }}>{l.total_sessions || 0}</td>
                  <td style={{ padding: '12px 16px' }}>
                    <Badge color={l.is_active ? 'green' : 'gray'}>{l.is_active ? 'Active' : 'Inactive'}</Badge>
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <div style={{ display: 'flex', gap: 4 }}>
                      {[
                        { icon: <BookOpen size={14} />, action: () => setShowEnroll(l.id), title: 'Enroll', hoverBg: '#e0f2fe', color: 'var(--primary)' },
                        { icon: <Pencil   size={14} />, action: () => openEdit(l),         title: 'Edit',   hoverBg: 'var(--bg)', color: 'var(--text-muted)' },
                        { icon: <Trash2   size={14} />, action: () => handleDelete(l.id),  title: 'Delete', hoverBg: '#fee2e2',   color: '#ef4444' },
                      ].map(({ icon, action, title, hoverBg, color }) => (
                        <button key={title} onClick={action} title={title}
                          style={{
                            width: 28, height: 28, borderRadius: 6, border: 'none',
                            background: 'transparent', cursor: 'pointer', color,
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            transition: 'background 0.15s',
                          }}
                          onMouseEnter={e => e.currentTarget.style.background = hoverBg}
                          onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                        >{icon}</button>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Add / Edit Modal */}
      <Modal open={showAdd} onClose={() => { setShowAdd(false); setEditId(null); setError(''); }}
        title={editId ? 'Edit learner' : 'Add new learner'}>
        {error && (
          <div style={{ marginBottom: 12, padding: '9px 12px', borderRadius: 8, background: '#fee2e2', color: '#b91c1c', fontSize: 13 }}>
            {error}
          </div>
        )}
        <form onSubmit={handleSubmit}>
          <Input label="Full name" required value={form.name}        onChange={e => setForm({ ...form, name: e.target.value })}        placeholder="Juan dela Cruz" />
          <Input label="Email"     type="email" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="juan@school.edu" />
          {!editId && <Input label="Password" type="password" required value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder="Min. 8 characters" />}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Input label="Student ID"   value={form.student_id}  onChange={e => setForm({ ...form, student_id: e.target.value })}  placeholder="2024-0001" />
            <Input label="Grade level"  value={form.grade_level} onChange={e => setForm({ ...form, grade_level: e.target.value })} placeholder="Grade 7" />
          </div>
          <div style={{ marginBottom: 16 }}>
            <label style={labelStyle}>Disability notes</label>
            <textarea
              value={form.disability_notes} onChange={e => setForm({ ...form, disability_notes: e.target.value })}
              rows={2} placeholder="Any relevant notes…"
              style={{
                width: '100%', padding: '9px 12px', borderRadius: 8,
                border: '1px solid var(--border)', background: '#fff',
                color: 'var(--text)', fontSize: 13, outline: 'none',
                fontFamily: 'inherit', resize: 'none', boxSizing: 'border-box',
              }}
            />
          </div>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <Btn variant="ghost" onClick={() => setShowAdd(false)}>Cancel</Btn>
            <Btn type="submit" disabled={loading}>{loading ? 'Saving…' : editId ? 'Update' : 'Add learner'}</Btn>
          </div>
        </form>
      </Modal>

      {/* Enroll Modal */}
      <Modal open={!!showEnroll} onClose={() => setShowEnroll(null)} title="Enroll in class">
        <Select label="Select class" value={enrollClassId} onChange={e => setEnrollClassId(e.target.value)}>
          <option value="">— Choose a class —</option>
          {classes.map(c => (
            <option key={c.id} value={c.id}>{c.name} ({c.enrolled}/{c.max_learners} enrolled)</option>
          ))}
        </Select>
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 8 }}>
          <Btn variant="ghost" onClick={() => setShowEnroll(null)}>Cancel</Btn>
          <Btn onClick={handleEnroll} disabled={!enrollClassId}>Enroll</Btn>
        </div>
      </Modal>
    </div>
  );
}

const labelStyle = {
  display: 'block', fontSize: 11, fontWeight: 600,
  color: 'var(--text-muted)', textTransform: 'uppercase',
  letterSpacing: '0.4px', marginBottom: 6,
};
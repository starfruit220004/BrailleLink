import { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { PageHeader, Card, Badge } from '../components/ui';

const CATEGORY_META = {
  letters:            { label: 'Alphabet letters',    accent: '#0369a1', bg: '#e0f2fe' },
  numbers:            { label: 'Numbers 0–9',         accent: '#15803d', bg: '#dcfce7' },
  special_characters: { label: 'Special characters',  accent: '#854d0e', bg: '#fef9c3' },
};

export default function Lessons() {
  const [lessons, setLessons] = useState([]);
  const [active, setActive]   = useState(null);
  const [detail, setDetail]   = useState(null);

  useEffect(() => {
    api.get('/lessons').then(l => {
      setLessons(l);
      if (l.length) { setActive(l[0].id); setDetail(l[0]); }
    }).catch(() => {});
  }, []);

  const select = async (lesson) => {
    setActive(lesson.id); setDetail(lesson);
    if (!lesson.content) {
      const d = await api.get(`/lessons/${lesson.id}`).catch(() => null);
      if (d) setDetail(d);
    }
  };

  const items = detail?.content || [];
  const meta  = CATEGORY_META[detail?.category] || { label: 'Lesson', accent: '#475569', bg: '#f1f5f9' };

  return (
    <div>
      <PageHeader title="Lessons" subtitle="Pre-loaded braille lessons synced to IoT devices" />

      <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', gap: 16 }}>

        {/* Lesson list */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {lessons.map(l => {
            const m = CATEGORY_META[l.category] || {};
            const isActive = active === l.id;
            return (
              <button key={l.id} onClick={() => select(l)}
                style={{
                  textAlign: 'left', padding: '16px', borderRadius: 12, cursor: 'pointer',
                  border: `2px solid ${isActive ? m.accent || 'var(--primary)' : 'var(--border)'}`,
                  background: isActive ? m.bg || 'var(--primary-light)' : 'var(--bg-card)',
                  transition: 'all 0.2s',
                  boxShadow: isActive ? '0 4px 12px rgba(0,0,0,0.05)' : 'none',
                }}
              >
                <p style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)', marginBottom: 4 }}>{l.title}</p>
                <p style={{ fontSize: 12, color: 'var(--text-muted)', textTransform: 'capitalize', marginBottom: 10 }}>
                  {l.difficulty}
                </p>
                <div style={{ display: 'flex', gap: 10, fontSize: 12, color: 'var(--text-muted)', fontWeight: 500 }}>
                  <span>{l.learner_count || 0} learners</span>
                  <span>·</span>
                  <span>{l.avg_score ? `${Math.round(l.avg_score)}% avg` : 'No data'}</span>
                </div>
              </button>
            );
          })}

          {lessons.length === 0 && (
            <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)' }}>
              <p style={{ fontSize: 32, opacity: 0.2, marginBottom: 12 }}>⠿</p>
              <p style={{ fontSize: 14 }}>No lessons available</p>
            </div>
          )}
        </div>

        {/* Detail panel */}
        {detail ? (
          <Card style={{ padding: '24px' }}>
            {/* Header */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: 16,
              paddingBottom: 20, marginBottom: 20,
              borderBottom: '1px solid var(--border)',
            }}>
              <div style={{
                width: 48, height: 48, borderRadius: 12,
                background: meta.bg,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 24, flexShrink: 0,
              }}>
                {detail.category === 'letters' ? '🔤' : detail.category === 'numbers' ? '🔢' : '✨'}
              </div>
              <div>
                <p style={{ fontSize: 18, fontWeight: 700, color: 'var(--text)', marginBottom: 6 }}>{detail.title}</p>
                <div style={{ display: 'flex', gap: 8 }}>
                  <Badge color="blue">{detail.category?.replace('_', ' ')}</Badge>
                  <Badge color="gray">{detail.difficulty}</Badge>
                  <Badge color="green">{items.length} items</Badge>
                </div>
              </div>
            </div>

            <p style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 16 }}>
              Braille characters — as loaded on IoT device
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(64px, 1fr))', gap: 10 }}>
              {items.map((item, i) => (
                <div key={i} style={{
                  padding: '12px 8px', borderRadius: 10, textAlign: 'center',
                  background: meta.bg,
                  border: `1px solid ${meta.accent}22`,
                  cursor: 'default',
                  transition: 'transform 0.15s',
                }}
                onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.05)'}
                onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
                >
                  <div style={{ fontSize: 24, lineHeight: 1, marginBottom: 6 }}>{item.braille}</div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: meta.accent }}>{item.char}</div>
                </div>
              ))}
            </div>

            <div style={{
              marginTop: 24, padding: '14px 18px', borderRadius: 12,
              background: 'var(--bg-app)',
              border: '1px solid var(--border)',
            }}>
              <p style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.6 }}>
                These characters are pre-loaded on the IoT braille device. Learners interact physically using the braille keys, and each correct input is automatically recorded and synced to this dashboard.
              </p>
            </div>
          </Card>
        ) : (
          <Card style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 200 }}>
            <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
              <p style={{ fontSize: 28, opacity: 0.25, marginBottom: 8 }}>⠿</p>
              <p style={{ fontSize: 13 }}>Select a lesson to preview</p>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
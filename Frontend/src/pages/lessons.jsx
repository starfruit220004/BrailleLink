import { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { PageHeader, Card, Badge } from '../components/ui';

const CATEGORY_META = {
  letters: { icon: '🔤', color: '#e0f2fe', accent: '#0369a1', label: 'Alphabet Letters' },
  numbers: { icon: '🔢', color: '#f0fdf4', accent: '#15803d', label: 'Numbers 0-9' },
  special_characters: { icon: '✨', color: '#fef9c3', accent: '#854d0e', label: 'Special Characters' },
};

export default function Lessons() {
  const [lessons, setLessons] = useState([]);
  const [active, setActive] = useState(null);
  const [detail, setDetail] = useState(null);

  useEffect(() => {
    api.get('/lessons').then(l => { setLessons(l); if (l.length) { setActive(l[0].id); setDetail(l[0]); } }).catch(() => {});
  }, []);

  const select = async (lesson) => {
    setActive(lesson.id); setDetail(lesson);
    if (!lesson.content) {
      const d = await api.get(`/lessons/${lesson.id}`).catch(() => null);
      if (d) setDetail(d);
    }
  };

  const items = detail?.content || [];
  const meta = CATEGORY_META[detail?.category] || { icon: '📖', color: '#f1f5f9', accent: '#475569', label: 'Lesson' };

  return (
    <div className="animate-fade-in">
      <PageHeader title="📖 Lessons" subtitle="Pre-loaded braille lessons synced to IoT devices" />

      <div className="grid lg:grid-cols-3 gap-5">
        {/* Lesson list */}
        <div className="flex flex-col gap-3">
          {lessons.map(l => {
            const m = CATEGORY_META[l.category] || {};
            return (
              <button key={l.id} onClick={() => select(l)}
                className="text-left p-4 rounded-2xl transition-all cursor-pointer"
                style={{
                  background: active === l.id ? m.color || '#e0f2fe' : 'white',
                  border: `2px solid ${active === l.id ? m.accent || '#0ea5e9' : 'var(--border)'}`,
                  boxShadow: active === l.id ? `0 4px 16px ${m.accent}22` : 'none'
                }}>
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-2xl">{m.icon || '📖'}</span>
                  <div>
                    <p className="font-700 text-sm">{l.title}</p>
                    <p className="text-xs capitalize" style={{ color: 'var(--text-muted)' }}>{l.difficulty}</p>
                  </div>
                </div>
                <div className="flex gap-2 text-xs" style={{ color: 'var(--text-muted)' }}>
                  <span>👥 {l.learner_count || 0} learners</span>
                  <span>•</span>
                  <span>⭐ {l.avg_score ? `${Math.round(l.avg_score)}% avg` : 'No data'}</span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Lesson detail */}
        <div className="lg:col-span-2">
          {detail ? (
            <Card>
              <div className="flex items-center gap-3 mb-5 pb-4 border-b" style={{ borderColor: 'var(--border)' }}>
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl"
                  style={{ background: meta.color }}>
                  {meta.icon}
                </div>
                <div>
                  <h3 className="font-700 text-lg" style={{ fontFamily: 'Fredoka' }}>{detail.title}</h3>
                  <div className="flex gap-2 mt-0.5">
                    <Badge color="blue">{detail.category?.replace('_', ' ')}</Badge>
                    <Badge color="gray">{detail.difficulty}</Badge>
                    <Badge color="green">{items.length} items</Badge>
                  </div>
                </div>
              </div>

              <p className="text-xs font-700 uppercase tracking-wide mb-3" style={{ color: 'var(--text-muted)' }}>
                Braille Characters — as loaded on IoT device
              </p>

              <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-8 gap-2">
                {items.map((item, i) => (
                  <div key={i} className="rounded-xl p-2 text-center card-hover cursor-default"
                    style={{ background: meta.color, border: `1.5px solid ${meta.accent}22` }}>
                    <div className="text-2xl mb-1" style={{ lineHeight: 1 }}>{item.braille}</div>
                    <div className="text-xs font-800" style={{ color: meta.accent }}>{item.char}</div>
                  </div>
                ))}
              </div>

              <div className="mt-5 p-3 rounded-xl" style={{ background: 'var(--bg)' }}>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  💡 These characters are pre-loaded on the IoT braille device. Learners interact physically using the braille keys, and each correct input is automatically recorded and synced to this dashboard.
                </p>
              </div>
            </Card>
          ) : (
            <Card className="flex items-center justify-center h-48">
              <div className="text-center" style={{ color: 'var(--text-muted)' }}>
                <div className="text-4xl mb-2">⠿</div>
                <p>Select a lesson to preview</p>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
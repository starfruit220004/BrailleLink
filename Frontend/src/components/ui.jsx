export function Card({ children, className = '', style = {} }) {
  return (
    <div
      className={`rounded-2xl p-5 ${className}`}
      style={{ background: 'white', border: '1px solid var(--border)', ...style }}
    >
      {children}
    </div>
  );
}

export function StatCard({ icon, label, value, sub, color = '#38bdf8', trend }) {
  return (
    <div className="card-hover rounded-2xl p-5 flex items-center gap-4"
      style={{ background: 'white', border: '1px solid var(--border)' }}>
      <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl shrink-0"
        style={{ background: `${color}18` }}>
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-xs font-600 uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>{label}</p>
        <p className="text-2xl font-800" style={{ color: 'var(--text)', fontFamily: 'Fredoka' }}>{value}</p>
        {sub && <p className="text-xs mt-0.5" style={{ color: trend === 'up' ? '#10b981' : trend === 'down' ? '#ef4444' : 'var(--text-muted)' }}>{sub}</p>}
      </div>
    </div>
  );
}

export function Badge({ children, color = 'blue' }) {
  const colors = {
    blue: { bg: '#e0f2fe', text: '#0369a1' },
    green: { bg: '#dcfce7', text: '#15803d' },
    red: { bg: '#fee2e2', text: '#b91c1c' },
    yellow: { bg: '#fef9c3', text: '#854d0e' },
    purple: { bg: '#f3e8ff', text: '#7e22ce' },
    gray: { bg: '#f1f5f9', text: '#475569' },
  };
  const c = colors[color] || colors.blue;
  return (
    <span className="px-2 py-0.5 rounded-full text-xs font-700"
      style={{ background: c.bg, color: c.text }}>
      {children}
    </span>
  );
}

export function PageHeader({ title, subtitle, action }) {
  return (
    <div className="flex items-start justify-between mb-6">
      <div>
        <h2 className="text-2xl font-700" style={{ fontFamily: 'Fredoka', color: 'var(--text)' }}>{title}</h2>
        {subtitle && <p className="text-sm mt-0.5" style={{ color: 'var(--text-muted)' }}>{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function Modal({ open, onClose, title, children }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(4px)' }}>
      <div className="w-full max-w-md rounded-2xl animate-fade-in"
        style={{ background: 'white', boxShadow: '0 24px 60px rgba(0,0,0,0.18)' }}>
        <div className="flex items-center justify-between px-6 py-4 border-b" style={{ borderColor: 'var(--border)' }}>
          <h3 style={{ fontFamily: 'Fredoka', fontSize: '1.2rem', color: 'var(--text)' }}>{title}</h3>
          <button onClick={onClose} className="w-8 h-8 rounded-xl flex items-center justify-center text-lg"
            style={{ background: 'var(--bg)', color: 'var(--text-muted)' }}>×</button>
        </div>
        <div className="px-6 py-5">{children}</div>
      </div>
    </div>
  );
}

export function Input({ label, ...props }) {
  return (
    <div className="mb-4">
      {label && <label className="block text-xs font-700 mb-1.5 uppercase tracking-wide"
        style={{ color: 'var(--text-muted)' }}>{label}</label>}
      <input
        {...props}
        className="w-full px-3.5 py-2.5 rounded-xl text-sm outline-none transition-all"
        style={{
          border: '1.5px solid var(--border)',
          background: 'var(--bg)',
          color: 'var(--text)',
          fontFamily: 'Nunito',
        }}
        onFocus={e => e.target.style.borderColor = '#38bdf8'}
        onBlur={e => e.target.style.borderColor = 'var(--border)'}
      />
    </div>
  );
}

export function Select({ label, children, ...props }) {
  return (
    <div className="mb-4">
      {label && <label className="block text-xs font-700 mb-1.5 uppercase tracking-wide"
        style={{ color: 'var(--text-muted)' }}>{label}</label>}
      <select
        {...props}
        className="w-full px-3.5 py-2.5 rounded-xl text-sm outline-none"
        style={{
          border: '1.5px solid var(--border)',
          background: 'var(--bg)',
          color: 'var(--text)',
          fontFamily: 'Nunito',
        }}
      >{children}</select>
    </div>
  );
}

export function Btn({ children, onClick, variant = 'primary', type = 'button', disabled, className = '' }) {
  const styles = {
    primary: { background: 'linear-gradient(135deg, #0ea5e9, #38bdf8)', color: 'white' },
    secondary: { background: 'var(--primary-light)', color: 'var(--accent)' },
    danger: { background: '#fee2e2', color: '#b91c1c' },
    ghost: { background: 'transparent', color: 'var(--text-muted)', border: '1.5px solid var(--border)' },
  };
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`px-4 py-2.5 rounded-xl text-sm font-700 flex items-center gap-2 transition-all cursor-pointer ${className}`}
      style={{ ...styles[variant], opacity: disabled ? 0.6 : 1 }}
    >{children}</button>
  );
}

export function Avatar({ name = '', color = '#38bdf8', size = 36 }) {
  return (
    <div className="rounded-full flex items-center justify-center font-800 text-white shrink-0"
      style={{ width: size, height: size, background: color, fontSize: size * 0.38, fontFamily: 'Fredoka' }}>
      {name.slice(0, 2).toUpperCase()}
    </div>
  );
}

export function ScoreBadge({ score }) {
  const pct = Math.round(score);
  const color = pct >= 80 ? 'green' : pct >= 60 ? 'yellow' : 'red';
  return <Badge color={color}>{pct}%</Badge>;
}
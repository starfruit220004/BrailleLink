/* ─────────────────────────────────────────────
   BrailleLink shared UI components
   Design: minimal, clean — white cards, sky-blue accent
───────────────────────────────────────────── */

export function Card({ children, className = '', style = {} }) {
  return (
    <div
      className={className}
      style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderRadius: 12,
        padding: '20px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
        ...style,
      }}
    >
      {children}
    </div>
  );
}

export function StatCard({ icon, label, value, sub, trend }) {
  const trendColor =
    trend === 'up' ? 'var(--success)' :
    trend === 'down' ? 'var(--danger)' :
    'var(--text-muted)';

  return (
    <Card style={{ padding: '20px' }}>
      <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 12 }}>
        {label}
      </p>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
        <p style={{ fontSize: 28, fontWeight: 700, color: 'var(--text)', letterSpacing: '-0.02em', lineHeight: 1 }}>
          {value}
        </p>
        {sub && (
          <p style={{ fontSize: 12, color: trendColor, fontWeight: 500 }}>
            {sub}
          </p>
        )}
      </div>
    </Card>
  );
}

export function Badge({ children, color = 'blue' }) {
  const map = {
    blue:   { bg: 'var(--primary-light)', text: 'var(--primary-dark)' },
    green:  { bg: '#dcfce7', text: '#15803d' },
    red:    { bg: '#fee2e2', text: '#b91c1c' },
    yellow: { bg: '#fef9c3', text: '#854d0e' },
    purple: { bg: '#f3e8ff', text: '#7e22ce' },
    gray:   { bg: '#f1f5f9', text: '#475569' },
  };
  const c = map[color] || map.blue;
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center',
      padding: '2px 10px', borderRadius: 20,
      fontSize: 12, fontWeight: 600,
      background: c.bg, color: c.text,
    }}>
      {children}
    </span>
  );
}

export function PageHeader({ title, subtitle, action }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 28 }}>
      <div>
        <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text)', letterSpacing: '-0.02em', margin: 0 }}>
          {title}
        </h1>
        {subtitle && (
          <p style={{ fontSize: 14, color: 'var(--text-muted)', marginTop: 4 }}>{subtitle}</p>
        )}
      </div>
      {action}
    </div>
  );
}

export function Modal({ open, onClose, title, children }) {
  if (!open) return null;
  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, zIndex: 100,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: 20,
        background: 'rgba(15,23,42,0.4)',
        backdropFilter: 'blur(8px)',
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          width: '100%', maxWidth: 480,
          background: 'var(--bg-card)',
          borderRadius: 16,
          boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)',
          animation: 'fadeUp 0.2s ease-out',
          overflow: 'hidden',
        }}
      >
        {/* Header */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '20px 24px',
          borderBottom: '1px solid var(--border)',
        }}>
          <h3 style={{ fontSize: 16, fontWeight: 600, color: 'var(--text)', margin: 0 }}>{title}</h3>
          <button
            onClick={onClose}
            style={{
              width: 32, height: 32, borderRadius: 8,
              border: 'none', background: 'var(--bg-app)',
              cursor: 'pointer', fontSize: 20, color: 'var(--text-muted)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              transition: 'all 0.15s',
            }}
            onMouseEnter={e => { e.currentTarget.style.background = 'var(--primary-light)'; e.currentTarget.style.color = 'var(--primary-dark)'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'var(--bg-app)'; e.currentTarget.style.color = 'var(--text-muted)'; }}
          >×</button>
        </div>
        <div style={{ padding: '24px' }}>{children}</div>
      </div>
      <style>{`@keyframes fadeUp { from { opacity:0; transform:translateY(12px); } to { opacity:1; transform:translateY(0); } }`}</style>
    </div>
  );
}

export function Input({ label, ...props }) {
  return (
    <div style={{ marginBottom: 18 }}>
      {label && (
        <label style={{
          display: 'block', fontSize: 12, fontWeight: 600,
          color: 'var(--text-muted)', marginBottom: 8,
        }}>{label}</label>
      )}
      <input
        {...props}
        style={{
          width: '100%', padding: '10px 14px',
          borderRadius: 10, border: '1px solid var(--border)',
          background: 'var(--bg-card)', color: 'var(--text)',
          fontSize: 14, outline: 'none',
          fontFamily: 'inherit',
          transition: 'all 0.15s',
          ...props.style,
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
  );
}

export function Select({ label, children, ...props }) {
  return (
    <div style={{ marginBottom: 18 }}>
      {label && (
        <label style={{
          display: 'block', fontSize: 12, fontWeight: 600,
          color: 'var(--text-muted)', marginBottom: 8,
        }}>{label}</label>
      )}
      <select
        {...props}
        style={{
          width: '100%', padding: '10px 14px',
          borderRadius: 10, border: '1px solid var(--border)',
          background: 'var(--bg-card)', color: 'var(--text)',
          fontSize: 14, outline: 'none',
          fontFamily: 'inherit',
          cursor: 'pointer',
          ...props.style,
        }}
      >
        {children}
      </select>
    </div>
  );
}

export function Btn({ children, onClick, variant = 'primary', type = 'button', disabled, className = '', style = {} }) {
  const base = {
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8,
    padding: '10px 18px', borderRadius: 10, border: 'none',
    fontSize: 14, fontWeight: 600, cursor: disabled ? 'not-allowed' : 'pointer',
    opacity: disabled ? 0.6 : 1,
    transition: 'all 0.2s',
    fontFamily: 'inherit',
  };
  const variants = {
    primary: { background: 'var(--primary)', color: '#fff' },
    secondary: { background: 'var(--primary-light)', color: 'var(--primary-dark)' },
    danger: { background: '#fee2e2', color: '#b91c1c' },
    ghost: { background: 'transparent', color: 'var(--text-muted)', border: '1px solid var(--border)' },
  };
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={className}
      style={{ ...base, ...variants[variant], ...style }}
      onMouseEnter={e => { if(!disabled) e.currentTarget.style.filter = 'brightness(0.95)'; }}
      onMouseLeave={e => { if(!disabled) e.currentTarget.style.filter = 'none'; }}
    >
      {children}
    </button>
  );
}

export function Avatar({ name = '', color = 'var(--primary)', size = 36 }) {
  return (
    <div style={{
      width: size, height: size, borderRadius: '50%',
      background: color || 'var(--primary-light)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: Math.round(size * 0.38), fontWeight: 700, color: '#fff',
      flexShrink: 0,
    }}>
      {name.slice(0, 2).toUpperCase()}
    </div>
  );
}

export function ScoreBadge({ score }) {
  const pct = Math.round(score);
  const color = pct >= 80 ? 'green' : pct >= 60 ? 'yellow' : 'red';
  return <Badge color={color}>{pct}%</Badge>;
}

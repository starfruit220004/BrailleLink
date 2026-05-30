import { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, Users, TrendingUp, BookOpen, BarChart3,
  Calendar, ClipboardList, ChevronLeft, ChevronRight,
  LogOut, Bell, Cpu
} from 'lucide-react';

const navItems = [
  { to: '/',            icon: LayoutDashboard, label: 'Dashboard',   exact: true },
  { to: '/learners',    icon: Users,           label: 'Learners' },
  { to: '/performance', icon: TrendingUp,      label: 'Performance' },
  { to: '/lessons',     icon: BookOpen,        label: 'Lessons' },
  { to: '/analytics',   icon: BarChart3,       label: 'Analytics' },
  { to: '/schedules',   icon: Calendar,        label: 'Schedules' },
  { to: '/attendance',  icon: ClipboardList,   label: 'Attendance' },
];

export default function Layout() {
  const [collapsed, setCollapsed] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-app)' }}>

      {/* ── Sidebar ── */}
      <aside style={{
        width: collapsed ? 64 : 220,
        flexShrink: 0,
        background: 'var(--bg-card)',
        borderRight: '1px solid var(--border)',
        display: 'flex',
        flexDirection: 'column',
        transition: 'width 0.25s ease',
        position: 'relative',
        zIndex: 40,
      }}>

        {/* Logo */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 10,
          padding: '18px',
          borderBottom: '1px solid var(--border)',
          overflow: 'hidden',
        }}>
          <div style={{
            width: 30, height: 30, borderRadius: 8,
            background: 'var(--primary)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexShrink: 0,
          }}>
            <Cpu size={16} color="#fff" />
          </div>
          {!collapsed && (
            <div>
              <p style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)', letterSpacing: '-0.3px', lineHeight: 1.2 }}>BrailleLink</p>
              <p style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 1 }}>Admin Portal</p>
            </div>
          )}
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: '12px 8px', display: 'flex', flexDirection: 'column', gap: 4 }}>
          {navItems.map(({ to, icon: Icon, label, exact }) => (
            <NavLink
              key={to}
              to={to}
              end={exact}
              title={collapsed ? label : undefined}
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center',
                gap: 10,
                padding: collapsed ? '10px 14px' : '10px 12px',
                borderRadius: 8,
                fontSize: 13,
                fontWeight: isActive ? 600 : 500,
                color: isActive ? 'var(--primary-dark)' : 'var(--text-muted)',
                background: isActive ? 'var(--primary-light)' : 'transparent',
                textDecoration: 'none',
                transition: 'all 0.15s',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
              })}
              className="nav-link-hover"
            >
              {({ isActive }) => (
                <>
                  <Icon size={18} style={{ flexShrink: 0, opacity: isActive ? 1 : 0.7 }} />
                  {!collapsed && label}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* User + Logout */}
        <div style={{ borderTop: '1px solid var(--border)', padding: '12px 8px' }}>
          {!collapsed && (
            <div style={{
              display: 'flex', alignItems: 'center', gap: 8,
              padding: '10px 12px', marginBottom: 6, borderRadius: 8,
              background: 'var(--bg-app)',
            }}>
              <div style={{
                width: 32, height: 32, borderRadius: '50%',
                background: 'var(--primary-light)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 12, fontWeight: 700, color: 'var(--primary-dark)', flexShrink: 0,
              }}>
                {user?.name?.[0]?.toUpperCase() || 'A'}
              </div>
              <div style={{ overflow: 'hidden' }}>
                <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {user?.name || 'Admin'}
                </p>
                <p style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'capitalize' }}>
                  {user?.role || 'teacher'}
                </p>
              </div>
            </div>
          )}
          <button
            onClick={handleLogout}
            style={{
              width: '100%', display: 'flex', alignItems: 'center', gap: 10,
              padding: collapsed ? '10px 14px' : '10px 12px',
              borderRadius: 8, border: 'none', background: 'transparent', cursor: 'pointer',
              fontSize: 13, fontWeight: 500, color: 'var(--text-muted)',
              transition: 'all 0.15s',
            }}
            onMouseEnter={e => { e.currentTarget.style.background = 'var(--bg-app)'; e.currentTarget.style.color = 'var(--text)'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-muted)'; }}
          >
            <LogOut size={18} style={{ flexShrink: 0 }} />
            {!collapsed && 'Logout'}
          </button>
        </div>

        {/* Collapse toggle */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          style={{
            position: 'absolute', top: 56, right: -11,
            width: 24, height: 24, borderRadius: '50%',
            background: 'var(--bg-card)', border: '1px solid var(--border)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer', color: 'var(--text-muted)',
            boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
            zIndex: 50,
          }}
        >
          {collapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
        </button>
      </aside>

      {/* ── Main area ── */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>

        {/* Topbar */}
        <header style={{
          height: 60, flexShrink: 0,
          background: 'var(--bg-card)',
          borderBottom: '1px solid var(--border)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '0 24px',
          position: 'sticky', top: 0, zIndex: 30,
        }}>
          <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--text)' }}>
            Welcome back, <span style={{ color: 'var(--primary)' }}>{user?.name || 'Teacher'}</span>
          </p>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              {new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
            </p>
            <div style={{ position: 'relative' }}>
              <button style={{
                width: 36, height: 36, borderRadius: 10,
                border: '1px solid var(--border)', background: 'var(--bg-card)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                cursor: 'pointer', color: 'var(--text-muted)',
                transition: 'all 0.15s',
              }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--primary)'; e.currentTarget.style.color = 'var(--primary)'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-muted)'; }}
              >
                <Bell size={18} />
              </button>
              <span style={{
                position: 'absolute', top: 9, right: 9,
                width: 8, height: 8, borderRadius: '50%', background: 'var(--danger)',
                border: '2px solid var(--bg-card)',
              }} />
            </div>
          </div>
        </header>

        {/* Page content */}
        <main style={{ flex: 1, padding: 32, overflowY: 'auto' }}>
          <Outlet />
        </main>
      </div>

      <style>{`
        .nav-link-hover:hover {
          background: var(--bg-app) !important;
          color: var(--text) !important;
        }
      `}</style>
    </div>
  );
}
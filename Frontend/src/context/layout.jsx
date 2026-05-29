import { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, Users, TrendingUp, BookOpen, BarChart3,
  Calendar, ClipboardList, ChevronLeft, ChevronRight,
  LogOut, Bell, Menu, Cpu, GraduationCap
} from 'lucide-react';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard', exact: true },
  { to: '/learners', icon: Users, label: 'Learners' },
  { to: '/performance', icon: TrendingUp, label: 'Performance' },
  { to: '/lessons', icon: BookOpen, label: 'Lessons' },
  { to: '/analytics', icon: BarChart3, label: 'Analytics' },
  { to: '/schedules', icon: Calendar, label: 'Schedules' },
  { to: '/attendance', icon: ClipboardList, label: 'Attendance' },
];

export default function Layout() {
  const [collapsed, setCollapsed] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <div className="flex min-h-screen" style={{ background: 'var(--bg)' }}>
      {/* Sidebar */}
      <aside
        className="flex flex-col relative transition-all duration-300 ease-in-out shrink-0"
        style={{
          width: collapsed ? '72px' : '240px',
          background: 'linear-gradient(160deg, #0284c7 0%, #0ea5e9 50%, #38bdf8 100%)',
          boxShadow: '4px 0 20px rgba(56,189,248,0.25)',
          zIndex: 40
        }}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-4 py-5 border-b border-white/20">
          <div className="shrink-0 w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ background: 'rgba(255,255,255,0.25)' }}>
            <Cpu size={20} color="white" />
          </div>
          {!collapsed && (
            <div className="overflow-hidden">
              <h1 className="logo-text text-xl font-bold text-white leading-tight">BrailleLink</h1>
              <p className="text-xs text-sky-100 leading-tight">Admin Portal</p>
            </div>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 py-4 px-2 flex flex-col gap-1">
          {navItems.map(({ to, icon: Icon, label, exact }) => (
            <NavLink
              key={to}
              to={to}
              end={exact}
              className={({ isActive }) =>
                `sidebar-item flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer transition-all ` +
                (isActive
                  ? 'bg-white text-sky-600 shadow-sm font-700'
                  : 'text-white hover:bg-white/20')
              }
            >
              {({ isActive }) => (
                <>
                  <Icon size={20} className="shrink-0" color={isActive ? '#0ea5e9' : 'white'} />
                  {!collapsed && (
                    <span className="text-sm font-600 whitespace-nowrap overflow-hidden"
                      style={{ fontWeight: 600 }}>
                      {label}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* User + Logout */}
        <div className="border-t border-white/20 p-3">
          {!collapsed && (
            <div className="flex items-center gap-2 px-2 py-2 mb-2 rounded-xl bg-white/10">
              <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold shrink-0"
                style={{ background: 'white', color: '#0ea5e9' }}>
                {user?.name?.[0]?.toUpperCase() || 'A'}
              </div>
              <div className="overflow-hidden">
                <p className="text-white text-xs font-700 truncate">{user?.name || 'Admin'}</p>
                <p className="text-sky-100 text-xs truncate capitalize">{user?.role || 'teacher'}</p>
              </div>
            </div>
          )}
          <button
            onClick={handleLogout}
            className="sidebar-item w-full flex items-center gap-3 px-3 py-2 rounded-xl text-white hover:bg-white/20 transition-all"
          >
            <LogOut size={18} className="shrink-0" />
            {!collapsed && <span className="text-sm font-600">Logout</span>}
          </button>
        </div>

        {/* Collapse Toggle */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="absolute -right-3 top-16 w-6 h-6 rounded-full flex items-center justify-center shadow-md"
          style={{ background: 'white', border: '2px solid #e0f2fe', color: '#0ea5e9' }}
        >
          {collapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
        </button>
      </aside>

      {/* Main area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="sticky top-0 z-30 flex items-center justify-between px-6 py-3"
          style={{
            background: 'rgba(240,249,255,0.95)',
            backdropFilter: 'blur(10px)',
            borderBottom: '1px solid var(--border)'
          }}>
          <div className="flex items-center gap-3">
            <GraduationCap size={22} style={{ color: 'var(--primary-dark)' }} />
            <div>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Welcome back,</p>
              <p className="font-700 text-sm" style={{ color: 'var(--text)' }}>{user?.name || 'Teacher'}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {/* Braille dots decoration */}
            <div className="hidden sm:flex gap-1 items-center opacity-40">
              {['⠁','⠃','⠉','⠙','⠑'].map((b, i) => (
                <span key={i} className="text-sky-400 text-lg">{b}</span>
              ))}
            </div>
            <button className="w-9 h-9 rounded-xl flex items-center justify-center relative"
              style={{ background: 'var(--primary-light)', color: 'var(--primary-dark)' }}>
              <Bell size={18} />
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-red-400"></span>
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-6 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
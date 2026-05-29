import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../utils/api';
import { Eye, EyeOff, Cpu } from 'lucide-react';

const BRAILLE = ['⠁','⠃','⠉','⠙','⠑','⠋','⠛','⠓','⠊','⠚'];

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const { user, token } = await api.post('/auth/login', form);
      login(user, token);
      navigate('/');
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex" style={{ background: 'var(--bg)' }}>
      {/* Left panel */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 p-12 relative overflow-hidden"
        style={{ background: 'linear-gradient(145deg, #0284c7 0%, #38bdf8 100%)' }}>
        <div className="absolute inset-0 opacity-10">
          {BRAILLE.map((b, i) => (
            <span key={i} className="absolute text-white select-none"
              style={{ fontSize: `${3 + (i % 4)}rem`, left: `${(i * 13) % 80}%`, top: `${(i * 17) % 80}%`, opacity: 0.6 }}>
              {b}
            </span>
          ))}
        </div>
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center bg-white/20">
              <Cpu size={24} color="white" />
            </div>
            <h1 className="text-3xl font-bold text-white logo-text">BrailleLink</h1>
          </div>
          <p className="text-sky-100 text-sm">IoT Learning Platform for Visually Impaired Students</p>
        </div>
        <div className="relative z-10">
          <blockquote className="text-white/90 text-lg italic leading-relaxed">
            "Every learner deserves the tools to reach their full potential."
          </blockquote>
          <div className="flex gap-2 mt-6">
            {BRAILLE.slice(0,6).map((b, i) => (
              <span key={i} className="text-white text-2xl opacity-70">{b}</span>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-sm animate-fade-in">
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <Cpu size={24} style={{ color: 'var(--primary)' }} />
            <h1 className="logo-text text-2xl" style={{ color: 'var(--primary-dark)' }}>BrailleLink</h1>
          </div>
          <h2 className="logo-text text-3xl mb-1" style={{ color: 'var(--text)' }}>Welcome back!</h2>
          <p className="text-sm mb-7" style={{ color: 'var(--text-muted)' }}>Sign in to your admin account</p>

          {error && (
            <div className="mb-4 px-4 py-3 rounded-xl text-sm" style={{ background: '#fee2e2', color: '#b91c1c' }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <label className="block text-xs font-700 mb-1.5 uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>Email</label>
              <input
                type="email" required placeholder="admin@school.edu"
                value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
                className="w-full px-4 py-3 rounded-xl text-sm outline-none"
                style={{ border: '1.5px solid var(--border)', background: 'white', fontFamily: 'Nunito' }}
              />
            </div>
            <div className="mb-6">
              <label className="block text-xs font-700 mb-1.5 uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>Password</label>
              <div className="relative">
                <input
                  type={show ? 'text' : 'password'} required placeholder="••••••••"
                  value={form.password} onChange={e => setForm({ ...form, password: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl text-sm outline-none pr-12"
                  style={{ border: '1.5px solid var(--border)', background: 'white', fontFamily: 'Nunito' }}
                />
                <button type="button" onClick={() => setShow(!show)}
                  className="absolute right-3 top-1/2 -translate-y-1/2"
                  style={{ color: 'var(--text-muted)' }}>
                  {show ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              <Link to="/forgot-password" className="text-xs mt-1 block text-right" style={{ color: 'var(--primary-dark)' }}>
                Forgot password?
              </Link>
            </div>
            <button type="submit" disabled={loading}
              className="w-full py-3 rounded-xl font-700 text-white text-sm transition-all"
              style={{ background: 'linear-gradient(135deg, #0ea5e9, #38bdf8)', opacity: loading ? 0.7 : 1 }}>
              {loading ? 'Signing in...' : 'Sign In →'}
            </button>
          </form>

          <p className="text-center text-sm mt-6" style={{ color: 'var(--text-muted)' }}>
            Don't have an account?{' '}
            <Link to="/signup" style={{ color: 'var(--primary-dark)', fontWeight: 700 }}>Sign up</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
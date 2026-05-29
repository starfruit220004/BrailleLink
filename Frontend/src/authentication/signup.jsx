import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../utils/api';
import { Cpu, Eye, EyeOff } from 'lucide-react';

export default function Signup() {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'teacher' });
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault(); setError(''); setLoading(true);
    try {
      const { user, token } = await api.post('/auth/signup', form);
      login(user, token); navigate('/');
    } catch (err) { setError(err.message || 'Signup failed'); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6" style={{ background: 'var(--bg)' }}>
      <div className="w-full max-w-sm animate-fade-in">
        <div className="flex items-center gap-2 mb-7">
          <Cpu size={26} style={{ color: 'var(--primary)' }} />
          <h1 className="logo-text text-2xl" style={{ color: 'var(--primary-dark)' }}>BrailleLink</h1>
        </div>
        <h2 className="logo-text text-3xl mb-1" style={{ color: 'var(--text)' }}>Create account</h2>
        <p className="text-sm mb-7" style={{ color: 'var(--text-muted)' }}>Start managing your learners today</p>

        {error && <div className="mb-4 px-4 py-3 rounded-xl text-sm" style={{ background: '#fee2e2', color: '#b91c1c' }}>{error}</div>}

        <form onSubmit={handleSubmit}>
          {['name', 'email'].map(field => (
            <div key={field} className="mb-4">
              <label className="block text-xs font-700 mb-1.5 uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>{field}</label>
              <input type={field === 'email' ? 'email' : 'text'} required
                placeholder={field === 'name' ? 'Your full name' : 'you@school.edu'}
                value={form[field]} onChange={e => setForm({ ...form, [field]: e.target.value })}
                className="w-full px-4 py-3 rounded-xl text-sm outline-none"
                style={{ border: '1.5px solid var(--border)', background: 'white', fontFamily: 'Nunito' }}
              />
            </div>
          ))}
          <div className="mb-4">
            <label className="block text-xs font-700 mb-1.5 uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>Role</label>
            <select value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}
              className="w-full px-4 py-3 rounded-xl text-sm outline-none"
              style={{ border: '1.5px solid var(--border)', background: 'white', fontFamily: 'Nunito' }}>
              <option value="teacher">Teacher</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <div className="mb-6">
            <label className="block text-xs font-700 mb-1.5 uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>Password</label>
            <div className="relative">
              <input type={show ? 'text' : 'password'} required placeholder="Min. 8 characters"
                value={form.password} onChange={e => setForm({ ...form, password: e.target.value })}
                className="w-full px-4 py-3 rounded-xl text-sm outline-none pr-12"
                style={{ border: '1.5px solid var(--border)', background: 'white', fontFamily: 'Nunito' }}
              />
              <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2"
                style={{ color: 'var(--text-muted)' }}>{show ? <EyeOff size={18} /> : <Eye size={18} />}</button>
            </div>
          </div>
          <button type="submit" disabled={loading}
            className="w-full py-3 rounded-xl font-700 text-white text-sm"
            style={{ background: 'linear-gradient(135deg, #0ea5e9, #38bdf8)', opacity: loading ? 0.7 : 1 }}>
            {loading ? 'Creating...' : 'Create Account →'}
          </button>
        </form>
        <p className="text-center text-sm mt-6" style={{ color: 'var(--text-muted)' }}>
          Already have an account? <Link to="/login" style={{ color: 'var(--primary-dark)', fontWeight: 700 }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}
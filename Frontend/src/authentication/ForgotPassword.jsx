import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../utils/api';
import { Cpu, ArrowLeft } from 'lucide-react';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault(); setError(''); setLoading(true);
    try {
      await api.post('/auth/forgot-password', { email });
      setDone(true);
    } catch (err) { setError(err.message || 'Failed'); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6" style={{ background: 'var(--bg)' }}>
      <div className="w-full max-w-sm animate-fade-in">
        <div className="flex items-center gap-2 mb-7">
          <Cpu size={26} style={{ color: 'var(--primary)' }} />
          <h1 className="logo-text text-2xl" style={{ color: 'var(--primary-dark)' }}>BrailleLink</h1>
        </div>
        {done ? (
          <div className="text-center py-8">
            <div className="text-4xl mb-4">📧</div>
            <h2 className="logo-text text-2xl mb-2" style={{ color: 'var(--text)' }}>Check your email</h2>
            <p className="text-sm mb-6" style={{ color: 'var(--text-muted)' }}>Password reset instructions sent to <strong>{email}</strong></p>
            <Link to="/login" className="flex items-center justify-center gap-2 text-sm font-700" style={{ color: 'var(--primary-dark)' }}>
              <ArrowLeft size={16} /> Back to Login
            </Link>
          </div>
        ) : (
          <>
            <h2 className="logo-text text-3xl mb-1" style={{ color: 'var(--text)' }}>Forgot password?</h2>
            <p className="text-sm mb-7" style={{ color: 'var(--text-muted)' }}>Enter your email and we'll send you reset instructions.</p>
            {error && <div className="mb-4 px-4 py-3 rounded-xl text-sm" style={{ background: '#fee2e2', color: '#b91c1c' }}>{error}</div>}
            <form onSubmit={handleSubmit}>
              <div className="mb-5">
                <label className="block text-xs font-700 mb-1.5 uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>Email</label>
                <input type="email" required value={email} onChange={e => setEmail(e.target.value)}
                  placeholder="admin@school.edu"
                  className="w-full px-4 py-3 rounded-xl text-sm outline-none"
                  style={{ border: '1.5px solid var(--border)', background: 'white', fontFamily: 'Nunito' }}
                />
              </div>
              <button type="submit" disabled={loading}
                className="w-full py-3 rounded-xl font-700 text-white text-sm"
                style={{ background: 'linear-gradient(135deg, #0ea5e9, #38bdf8)', opacity: loading ? 0.7 : 1 }}>
                {loading ? 'Sending...' : 'Send Reset Link'}
              </button>
            </form>
            <Link to="/login" className="flex items-center justify-center gap-2 text-sm font-700 mt-5" style={{ color: 'var(--text-muted)' }}>
              <ArrowLeft size={16} /> Back to Login
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
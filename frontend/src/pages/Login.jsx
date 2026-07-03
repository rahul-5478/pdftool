import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async () => {
    if (!form.email || !form.password)
      return toast.error('Email and password are required');

    setLoading(true);
    try {
      const data = await login(form.email, form.password);
      toast.success(`Welcome back, ${data.user.name}!`);
      navigate('/');
    } catch (err) {
      toast.error(err?.response?.data?.error || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleKey = (e) => { if (e.key === 'Enter') handleSubmit(); };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <span>📄</span>
          <span>PDF<strong>Forge</strong></span>
        </div>

        <h1 className="auth-title">Sign in to PDFForge</h1>
        <p className="auth-sub">Welcome back! Let's get to work.</p>

        <div className="auth-fields">
          <div className="auth-field">
            <label>Email Address</label>
            <input
              type="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={set('email')}
              onKeyDown={handleKey}
              autoFocus
            />
          </div>

          <div className="auth-field">
            <label>Password</label>
            <div className="pass-wrap">
              <input
                type={showPass ? 'text' : 'password'}
                placeholder="Your password"
                value={form.password}
                onChange={set('password')}
                onKeyDown={handleKey}
              />
              <button
                className="pass-toggle"
                onClick={() => setShowPass((s) => !s)}
                type="button"
              >
                {showPass ? '🙈' : '👁️'}
              </button>
            </div>
          </div>
        </div>

        <div className="login-forgot">
          <a href="#">Forgot password?</a>
        </div>

        <button
          className="auth-btn"
          onClick={handleSubmit}
          disabled={loading}
        >
          {loading ? <span className="auth-spinner" /> : 'Sign In'}
        </button>

        <div className="auth-switch">
          Don't have an account?{' '}
          <Link to="/signup">Create one free</Link>
        </div>
      </div>

      <style>{`
        .auth-page {
          min-height: calc(100vh - 60px);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 40px 16px;
          background: var(--bg);
        }
        .auth-card {
          background: var(--white);
          border: 1px solid var(--gray-2);
          border-radius: 20px;
          padding: 40px 36px;
          width: 100%;
          max-width: 420px;
          box-shadow: var(--shadow-md);
        }
        .auth-logo {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 22px;
          font-family: var(--font-display);
          font-weight: 700;
          color: var(--navy);
          margin-bottom: 28px;
        }
        .auth-logo strong { color: var(--red); }
        .auth-title { font-family: var(--font-display); font-size: 24px; font-weight: 800; color: var(--navy); margin-bottom: 6px; }
        .auth-sub { font-size: 14px; color: var(--text-muted); margin-bottom: 28px; }
        .auth-fields { display: flex; flex-direction: column; gap: 16px; margin-bottom: 8px; }
        .auth-field { display: flex; flex-direction: column; gap: 6px; }
        .auth-field label { font-size: 13px; font-weight: 600; color: var(--navy); }
        .auth-field input {
          padding: 11px 14px;
          border: 1.5px solid var(--gray-2);
          border-radius: 10px;
          font-size: 14px;
          font-family: var(--font-body);
          color: var(--text);
          outline: none;
          transition: border-color .2s;
          width: 100%;
        }
        .auth-field input:focus { border-color: var(--red); }
        .pass-wrap { position: relative; }
        .pass-wrap input { padding-right: 42px; }
        .pass-toggle {
          position: absolute; right: 12px; top: 50%; transform: translateY(-50%);
          background: none; border: none; font-size: 16px; cursor: pointer; padding: 0;
        }
        .login-forgot { text-align: right; margin-bottom: 20px; }
        .login-forgot a { font-size: 13px; color: var(--red); font-weight: 500; }
        .auth-btn {
          width: 100%; padding: 13px;
          background: var(--red); color: #fff;
          font-size: 15px; font-weight: 700; font-family: var(--font-body);
          border-radius: 10px; border: none; cursor: pointer;
          transition: background .2s;
          display: flex; align-items: center; justify-content: center;
          margin-bottom: 20px;
        }
        .auth-btn:hover:not(:disabled) { background: var(--red-dark); }
        .auth-btn:disabled { opacity: .6; cursor: not-allowed; }
        .auth-spinner {
          width: 18px; height: 18px;
          border: 2.5px solid rgba(255,255,255,.4);
          border-top-color: #fff;
          border-radius: 50%;
          animation: spin .7s linear infinite;
        }
        @keyframes spin { to { transform: rotate(360deg); } }
        .auth-switch {
          text-align: center; font-size: 14px; color: var(--text-muted);
          padding-top: 20px; border-top: 1px solid var(--gray-2);
        }
        .auth-switch a { color: var(--red); font-weight: 600; }
      `}</style>
    </div>
  );
}

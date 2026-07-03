import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Navbar() {
  const loc = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const isHome = loc.pathname === '/';

  const handleLogout = () => {
    logout();
    toast.success('Logged out');
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="nav-inner">
        <Link to="/" className="logo">
          <span className="logo-icon">📄</span>
          <span className="logo-text">PDF<strong>Forge</strong></span>
        </Link>

        <nav className="nav-links">
          <Link to="/" className={isHome ? 'active' : ''}>All Tools</Link>

          {user ? (
            <div className="nav-user">
              <span className="nav-user-name">👤 {user.name.split(' ')[0]}</span>
              <button className="nav-logout" onClick={handleLogout}>Logout</button>
            </div>
          ) : (
            <>
              <Link to="/login" className="nav-login">Sign In</Link>
              <Link to="/signup" className="nav-cta">Sign Up Free</Link>
            </>
          )}
        </nav>
      </div>

      <style>{`
        .navbar {
          position: sticky; top: 0; z-index: 100;
          background: rgba(255,255,255,0.92);
          backdrop-filter: blur(12px);
          border-bottom: 1px solid var(--gray-2);
        }
        .nav-inner {
          max-width: 1200px; margin: 0 auto;
          padding: 0 24px; height: 60px;
          display: flex; align-items: center; justify-content: space-between;
        }
        .logo {
          display: flex; align-items: center; gap: 8px;
          font-size: 20px; font-family: var(--font-display); color: var(--navy);
        }
        .logo-icon { font-size: 22px; }
        .logo-text strong { color: var(--red); }
        .nav-links {
          display: flex; align-items: center; gap: 16px;
          font-size: 14px; font-weight: 500;
        }
        .nav-links > a { color: var(--text-muted); transition: color .2s; }
        .nav-links > a:hover, .nav-links > a.active { color: var(--navy); }
        .nav-login {
          color: var(--navy) !important;
          font-weight: 600;
        }
        .nav-cta {
          background: var(--red);
          color: #fff !important;
          padding: 7px 18px;
          border-radius: 20px;
          font-weight: 600;
          transition: background .2s !important;
        }
        .nav-cta:hover { background: var(--red-dark) !important; }
        .nav-user { display: flex; align-items: center; gap: 12px; }
        .nav-user-name {
          font-size: 14px; font-weight: 600; color: var(--navy);
          background: var(--gray-1); padding: 6px 12px; border-radius: 20px;
        }
        .nav-logout {
          font-size: 13px; font-weight: 600; color: var(--text-muted);
          background: none; border: 1.5px solid var(--gray-2);
          padding: 6px 12px; border-radius: 20px; cursor: pointer;
          transition: border-color .2s, color .2s;
        }
        .nav-logout:hover { border-color: var(--red); color: var(--red); }
      `}</style>
    </header>
  );
}

import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Navbar() {
  const loc = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const isHome = loc.pathname === '/';
  const [open, setOpen] = useState(false);

  // Close the mobile drawer whenever the route changes
  useEffect(() => {
    setOpen(false);
  }, [loc.pathname]);

  // Prevent background scroll while the mobile menu is open
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  const handleLogout = () => {
    logout();
    toast.success('Logged out');
    navigate('/');
    setOpen(false);
  };

  return (
    <header className="navbar">
      <div className="nav-inner">
        <Link to="/" className="logo" onClick={() => setOpen(false)}>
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

        <button
          className={`nav-toggle ${open ? 'is-open' : ''}`}
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          onClick={() => setOpen(o => !o)}
        >
          <span></span>
          <span></span>
          <span></span>
        </button>
      </div>

      {/* Mobile drawer */}
      <div className={`nav-drawer ${open ? 'is-open' : ''}`}>
        <Link to="/" className={isHome ? 'active' : ''} onClick={() => setOpen(false)}>
          All Tools
        </Link>

        {user ? (
          <>
            <span className="nav-user-name">👤 {user.name.split(' ')[0]}</span>
            <button className="nav-logout" onClick={handleLogout}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login" className="nav-login" onClick={() => setOpen(false)}>Sign In</Link>
            <Link to="/signup" className="nav-cta" onClick={() => setOpen(false)}>Sign Up Free</Link>
          </>
        )}
      </div>

      {open && <div className="nav-backdrop" onClick={() => setOpen(false)} />}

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

        .nav-toggle {
          display: none;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          gap: 5px;
          width: 40px; height: 40px;
          border-radius: 10px;
          background: transparent;
          flex-shrink: 0;
        }
        .nav-toggle:active { background: var(--gray-1); }
        .nav-toggle span {
          display: block;
          width: 20px; height: 2px;
          border-radius: 2px;
          background: var(--navy);
          transition: transform .25s ease, opacity .2s ease;
        }
        .nav-toggle.is-open span:nth-child(1) { transform: translateY(7px) rotate(45deg); }
        .nav-toggle.is-open span:nth-child(2) { opacity: 0; }
        .nav-toggle.is-open span:nth-child(3) { transform: translateY(-7px) rotate(-45deg); }

        .nav-drawer { display: none; }
        .nav-backdrop {
          position: fixed; inset: 60px 0 0 0;
          background: rgba(19,27,46,0.35);
          z-index: 98;
        }

        /* ---- Mobile layout ---- */
        @media (max-width: 720px) {
          .nav-inner { padding: 0 16px; }
          .logo { font-size: 18px; }
          .logo-icon { font-size: 20px; }

          .nav-links { display: none; }
          .nav-toggle { display: flex; }

          .nav-drawer {
            position: fixed;
            top: 60px; left: 0; right: 0;
            background: var(--white);
            border-bottom: 1px solid var(--gray-2);
            box-shadow: var(--shadow-md);
            display: flex;
            flex-direction: column;
            gap: 4px;
            padding: 10px 16px 16px;
            transform: translateY(-12px);
            opacity: 0;
            pointer-events: none;
            transition: transform .22s ease, opacity .2s ease;
            z-index: 99;
          }
          .nav-drawer.is-open {
            transform: translateY(0);
            opacity: 1;
            pointer-events: auto;
          }
          .nav-drawer > a, .nav-drawer > button, .nav-drawer > span {
            width: 100%;
            padding: 13px 12px;
            border-radius: 10px;
            font-size: 15px;
            font-weight: 600;
            text-align: left;
          }
          .nav-drawer > a { color: var(--text-muted); }
          .nav-drawer > a.active, .nav-drawer > a:hover { color: var(--navy); background: var(--gray-1); }
          .nav-drawer > a.nav-login { color: var(--navy); border: 1.5px solid var(--gray-2); }
          .nav-drawer > a.nav-cta {
            background: var(--red); color: #fff; text-align: center;
            border-radius: 10px;
          }
          .nav-drawer > .nav-user-name {
            background: var(--gray-1); color: var(--navy); border-radius: 10px;
          }
          .nav-drawer > .nav-logout {
            border: 1.5px solid var(--gray-2); background: none; color: var(--text-muted);
            cursor: pointer;
          }
          .nav-drawer > .nav-logout:active { border-color: var(--red); color: var(--red); }
        }

        @media (max-width: 380px) {
          .logo-text { font-size: 16px; }
        }
      `}</style>
    </header>
  );
}

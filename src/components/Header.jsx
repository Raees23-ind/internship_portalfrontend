// frontend/src/components/Header.jsx
import React, { useMemo, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

export default function Header(){
  const [role, setRole] = useState(() => {
    try { return localStorage.getItem('role'); } catch { return null; }
  });
  const [username, setUsername] = useState(() => {
    try { return localStorage.getItem('username'); } catch { return null; }
  });

  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    function onScroll() { setScrolled(window.scrollY > 28); }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { document.body.style.overflow = mobileOpen ? 'hidden' : ''; }, [mobileOpen]);

  useEffect(() => {
    function onStorage(e) {
      if (!e) {
        try {
          setRole(localStorage.getItem('role'));
          setUsername(localStorage.getItem('username'));
        } catch {}
        return;
      }
      if (e.key === 'role') setRole(e.newValue);
      if (e.key === 'username') setUsername(e.newValue);
      if (e.key === 'access' && !e.newValue) { setRole(null); setUsername(null); }
    }
    function onAuthChange() {
      try {
        setRole(localStorage.getItem('role'));
        setUsername(localStorage.getItem('username'));
      } catch {}
    }
    window.addEventListener('storage', onStorage);
    window.addEventListener('authChange', onAuthChange);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('authChange', onAuthChange);
    };
  }, []);

  function logout(){
    try {
      localStorage.removeItem('access');
      localStorage.removeItem('refresh');
      localStorage.removeItem('role');
      localStorage.removeItem('username');
    } catch (e) {}
    // notify other components / tabs
    window.dispatchEvent(new Event('authChange'));
    navigate('/');
  }

  const initials = useMemo(() => {
    if (!username) return 'IP';
    const parts = username.split(/[\s._-]+/).filter(Boolean);
    if (parts.length === 1) return (parts[0][0] || 'I').toUpperCase();
    return ((parts[0][0] || '') + (parts[1][0] || '')).toUpperCase();
  }, [username]);

  // compute normalized role for safe checks
  const normRole = (role || '').toString().toLowerCase();

  // dashboard path only used when rendering recruiter dashboard link
  const dashboardPath = '/dashboard-recruiter';

  return (
    <>
      <header className={`site-header ${scrolled ? 'scrolled' : ''}`} role="banner">
        <div className="container header-inner">
          <div className="brand-area">
            <Link to="/" className="brand-link" aria-label="Internship Portal home">
              <span className="brand-logo" aria-hidden>IP</span>
              <span className="brand-title">Internship Portal</span>
            </Link>
          </div>

          <div className="actions-area">
            {/* Dashboard: show ONLY for recruiters */}
            { normRole === 'recruiter' ? (
              <Link to={dashboardPath} className="nav-link small" style={{ marginRight: 12 }}>
                Dashboard
              </Link>
            ) : null }

            {/* Desktop/profile area */}
            { localStorage.getItem('access') ? (
              <div className="profile-area">
                <Link to="/profile" className="profile-pill" title="Profile">
                  <span className="avatar" aria-hidden>{initials}</span>
                  <span className="username">{username || 'Profile'}</span>
                </Link>
                <button className="btn-ghost small" onClick={logout} aria-label="Logout">Logout</button>
              </div>
            ) : (
              <div className="auth-links">
                <Link to="/login" className="nav-link small">Login</Link>
                <Link to="/signup" className="cta-signup">Signup</Link>
              </div>
            )}

            <button
              className={`hamburger ${mobileOpen ? 'open' : ''}`}
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              onClick={()=>setMobileOpen(o => !o)}
            >
              <span />
              <span />
              <span />
            </button>
          </div>

          <nav className="nav-area" role="navigation" aria-label="Main navigation">
            {/* Internships still link to the student internships page / dashboard-student */}
            <Link to="/dashboard-student" className="nav-link">Internships</Link>
            <Link to="/about" className="nav-link">About Us</Link>
            <Link to="/contact" className="nav-link">Contact Us</Link>
          </nav>

        </div>
      </header>

      {/* Mobile menu panel */}
      <div className={`mobile-panel ${mobileOpen ? 'open' : ''}`} role="dialog" aria-modal={mobileOpen ? 'true' : 'false'}>
        <div className="mobile-panel-inner container">
          <div className="mobile-top">
            <Link to="/" className="brand-link" onClick={()=>setMobileOpen(false)}>
              <span className="brand-logo small">IP</span>
              <span className="brand-title">Internship Portal</span>
            </Link>
            <button className="btn-ghost small" onClick={()=>setMobileOpen(false)}>Close</button>
          </div>

          <nav className="mobile-nav" aria-label="Mobile main">
            <Link to="/dashboard-student" onClick={()=>setMobileOpen(false)}>Internships</Link>
            <Link to="/about" onClick={()=>setMobileOpen(false)}>About</Link>
            <Link to="/contact" onClick={()=>setMobileOpen(false)}>Contact Us</Link>
            { localStorage.getItem('access') ? (
              <>
                {/* show recruiter dashboard link only for recruiters in mobile menu */}
                { normRole === 'recruiter' && <Link to={dashboardPath} onClick={()=>setMobileOpen(false)}>Dashboard</Link> }
                <Link to="/profile" onClick={()=>setMobileOpen(false)}>Profile</Link>
                <button className="nav-plain" onClick={()=>{ setMobileOpen(false); logout(); }}>Logout</button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={()=>setMobileOpen(false)}>Login</Link>
                <Link to="/signup" className="cta-signup" onClick={()=>setMobileOpen(false)}>Signup</Link>
              </>
            )}
          </nav>
        </div>
      </div>
    </>
  );
}

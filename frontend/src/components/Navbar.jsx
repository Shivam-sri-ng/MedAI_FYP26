import React, { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Activity,
  User,
  Calendar,
  FileText,
  LogOut,
  Stethoscope,
  Shield,
  Clock,
  Home as HomeIcon,
  Mic,
  Sparkles,
  Menu,
  X
} from 'lucide-react';

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Close mobile drawer on route transition
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        {/* Brand */}
        <Link to="/" className="brand-logo" title="AI Based Disease Prediction and Doctor Recommendation System">
          <img
            src="/images/medai_logo.svg"
            alt="MedAI Logo"
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '10px',
              boxShadow: '0 4px 10px rgba(37, 99, 235, 0.25)',
              flexShrink: 0
            }}
          />
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <span style={{ fontSize: '1.05rem', fontWeight: 800, letterSpacing: '-0.02em', color: '#1e3a8a', lineHeight: 1.2 }}>
              MedAI Predict
            </span>
            <span style={{ fontSize: '0.64rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em', lineHeight: 1.2 }}>
              AI Disease & Doctor System
            </span>
          </div>
        </Link>

        {/* Desktop Navigation (>= 1024px) */}
        <ul className="nav-links desktop-nav-links">
          {/* Public / Common Links */}
          <li>
            <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} end>
              <HomeIcon size={15} /> <span>Home</span>
            </NavLink>
          </li>

          {/* Patient Links */}
          {(!isAuthenticated || (user && user.role === 'PATIENT')) && (
            <>
              <li>
                <NavLink to="/symptoms" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                  <Activity size={15} /> <span>Check Symptoms</span>
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/voice-assistant"
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                  style={({ isActive }) => ({
                    color: isActive ? '#2563eb' : '#4f46e5',
                    fontWeight: 700
                  })}
                >
                  <Sparkles size={15} color="#2563eb" />
                  <span>Voice AI</span>
                </NavLink>
              </li>
              <li>
                <NavLink to="/doctors" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                  <Stethoscope size={15} /> <span>Doctors</span>
                </NavLink>
              </li>
            </>
          )}

          {isAuthenticated && user.role === 'PATIENT' && (
            <>
              <li>
                <NavLink to="/dashboard" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                  <span>Dashboard</span>
                </NavLink>
              </li>
              <li>
                <NavLink to="/prediction-history" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                  <Clock size={15} /> <span>History</span>
                </NavLink>
              </li>
              <li>
                <NavLink to="/appointments" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                  <Calendar size={15} /> <span>Appointments</span>
                </NavLink>
              </li>
              <li>
                <NavLink to="/medical-records" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                  <FileText size={15} /> <span>Records</span>
                </NavLink>
              </li>
            </>
          )}

          {/* Doctor Links */}
          {isAuthenticated && user.role === 'DOCTOR' && (
            <>
              <li>
                <NavLink to="/doctor" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} end>
                  <Stethoscope size={15} /> <span>Dashboard</span>
                </NavLink>
              </li>
              <li>
                <NavLink to="/doctor/appointments" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                  <Calendar size={15} /> <span>Appointments</span>
                </NavLink>
              </li>
              <li>
                <NavLink to="/doctor/profile" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                  <User size={15} /> <span>Profile & Slots</span>
                </NavLink>
              </li>
            </>
          )}

          {/* Admin Links */}
          {isAuthenticated && user.role === 'ADMIN' && (
            <>
              <li>
                <NavLink to="/admin" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} end>
                  <Shield size={15} /> <span>Admin Portal</span>
                </NavLink>
              </li>
              <li>
                <NavLink to="/admin/patients" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                  <span>Patients</span>
                </NavLink>
              </li>
              <li>
                <NavLink to="/admin/doctors" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                  <span>Doctors</span>
                </NavLink>
              </li>
              <li>
                <NavLink to="/admin/appointments" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                  <span>Appointments</span>
                </NavLink>
              </li>
              <li>
                <NavLink to="/admin/analytics" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                  <span>Analytics</span>
                </NavLink>
              </li>
            </>
          )}

          {/* Auth State CTAs */}
          {isAuthenticated ? (
            <li style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginLeft: '0.25rem', flexShrink: 0 }}>
              <Link
                to={user.role === 'DOCTOR' ? '/doctor/profile' : user.role === 'ADMIN' ? '/admin' : '/profile'}
                className="nav-user-pill"
                title={user.name}
              >
                <User size={14} />
                <span style={{ maxWidth: '105px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {user.name}
                </span>
                <span className="badge badge-neutral" style={{ fontSize: '0.62rem', padding: '0.1rem 0.35rem' }}>
                  {user.role}
                </span>
              </Link>
              <button
                onClick={handleLogout}
                className="btn btn-secondary btn-sm nav-logout-btn"
                title="Log Out"
              >
                <LogOut size={14} />
                <span>Logout</span>
              </button>
            </li>
          ) : (
            <li style={{ display: 'flex', gap: '0.5rem', marginLeft: '0.25rem', flexShrink: 0 }}>
              <Link to="/login" className="btn btn-secondary btn-sm" style={{ padding: '0.35rem 0.75rem', fontSize: '0.84rem' }}>
                Log In
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm" style={{ padding: '0.35rem 0.75rem', fontSize: '0.84rem' }}>
                Register
              </Link>
            </li>
          )}
        </ul>

        {/* Mobile / Tablet Hamburger Toggle Button */}
        <button
          className="mobile-menu-toggle"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="mobile-nav-overlay" onClick={() => setMobileOpen(false)} />
      )}

      {/* Mobile Drawer Content */}
      {mobileOpen && (
        <div className="mobile-nav-drawer">
          {/* User Status Header */}
          {isAuthenticated ? (
            <div style={{
              padding: '1.25rem',
              background: '#f8fafc',
              borderBottom: '1px solid var(--border-color)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '50%',
                  background: 'var(--primary-light)',
                  color: 'var(--primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 700
                }}>
                  {user?.name?.[0]?.toUpperCase() || 'U'}
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--text-main)' }}>
                    {user?.name}
                  </div>
                  <span className="badge badge-neutral" style={{ fontSize: '0.65rem' }}>
                    {user?.role}
                  </span>
                </div>
              </div>
              <button
                onClick={() => setMobileOpen(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
              >
                <X size={20} />
              </button>
            </div>
          ) : (
            <div style={{
              padding: '1.25rem',
              background: '#f8fafc',
              borderBottom: '1px solid var(--border-color)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <div>
                <span style={{ fontWeight: 800, color: 'var(--primary)', fontSize: '1.05rem' }}>MedAI Predict</span>
                <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', margin: 0 }}>Clinical AI Diagnostic Portal</p>
              </div>
              <button
                onClick={() => setMobileOpen(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
              >
                <X size={20} />
              </button>
            </div>
          )}

          {/* Links List */}
          <ul className="mobile-nav-links">
            <li>
              <NavLink to="/" className={({ isActive }) => `mobile-nav-link ${isActive ? 'active' : ''}`} end>
                <HomeIcon size={18} /> <span>Home</span>
              </NavLink>
            </li>

            {(!isAuthenticated || (user && user.role === 'PATIENT')) && (
              <>
                <li>
                  <NavLink to="/symptoms" className={({ isActive }) => `mobile-nav-link ${isActive ? 'active' : ''}`}>
                    <Activity size={18} /> <span>Check Symptoms</span>
                  </NavLink>
                </li>
                <li>
                  <NavLink
                    to="/voice-assistant"
                    className={({ isActive }) => `mobile-nav-link ${isActive ? 'active' : ''}`}
                    style={{ color: '#4f46e5' }}
                  >
                    <Sparkles size={18} color="#2563eb" />
                    <span>Voice AI</span>
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/doctors" className={({ isActive }) => `mobile-nav-link ${isActive ? 'active' : ''}`}>
                    <Stethoscope size={18} /> <span>Find Doctors</span>
                  </NavLink>
                </li>
              </>
            )}

            {isAuthenticated && user.role === 'PATIENT' && (
              <>
                <li>
                  <NavLink to="/dashboard" className={({ isActive }) => `mobile-nav-link ${isActive ? 'active' : ''}`}>
                    <Activity size={18} /> <span>Patient Dashboard</span>
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/prediction-history" className={({ isActive }) => `mobile-nav-link ${isActive ? 'active' : ''}`}>
                    <Clock size={18} /> <span>Prediction History</span>
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/appointments" className={({ isActive }) => `mobile-nav-link ${isActive ? 'active' : ''}`}>
                    <Calendar size={18} /> <span>My Appointments</span>
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/medical-records" className={({ isActive }) => `mobile-nav-link ${isActive ? 'active' : ''}`}>
                    <FileText size={18} /> <span>Medical Records</span>
                  </NavLink>
                </li>
              </>
            )}

            {isAuthenticated && user.role === 'DOCTOR' && (
              <>
                <li>
                  <NavLink to="/doctor" className={({ isActive }) => `mobile-nav-link ${isActive ? 'active' : ''}`} end>
                    <Stethoscope size={18} /> <span>Doctor Dashboard</span>
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/doctor/appointments" className={({ isActive }) => `mobile-nav-link ${isActive ? 'active' : ''}`}>
                    <Calendar size={18} /> <span>My Appointments</span>
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/doctor/profile" className={({ isActive }) => `mobile-nav-link ${isActive ? 'active' : ''}`}>
                    <User size={18} /> <span>Profile & Slot Management</span>
                  </NavLink>
                </li>
              </>
            )}

            {isAuthenticated && user.role === 'ADMIN' && (
              <>
                <li>
                  <NavLink to="/admin" className={({ isActive }) => `mobile-nav-link ${isActive ? 'active' : ''}`} end>
                    <Shield size={18} /> <span>Admin Portal</span>
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/admin/patients" className={({ isActive }) => `mobile-nav-link ${isActive ? 'active' : ''}`}>
                    <User size={18} /> <span>Manage Patients</span>
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/admin/doctors" className={({ isActive }) => `mobile-nav-link ${isActive ? 'active' : ''}`}>
                    <Stethoscope size={18} /> <span>Manage Doctors</span>
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/admin/appointments" className={({ isActive }) => `mobile-nav-link ${isActive ? 'active' : ''}`}>
                    <Calendar size={18} /> <span>All Appointments</span>
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/admin/analytics" className={({ isActive }) => `mobile-nav-link ${isActive ? 'active' : ''}`}>
                    <Activity size={18} /> <span>System Analytics</span>
                  </NavLink>
                </li>
              </>
            )}
          </ul>

          {/* Drawer Footer Actions */}
          <div style={{ marginTop: 'auto', padding: '1.25rem', borderTop: '1px solid var(--border-color)', background: '#ffffff' }}>
            {isAuthenticated ? (
              <button
                onClick={handleLogout}
                className="btn btn-secondary"
                style={{ width: '100%', color: '#dc2626', borderColor: '#fca5a5', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
              >
                <LogOut size={16} /> <span>Logout from System</span>
              </button>
            ) : (
              <div style={{ display: 'flex', gap: '0.75rem', flexDirection: 'column' }}>
                <Link to="/login" className="btn btn-secondary" style={{ width: '100%', justifyContent: 'center' }}>
                  Log In
                </Link>
                <Link to="/register" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
                  Create Account
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};
export default Navbar;

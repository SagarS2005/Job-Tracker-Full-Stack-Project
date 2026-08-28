import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import useAuthStore from '../store/authStore';
import ThemeToggle from './ThemeToggle';
import { logoutStudent } from '../api/studentApi';
import { logoutRecruiter } from '../api/recruiterApi';
import './Sidebar.css';

const studentLinks = [
  { to: '/student/dashboard',    icon: '📊', label: 'Dashboard' },
  { to: '/student/jobs',         icon: '💼', label: 'Browse Jobs' },
  { to: '/student/applications', icon: '📋', label: 'My Applications' },
  { to: '/student/profile',      icon: '👤', label: 'Profile' },
];

const recruiterLinks = [
  { to: '/recruiter/dashboard',  icon: '📊', label: 'Dashboard' },
  { to: '/recruiter/post-job',   icon: '➕', label: 'Post a Job' },
  { to: '/recruiter/my-jobs',    icon: '💼', label: 'My Jobs' },
  { to: '/recruiter/profile',    icon: '👤', label: 'Profile' },
];

const Sidebar = () => {
  const { user, role, clearAuth } = useAuthStore();
  const navigate = useNavigate();
  const links = role === 'student' ? studentLinks : recruiterLinks;

  const handleLogout = async () => {
    try {
      if (role === 'student') await logoutStudent();
      else await logoutRecruiter();
    } catch (_) { /* ignore */ }
    finally {
      clearAuth();
      navigate('/');
    }
  };

  return (
    <aside className="sidebar">
      {/* Brand */}
      <div className="sidebar-brand">
        <div className="sidebar-logo">
          <span>🚀</span>
        </div>
        <div>
          <div className="sidebar-brand-name">JobTrackr</div>
          <div className="sidebar-brand-role">{role === 'student' ? 'Student' : 'Recruiter'}</div>
        </div>
      </div>

      {/* User info */}
      <div className="sidebar-user">
        <div className="sidebar-avatar">{user?.name?.[0]?.toUpperCase() || '?'}</div>
        <div className="sidebar-user-info">
          <div className="sidebar-user-name">{user?.name}</div>
          <div className="sidebar-user-email">{user?.email}</div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="sidebar-nav">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) =>
              `sidebar-link${isActive ? ' active' : ''}`
            }
          >
            <span className="sidebar-link-icon">{link.icon}</span>
            <span className="sidebar-link-label">{link.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="sidebar-footer">
        <ThemeToggle />
        <button className="btn btn-ghost btn-sm sidebar-logout" onClick={handleLogout}>
          <span>🚪</span> Logout
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;

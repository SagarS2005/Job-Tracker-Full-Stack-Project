import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import useAuthStore from '../store/authStore';
import ThemeToggle from './ThemeToggle';
import { logoutStudent } from '../api/studentApi';
import { logoutRecruiter } from '../api/recruiterApi';
import {
  LogoIcon,
  DashboardIcon,
  BriefcaseIcon,
  FileTextIcon,
  UserIcon,
  PlusIcon,
  LogoutIcon
} from './Icons';
import './Sidebar.css';

const studentLinks = [
  { to: '/student/dashboard',    icon: <DashboardIcon size={18} />, label: 'Dashboard' },
  { to: '/student/jobs',         icon: <BriefcaseIcon size={18} />, label: 'Browse Jobs' },
  { to: '/student/applications', icon: <FileTextIcon size={18} />,  label: 'My Applications' },
  { to: '/student/profile',      icon: <UserIcon size={18} />,      label: 'Profile' },
];

const recruiterLinks = [
  { to: '/recruiter/dashboard',  icon: <DashboardIcon size={18} />, label: 'Dashboard' },
  { to: '/recruiter/post-job',   icon: <PlusIcon size={18} />,      label: 'Post a Job' },
  { to: '/recruiter/my-jobs',    icon: <BriefcaseIcon size={18} />, label: 'My Jobs' },
  { to: '/recruiter/profile',    icon: <UserIcon size={18} />,      label: 'Profile' },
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
          <LogoIcon size={18} />
        </div>
        <div>
          <div className="sidebar-brand-name">JobTrackr</div>
          <div className="sidebar-brand-role">{role === 'student' ? 'Student Portal' : 'Recruiter Portal'}</div>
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
          <LogoutIcon size={15} /> <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;

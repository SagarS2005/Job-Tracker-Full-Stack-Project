import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuthStore from '../store/authStore';
import ThemeToggle from '../components/ThemeToggle';
import './Landing.css';

const Landing = () => {
  const navigate = useNavigate();
  const { isLoggedIn, role } = useAuthStore();

  useEffect(() => {
    if (isLoggedIn) {
      navigate(role === 'student' ? '/student/dashboard' : '/recruiter/dashboard');
    }
  }, [isLoggedIn, role, navigate]);

  const features = [
    { icon: '🎯', title: 'Application Tracking', desc: 'Centralize all your job and internship applications with full status history.' },
    { icon: '📊', title: 'Analytics Dashboard', desc: 'See where you stand with clear charts and application pipeline stats.' },
    { icon: '🏢', title: 'Recruiter Portal', desc: 'Post jobs, review applicants, and manage your hiring workflow in one place.' },
    { icon: '🔒', title: 'Secure Authentication', desc: 'JWT-based auth with cookie sessions and encrypted password storage.' },
    { icon: '📄', title: 'Resume Management', desc: 'Upload and update your resume — stored securely on Cloudinary.' },
    { icon: '📜', title: 'Status History', desc: 'Full audit trail of every status change with timestamps for each application.' },
  ];

  return (
    <div className="landing">
      {/* Nav */}
      <nav className="landing-nav">
        <div className="landing-nav-brand">
          <div className="landing-nav-logo">🚀</div>
          <span className="landing-nav-name">JobTrackr</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <ThemeToggle />
          <button className="btn btn-ghost btn-sm" onClick={() => navigate('/auth/student/login')}>Student Login</button>
          <button className="btn btn-primary btn-sm" onClick={() => navigate('/auth/recruiter/login')}>Recruiter Login</button>
        </div>
      </nav>

      {/* Hero */}
      <section className="landing-hero">
        <div className="landing-hero-content">
          <div className="hero-badge">Placement & Job Tracker</div>
          <h1>
            Manage Every Application.<br />
            <span className="gradient-text">Land Your Dream Role.</span>
          </h1>
          <p className="hero-desc">
            One platform for students to track job and internship applications,
            and for recruiters to post positions and find the right candidates.
          </p>
          <div className="hero-cta">
            <button
              className="btn btn-primary btn-lg"
              id="student-signup-btn"
              onClick={() => navigate('/auth/student/register')}
            >
              Get Started as Student
            </button>
            <button
              className="btn btn-secondary btn-lg"
              id="recruiter-signup-btn"
              onClick={() => navigate('/auth/recruiter/register')}
            >
              I'm a Recruiter →
            </button>
          </div>
          <p className="hero-sub">Free to use · Built for MCA & Engineering students</p>
        </div>

        {/* Stats */}
        <div className="hero-stats">
          {[
            { label: 'Applications Tracked', value: '10K+' },
            { label: 'Active Students',       value: '2K+'  },
            { label: 'Jobs Posted',           value: '500+' },
          ].map((s) => (
            <div className="hero-stat-card glass-card" key={s.label}>
              <div className="hero-stat-value">{s.value}</div>
              <div className="hero-stat-label">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="landing-features">
        <h2 style={{ textAlign: 'center', marginBottom: '6px' }}>Everything you need</h2>
        <p style={{ textAlign: 'center', marginBottom: '36px', fontSize: '0.9rem' }}>
          Powerful, focused tools for students and recruiters
        </p>
        <div className="features-grid">
          {features.map((f) => (
            <div className="feature-card" key={f.title}>
              <div className="feature-icon">{f.icon}</div>
              <h3>{f.title}</h3>
              <p style={{ margin: 0, fontSize: '0.82rem' }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Banner */}
      <section className="landing-cta-banner">
        <div className="cta-banner-inner">
          <h2>Ready to take control of your career?</h2>
          <p style={{ fontSize: '0.9rem' }}>Join students already tracking their job search systematically.</p>
          <button
            className="btn btn-primary btn-lg"
            onClick={() => navigate('/auth/student/register')}
          >
            Create Free Account
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <p>Built by <strong>Sagar Sahu</strong> · <a href="https://github.com/SagarS2005" target="_blank" rel="noreferrer">GitHub</a> · For educational &amp; portfolio purposes</p>
      </footer>
    </div>
  );
};

export default Landing;

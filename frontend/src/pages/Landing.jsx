import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuthStore from '../store/authStore';
import ThemeToggle from '../components/ThemeToggle';
import {
  LogoIcon,
  TargetIcon,
  BarChartIcon,
  BuildingIcon,
  ShieldIcon,
  FileTextIcon,
  ClockIcon,
  ArrowRightIcon,
  CheckCircleIcon,
  BriefcaseIcon,
  MapPinIcon
} from '../components/Icons';
import './Landing.css';

const Landing = () => {
  const navigate = useNavigate();
  const { isLoggedIn, role } = useAuthStore();
  const [activeStage, setActiveStage] = useState('interview-scheduled');

  useEffect(() => {
    if (isLoggedIn) {
      navigate(role === 'student' ? '/student/dashboard' : '/recruiter/dashboard');
    }
  }, [isLoggedIn, role, navigate]);

  const stages = [
    { id: 'applied', label: 'Applied', time: 'Aug 12' },
    { id: 'shortlisted', label: 'Shortlisted', time: 'Aug 16' },
    { id: 'interview-scheduled', label: 'Interview Scheduled', time: 'Aug 21' },
    { id: 'offered', label: 'Offer Received', time: 'Aug 26' },
  ];

  const features = [
    {
      icon: <TargetIcon size={20} />,
      title: 'Lifecycle Application Pipeline',
      desc: 'Track every stage from submission to offer with timestamped audit logs and status updates.'
    },
    {
      icon: <BarChartIcon size={20} />,
      title: 'Real-Time Analytics',
      desc: 'Interactive visual breakdown of application conversion rates, active interviews, and offers.'
    },
    {
      icon: <BuildingIcon size={20} />,
      title: 'Recruiter Hiring Hub',
      desc: 'Post job requirements, manage candidate pipelines, and review applications in a centralized workspace.'
    },
    {
      icon: <FileTextIcon size={20} />,
      title: 'Cloud Resume Delivery',
      desc: 'Integrated Cloudinary storage for instant PDF previewing, secure stream links, and 1-click updates.'
    },
    {
      icon: <ShieldIcon size={20} />,
      title: 'Role-Based Authentication',
      desc: 'Strict dual-role JWT verification with HTTP-only cookies and bcrypt-encrypted credentials.'
    },
    {
      icon: <ClockIcon size={20} />,
      title: 'Deadline & Opportunity Feeds',
      desc: 'Filter campus openings by employment type, salary packages, required skills, and deadlines.'
    },
  ];

  return (
    <div className="landing">
      {/* Navigation */}
      <nav className="landing-nav">
        <div className="landing-nav-brand">
          <div className="landing-nav-logo">
            <LogoIcon size={18} />
          </div>
          <span className="landing-nav-name">JobTrackr</span>
        </div>
        <div className="landing-nav-actions">
          <ThemeToggle />
          <button className="btn btn-ghost btn-sm" onClick={() => navigate('/auth/student/login')}>
            Student Login
          </button>
          <button className="btn btn-primary btn-sm" onClick={() => navigate('/auth/recruiter/login')}>
            Recruiter Login
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="landing-hero">
        <div className="landing-hero-content">
          <div className="hero-badge">
            <span className="badge-dot" /> Campus Placement & Hiring Platform
          </div>
          <h1>
            Systematic Application Tracking.<br />
            Streamlined Campus Recruitment.
          </h1>
          <p className="hero-desc">
            A dedicated dual-portal workspace for students to track placement pipelines and for recruiters to manage candidate shortlists, verified resumes, and interview stages.
          </p>

          <div className="hero-cta">
            <button
              className="btn btn-primary btn-lg hero-cta-btn"
              id="student-signup-btn"
              onClick={() => navigate('/auth/student/register')}
            >
              <span>Get Started as Student</span>
              <ArrowRightIcon size={16} />
            </button>
            <button
              className="btn btn-secondary btn-lg hero-cta-btn"
              id="recruiter-signup-btn"
              onClick={() => navigate('/auth/recruiter/register')}
            >
              <span>Recruiter Portal</span>
            </button>
          </div>

          <div className="hero-sub-meta">
            <span>Built for MCA &amp; Engineering Placement Drives</span>
            <span className="meta-sep">•</span>
            <span>Zero Configuration Required</span>
          </div>
        </div>

        {/* Live Interactive Product Preview */}
        <div className="hero-preview-wrapper">
          <div className="hero-preview-window glass-card">
            <div className="preview-window-header">
              <div className="window-controls">
                <span className="win-dot red" />
                <span className="win-dot yellow" />
                <span className="win-dot green" />
              </div>
              <div className="window-title">JobTrackr Application Workspace — Live Preview</div>
              <div className="window-pill">
                <span className="badge-dot" /> Connected to API
              </div>
            </div>

            <div className="preview-window-body">
              <div className="preview-card-top">
                <div className="preview-company-badge">
                  <div className="comp-avatar">G</div>
                  <div>
                    <div className="comp-name">Google Cloud / Engineering</div>
                    <div className="comp-role">Associate Software Engineer (2026 Batch)</div>
                  </div>
                </div>
                <div className="preview-salary-tag">
                  ₹ 18.0 - 24.0 LPA
                </div>
              </div>

              {/* Interactive pipeline simulator */}
              <div className="preview-pipeline-section">
                <div className="pipeline-label-row">
                  <span className="pipe-title">Interactive Stage Tracker</span>
                  <span className="pipe-hint">Click a stage to simulate live transition:</span>
                </div>
                <div className="pipeline-steps">
                  {stages.map((stage, idx) => {
                    const isSelected = activeStage === stage.id;
                    const stageIndex = stages.findIndex((s) => s.id === activeStage);
                    const isPassed = idx <= stageIndex;

                    return (
                      <button
                        key={stage.id}
                        type="button"
                        className={`pipe-step-btn ${isPassed ? 'passed' : ''} ${isSelected ? 'active' : ''}`}
                        onClick={() => setActiveStage(stage.id)}
                      >
                        <div className="step-circle">
                          {isPassed ? <CheckCircleIcon size={14} /> : idx + 1}
                        </div>
                        <div className="step-info">
                          <span className="step-name">{stage.label}</span>
                          <span className="step-date">{stage.time}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Candidate Info Strip */}
              <div className="preview-footer-strip">
                <div className="strip-item">
                  <FileTextIcon size={15} />
                  <span>Resume Attached: <strong>Verified_Resume_Sample.pdf</strong></span>
                </div>
                <div className="strip-item">
                  <MapPinIcon size={15} />
                  <span>Location: <strong>Bangalore / Hybrid</strong></span>
                </div>
                <div className="strip-item status-indicator">
                  <span className="status-badge applied">
                    <span className="badge-dot" /> Current Status: {stages.find((s) => s.id === activeStage)?.label}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Grid */}
      <section className="landing-features">
        <div className="section-header">
          <div className="section-badge">Core Capabilities</div>
          <h2>Engineered for Precision Job Search</h2>
          <p>Everything needed to organize applications and accelerate hiring decisions.</p>
        </div>

        <div className="features-grid">
          {features.map((f, i) => (
            <div className="feature-card" key={i}>
              <div className="feature-icon-box">
                {f.icon}
              </div>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Architecture Highlights */}
      <section className="landing-tech-strip">
        <div className="tech-strip-inner">
          <span className="tech-label">Full-Stack Tech Stack:</span>
          <div className="tech-badges">
            <span className="tech-tag">React 19</span>
            <span className="tech-tag">Vite 8</span>
            <span className="tech-tag">Node.js Express 5</span>
            <span className="tech-tag">MongoDB Atlas</span>
            <span className="tech-tag">Cloudinary Media</span>
            <span className="tech-tag">Zustand</span>
            <span className="tech-tag">Recharts</span>
          </div>
        </div>
      </section>

      {/* Final CTA Banner */}
      <section className="landing-cta-banner">
        <div className="cta-banner-inner">
          <h2>Ready to streamline your recruitment process?</h2>
          <p>Create a verified student profile or recruit top campus talent today.</p>
          <div className="cta-action-row">
            <button
              className="btn btn-primary btn-lg"
              onClick={() => navigate('/auth/student/register')}
            >
              <span>Get Started Free</span>
              <ArrowRightIcon size={16} />
            </button>
            <button
              className="btn btn-secondary btn-lg"
              onClick={() => navigate('/auth/recruiter/register')}
            >
              Post Jobs as Recruiter
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="footer-content">
          <div className="footer-brand">
            <LogoIcon size={16} />
            <span>JobTrackr — Campus Recruitment Platform</span>
          </div>
          <div className="footer-links">
            <span>Built by <strong>Sagar Sahu</strong></span>
            <span className="meta-sep">•</span>
            <a href="https://github.com/SagarS2005" target="_blank" rel="noreferrer">
              GitHub Repository
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;

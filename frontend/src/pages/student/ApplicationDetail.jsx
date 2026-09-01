import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getApplication } from '../../api/applicationApi';
import Sidebar from '../../components/Sidebar';
import StatusBadge from '../../components/StatusBadge';
import Loader from '../../components/Loader';

const ApplicationDetail = () => {
  const { applicationId } = useParams();
  const navigate = useNavigate();
  const [app, setApp] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await getApplication(applicationId);
        setApp(res.data.data);
      } catch (_) {
        navigate('/student/applications');
      } finally {
        setLoading(false);
      }
    })();
  }, [applicationId, navigate]);

  if (loading) return <div className="app-layout"><Sidebar /><Loader fullscreen /></div>;
  if (!app) return null;

  const job = app.jobDescription || (typeof app.jobId === 'object' ? app.jobId : {});

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content animate-fade-slide-in">
        {/* Breadcrumb */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
          <Link to="/student/applications" style={{ color: 'var(--accent-1)' }}>← My Applications</Link>
          <span>/</span>
          <span>{job.title || 'Application Detail'}</span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '20px', alignItems: 'start' }}>
          {/* Main info */}
          <div className="glass-card" style={{ padding: '28px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
              <div>
                <h2 style={{ marginBottom: '4px' }}>{job.title || 'Position'}</h2>
                <div style={{ display: 'flex', gap: '12px', fontSize: '0.85rem', color: 'var(--text-secondary)', flexWrap: 'wrap' }}>
                  {job.companyName && <span>🏢 {job.companyName}</span>}
                  {job.location && <span>📍 {job.location}</span>}
                  {job.employmentType && <span style={{ textTransform: 'capitalize' }}>💼 {job.employmentType}</span>}
                  {job.salary?.min && <span>💰 ₹{(job.salary.min / 100000).toFixed(1)}–{(job.salary.max / 100000).toFixed(1)} LPA</span>}
                </div>
              </div>
              <StatusBadge status={app.status} />
            </div>

            <hr className="divider" />

            {/* Description */}
            {job.description && (
              <>
                <h4 style={{ marginBottom: '10px' }}>Job Description</h4>
                <p style={{ fontSize: '0.88rem', lineHeight: 1.65, marginBottom: '20px' }}>{job.description}</p>
              </>
            )}

            {/* Skills */}
            {job.skills?.length > 0 && (
              <>
                <h4 style={{ marginBottom: '10px' }}>Required Skills</h4>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '20px' }}>
                  {job.skills.map((s) => <span key={s} className="chip">{s}</span>)}
                </div>
              </>
            )}

            {/* Cover Letter */}
            {app.coverLetter && (
              <>
                <hr className="divider" />
                <h4 style={{ marginBottom: '10px' }}>Your Cover Letter</h4>
                <div style={{
                  background: 'var(--input-bg)',
                  border: '1px solid var(--border)',
                  borderRadius: '10px',
                  padding: '16px',
                  fontSize: '0.88rem',
                  lineHeight: 1.65,
                  color: 'var(--text-secondary)',
                  whiteSpace: 'pre-wrap',
                }}>
                  {app.coverLetter}
                </div>
              </>
            )}
          </div>

          {/* Sidebar panel */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {/* Status History */}
            <div className="glass-card" style={{ padding: '24px' }}>
              <h4 style={{ marginBottom: '20px' }}>Status Timeline</h4>
              <div className="timeline">
                {(app.statusHistory || []).slice().reverse().map((h, i, arr) => (
                  <div className="timeline-item" key={i}>
                    <div>
                      <div className="timeline-dot" />
                      {i < arr.length - 1 && <div className="timeline-line" />}
                    </div>
                    <div className="timeline-content">
                      <div className="timeline-title" style={{ textTransform: 'capitalize' }}>
                        {h.status?.replace(/-/g, ' ')}
                      </div>
                      <div className="timeline-date">
                        {new Date(h.changedAt).toLocaleString('en-IN', {
                          day: 'numeric', month: 'short', year: 'numeric',
                          hour: '2-digit', minute: '2-digit',
                        })}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Meta */}
            <div className="glass-card" style={{ padding: '20px' }}>
              <h4 style={{ marginBottom: '14px' }}>Application Info</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.85rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Applied On</span>
                  <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>
                    {new Date(app.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </span>
                </div>
                {job.deadline && (
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Job Deadline</span>
                    <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>
                      {new Date(job.deadline).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default ApplicationDetail;

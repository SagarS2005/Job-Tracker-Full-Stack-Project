import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getMyJobs, updateJobStatus, deleteJob } from '../../api/jobApi';
import Sidebar from '../../components/Sidebar';
import Loader from '../../components/Loader';
import Modal from '../../components/Modal';

const MyJobs = () => {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [message, setMessage] = useState('');

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const res = await getMyJobs();
      setJobs(res.data.data || []);
    } catch (_) {} finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchJobs(); }, []);

  const handleToggleStatus = async (job) => {
    const newStatus = job.status === 'open' ? 'closed' : 'open';
    try {
      await updateJobStatus(job._id, newStatus);
      setJobs((prev) => prev.map((j) => j._id === job._id ? { ...j, status: newStatus } : j));
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to update status.');
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    setActionLoading(true);
    try {
      await deleteJob(confirmDelete._id);
      setJobs((prev) => prev.filter((j) => j._id !== confirmDelete._id));
      setMessage('Job deleted successfully.');
      setConfirmDelete(null);
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to delete job.');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content animate-fade-slide-in">
        <div className="page-header">
          <div>
            <h2 className="page-title">My Jobs</h2>
            <p className="page-subtitle">{jobs.length} job{jobs.length !== 1 ? 's' : ''} posted</p>
          </div>
          <button className="btn btn-primary" onClick={() => navigate('/recruiter/post-job')}>+ Post New Job</button>
        </div>

        {message && (
          <div className="alert alert-success mb-16" style={{ display: 'flex', justifyContent: 'space-between' }}>
            {message}
            <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit' }} onClick={() => setMessage('')}>✕</button>
          </div>
        )}

        {loading ? <Loader /> : jobs.length === 0 ? (
          <div className="empty-state" style={{ paddingTop: '80px' }}>
            <div className="empty-state-icon">💼</div>
            <div className="empty-state-title">No jobs posted yet</div>
            <p className="empty-state-desc">Post a job to start receiving applications.</p>
            <button className="btn btn-primary" onClick={() => navigate('/recruiter/post-job')}>Post First Job</button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {jobs.map((job) => (
              <div className="glass-card" key={job._id} style={{ padding: '20px 24px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px', flexWrap: 'wrap' }}>
                  <div style={{ flex: '1 1 300px', minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '6px' }}>
                      <h3 style={{ fontSize: '1.05rem', margin: 0 }}>{job.title}</h3>
                      <span className={`status-badge ${job.status === 'open' ? 'selected' : 'withdrawn'}`}>
                        {job.status}
                      </span>
                      <span className="chip" style={{ textTransform: 'capitalize' }}>{job.employmentType}</span>
                    </div>
                    <div style={{ display: 'flex', gap: '14px', fontSize: '0.82rem', color: 'var(--text-secondary)', flexWrap: 'wrap', marginTop: '6px' }}>
                      <span>📍 {job.location}</span>
                      <span>🗓 Deadline: {new Date(job.deadline).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                      {job.salary?.min && <span>💰 ₹{(job.salary.min / 100000).toFixed(1)}–{(job.salary.max / 100000).toFixed(1)} LPA</span>}
                    </div>
                    {job.skills?.length > 0 && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '10px' }}>
                        {job.skills.map((s) => <span key={s} className="chip">{s}</span>)}
                      </div>
                    )}
                  </div>
                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                    <Link
                      to={`/recruiter/jobs/${job._id}/applicants`}
                      className="btn btn-secondary btn-sm"
                      style={{ fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                    >
                      👥 View Applicants
                    </Link>
                    <button
                      className={`btn btn-sm ${job.status === 'open' ? 'btn-ghost' : 'btn-primary'}`}
                      onClick={() => handleToggleStatus(job)}
                    >
                      {job.status === 'open' ? '🔴 Close Job' : '🟢 Reopen Job'}
                    </button>
                    <button className="btn btn-danger btn-sm" onClick={() => setConfirmDelete(job)}>
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <Modal
          isOpen={!!confirmDelete}
          onClose={() => setConfirmDelete(null)}
          title="Delete Job"
        >
          <p style={{ marginBottom: '24px', color: 'var(--text-secondary)' }}>
            Are you sure you want to delete "{confirmDelete?.title}"? This will permanently remove the job and all associated applications.
          </p>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setConfirmDelete(null)}>Cancel</button>
            <button className="btn btn-danger" style={{ flex: 1 }} onClick={handleDelete} disabled={actionLoading}>
              {actionLoading ? 'Deleting...' : 'Delete Job'}
            </button>
          </div>
        </Modal>
      </main>
    </div>
  );
};

export default MyJobs;

import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { getAllApplications, withdrawApplication, deleteApplication } from '../../api/applicationApi';
import Sidebar from '../../components/Sidebar';
import StatusBadge from '../../components/StatusBadge';
import Loader from '../../components/Loader';
import Modal from '../../components/Modal';

const STATUSES = ['all', 'applied', 'shortlisted', 'interview-scheduled', 'interviewed', 'selected', 'rejected', 'withdrawn'];

const Applications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('all');
  const [search, setSearch] = useState('');
  const [confirmModal, setConfirmModal] = useState(null); // { type: 'withdraw'|'delete', app }
  const [actionLoading, setActionLoading] = useState(false);
  const [message, setMessage] = useState('');

  const fetchApps = useCallback(async () => {
    setLoading(true);
    try {
      const params = status !== 'all' ? { status, limit: 50 } : { limit: 50 };
      const res = await getAllApplications(params);
      setApplications(res.data.data.docs || []);
    } catch (_) {} finally {
      setLoading(false);
    }
  }, [status]);

  useEffect(() => { fetchApps(); }, [fetchApps]);

  const filtered = applications.filter((app) => {
    const title = app.jobDescription?.title || '';
    const loc = app.jobDescription?.location || '';
    return !search || title.toLowerCase().includes(search.toLowerCase()) || loc.toLowerCase().includes(search.toLowerCase());
  });

  const handleAction = async () => {
    if (!confirmModal) return;
    setActionLoading(true);
    try {
      if (confirmModal.type === 'withdraw') {
        await withdrawApplication(confirmModal.app._id);
        setMessage('Application withdrawn successfully.');
      } else {
        await deleteApplication(confirmModal.app._id);
        setMessage('Application deleted.');
      }
      setConfirmModal(null);
      fetchApps();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Action failed.');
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
            <h2 className="page-title">My Applications</h2>
            <p className="page-subtitle">{filtered.length} application{filtered.length !== 1 ? 's' : ''}</p>
          </div>
          <Link to="/student/jobs" className="btn btn-primary">+ Apply to New Job</Link>
        </div>

        {message && (
          <div className="alert alert-success mb-16" style={{ display: 'flex', justifyContent: 'space-between' }}>
            {message}
            <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit' }} onClick={() => setMessage('')}>✕</button>
          </div>
        )}

        {/* Filters */}
        <div className="filter-bar">
          <div className="search-input-wrap">
            <span className="search-icon">🔍</span>
            <input
              className="form-input search-input"
              placeholder="Search by job title or location..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          {STATUSES.map((s) => (
            <button
              key={s}
              className={`filter-chip${status === s ? ' active' : ''}`}
              onClick={() => setStatus(s)}
              style={{ textTransform: 'capitalize' }}
            >
              {s === 'all' ? 'All' : s.replace('-', ' ')}
            </button>
          ))}
        </div>

        {loading ? <Loader /> : filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📭</div>
            <div className="empty-state-title">No applications found</div>
            <p className="empty-state-desc">Try changing your filter or apply to a new job.</p>
          </div>
        ) : (
          <div className="table-wrapper glass-card">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Job Title</th>
                  <th>Type</th>
                  <th>Location</th>
                  <th>Applied On</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((app) => (
                  <tr key={app._id}>
                    <td>
                      <Link
                        to={`/student/applications/${app._id}`}
                        style={{ color: 'var(--text-primary)', fontWeight: 600, textDecoration: 'none' }}
                        onMouseEnter={(e) => e.currentTarget.style.color = 'var(--accent-1)'}
                        onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-primary)'}
                      >
                        {app.jobDescription?.title || 'N/A'}
                      </Link>
                    </td>
                    <td>
                      <span className="chip" style={{ textTransform: 'capitalize' }}>
                        {app.jobDescription?.employmentType || '—'}
                      </span>
                    </td>
                    <td style={{ color: 'var(--text-secondary)' }}>{app.jobDescription?.location || '—'}</td>
                    <td style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                      {new Date(app.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </td>
                    <td><StatusBadge status={app.status} /></td>
                    <td>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <Link to={`/student/applications/${app._id}`} className="btn btn-ghost btn-sm">View</Link>
                        {!['rejected', 'selected', 'withdrawn'].includes(app.status) && (
                          <button
                            className="btn btn-secondary btn-sm"
                            onClick={() => setConfirmModal({ type: 'withdraw', app })}
                          >
                            Withdraw
                          </button>
                        )}
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => setConfirmModal({ type: 'delete', app })}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Confirm Modal */}
        <Modal
          isOpen={!!confirmModal}
          onClose={() => setConfirmModal(null)}
          title={confirmModal?.type === 'delete' ? 'Delete Application' : 'Withdraw Application'}
        >
          <p style={{ marginBottom: '24px', color: 'var(--text-secondary)' }}>
            {confirmModal?.type === 'delete'
              ? `Are you sure you want to permanently delete your application for "${confirmModal?.app?.jobDescription?.title}"?`
              : `Are you sure you want to withdraw your application for "${confirmModal?.app?.jobDescription?.title}"? This cannot be undone.`
            }
          </p>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setConfirmModal(null)}>Cancel</button>
            <button
              className={`btn ${confirmModal?.type === 'delete' ? 'btn-danger' : 'btn-secondary'}`}
              style={{ flex: 1 }}
              onClick={handleAction}
              disabled={actionLoading}
            >
              {actionLoading ? 'Processing...' : confirmModal?.type === 'delete' ? 'Delete' : 'Withdraw'}
            </button>
          </div>
        </Modal>
      </main>
    </div>
  );
};

export default Applications;

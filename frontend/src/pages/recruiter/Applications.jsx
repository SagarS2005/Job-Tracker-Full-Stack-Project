import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getRecruiterApplications, updateApplicationStatus, rejectApplication } from '../../api/applicationApi';
import { getStudentResumeUrl } from '../../api/studentApi';
import { getMyJobs } from '../../api/jobApi';
import Sidebar from '../../components/Sidebar';
import StatusBadge from '../../components/StatusBadge';
import Loader from '../../components/Loader';
import Modal from '../../components/Modal';

const STATUS_OPTIONS = [
  { value: 'applied', label: 'Applied' },
  { value: 'shortlisted', label: 'Shortlisted' },
  { value: 'interview-scheduled', label: 'Interview Scheduled' },
  { value: 'interviewed', label: 'Interviewed' },
  { value: 'selected', label: 'Selected' },
  { value: 'rejected', label: 'Rejected' },
];

const RecruiterApplications = () => {
  const [applications, setApplications] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const [openingResumeId, setOpeningResumeId] = useState(null);
  const [coverLetterModal, setCoverLetterModal] = useState({ isOpen: false, text: '', applicantName: '' });
  const [selectedJobFilter, setSelectedJobFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [toastMsg, setToastMsg] = useState(null);

  const showToast = (message) => {
    setToastMsg(message);
    setTimeout(() => setToastMsg(null), 3500);
  };

  const loadData = async () => {
    try {
      const [appsRes, jobsRes] = await Promise.all([
        getRecruiterApplications(),
        getMyJobs()
      ]);
      setApplications(appsRes.data.data || []);
      setJobs(jobsRes.data.data || []);
    } catch (err) {
      console.error('Failed to load applications:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleStatusChange = async (jobId, applicationId, newStatus) => {
    if (!applicationId || !newStatus || !jobId) return;
    setActionLoadingId(applicationId);
    try {
      if (newStatus === 'rejected') {
        await rejectApplication(jobId, applicationId);
      } else {
        await updateApplicationStatus(jobId, applicationId, newStatus);
      }
      setApplications((prev) =>
        prev.map((item) =>
          item._id === applicationId ? { ...item, status: newStatus } : item
        )
      );
      showToast(`Candidate status changed to "${newStatus}"!`);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update application status');
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleViewApplicantResume = async (studentId) => {
    if (!studentId) return;
    setOpeningResumeId(studentId);
    try {
      const res = await getStudentResumeUrl(studentId);
      const signedUrl = res.data.data.url;
      window.open(signedUrl, '_blank', 'noreferrer');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to open resume');
    } finally {
      setOpeningResumeId(null);
    }
  };

  const filteredApplications = applications.filter((item) => {
    const student = item.Applicants || {};
    const job = item.job || {};

    const matchesJob = selectedJobFilter === 'all' || item.jobId === selectedJobFilter || job._id === selectedJobFilter;
    const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      student.name?.toLowerCase().includes(q) ||
      student.email?.toLowerCase().includes(q) ||
      student.branch?.toLowerCase().includes(q) ||
      job.title?.toLowerCase().includes(q);

    return matchesJob && matchesStatus && matchesSearch;
  });

  const counts = {
    all: applications.length,
    applied: applications.filter((a) => a.status === 'applied').length,
    shortlisted: applications.filter((a) => a.status === 'shortlisted').length,
    interviewing: applications.filter((a) => ['interview-scheduled', 'interviewed'].includes(a.status)).length,
    selected: applications.filter((a) => a.status === 'selected').length,
    rejected: applications.filter((a) => a.status === 'rejected').length,
  };

  if (loading) return <div className="app-layout"><Sidebar /><Loader fullscreen text="Loading candidate applications..." /></div>;

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content animate-fade-slide-in">
        {/* Toast Notification */}
        {toastMsg && (
          <div style={{
            position: 'fixed',
            bottom: '24px',
            right: '24px',
            background: 'var(--text-primary)',
            color: 'var(--bg-card)',
            padding: '12px 20px',
            borderRadius: '10px',
            boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
            zIndex: 9999,
            fontWeight: 500,
            fontSize: '0.9rem',
          }}>
            ✓ {toastMsg}
          </div>
        )}

        <div className="page-header">
          <div>
            <h2 className="page-title">Candidate Applications</h2>
            <p className="page-subtitle">Review, shortlist, interview, select, or reject candidates across all your job postings</p>
          </div>
          <div style={{ display: 'flex', gap: '10px' }}>
            <Link to="/recruiter/post-job" className="btn btn-primary btn-sm">+ Post New Job</Link>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="stats-grid" style={{ marginBottom: '24px' }}>
          <div className="glass-card stat-card">
            <div className="stat-value">{counts.all}</div>
            <div className="stat-label">Total Applicants</div>
            <div className="stat-icon">👥</div>
          </div>
          <div className="glass-card stat-card">
            <div className="stat-value" style={{ color: '#a16207' }}>{counts.shortlisted}</div>
            <div className="stat-label">Shortlisted</div>
            <div className="stat-icon">⭐</div>
          </div>
          <div className="glass-card stat-card">
            <div className="stat-value" style={{ color: '#0e7490' }}>{counts.interviewing}</div>
            <div className="stat-label">Interviewing</div>
            <div className="stat-icon">📅</div>
          </div>
          <div className="glass-card stat-card">
            <div className="stat-value" style={{ color: '#15803d' }}>{counts.selected}</div>
            <div className="stat-label">Selected / Hired</div>
            <div className="stat-icon">🎉</div>
          </div>
          <div className="glass-card stat-card">
            <div className="stat-value" style={{ color: '#be123c' }}>{counts.rejected}</div>
            <div className="stat-label">Rejected</div>
            <div className="stat-icon">✕</div>
          </div>
        </div>

        {/* Filter Toolbar */}
        <div className="glass-card" style={{ padding: '16px 20px', marginBottom: '20px', display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center', flex: 1 }}>
            {/* Search Input */}
            <input
              type="text"
              className="input"
              placeholder="Search by candidate, branch, or job title..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ minWidth: '260px', flex: '1 1 240px' }}
            />

            {/* Filter by Job */}
            <select
              value={selectedJobFilter}
              onChange={(e) => setSelectedJobFilter(e.target.value)}
              className="input"
              style={{ minWidth: '180px', flex: '0 1 220px' }}
            >
              <option value="all">All Jobs ({jobs.length})</option>
              {jobs.map((j) => (
                <option key={j._id} value={j._id}>
                  {j.title}
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter Chips */}
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {[
              { id: 'all', label: 'All' },
              { id: 'applied', label: 'Applied' },
              { id: 'shortlisted', label: 'Shortlisted' },
              { id: 'selected', label: 'Selected' },
              { id: 'rejected', label: 'Rejected' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setStatusFilter(tab.id)}
                className={`btn btn-sm ${statusFilter === tab.id ? 'btn-primary' : 'btn-ghost'}`}
                style={{ borderRadius: '20px', padding: '5px 12px', fontSize: '0.8rem' }}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Applications List */}
        {applications.length === 0 ? (
          <div className="empty-state glass-card" style={{ padding: '80px 20px' }}>
            <div className="empty-state-icon">👥</div>
            <div className="empty-state-title">No applications received yet</div>
            <p className="empty-state-desc">Once students apply to your open job postings, they will show up here.</p>
            <Link to="/recruiter/post-job" className="btn btn-primary btn-sm" style={{ marginTop: '16px' }}>
              Post a Job
            </Link>
          </div>
        ) : filteredApplications.length === 0 ? (
          <div className="empty-state glass-card" style={{ padding: '60px 20px' }}>
            <div className="empty-state-icon">🔍</div>
            <div className="empty-state-title">No matching applications</div>
            <p className="empty-state-desc">Try changing your search terms or filter selections.</p>
            <button
              onClick={() => { setSelectedJobFilter('all'); setStatusFilter('all'); setSearchQuery(''); }}
              className="btn btn-ghost btn-sm"
              style={{ marginTop: '12px' }}
            >
              Clear All Filters
            </button>
          </div>
        ) : (
          <div className="table-wrapper glass-card">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Candidate</th>
                  <th>Applied For</th>
                  <th>Applied On</th>
                  <th>Status</th>
                  <th>Documents</th>
                  <th style={{ minWidth: '220px' }}>Decision & Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredApplications.map((item) => {
                  const student = item.Applicants || {};
                  const job = item.job || {};
                  const effectiveJobId = item.jobId || job._id;
                  const isBusy = actionLoadingId === item._id;

                  return (
                    <tr key={item._id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <div style={{
                            width: '38px', height: '38px', borderRadius: '50%',
                            background: 'var(--accent)', display: 'flex',
                            alignItems: 'center', justifyContent: 'center',
                            color: '#fff', fontSize: '0.9rem', fontWeight: 700, flexShrink: 0,
                          }}>
                            {student.name?.[0]?.toUpperCase() || '?'}
                          </div>
                          <div>
                            <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>{student.name || 'N/A'}</div>
                            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{student.email || '—'}</div>
                            <div style={{ marginTop: '2px' }}>
                              <span className="chip" style={{ fontSize: '0.72rem', padding: '1px 7px' }}>
                                {student.branch || 'General'}
                              </span>
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <Link
                          to={`/recruiter/jobs/${effectiveJobId}/applicants`}
                          style={{ fontWeight: 600, color: 'var(--text-primary)', textDecoration: 'none' }}
                          title="View all applicants for this job"
                        >
                          {job.title || 'Job Posting'} ↗
                        </Link>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                          {job.location} · {job.employmentType}
                        </div>
                      </td>
                      <td style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                        {new Date(item.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </td>
                      <td>
                        <StatusBadge status={item.status} />
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                          {student?.resume?.url || student?.resume?.publicId ? (
                            <button
                              onClick={() => handleViewApplicantResume(student._id || item.userId)}
                              disabled={openingResumeId === (student._id || item.userId)}
                              className="btn btn-ghost btn-sm"
                              title="View Resume in new tab"
                            >
                              {openingResumeId === (student._id || item.userId) ? '...' : '📄 Resume'}
                            </button>
                          ) : (
                            <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>No Resume</span>
                          )}

                          {item.coverLetter && (
                            <button
                              onClick={() => setCoverLetterModal({
                                isOpen: true,
                                text: item.coverLetter,
                                applicantName: student.name || 'Candidate'
                              })}
                              className="btn btn-ghost btn-sm"
                              title="Read Cover Letter"
                            >
                              ✉ Note
                            </button>
                          )}
                        </div>
                      </td>
                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                          {/* Quick Select & Reject Buttons */}
                          <div style={{ display: 'flex', gap: '6px' }}>
                            <button
                              onClick={() => handleStatusChange(effectiveJobId, item._id, 'selected')}
                              disabled={isBusy || item.status === 'selected'}
                              className="btn btn-sm"
                              style={{
                                flex: 1,
                                background: item.status === 'selected' ? 'var(--bg-elevated)' : '#10b981',
                                color: '#fff',
                                borderColor: 'transparent',
                                opacity: item.status === 'selected' ? 0.6 : 1,
                                padding: '5px 8px',
                                fontSize: '0.8rem',
                              }}
                              title="Mark candidate as Selected"
                            >
                              {item.status === 'selected' ? '✓ Selected' : '✓ Select'}
                            </button>
                            <button
                              onClick={() => handleStatusChange(effectiveJobId, item._id, 'rejected')}
                              disabled={isBusy || item.status === 'rejected'}
                              className="btn btn-sm"
                              style={{
                                flex: 1,
                                background: item.status === 'rejected' ? 'var(--bg-elevated)' : '#ef4444',
                                color: '#fff',
                                borderColor: 'transparent',
                                opacity: item.status === 'rejected' ? 0.6 : 1,
                                padding: '5px 8px',
                                fontSize: '0.8rem',
                              }}
                              title="Mark candidate as Rejected"
                            >
                              {item.status === 'rejected' ? '✕ Rejected' : '✕ Reject'}
                            </button>
                          </div>

                          {/* Stage Dropdown */}
                          <select
                            value={item.status}
                            disabled={isBusy}
                            onChange={(e) => handleStatusChange(effectiveJobId, item._id, e.target.value)}
                            className="input"
                            style={{
                              padding: '4px 8px',
                              fontSize: '0.78rem',
                              cursor: 'pointer',
                              height: '30px'
                            }}
                          >
                            {STATUS_OPTIONS.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                Stage: {opt.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Cover Letter Modal */}
        <Modal
          isOpen={coverLetterModal.isOpen}
          onClose={() => setCoverLetterModal({ isOpen: false, text: '', applicantName: '' })}
          title={`Cover Letter - ${coverLetterModal.applicantName}`}
        >
          <div style={{ whiteSpace: 'pre-wrap', lineHeight: 1.6, color: 'var(--text-secondary)', fontSize: '0.92rem', padding: '10px 0' }}>
            {coverLetterModal.text || 'No cover letter provided.'}
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '20px' }}>
            <button
              onClick={() => setCoverLetterModal({ isOpen: false, text: '', applicantName: '' })}
              className="btn btn-primary btn-sm"
            >
              Close
            </button>
          </div>
        </Modal>
      </main>
    </div>
  );
};

export default RecruiterApplications;

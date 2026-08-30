import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getJobApplications, updateApplicationStatus, rejectApplication } from '../../api/applicationApi';
import { getStudentResumeUrl } from '../../api/studentApi';
import { getJob } from '../../api/jobApi';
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

const JobApplicants = () => {
  const { jobId } = useParams();
  const [job, setJob] = useState(null);
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const [openingResumeId, setOpeningResumeId] = useState(null);
  const [coverLetterModal, setCoverLetterModal] = useState({ isOpen: false, text: '', applicantName: '' });
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [toastMsg, setToastMsg] = useState(null);

  const showToast = (message) => {
    setToastMsg(message);
    setTimeout(() => setToastMsg(null), 3500);
  };

  const fetchApplicantsData = async () => {
    try {
      const [jobRes, appsRes] = await Promise.all([
        getJob(jobId),
        getJobApplications(jobId),
      ]);
      setJob(jobRes.data.data);
      setApplicants(appsRes.data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplicantsData();
  }, [jobId]);

  const handleStatusChange = async (applicationId, newStatus) => {
    if (!applicationId || !newStatus) return;
    setActionLoadingId(applicationId);
    try {
      if (newStatus === 'rejected') {
        await rejectApplication(jobId, applicationId);
      } else {
        await updateApplicationStatus(jobId, applicationId, newStatus);
      }
      setApplicants((prev) =>
        prev.map((item) =>
          item._id === applicationId ? { ...item, status: newStatus } : item
        )
      );
      showToast(`Application marked as "${newStatus}" successfully!`);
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

  const filteredApplicants = applicants.filter((item) => {
    const student = item.Applicants || {};
    const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      student.name?.toLowerCase().includes(q) ||
      student.email?.toLowerCase().includes(q) ||
      student.branch?.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  const counts = {
    all: applicants.length,
    applied: applicants.filter((a) => a.status === 'applied').length,
    shortlisted: applicants.filter((a) => a.status === 'shortlisted').length,
    interviewing: applicants.filter((a) => ['interview-scheduled', 'interviewed'].includes(a.status)).length,
    selected: applicants.filter((a) => a.status === 'selected').length,
    rejected: applicants.filter((a) => a.status === 'rejected').length,
  };

  if (loading) return <div className="app-layout"><Sidebar /><Loader fullscreen /></div>;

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
            animation: 'fadeIn 0.2s ease',
          }}>
            ✓ {toastMsg}
          </div>
        )}

        {/* Breadcrumb */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
          <Link to="/recruiter/my-jobs" style={{ color: 'var(--accent)' }}>← My Jobs</Link>
          <span>/</span>
          <span>{job?.title}</span>
        </div>

        <div className="page-header" style={{ marginBottom: '20px' }}>
          <div>
            <h2 className="page-title">Applicants for "{job?.title}"</h2>
            <p className="page-subtitle">{applicants.length} Total Applicant{applicants.length !== 1 ? 's' : ''} · Select, Reject, or Update Candidate Stage</p>
          </div>
          <Link to="/recruiter/my-jobs" className="btn btn-secondary btn-sm">← Back to My Jobs</Link>
        </div>

        {/* Quick Filter Counters */}
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '20px' }}>
          {[
            { id: 'all', label: 'All', count: counts.all },
            { id: 'applied', label: 'Applied', count: counts.applied },
            { id: 'shortlisted', label: 'Shortlisted', count: counts.shortlisted },
            { id: 'selected', label: 'Selected', count: counts.selected },
            { id: 'rejected', label: 'Rejected', count: counts.rejected },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className={`btn btn-sm ${statusFilter === tab.id ? 'btn-primary' : 'btn-ghost'}`}
              style={{ borderRadius: '20px', padding: '6px 14px' }}
            >
              {tab.label} ({tab.count})
            </button>
          ))}
        </div>

        {/* Search Bar */}
        <div style={{ marginBottom: '20px' }}>
          <input
            type="text"
            className="input"
            placeholder="Search candidates by name, email, branch..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ maxWidth: '400px' }}
          />
        </div>

        {applicants.length === 0 ? (
          <div className="empty-state glass-card" style={{ padding: '60px 20px' }}>
            <div className="empty-state-icon">👥</div>
            <div className="empty-state-title">No applicants yet</div>
            <p className="empty-state-desc">No candidates have applied to this job posting yet.</p>
          </div>
        ) : filteredApplicants.length === 0 ? (
          <div className="empty-state glass-card" style={{ padding: '50px 20px' }}>
            <div className="empty-state-icon">🔍</div>
            <div className="empty-state-title">No matching candidates</div>
            <p className="empty-state-desc">Try clearing your filters or search query.</p>
            <button
              onClick={() => { setStatusFilter('all'); setSearchQuery(''); }}
              className="btn btn-ghost btn-sm"
              style={{ marginTop: '10px' }}
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="table-wrapper glass-card">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Applicant</th>
                  <th>Email & Branch</th>
                  <th>Applied On</th>
                  <th>Current Status</th>
                  <th>Resume & Note</th>
                  <th style={{ minWidth: '220px' }}>Recruiter Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredApplicants.map((item) => {
                  const student = item.Applicants || {};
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
                            <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>{student.name || 'N/A'}</div>
                            {item.coverLetter && (
                              <span style={{ fontSize: '0.75rem', color: 'var(--accent)' }}>
                                ✉ Cover letter included
                              </span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td>
                        <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>{student.email || '—'}</div>
                        <div style={{ marginTop: '4px' }}>
                          <span className="chip" style={{ textTransform: 'capitalize', fontSize: '0.75rem' }}>
                            {student.branch || 'General'}
                          </span>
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
                              title="Open resume in new tab"
                            >
                              {openingResumeId === (student._id || item.userId) ? 'Opening...' : '📄 Resume'}
                            </button>
                          ) : (
                            <span style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>No Resume</span>
                          )}

                          {item.coverLetter && (
                            <button
                              onClick={() => setCoverLetterModal({
                                isOpen: true,
                                text: item.coverLetter,
                                applicantName: student.name || 'Applicant'
                              })}
                              className="btn btn-ghost btn-sm"
                              title="Read applicant note / cover letter"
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
                              onClick={() => handleStatusChange(item._id, 'selected')}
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
                              onClick={() => handleStatusChange(item._id, 'rejected')}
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

                          {/* Detailed Status Dropdown */}
                          <select
                            value={item.status}
                            disabled={isBusy}
                            onChange={(e) => handleStatusChange(item._id, e.target.value)}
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

export default JobApplicants;

import React, { useEffect, useState } from 'react';
import { getAllJobs } from '../../api/jobApi';
import { applyToJob } from '../../api/applicationApi';
import Sidebar from '../../components/Sidebar';
import JobCard from '../../components/JobCard';
import Modal from '../../components/Modal';
import Loader from '../../components/Loader';
import '../../components/JobCard.css';

const EMPLOYMENT_TYPES = ['all', 'full-time', 'part-time', 'internship', 'contract'];

const Jobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [selectedJob, setSelectedJob] = useState(null);
  const [coverLetter, setCoverLetter] = useState('');
  const [applying, setApplying] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [appliedJobs, setAppliedJobs] = useState(new Set());

  useEffect(() => {
    (async () => {
      try {
        const res = await getAllJobs();
        setJobs(res.data.data || []);
      } catch (_) {} finally {
        setLoading(false);
      }
    })();
  }, []);

  const filtered = jobs.filter((job) => {
    const matchType = filter === 'all' || job.employmentType === filter;
    const matchSearch = !search ||
      job.title?.toLowerCase().includes(search.toLowerCase()) ||
      job.location?.toLowerCase().includes(search.toLowerCase()) ||
      job.skills?.some((s) => s.toLowerCase().includes(search.toLowerCase()));
    return matchType && matchSearch;
  });

  const handleApply = async () => {
    setApplying(true);
    setError('');
    try {
      await applyToJob(selectedJob._id, coverLetter);
      setAppliedJobs((prev) => new Set([...prev, selectedJob._id]));
      setMessage(`Successfully applied to ${selectedJob.title}!`);
      setSelectedJob(null);
      setCoverLetter('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to apply. Please try again.');
    } finally {
      setApplying(false);
    }
  };

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content animate-fade-slide-in">
        <div className="page-header">
          <div>
            <h2 className="page-title">Browse Jobs</h2>
            <p className="page-subtitle">{filtered.length} open position{filtered.length !== 1 ? 's' : ''} available</p>
          </div>
        </div>

        {message && (
          <div className="alert alert-success mb-16" style={{ display: 'flex', justifyContent: 'space-between' }}>
            🎉 {message}
            <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit' }} onClick={() => setMessage('')}>✕</button>
          </div>
        )}

        {/* Filters */}
        <div className="filter-bar">
          <div className="search-input-wrap">
            <span className="search-icon">🔍</span>
            <input
              className="form-input search-input"
              placeholder="Search by title, location, or skill..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          {EMPLOYMENT_TYPES.map((t) => (
            <button
              key={t}
              className={`filter-chip${filter === t ? ' active' : ''}`}
              onClick={() => setFilter(t)}
              style={{ textTransform: 'capitalize' }}
            >
              {t === 'all' ? 'All Types' : t}
            </button>
          ))}
        </div>

        {loading ? (
          <Loader />
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🔍</div>
            <div className="empty-state-title">No jobs found</div>
            <p className="empty-state-desc">Try adjusting your search or filter.</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '16px' }}>
            {filtered.map((job) => (
              <JobCard
                key={job._id}
                job={job}
                onApply={(j) => { setSelectedJob(j); setError(''); }}
                actionLabel={appliedJobs.has(job._id) ? '✓ Applied' : 'Apply Now'}
                actionDisabled={appliedJobs.has(job._id)}
              />
            ))}
          </div>
        )}

        {/* Apply Modal */}
        <Modal
          isOpen={!!selectedJob}
          onClose={() => { setSelectedJob(null); setError(''); }}
          title={`Apply to — ${selectedJob?.title}`}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {error && <div className="alert alert-error">{error}</div>}
            <div style={{ display: 'flex', gap: '16px', fontSize: '0.85rem', color: 'var(--text-secondary)', flexWrap: 'wrap' }}>
              <span>📍 {selectedJob?.location}</span>
              <span style={{ textTransform: 'capitalize' }}>💼 {selectedJob?.employmentType}</span>
            </div>
            <div className="form-group">
              <label className="form-label">Cover Letter <span style={{ color: 'var(--text-muted)' }}>(optional)</span></label>
              <textarea
                className="form-textarea"
                placeholder="Write a brief cover letter explaining why you're a great fit..."
                value={coverLetter}
                onChange={(e) => setCoverLetter(e.target.value)}
                rows={5}
              />
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                className="btn btn-secondary"
                style={{ flex: 1 }}
                onClick={() => { setSelectedJob(null); setError(''); }}
              >
                Cancel
              </button>
              <button
                className="btn btn-primary"
                style={{ flex: 1 }}
                onClick={handleApply}
                disabled={applying}
              >
                {applying ? 'Submitting...' : '🚀 Submit Application'}
              </button>
            </div>
          </div>
        </Modal>
      </main>
    </div>
  );
};

export default Jobs;

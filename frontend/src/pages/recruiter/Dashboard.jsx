import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import useAuthStore from '../../store/authStore';
import { getMyJobs } from '../../api/jobApi';
import { getJobApplications } from '../../api/applicationApi';
import Sidebar from '../../components/Sidebar';
import Loader from '../../components/Loader';

const RecruiterDashboard = () => {
  const { user } = useAuthStore();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalApps, setTotalApps] = useState(0);

  useEffect(() => {
    (async () => {
      try {
        const res = await getMyJobs();
        const myJobs = res.data.data || [];
        setJobs(myJobs);
        // Tally total applications across all jobs
        let count = 0;
        await Promise.allSettled(
          myJobs.map(async (job) => {
            try {
              const r = await getJobApplications(job._id);
              count += (r.data.data || []).length;
            } catch (_) {}
          })
        );
        setTotalApps(count);
      } catch (_) {} finally {
        setLoading(false);
      }
    })();
  }, []);

  const openJobs   = jobs.filter((j) => j.status === 'open').length;
  const closedJobs = jobs.filter((j) => j.status === 'closed').length;

  const stats = [
    { label: 'Total Jobs Posted', value: jobs.length, icon: '💼' },
    { label: 'Open Positions', value: openJobs, icon: '🟢' },
    { label: 'Closed Positions', value: closedJobs, icon: '🔴' },
    { label: 'Total Applicants', value: totalApps, icon: '👥' },
  ];

  if (loading) return (
    <div className="app-layout"><Sidebar /><Loader fullscreen text="Loading recruiter dashboard..." /></div>
  );

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content animate-fade-slide-in">
        <div className="page-header">
          <div>
            <h2 className="page-title">Welcome, {user?.name?.split(' ')[0]} 👋</h2>
            <p className="page-subtitle">{user?.companyName} · Recruiter Dashboard</p>
          </div>
          <Link to="/recruiter/post-job" className="btn btn-primary">+ Post a Job</Link>
        </div>

        {/* Stats */}
        <div className="stats-grid">
          {stats.map((s) => (
            <div className="glass-card stat-card" key={s.label}>
              <div className="stat-value">{s.value}</div>
              <div className="stat-label">{s.label}</div>
              <div className="stat-icon">{s.icon}</div>
            </div>
          ))}
        </div>

        {/* Recent Jobs */}
        <div className="glass-card" style={{ padding: '24px' }}>
          <div className="flex justify-between items-center mb-16">
            <h3>Your Recent Jobs</h3>
            <Link to="/recruiter/my-jobs" className="btn btn-ghost btn-sm">View All →</Link>
          </div>
          {jobs.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">💼</div>
              <div className="empty-state-title">No jobs posted yet</div>
              <p className="empty-state-desc">Post your first job to start receiving applications.</p>
              <Link to="/recruiter/post-job" className="btn btn-primary btn-sm">Post First Job</Link>
            </div>
          ) : (
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Type</th>
                    <th>Location</th>
                    <th>Deadline</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {jobs.slice(0, 5).map((job) => (
                    <tr key={job._id}>
                      <td style={{ fontWeight: 600 }}>{job.title}</td>
                      <td><span className="chip" style={{ textTransform: 'capitalize' }}>{job.employmentType}</span></td>
                      <td style={{ color: 'var(--text-secondary)' }}>{job.location}</td>
                      <td style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                        {new Date(job.deadline).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </td>
                      <td>
                        <span className={`status-badge ${job.status === 'open' ? 'selected' : 'withdrawn'}`}>
                          {job.status}
                        </span>
                      </td>
                      <td>
                        <Link
                          to={`/recruiter/jobs/${job._id}/applicants`}
                          className="btn btn-ghost btn-sm"
                        >
                          View Applicants
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default RecruiterDashboard;

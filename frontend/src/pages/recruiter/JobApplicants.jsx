import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getJobApplications } from '../../api/applicationApi';
import { getStudentResumeUrl } from '../../api/studentApi';
import { getJob } from '../../api/jobApi';
import Sidebar from '../../components/Sidebar';
import StatusBadge from '../../components/StatusBadge';
import Loader from '../../components/Loader';

const JobApplicants = () => {
  const { jobId } = useParams();
  const [job, setJob] = useState(null);
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openingId, setOpeningId] = useState(null);

  const handleViewApplicantResume = async (studentId) => {
    if (!studentId) return;
    setOpeningId(studentId);
    try {
      const res = await getStudentResumeUrl(studentId);
      const signedUrl = res.data.data.url;
      window.open(signedUrl, '_blank', 'noreferrer');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to open resume');
    } finally {
      setOpeningId(null);
    }
  };

  useEffect(() => {
    (async () => {
      try {
        const [jobRes, appsRes] = await Promise.all([
          getJob(jobId),
          getJobApplications(jobId),
        ]);
        setJob(jobRes.data.data);
        setApplicants(appsRes.data.data || []);
      } catch (_) {} finally {
        setLoading(false);
      }
    })();
  }, [jobId]);


  if (loading) return <div className="app-layout"><Sidebar /><Loader fullscreen /></div>;

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content animate-fade-slide-in">
        {/* Breadcrumb */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
          <Link to="/recruiter/my-jobs" style={{ color: 'var(--accent)' }}>← My Jobs</Link>
          <span>/</span>
          <span>{job?.title}</span>
        </div>

        <div className="page-header">
          <div>
            <h2 className="page-title">Applicants for "{job?.title}"</h2>
            <p className="page-subtitle">{applicants.length} applicant{applicants.length !== 1 ? 's' : ''}</p>
          </div>
        </div>

        {applicants.length === 0 ? (
          <div className="empty-state" style={{ paddingTop: '80px' }}>
            <div className="empty-state-icon">👥</div>
            <div className="empty-state-title">No applicants yet</div>
            <p className="empty-state-desc">No one has applied to this job yet.</p>
          </div>
        ) : (
          <div className="table-wrapper glass-card">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Applicant</th>
                  <th>Email</th>
                  <th>Branch</th>
                  <th>Status</th>
                  <th>Applied On</th>
                  <th>Resume</th>
                </tr>
              </thead>
              <tbody>
                {applicants.map((item, i) => {
                  const student = item.Applicants || {};
                  return (
                    <tr key={i}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <div style={{
                            width: '34px', height: '34px', borderRadius: '50%',
                            background: 'var(--accent)', display: 'flex',
                            alignItems: 'center', justifyContent: 'center',
                            color: '#fff', fontSize: '0.85rem', fontWeight: 700, flexShrink: 0,
                          }}>
                            {student.name?.[0]?.toUpperCase() || '?'}
                          </div>
                          <span style={{ fontWeight: 600 }}>{student.name || 'N/A'}</span>
                        </div>
                      </td>
                      <td style={{ color: 'var(--text-secondary)' }}>{student.email}</td>
                      <td>
                        <span className="chip" style={{ textTransform: 'capitalize' }}>{student.branch || '—'}</span>
                      </td>
                      <td><StatusBadge status={item.status} /></td>
                      <td style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                        {new Date(item.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </td>
                      <td>
                        {student?.resume?.url || student?.resume?.publicId ? (
                          <button
                            onClick={() => handleViewApplicantResume(student._id || item.userId)}
                            disabled={openingId === (student._id || item.userId)}
                            className="btn btn-ghost btn-sm"
                          >
                            {openingId === (student._id || item.userId) ? 'Opening...' : '📄 View'}
                          </button>
                        ) : (
                          <span style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>
                            Not uploaded
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
};

export default JobApplicants;

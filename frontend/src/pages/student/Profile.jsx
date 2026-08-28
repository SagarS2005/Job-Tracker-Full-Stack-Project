import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import useAuthStore from '../../store/authStore';
import { getCurrentStudent, updateStudentAccount, updateStudentResume, getStudentResumeUrl } from '../../api/studentApi';
import Sidebar from '../../components/Sidebar';
import Loader from '../../components/Loader';

const StudentProfile = () => {
  const { updateUser } = useAuthStore();
  // Use local state for profile so resume always shows from fresh API data
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [resumeUploading, setResumeUploading] = useState(false);
  const [resumeOpening, setResumeOpening] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const fetchProfile = async () => {
    try {
      const res = await getCurrentStudent();
      const u = res.data.data;
      setProfile(u);
      reset({ name: u.name, email: u.email, branch: u.branch, batch: u.batch });
      updateUser(u);
    } catch (_) {
      setError('Failed to load profile.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProfile(); }, []);

  const onSave = async (data) => {
    setSaving(true); setMessage(''); setError('');
    try {
      const res = await updateStudentAccount(data);
      const updated = res.data.data;
      setProfile((prev) => ({ ...prev, ...updated }));
      updateUser(updated);
      setMessage('Profile updated successfully.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setResumeUploading(true); setMessage(''); setError('');
    try {
      const formData = new FormData();
      formData.append('resume', file);
      const res = await updateStudentResume(formData);
      const updated = res.data.data;
      setProfile((prev) => ({ ...prev, resume: updated.resume }));
      updateUser({ resume: updated.resume });
      setMessage('Resume updated successfully.');
    } catch (err) {
      setError(err.response?.data?.message || 'Resume upload failed. Please try again.');
    } finally {
      setResumeUploading(false);
      e.target.value = '';
    }
  };

  const handleViewResume = async () => {
    setResumeOpening(true);
    setError('');
    try {
      const res = await getStudentResumeUrl();
      const signedUrl = res.data.data.url;
      window.open(signedUrl, '_blank', 'noreferrer');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not open resume. Please try again.');
    } finally {
      setResumeOpening(false);
    }
  };

  if (loading) return <div className="app-layout"><Sidebar /><Loader fullscreen /></div>;

  const resumeUrl = profile?.resume?.url;

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content animate-fade-slide-in">
        <div className="page-header">
          <div>
            <h2 className="page-title">My Profile</h2>
            <p className="page-subtitle">Update your personal information and resume</p>
          </div>
        </div>

        {message && (
          <div className="alert alert-success mb-16" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            {message}
            <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit', marginLeft: '8px' }} onClick={() => setMessage('')}>✕</button>
          </div>
        )}
        {error && (
          <div className="alert alert-error mb-16">{error}</div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '20px', alignItems: 'start' }}>

          {/* Account Details */}
          <div className="glass-card" style={{ padding: '24px' }}>
            <h3 style={{ marginBottom: '18px' }}>Account Details</h3>

            <form onSubmit={handleSubmit(onSave)} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input
                    id="profile-name"
                    type="text"
                    className="form-input"
                    placeholder="Your full name"
                    {...register('name', { required: 'Name is required' })}
                  />
                  {errors.name && <span className="form-error">{errors.name.message}</span>}
                </div>
                <div className="form-group">
                  <label className="form-label">Email Address</label>
                  <input
                    id="profile-email"
                    type="email"
                    className="form-input"
                    placeholder="you@example.com"
                    {...register('email', { required: 'Email is required' })}
                  />
                  {errors.email && <span className="form-error">{errors.email.message}</span>}
                </div>
              </div>

              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Branch / Department</label>
                  <input
                    id="profile-branch"
                    type="text"
                    className="form-input"
                    placeholder="e.g. Computer Science"
                    {...register('branch', { required: 'Branch is required' })}
                  />
                  {errors.branch && <span className="form-error">{errors.branch.message}</span>}
                </div>
                <div className="form-group">
                  <label className="form-label">Batch Year</label>
                  <input
                    id="profile-batch"
                    type="number"
                    className="form-input"
                    placeholder="e.g. 2025"
                    {...register('batch', { required: 'Batch year is required' })}
                  />
                  {errors.batch && <span className="form-error">{errors.batch.message}</span>}
                </div>
              </div>

              <div>
                <button
                  id="profile-save"
                  type="submit"
                  className="btn btn-primary"
                  disabled={saving}
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>

          {/* Resume */}
          <div className="glass-card" style={{ padding: '22px' }}>
            <h3 style={{ marginBottom: '16px' }}>Resume</h3>

            {resumeUrl ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {/* Current resume preview */}
                <div style={{
                  padding: '16px',
                  background: 'var(--bg-elevated)',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border)',
                  textAlign: 'center',
                }}>
                  <div style={{ fontSize: '1.8rem', marginBottom: '8px' }}>📄</div>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '12px' }}>
                    Current resume on file
                  </p>
                  <button
                    onClick={handleViewResume}
                    disabled={resumeOpening}
                    className="btn btn-secondary btn-sm btn-full"
                  >
                    {resumeOpening ? 'Opening...' : 'View / Download Resume ↗'}
                  </button>
                </div>

                {/* Update resume */}
                <div>
                  <label className="form-label" style={{ marginBottom: '6px', display: 'block' }}>
                    Update Resume
                  </label>
                  <input
                    id="resume-upload"
                    type="file"
                    accept=".pdf,.doc,.docx"
                    onChange={handleResumeUpload}
                    disabled={resumeUploading}
                    className="form-input"
                    style={{ cursor: 'pointer', fontSize: '0.8rem' }}
                  />
                  {resumeUploading && (
                    <p style={{ fontSize: '0.78rem', color: 'var(--accent)', marginTop: '6px' }}>
                      Uploading...
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <div>
                <div className="empty-state" style={{ padding: '16px 0' }}>
                  <div className="empty-state-icon">📎</div>
                  <p className="empty-state-desc">No resume on file yet.</p>
                </div>
                <div className="form-group">
                  <label className="form-label">Upload Resume (PDF / DOC)</label>
                  <input
                    id="resume-upload-new"
                    type="file"
                    accept=".pdf,.doc,.docx"
                    onChange={handleResumeUpload}
                    disabled={resumeUploading}
                    className="form-input"
                    style={{ cursor: 'pointer', fontSize: '0.8rem' }}
                  />
                  {resumeUploading && (
                    <p style={{ fontSize: '0.78rem', color: 'var(--accent)', marginTop: '6px' }}>
                      Uploading...
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default StudentProfile;

import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import useAuthStore from '../../store/authStore';
import { getCurrentRecruiter, updateRecruiterAccount } from '../../api/recruiterApi';
import Sidebar from '../../components/Sidebar';
import Loader from '../../components/Loader';

const RecruiterProfile = () => {
  const { user, updateUser } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  useEffect(() => {
    (async () => {
      try {
        const res = await getCurrentRecruiter();
        const u = res.data.data;
        reset({ name: u.name, email: u.email, companyName: u.companyName });
        updateUser(u);
      } catch (_) {} finally {
        setLoading(false);
      }
    })();
  }, []);

  const onSave = async (data) => {
    setSaving(true); setMessage(''); setError('');
    try {
      const res = await updateRecruiterAccount(data);
      updateUser(res.data.data);
      setMessage('Profile updated successfully!');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="app-layout"><Sidebar /><Loader fullscreen /></div>;

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content animate-fade-slide-in">
        <div className="page-header">
          <div>
            <h2 className="page-title">Recruiter Profile</h2>
            <p className="page-subtitle">Manage your account information</p>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: '20px', alignItems: 'start' }}>
          <div className="glass-card" style={{ padding: '28px' }}>
            <h3 style={{ marginBottom: '20px' }}>Account Details</h3>
            {message && <div className="alert alert-success mb-16">{message}</div>}
            {error && <div className="alert alert-error mb-16">{error}</div>}
            <form onSubmit={handleSubmit(onSave)} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input id="rec-profile-name" type="text" className="form-input"
                  {...register('name', { required: 'Required' })} />
                {errors.name && <span className="form-error">{errors.name.message}</span>}
              </div>
              <div className="form-group">
                <label className="form-label">Company Name</label>
                <input id="rec-profile-company" type="text" className="form-input"
                  {...register('companyName', { required: 'Required' })} />
                {errors.companyName && <span className="form-error">{errors.companyName.message}</span>}
              </div>
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input id="rec-profile-email" type="email" className="form-input"
                  {...register('email', { required: 'Required' })} />
                {errors.email && <span className="form-error">{errors.email.message}</span>}
              </div>
              <button id="rec-profile-save" type="submit" className="btn btn-primary" style={{ width: 'fit-content' }} disabled={saving}>
                {saving ? 'Saving...' : '💾 Save Changes'}
              </button>
            </form>
          </div>

          {/* Info card */}
          <div className="glass-card" style={{ padding: '24px' }}>
            <div style={{
              width: '64px', height: '64px', borderRadius: '50%',
              background: 'var(--accent-gradient)', display: 'flex',
              alignItems: 'center', justifyContent: 'center',
              fontSize: '1.6rem', fontWeight: 700, color: '#fff',
              margin: '0 auto 16px', boxShadow: '0 4px 20px var(--accent-glow)',
            }}>
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text-primary)', marginBottom: '4px' }}>{user?.name}</div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>{user?.email}</div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>🏢 {user?.companyName}</div>
            </div>
            <hr className="divider" />
            <div style={{ textAlign: 'center', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              <span className="chip" style={{ background: 'rgba(34,197,94,.12)', color: '#22c55e', borderColor: 'rgba(34,197,94,.3)' }}>
                Recruiter Account
              </span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default RecruiterProfile;

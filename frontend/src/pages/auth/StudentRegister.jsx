import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import useAuthStore from '../../store/authStore';
import { registerStudent } from '../../api/studentApi';
import ThemeToggle from '../../components/ThemeToggle';
import { LogoIcon, UserIcon, EyeIcon, EyeOffIcon } from '../../components/Icons';
import './Auth.css';

const StudentRegister = () => {
  const navigate = useNavigate();
  const { setAuth } = useAuthStore();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm();

  const onSubmit = async (data) => {
    setError('');
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('name', data.name);
      formData.append('email', data.email);
      formData.append('password', data.password);
      formData.append('branch', data.branch);
      formData.append('batch', data.batch);
      formData.append('resume', data.resume[0]);

      const res = await registerStudent(formData);
      // After registration, auto-login by navigating to login
      navigate('/auth/student/login');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-nav">
        <Link to="/" className="auth-brand"><LogoIcon size={18} /> <span>JobTrackr</span></Link>
        <ThemeToggle />
      </div>

      <div className="auth-card glass-card animate-scale-in" style={{ maxWidth: '560px' }}>
        <div className="auth-header">
          <div className="auth-icon"><UserIcon size={24} /></div>
          <h2>Create Student Account</h2>
          <p>Start tracking your applications today.</p>
        </div>

        {error && <div className="alert alert-error mb-16">{error}</div>}

        <form onSubmit={handleSubmit(onSubmit)} className="auth-form">
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input
                id="reg-name"
                type="text"
                className="form-input"
                placeholder="Sagar Sahu"
                {...register('name', { required: 'Name is required' })}
              />
              {errors.name && <span className="form-error">{errors.name.message}</span>}
            </div>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                id="reg-email"
                type="email"
                className="form-input"
                placeholder="you@example.com"
                {...register('email', { required: 'Email is required' })}
              />
              {errors.email && <span className="form-error">{errors.email.message}</span>}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <div className="password-input-wrapper">
              <input
                id="reg-password"
                type={showPassword ? 'text' : 'password'}
                className="form-input"
                placeholder="Min 6 characters"
                {...register('password', { required: 'Password is required', minLength: { value: 6, message: 'Min 6 characters' } })}
              />
              <button
                type="button"
                className="password-toggle-btn"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOffIcon size={16} /> : <EyeIcon size={16} />}
              </button>
            </div>
            {errors.password && <span className="form-error">{errors.password.message}</span>}
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Branch / Department</label>
              <input
                id="reg-branch"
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
                id="reg-batch"
                type="number"
                className="form-input"
                placeholder="e.g. 2025"
                {...register('batch', { required: 'Batch is required', min: { value: 2000, message: 'Invalid year' } })}
              />
              {errors.batch && <span className="form-error">{errors.batch.message}</span>}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Resume (PDF/DOC)</label>
            <input
              id="reg-resume"
              type="file"
              className="form-input"
              accept=".pdf,.doc,.docx"
              style={{ cursor: 'pointer' }}
              {...register('resume', { required: 'Resume is required' })}
            />
            {errors.resume && <span className="form-error">{errors.resume.message}</span>}
          </div>

          <button
            id="student-register-submit"
            type="submit"
            className="btn btn-primary btn-full btn-lg"
            disabled={loading}
          >
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <div className="auth-footer">
          <p>Already have an account? <Link to="/auth/student/login">Login here</Link></p>
          <p className="auth-switch-role">Are you a recruiter? <Link to="/auth/recruiter/register">Recruiter Sign Up →</Link></p>
        </div>
      </div>
    </div>
  );
};

export default StudentRegister;

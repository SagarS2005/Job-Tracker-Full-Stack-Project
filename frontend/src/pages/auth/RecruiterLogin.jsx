import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import useAuthStore from '../../store/authStore';
import { loginRecruiter } from '../../api/recruiterApi';
import ThemeToggle from '../../components/ThemeToggle';
import './Auth.css';

const RecruiterLogin = () => {
  const navigate = useNavigate();
  const { setAuth } = useAuthStore();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm();

  const onSubmit = async (data) => {
    setError('');
    setLoading(true);
    try {
      const res = await loginRecruiter(data);
      const { user } = res.data.data;
      setAuth(user, 'recruiter');
      navigate('/recruiter/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-glow auth-glow-recruiter-1" />
      <div className="auth-glow auth-glow-recruiter-2" />

      <div className="auth-nav">
        <Link to="/" className="auth-brand">🚀 <span>JobTrackr</span></Link>
        <ThemeToggle />
      </div>

      <div className="auth-card glass-card animate-scale-in">
        <div className="auth-header">
          <div className="auth-icon recruiter">🏢</div>
          <h2>Recruiter Login</h2>
          <p>Manage your jobs and applicants.</p>
        </div>

        {error && <div className="alert alert-error mb-16">{error}</div>}

        <form onSubmit={handleSubmit(onSubmit)} className="auth-form">
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              id="recruiter-login-email"
              type="email"
              className="form-input"
              placeholder="recruiter@company.com"
              {...register('email', { required: 'Email is required' })}
            />
            {errors.email && <span className="form-error">{errors.email.message}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              id="recruiter-login-password"
              type="password"
              className="form-input"
              placeholder="Your password"
              {...register('password', { required: 'Password is required' })}
            />
            {errors.password && <span className="form-error">{errors.password.message}</span>}
          </div>

          <button
            id="recruiter-login-submit"
            type="submit"
            className="btn btn-primary btn-full btn-lg"
            disabled={loading}
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <div className="auth-footer">
          <p>Don't have an account? <Link to="/auth/recruiter/register">Register here</Link></p>
          <p className="auth-switch-role">Are you a student? <Link to="/auth/student/login">Student Login →</Link></p>
        </div>
      </div>
    </div>
  );
};

export default RecruiterLogin;

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import useAuthStore from '../../store/authStore';
import { loginStudent } from '../../api/studentApi';
import ThemeToggle from '../../components/ThemeToggle';
import { LogoIcon, UserIcon, EyeIcon, EyeOffIcon } from '../../components/Icons';
import './Auth.css';

const StudentLogin = () => {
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
      const res = await loginStudent(data);
      const { user } = res.data.data;
      setAuth(user, 'student');
      navigate('/student/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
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

      <div className="auth-card glass-card animate-scale-in">
        <div className="auth-header">
          <div className="auth-icon"><UserIcon size={24} /></div>
          <h2>Student Login</h2>
          <p>Welcome back! Track your applications.</p>
        </div>

        {error && <div className="alert alert-error mb-16">{error}</div>}

        <form onSubmit={handleSubmit(onSubmit)} className="auth-form">
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              id="student-login-email"
              type="email"
              className="form-input"
              placeholder="you@example.com"
              {...register('email', { required: 'Email is required' })}
            />
            {errors.email && <span className="form-error">{errors.email.message}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <div className="password-input-wrapper">
              <input
                id="student-login-password"
                type={showPassword ? 'text' : 'password'}
                className="form-input"
                placeholder="Your password"
                {...register('password', { required: 'Password is required' })}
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

          <button
            id="student-login-submit"
            type="submit"
            className="btn btn-primary btn-full btn-lg"
            disabled={loading}
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <div className="auth-footer">
          <p>Don't have an account? <Link to="/auth/student/register">Register here</Link></p>
          <p className="auth-switch-role">Are you a recruiter? <Link to="/auth/recruiter/login">Recruiter Login →</Link></p>
        </div>
      </div>
    </div>
  );
};

export default StudentLogin;

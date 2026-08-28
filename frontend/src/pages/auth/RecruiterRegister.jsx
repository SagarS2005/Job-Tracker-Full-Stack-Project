import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { registerRecruiter } from '../../api/recruiterApi';
import ThemeToggle from '../../components/ThemeToggle';
import { LogoIcon, BuildingIcon, EyeIcon, EyeOffIcon } from '../../components/Icons';
import './Auth.css';

const RecruiterRegister = () => {
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm();

  const onSubmit = async (data) => {
    setError('');
    setLoading(true);
    try {
      await registerRecruiter(data);
      navigate('/auth/recruiter/login');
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

      <div className="auth-card glass-card animate-scale-in">
        <div className="auth-header">
          <div className="auth-icon recruiter"><BuildingIcon size={24} /></div>
          <h2>Create Recruiter Account</h2>
          <p>Post jobs and find the best talent.</p>
        </div>

        {error && <div className="alert alert-error mb-16">{error}</div>}

        <form onSubmit={handleSubmit(onSubmit)} className="auth-form">
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input
              id="rec-reg-name"
              type="text"
              className="form-input"
              placeholder="Your full name"
              {...register('name', { required: 'Name is required' })}
            />
            {errors.name && <span className="form-error">{errors.name.message}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">Company Name</label>
            <input
              id="rec-reg-company"
              type="text"
              className="form-input"
              placeholder="e.g. Infosys, TCS, Startup Inc."
              {...register('companyName', { required: 'Company name is required' })}
            />
            {errors.companyName && <span className="form-error">{errors.companyName.message}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              id="rec-reg-email"
              type="email"
              className="form-input"
              placeholder="recruiter@company.com"
              {...register('email', { required: 'Email is required' })}
            />
            {errors.email && <span className="form-error">{errors.email.message}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <div className="password-input-wrapper">
              <input
                id="rec-reg-password"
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

          <button
            id="recruiter-register-submit"
            type="submit"
            className="btn btn-primary btn-full btn-lg"
            disabled={loading}
          >
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <div className="auth-footer">
          <p>Already have an account? <Link to="/auth/recruiter/login">Login here</Link></p>
          <p className="auth-switch-role">Are you a student? <Link to="/auth/student/register">Student Sign Up →</Link></p>
        </div>
      </div>
    </div>
  );
};

export default RecruiterRegister;

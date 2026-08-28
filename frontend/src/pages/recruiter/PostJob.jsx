import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { postJob } from '../../api/jobApi';
import Sidebar from '../../components/Sidebar';

const EMPLOYMENT_TYPES = ['full-time', 'part-time', 'internship', 'contract'];

const PostJob = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [skillInput, setSkillInput] = useState('');
  const [skills, setSkills] = useState([]);
  const { register, handleSubmit, formState: { errors } } = useForm();

  const addSkill = (e) => {
    e.preventDefault();
    const trimmed = skillInput.trim();
    if (trimmed && !skills.includes(trimmed)) {
      setSkills([...skills, trimmed]);
      setSkillInput('');
    }
  };
  const removeSkill = (skill) => setSkills(skills.filter((s) => s !== skill));

  const onSubmit = async (data) => {
    if (skills.length === 0) { setError('At least one skill is required.'); return; }
    setLoading(true); setError('');
    try {
      await postJob({
        ...data,
        skills,
        salary: {
          min: Number(data.salaryMin),
          max: Number(data.salaryMax),
          currency: 'INR',
        },
      });
      navigate('/recruiter/my-jobs');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to post job.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content animate-fade-slide-in">
        <div className="page-header">
          <div>
            <h2 className="page-title">Post a New Job</h2>
            <p className="page-subtitle">Fill in the details to attract the right candidates</p>
          </div>
        </div>

        <div className="glass-card" style={{ padding: '32px', maxWidth: '760px' }}>
          {error && <div className="alert alert-error mb-16">{error}</div>}

          <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div className="form-group">
              <label className="form-label">Job Title *</label>
              <input
                id="job-title"
                type="text"
                className="form-input"
                placeholder="e.g. Frontend Developer Intern"
                {...register('title', { required: 'Job title is required' })}
              />
              {errors.title && <span className="form-error">{errors.title.message}</span>}
            </div>

            <div className="form-group">
              <label className="form-label">Job Description *</label>
              <textarea
                id="job-desc"
                className="form-textarea"
                rows={5}
                placeholder="Describe the role, responsibilities, and requirements..."
                {...register('description', { required: 'Description is required' })}
              />
              {errors.description && <span className="form-error">{errors.description.message}</span>}
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Location *</label>
                <input
                  id="job-location"
                  type="text"
                  className="form-input"
                  placeholder="e.g. Bangalore / Remote"
                  {...register('location', { required: 'Location is required' })}
                />
                {errors.location && <span className="form-error">{errors.location.message}</span>}
              </div>
              <div className="form-group">
                <label className="form-label">Employment Type *</label>
                <select id="job-type" className="form-select" {...register('employmentType', { required: 'Type is required' })}>
                  {EMPLOYMENT_TYPES.map((t) => (
                    <option key={t} value={t} style={{ textTransform: 'capitalize' }}>{t}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Min Salary (₹ per year)</label>
                <input
                  id="job-salary-min"
                  type="number"
                  className="form-input"
                  placeholder="e.g. 300000"
                  min="0"
                  {...register('salaryMin')}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Max Salary (₹ per year)</label>
                <input
                  id="job-salary-max"
                  type="number"
                  className="form-input"
                  placeholder="e.g. 600000"
                  min="0"
                  {...register('salaryMax')}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Application Deadline *</label>
              <input
                id="job-deadline"
                type="date"
                className="form-input"
                min={new Date().toISOString().split('T')[0]}
                {...register('deadline', { required: 'Deadline is required' })}
              />
              {errors.deadline && <span className="form-error">{errors.deadline.message}</span>}
            </div>

            {/* Skills */}
            <div className="form-group">
              <label className="form-label">Required Skills *</label>
              <div style={{ display: 'flex', gap: '8px' }}>
                <input
                  id="skill-input"
                  type="text"
                  className="form-input"
                  placeholder="Add a skill and press Enter"
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') addSkill(e); }}
                />
                <button className="btn btn-secondary" onClick={addSkill} style={{ flexShrink: 0 }}>Add</button>
              </div>
              {skills.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '10px' }}>
                  {skills.map((s) => (
                    <span
                      key={s}
                      className="chip"
                      style={{ cursor: 'pointer', color: 'var(--accent-1)', borderColor: 'rgba(99,102,241,.3)' }}
                      onClick={() => removeSkill(s)}
                      title="Click to remove"
                    >
                      {s} ✕
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div style={{ display: 'flex', gap: '12px' }}>
              <button type="button" className="btn btn-secondary" onClick={() => navigate('/recruiter/my-jobs')}>
                Cancel
              </button>
              <button id="post-job-submit" type="submit" className="btn btn-primary btn-lg" disabled={loading}>
                {loading ? 'Posting...' : '🚀 Post Job'}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
};

export default PostJob;

import React from 'react';
import { MapPinIcon, BanknoteIcon, CalendarIcon, BuildingIcon } from './Icons';

const typeColors = {
  'full-time': { bg: 'rgba(99,102,241,.15)', color: '#6366f1' },
  'part-time': { bg: 'rgba(234,179,8,.15)',  color: '#eab308' },
  internship:  { bg: 'rgba(34,197,94,.15)',  color: '#22c55e' },
  contract:    { bg: 'rgba(249,115,22,.15)', color: '#f97316' },
};

const JobCard = ({ job, onApply, actionLabel = 'Apply Now', actionDisabled = false }) => {
  const type = job?.employmentType || 'full-time';
  const colors = typeColors[type] || typeColors['full-time'];
  const deadline = job?.deadline ? new Date(job.deadline) : null;
  const isExpired = deadline && deadline < new Date();
  const daysLeft = deadline
    ? Math.ceil((deadline - new Date()) / (1000 * 60 * 60 * 24))
    : null;

  return (
    <div className="glass-card job-card animate-fade-slide-in">
      {/* Header */}
      <div className="job-card-header">
        <div className="job-card-icon">
          {job?.companyName?.[0]?.toUpperCase() || <BuildingIcon size={18} />}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <h3 className="job-card-title">{job?.title}</h3>
          <p className="job-card-company">{job?.companyName || 'Company'}</p>
        </div>
        <span
          className="chip"
          style={{ background: colors.bg, color: colors.color, borderColor: 'transparent', flexShrink: 0 }}
        >
          {type}
        </span>
      </div>

      {/* Meta */}
      <div className="job-card-meta">
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
          <MapPinIcon size={13} /> {job?.location}
        </span>
        {job?.salary?.min && (
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
            <BanknoteIcon size={13} /> {job.salary.currency || 'INR'} {(job.salary.min / 100000).toFixed(1)}–{(job.salary.max / 100000).toFixed(1)} LPA
          </span>
        )}
        {deadline && (
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: isExpired ? '#ef4444' : daysLeft <= 3 ? '#f97316' : 'var(--text-secondary)' }}>
            <CalendarIcon size={13} /> {isExpired ? 'Expired' : `${daysLeft}d left`}
          </span>
        )}
      </div>

      {/* Description */}
      {job?.description && (
        <p className="job-card-desc">{job.description.slice(0, 120)}{job.description.length > 120 ? '…' : ''}</p>
      )}

      {/* Skills */}
      {job?.skills?.length > 0 && (
        <div className="job-card-skills">
          {job.skills.slice(0, 5).map((skill) => (
            <span key={skill} className="chip">{skill}</span>
          ))}
          {job.skills.length > 5 && (
            <span className="chip">+{job.skills.length - 5}</span>
          )}
        </div>
      )}

      {/* Action */}
      {onApply && (
        <button
          className="btn btn-primary btn-full"
          onClick={() => onApply(job)}
          disabled={actionDisabled || isExpired}
          style={{ marginTop: '12px' }}
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
};

export default JobCard;

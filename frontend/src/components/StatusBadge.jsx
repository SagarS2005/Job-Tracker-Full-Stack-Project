import React from 'react';

const StatusBadge = ({ status }) => {
  const normalized = status?.toLowerCase().replace(/_/g, '-') || 'applied';
  const labels = {
    applied: 'Applied',
    shortlisted: 'Shortlisted',
    'interview-scheduled': 'Interview Scheduled',
    interviewed: 'Interviewed',
    selected: 'Selected',
    rejected: 'Rejected',
    withdrawn: 'Withdrawn',
  };

  const dots = {
    applied: '🔵',
    shortlisted: '🟡',
    'interview-scheduled': '🟠',
    interviewed: '🔵',
    selected: '🟢',
    rejected: '🔴',
    withdrawn: '⚫',
  };

  return (
    <span className={`status-badge ${normalized}`}>
      <span style={{ fontSize: '0.6rem' }}>{dots[normalized] || '⚪'}</span>
      {labels[normalized] || status}
    </span>
  );
};

export default StatusBadge;

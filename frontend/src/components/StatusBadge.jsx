import React from 'react';

const StatusBadge = ({ status }) => {
  const normalized = status?.toLowerCase().replace(/_/g, '-') || 'applied';
  const labels = {
    applied: 'Applied',
    shortlisted: 'Shortlisted',
    'interview-scheduled': 'Interview Scheduled',
    interviewed: 'Interviewed',
    selected: 'Selected',
    offered: 'Offered',
    rejected: 'Rejected',
    withdrawn: 'Withdrawn',
  };

  return (
    <span className={`status-badge ${normalized}`}>
      <span className="badge-dot" />
      {labels[normalized] || status}
    </span>
  );
};

export default StatusBadge;

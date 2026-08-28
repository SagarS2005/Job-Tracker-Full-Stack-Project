import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import useAuthStore from '../../store/authStore';
import { getAllApplications } from '../../api/applicationApi';
import Sidebar from '../../components/Sidebar';
import StatusBadge from '../../components/StatusBadge';
import Loader from '../../components/Loader';

const STATUS_COLORS = {
  applied: '#3b82f6',
  shortlisted: '#eab308',
  'interview-scheduled': '#f97316',
  interviewed: '#06b6d4',
  selected: '#22c55e',
  rejected: '#ef4444',
  withdrawn: '#6b7280',
};

const StudentDashboard = () => {
  const { user } = useAuthStore();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await getAllApplications({ limit: 100 });
        setApplications(res.data.data.docs || []);
      } catch (_) {} finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Build chart data
  const statusCount = applications.reduce((acc, app) => {
    acc[app.status] = (acc[app.status] || 0) + 1;
    return acc;
  }, {});
  const chartData = Object.entries(statusCount).map(([name, value]) => ({ name, value }));

  const stats = [
    { label: 'Total Applied', value: applications.length, icon: '📋' },
    { label: 'Shortlisted', value: statusCount.shortlisted || 0, icon: '⭐' },
    { label: 'Interviews', value: (statusCount['interview-scheduled'] || 0) + (statusCount.interviewed || 0), icon: '🎤' },
    { label: 'Offers', value: statusCount.selected || 0, icon: '🎉' },
  ];

  const recent = applications.slice(0, 5);

  if (loading) return (
    <div className="app-layout">
      <Sidebar />
      <Loader fullscreen text="Loading your dashboard..." />
    </div>
  );

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content animate-fade-slide-in">
        {/* Header */}
        <div className="page-header">
          <div>
            <h2 className="page-title">Welcome back, {user?.name?.split(' ')[0]} 👋</h2>
            <p className="page-subtitle">Here's an overview of your application journey</p>
          </div>
          <Link to="/student/jobs" className="btn btn-primary">
            + Browse Jobs
          </Link>
        </div>

        {/* Stats */}
        <div className="stats-grid">
          {stats.map((s) => (
            <div className="glass-card stat-card" key={s.label}>
              <div className="stat-value">{s.value}</div>
              <div className="stat-label">{s.label}</div>
              <div className="stat-icon">{s.icon}</div>
            </div>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.4fr', gap: '20px', alignItems: 'start' }}>
          {/* Pie Chart */}
          <div className="glass-card" style={{ padding: '24px' }}>
            <h3 style={{ marginBottom: '20px' }}>Application Status</h3>
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie
                    data={chartData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%" cy="50%"
                    outerRadius={90}
                    innerRadius={50}
                    paddingAngle={3}
                  >
                    {chartData.map((entry) => (
                      <Cell key={entry.name} fill={STATUS_COLORS[entry.name] || '#6b7280'} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: 'var(--bg-surface)',
                      border: '1px solid var(--border)',
                      borderRadius: '8px',
                      color: 'var(--text-primary)',
                    }}
                  />
                  <Legend
                    formatter={(value) => <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', textTransform: 'capitalize' }}>{value}</span>}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="empty-state" style={{ padding: '32px 0' }}>
                <div className="empty-state-icon">📭</div>
                <p className="empty-state-desc">No applications yet. Start applying!</p>
              </div>
            )}
          </div>

          {/* Recent Applications */}
          <div className="glass-card" style={{ padding: '24px' }}>
            <div className="flex justify-between items-center mb-16">
              <h3>Recent Applications</h3>
              <Link to="/student/applications" className="btn btn-ghost btn-sm">View All →</Link>
            </div>
            {recent.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {recent.map((app) => (
                  <Link
                    to={`/student/applications/${app._id}`}
                    key={app._id}
                    style={{ textDecoration: 'none' }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '12px 14px',
                        background: 'var(--input-bg)',
                        borderRadius: '10px',
                        border: '1px solid var(--border)',
                        transition: 'all 150ms ease',
                        cursor: 'pointer',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.borderColor = 'var(--accent-1)';
                        e.currentTarget.style.background = 'var(--bg-elevated)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.borderColor = 'var(--border)';
                        e.currentTarget.style.background = 'var(--input-bg)';
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                          {app.jobDescription?.title || 'Job Title'}
                        </div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                          {app.jobDescription?.location} · {new Date(app.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                      <StatusBadge status={app.status} />
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="empty-state" style={{ padding: '24px 0' }}>
                <div className="empty-state-icon">📭</div>
                <p className="empty-state-desc">No applications yet.</p>
                <Link to="/student/jobs" className="btn btn-primary btn-sm">Browse Jobs</Link>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default StudentDashboard;

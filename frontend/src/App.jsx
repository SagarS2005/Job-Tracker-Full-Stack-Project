import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import Landing from './pages/Landing';

import StudentLogin    from './pages/auth/StudentLogin';
import StudentRegister from './pages/auth/StudentRegister';
import RecruiterLogin    from './pages/auth/RecruiterLogin';
import RecruiterRegister from './pages/auth/RecruiterRegister';

import StudentDashboard    from './pages/student/Dashboard';
import Jobs                from './pages/student/Jobs';
import Applications        from './pages/student/Applications';
import ApplicationDetail   from './pages/student/ApplicationDetail';
import StudentProfile      from './pages/student/Profile';

import RecruiterDashboard  from './pages/recruiter/Dashboard';
import PostJob             from './pages/recruiter/PostJob';
import MyJobs              from './pages/recruiter/MyJobs';
import JobApplicants       from './pages/recruiter/JobApplicants';
import RecruiterProfile    from './pages/recruiter/Profile';

const App = () => (
  <BrowserRouter>
    <Routes>
      {/* Public */}
      <Route path="/" element={<Landing />} />

      {/* Auth */}
      <Route path="/auth/student/login"        element={<StudentLogin />} />
      <Route path="/auth/student/register"     element={<StudentRegister />} />
      <Route path="/auth/recruiter/login"      element={<RecruiterLogin />} />
      <Route path="/auth/recruiter/register"   element={<RecruiterRegister />} />

      {/* Student */}
      <Route path="/student/dashboard"    element={<ProtectedRoute requiredRole="student"><StudentDashboard /></ProtectedRoute>} />
      <Route path="/student/jobs"         element={<ProtectedRoute requiredRole="student"><Jobs /></ProtectedRoute>} />
      <Route path="/student/applications" element={<ProtectedRoute requiredRole="student"><Applications /></ProtectedRoute>} />
      <Route path="/student/applications/:applicationId" element={<ProtectedRoute requiredRole="student"><ApplicationDetail /></ProtectedRoute>} />
      <Route path="/student/profile"      element={<ProtectedRoute requiredRole="student"><StudentProfile /></ProtectedRoute>} />

      {/* Recruiter */}
      <Route path="/recruiter/dashboard"  element={<ProtectedRoute requiredRole="recruiter"><RecruiterDashboard /></ProtectedRoute>} />
      <Route path="/recruiter/post-job"   element={<ProtectedRoute requiredRole="recruiter"><PostJob /></ProtectedRoute>} />
      <Route path="/recruiter/my-jobs"    element={<ProtectedRoute requiredRole="recruiter"><MyJobs /></ProtectedRoute>} />
      <Route path="/recruiter/jobs/:jobId/applicants" element={<ProtectedRoute requiredRole="recruiter"><JobApplicants /></ProtectedRoute>} />
      <Route path="/recruiter/profile"    element={<ProtectedRoute requiredRole="recruiter"><RecruiterProfile /></ProtectedRoute>} />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  </BrowserRouter>
);

export default App;

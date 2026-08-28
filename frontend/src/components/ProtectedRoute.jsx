import React from 'react';
import { Navigate } from 'react-router-dom';
import useAuthStore from '../store/authStore';

const ProtectedRoute = ({ children, requiredRole }) => {
  const { isLoggedIn, role } = useAuthStore();

  if (!isLoggedIn) return <Navigate to="/" replace />;
  if (requiredRole && role !== requiredRole)
    return <Navigate to={role === 'student' ? '/student/dashboard' : '/recruiter/dashboard'} replace />;

  return children;
};

export default ProtectedRoute;

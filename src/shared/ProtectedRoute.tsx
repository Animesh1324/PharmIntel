import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../features/auth/useAuth';
import LoadingPlaceholder from './LoadingPlaceholder';

interface ProtectedRouteProps {
  component: React.ComponentType;
}

/**
 * ProtectedRoute Component
 * Wraps routes that require authentication
 * - If authenticated: renders the component
 * - If not authenticated: redirects to login
 * - While loading: shows loading placeholder
 */
const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ component: Component }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return <LoadingPlaceholder />;
  }

  return isAuthenticated ? <Component /> : <Navigate to="/landing" replace />;
};

export default ProtectedRoute;

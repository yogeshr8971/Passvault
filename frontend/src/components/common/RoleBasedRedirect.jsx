import { Navigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import LoadingSpinner from './LoadingSpinner';

/**
 * RoleBasedRedirect — smart root/wildcard redirect based on role.
 * - Not authenticated → /login
 * - ADMIN → /admin
 * - USER → /dashboard
 */
export default function RoleBasedRedirect() {
  const { isAuthenticated, isAdmin, loading } = useAuth();

  if (loading) {
    return <LoadingSpinner fullScreen label="Loading..." />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Navigate to={isAdmin ? '/admin' : '/dashboard'} replace />;
}

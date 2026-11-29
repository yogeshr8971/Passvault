import { Outlet } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import LoadingSpinner from './LoadingSpinner';

/**
 * UserOnlyRoute — allows both regular users AND admins to access vault routes.
 * Admins can also store their own credentials in the vault.
 */
export default function UserOnlyRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return <LoadingSpinner fullScreen label="Verifying account access..." />;
  }

  // ProtectedRoute handles redirect to /login if not authenticated
  return children || <Outlet />;
}

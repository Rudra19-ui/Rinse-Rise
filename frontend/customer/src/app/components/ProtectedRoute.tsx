import { Navigate, useLocation } from 'react-router';
import { useAppSelector } from '../../store/hooks';
import { LoadingBubble } from './LoadingBubble';

export function ProtectedRoute({ children, adminOnly = false }: { children: React.ReactNode; adminOnly?: boolean }) {
  const { isAuthenticated, user, loading } = useAppSelector((s) => s.auth);
  const location = useLocation();

  if (loading) return <LoadingBubble fullScreen message="Checking session..." />;

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (adminOnly && user?.role !== 'admin') {
    return <Navigate to="/app" replace />;
  }

  return <>{children}</>;
}

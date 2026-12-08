import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, requiredRole }) {
  const { token, role } = useAuth();
  const location = useLocation();

  if (!token) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (requiredRole && role !== requiredRole) {
    const destination = role === 'doctor'
      ? '/doctor'
      : role === 'patient'
        ? '/'
        : '/login';
    return <Navigate to={destination} replace />;
  }

  return children;
}

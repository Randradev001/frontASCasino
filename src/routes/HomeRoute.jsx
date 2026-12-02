import { Navigate } from 'react-router-dom';
import { useAuth } from 'contexts/AuthContext';
import { hasProgram } from './PermissionRoute';

export default function HomeRoute() {
  const { permissions } = useAuth();
  if (hasProgram(permissions, 2, 1, 1)) return <Navigate to="/dashboard/default" replace />;
  if (hasProgram(permissions, 2, 1, 3)) return <Navigate to="/dashboard/casino" replace />;
  if (hasProgram(permissions, 2, 1, 2)) return <Navigate to="/dashboard/mis-pedidos" replace />;
  return <Navigate to="/personas" replace />;
}

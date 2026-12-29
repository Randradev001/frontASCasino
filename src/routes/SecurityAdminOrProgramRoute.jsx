import PropTypes from 'prop-types';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from 'contexts/AuthContext';
import { hasProgram } from './PermissionRoute';

export default function SecurityAdminOrProgramRoute({ children, system, module, program }) {
  const { session } = useAuth();
  const location = useLocation();
  const allowed = Boolean(session?.security?.canManage) || hasProgram(session?.permissions, system, module, program);

  if (!allowed) return <Navigate to="/dashboard/default" replace state={{ from: location }} />;
  return children;
}

SecurityAdminOrProgramRoute.propTypes = {
  children: PropTypes.node.isRequired,
  system: PropTypes.number.isRequired,
  module: PropTypes.number.isRequired,
  program: PropTypes.number.isRequired
};

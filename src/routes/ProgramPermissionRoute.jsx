import PropTypes from 'prop-types';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from 'contexts/AuthContext';

const hasProgramPermission = (programs, required) =>
  (programs || []).some(
    (program) =>
      Number(program.SistCod) === required.sistema &&
      Number(program.Modcod) === required.modulo &&
      Number(program.ProgCod) === required.programa
  );

export default function ProgramPermissionRoute({ children, sistema, modulo, programa }) {
  const { session } = useAuth();
  const location = useLocation();
  const allowed = hasProgramPermission(session?.permissions?.programas, { sistema, modulo, programa });

  if (!allowed) return <Navigate to="/dashboard/default" replace state={{ from: location }} />;
  return children;
}

ProgramPermissionRoute.propTypes = {
  children: PropTypes.node.isRequired,
  sistema: PropTypes.number.isRequired,
  modulo: PropTypes.number.isRequired,
  programa: PropTypes.number.isRequired
};

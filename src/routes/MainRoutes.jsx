import { lazy } from 'react';

import Loadable from 'components/Loadable';
import DashboardLayout from 'layout/Dashboard';
import ProtectedRoute from './ProtectedRoute';
import ProgramPermissionRoute from './ProgramPermissionRoute';
import SecurityAdminOrProgramRoute from './SecurityAdminOrProgramRoute';
import SecurityAdminRoute from './SecurityAdminRoute';
import PermissionRoute from './PermissionRoute';
import HomeRoute from './HomeRoute';
import RouteErrorPage from './RouteErrorPage';

const DashboardDefault = Loadable(lazy(() => import('pages/dashboard/default')));
const SecurityCatalogPage = Loadable(lazy(() => import('pages/seguridad/SecurityCatalogPage')));
const SecurityCompositePage = Loadable(lazy(() => import('pages/seguridad/SecurityCompositePage')));
const UserAssignmentsPage = Loadable(lazy(() => import('pages/seguridad/UserAssignmentsPage')));
const UserAssignmentActionsPage = Loadable(lazy(() => import('pages/seguridad/UserAssignmentActionsPage')));
const PersonasPage = Loadable(lazy(() => import('pages/personas/PersonasPage')));
const PersonaDetailPage = Loadable(lazy(() => import('pages/personas/PersonaDetailPage')));
const NewOrderPage = Loadable(lazy(() => import('pages/casino/NewOrderPage')));
const OrderHistoryPage = Loadable(lazy(() => import('pages/casino/OrderHistoryPage')));
const CasinoRequestsPage = Loadable(lazy(() => import('pages/casino/CasinoRequestsPage')));
const CasinoMasterPage = Loadable(lazy(() => import('pages/casino/CasinoMasterPage')));
const CasinoAnnualReportPage = Loadable(lazy(() => import('pages/casino/CasinoAnnualReportPage')));
const CasinoGeneralDownloadPage = Loadable(lazy(() => import('pages/casino/CasinoGeneralDownloadPage')));
const CasinoMailStatusPage = Loadable(lazy(() => import('pages/casino/CasinoMailStatusPage')));
const CasinoLoadPage = Loadable(lazy(() => import('pages/casino/CasinoLoadPage')));
const CasinoRequestersPage = Loadable(lazy(() => import('pages/casino/CasinoRequestersPage')));
const ProfileDashboardPage = Loadable(lazy(() => import('pages/casino/ProfileDashboardPage')));

const MainRoutes = {
  path: '/',
  errorElement: <RouteErrorPage />,
  element: (
    <ProtectedRoute>
      <DashboardLayout />
    </ProtectedRoute>
  ),
  children: [
    { path: '/', element: <HomeRoute /> },
    {
      path: 'dashboard',
      children: [
        {
          path: 'default',
          element: (
            <PermissionRoute system={2} module={1} program={1}>
              <DashboardDefault />
            </PermissionRoute>
          )
        },
        {
          path: 'mis-pedidos',
          element: (
            <PermissionRoute system={2} module={1} program={2}>
              <ProfileDashboardPage profile="person" />
            </PermissionRoute>
          )
        },
        {
          path: 'casino',
          element: (
            <PermissionRoute system={2} module={1} program={3}>
              <ProfileDashboardPage profile="casino" />
            </PermissionRoute>
          )
        }
      ]
    },
    { path: 'personas', element: <PersonasPage /> },
    { path: 'personas/:rut', element: <PersonaDetailPage /> },
    { path: 'casino/pedidos/nuevo', element: <NewOrderPage /> },
    { path: 'casino/pedidos/historial', element: <OrderHistoryPage /> },
    { path: 'casino/solicitudes', element: <CasinoRequestsPage /> },
    { path: 'casino/maestros/casinos', element: <CasinoMasterPage catalog="casinos" /> },
    { path: 'casino/maestros/destinos', element: <CasinoMasterPage catalog="destinos" /> },
    { path: 'casino/maestros/motivos', element: <CasinoMasterPage catalog="motivos" /> },
    { path: 'casino/maestros/tipos-producto', element: <CasinoMasterPage catalog="tipos-producto" /> },
    { path: 'casino/maestros/productos', element: <CasinoMasterPage catalog="productos" /> },
    { path: 'casino/maestros/solicitantes', element: <CasinoRequestersPage /> },
    { path: 'casino/cargas', element: <CasinoLoadPage /> },
    { path: 'casino/consultas/tipo-producto', element: <CasinoAnnualReportPage report="tipo-producto" /> },
    { path: 'casino/consultas/centro-costo', element: <CasinoAnnualReportPage report="centro-costo" /> },
    { path: 'casino/consultas/persona', element: <CasinoAnnualReportPage report="persona" /> },
    { path: 'casino/consultas/motivo', element: <CasinoAnnualReportPage report="motivo" /> },
    { path: 'casino/consultas/descarga-general', element: <CasinoGeneralDownloadPage /> },
    { path: 'casino/correos', element: <CasinoMailStatusPage /> },
    {
      path: 'seguridad/empresas',
      element: (
        <ProgramPermissionRoute sistema={1} modulo={1} programa={1}>
          <SecurityCatalogPage catalogName="empresas" />
        </ProgramPermissionRoute>
      )
    },
    {
      path: 'seguridad/usuarios',
      element: (
        <SecurityAdminOrProgramRoute system={1} module={1} program={5}>
          <SecurityCatalogPage catalogName="usuarios" />
        </SecurityAdminOrProgramRoute>
      )
    },
    {
      path: 'seguridad/usuarios-copia',
      element: (
        <SecurityAdminRoute>
          <SecurityCatalogPage catalogName="usuariosPorEmpresa" />
        </SecurityAdminRoute>
      )
    },
    {
      path: 'seguridad/roles',
      element: (
        <SecurityAdminRoute>
          <SecurityCompositePage
            catalogs={[
              { name: 'roles', label: 'Roles' },
              { name: 'rolesUsuarios', label: 'Roles por usuario' }
            ]}
          />
        </SecurityAdminRoute>
      )
    },
    {
      path: 'seguridad/sistemas',
      element: (
        <SecurityAdminRoute>
          <SecurityCatalogPage catalogName="sistemas" />
        </SecurityAdminRoute>
      )
    },
    {
      path: 'seguridad/modulos',
      element: (
        <SecurityAdminRoute>
          <SecurityCatalogPage catalogName="modulos" />
        </SecurityAdminRoute>
      )
    },
    {
      path: 'seguridad/programas',
      element: (
        <SecurityAdminRoute>
          <SecurityCompositePage
            catalogs={[
              { name: 'programas', label: 'Programas' },
              { name: 'programaAcciones', label: 'Acciones' }
            ]}
          />
        </SecurityAdminRoute>
      )
    },
    {
      path: 'seguridad/asignaciones',
      element: (
        <SecurityAdminRoute>
          <UserAssignmentsPage />
        </SecurityAdminRoute>
      )
    },
    {
      path: 'seguridad/asignaciones/acciones',
      element: (
        <SecurityAdminRoute>
          <UserAssignmentActionsPage />
        </SecurityAdminRoute>
      )
    },
    {
      path: 'seguridad/niveles',
      element: (
        <SecurityAdminRoute>
          <SecurityCatalogPage catalogName="niveles" />
        </SecurityAdminRoute>
      )
    }
  ]
};

export default MainRoutes;

import DashboardOutlined from '@ant-design/icons/DashboardOutlined';
import { resolveProgramRoute } from 'menu-items/authorizedMenu';
import { hasProgram } from 'routes/PermissionRoute';

export const buildShortcuts = (systems, permissions) => {
  const dashboardModule = systems.find((system) => Number(system.sistCod) === 2)?.modulos?.find((module) => Number(module.modCod) === 1);
  const dashboardItem = (code, id) => {
    if (!hasProgram(permissions, 2, 1, code)) return null;
    const program = dashboardModule?.programas?.find((item) => Number(item.progCod) === code);
    const url = resolveProgramRoute(program?.llamadoGX);
    return url ? { id, title: program.nombre, type: 'item', url, icon: DashboardOutlined } : null;
  };

  const children = [dashboardItem(1, 'admin-dashboard'), dashboardItem(2, 'my-dashboard'), dashboardItem(3, 'casino-dashboard')].filter(
    Boolean
  );
  return children.length ? { id: 'navigation-shortcuts', title: 'Navigation', type: 'group', children } : null;
};

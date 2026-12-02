import { useMemo } from 'react';

import Box from '@mui/material/Box';

import { useAuth } from 'contexts/AuthContext';
import { buildAuthorizedMenu } from 'menu-items/authorizedMenu';
import { buildShortcuts } from 'menu-items/shortcuts';
import NavGroup from './NavGroup';
import QuickAccessCards from '../QuickAccessCards';

export default function Navigation() {
  const { menu, session } = useAuth();
  const [dashboardMenu, authorizedMenu] = useMemo(
    () => [
      buildShortcuts(menu, session?.permissions),
      buildAuthorizedMenu(
        menu.filter((system) => Number(system.sistCod) !== 2),
        session?.security?.canManage
      )
    ],
    [menu, session?.permissions, session?.security?.canManage]
  );

  return (
    <Box sx={{ pt: 2 }}>
      {dashboardMenu && <NavGroup item={dashboardMenu} />}
      <QuickAccessCards />
      {authorizedMenu && <NavGroup item={authorizedMenu} />}
    </Box>
  );
}

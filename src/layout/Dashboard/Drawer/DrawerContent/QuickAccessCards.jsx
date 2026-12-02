import { useMemo } from 'react';
import { Link as RouterLink, useLocation } from 'react-router-dom';

import AppstoreOutlined from '@ant-design/icons/AppstoreOutlined';
import HistoryOutlined from '@ant-design/icons/HistoryOutlined';
import ShoppingCartOutlined from '@ant-design/icons/ShoppingCartOutlined';
import UnorderedListOutlined from '@ant-design/icons/UnorderedListOutlined';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';

import { handlerDrawerOpen, useGetMenuMaster } from 'api/menu';
import { useAuth } from 'contexts/AuthContext';
import { resolveProgramRoute } from 'menu-items/authorizedMenu';
import { hasProgram } from 'routes/PermissionRoute';

const icons = {
  '/casino/solicitudes': UnorderedListOutlined,
  '/casino/pedidos/nuevo': ShoppingCartOutlined,
  '/casino/pedidos/historial': HistoryOutlined
};

const requiredPrograms = {
  '/casino/solicitudes': [55, 1, 10],
  '/casino/pedidos/nuevo': [55, 1, 1]
};

export default function QuickAccessCards() {
  const { menu, permissions } = useAuth();
  const { menuMaster } = useGetMenuMaster();
  const drawerOpen = menuMaster.isDashboardDrawerOpened;
  const compact = useMediaQuery((theme) => theme.breakpoints.down('lg'));
  const { pathname } = useLocation();

  const cards = useMemo(() => {
    const module = menu.find((system) => Number(system.sistCod) === 2)?.modulos?.find((item) => Number(item.modCod) === 2);
    return (module?.programas || [])
      .map((program) => ({ ...program, url: resolveProgramRoute(program.llamadoGX) }))
      .filter((program) => program.url && (!requiredPrograms[program.url] || hasProgram(permissions, ...requiredPrograms[program.url])));
  }, [menu, permissions]);

  if (!cards.length) return null;

  return (
    <Box sx={{ px: drawerOpen ? 2 : 1, pb: 2 }}>
      {drawerOpen && (
        <Typography variant="subtitle2" color="text.secondary" sx={{ px: 1, mb: 1.25 }}>
          Accesos directos
        </Typography>
      )}
      <Stack spacing={1}>
        {cards.map((program) => {
          const Icon = icons[program.url] || AppstoreOutlined;
          const selected = pathname === program.url;
          return (
            <Tooltip key={`quick-${program.progCod}`} title={drawerOpen ? '' : program.nombre} placement="right">
              <Card
                variant="outlined"
                sx={{
                  borderRadius: 2,
                  borderColor: selected ? 'primary.main' : 'divider',
                  bgcolor: selected ? 'primary.lighter' : 'background.paper'
                }}
              >
                <CardActionArea
                  component={RouterLink}
                  to={program.url}
                  aria-label={program.nombre}
                  onClick={() => {
                    if (compact) handlerDrawerOpen(false);
                  }}
                  sx={{ display: 'flex', justifyContent: drawerOpen ? 'flex-start' : 'center', gap: 1.25, p: drawerOpen ? 1.25 : 1 }}
                >
                  <Box sx={{ color: selected ? 'primary.main' : 'secondary.main', display: 'flex', fontSize: '1.2rem' }}>
                    <Icon />
                  </Box>
                  {drawerOpen && (
                    <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary', lineHeight: 1.3 }}>
                      {program.nombre}
                    </Typography>
                  )}
                </CardActionArea>
              </Card>
            </Tooltip>
          );
        })}
      </Stack>
    </Box>
  );
}

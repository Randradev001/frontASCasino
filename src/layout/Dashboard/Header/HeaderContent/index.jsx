// material-ui
import useMediaQuery from '@mui/material/useMediaQuery';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';

// project imports
import Search from './Search';
import Profile from './Profile';
import Notification from './Notification';
import MobileSection from './MobileSection';
import { useAuth } from 'contexts/AuthContext';

// ==============================|| HEADER - CONTENT ||============================== //

export default function HeaderContent() {
  const downLG = useMediaQuery((theme) => theme.breakpoints.down('lg'));
  const { company } = useAuth();
  const companyName = company?.nombre || `Empresa ${company?.empCod || ''}`;

  return (
    <>
      {!downLG && <Search />}
      <Box
        sx={{
          flex: 1,
          minWidth: 0,
          ml: { xs: 1, lg: 2 },
          mr: { xs: 1, lg: 2 },
          textAlign: 'center'
        }}
      >
        <Chip label={companyName} size="small" sx={{ bgcolor: '#FF7300', color: 'white', fontWeight: 700 }} />
      </Box>
      <Notification />
      {!downLG && <Profile />}
      {downLG && <MobileSection />}
    </>
  );
}

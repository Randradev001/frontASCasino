import { useEffect, useRef, useState } from 'react';
import useMediaQuery from '@mui/material/useMediaQuery';
import Alert from '@mui/material/Alert';
import Badge from '@mui/material/Badge';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import ClickAwayListener from '@mui/material/ClickAwayListener';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import Paper from '@mui/material/Paper';
import Popper from '@mui/material/Popper';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import MainCard from 'components/MainCard';
import IconButton from 'components/@extended/IconButton';
import Transitions from 'components/@extended/Transitions';
import { useAuth } from 'contexts/AuthContext';
import { getCasinoNotifications, markCasinoNotificationRead } from 'api/casinoNotificacionesApi';
import BellOutlined from '@ant-design/icons/BellOutlined';
import CheckCircleOutlined from '@ant-design/icons/CheckCircleOutlined';

const dateTime = new Intl.DateTimeFormat('es-CL', { dateStyle: 'short', timeStyle: 'short' });
const formatDate = (value) => (value ? dateTime.format(new Date(value)) : '');

export default function Notification() {
  const downMD = useMediaQuery((theme) => theme.breakpoints.down('md'));
  const { company, user } = useAuth();
  const identity = `${company?.empCod || ''}:${user?.login || ''}`;
  const anchorRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(true);
  const [unavailable, setUnavailable] = useState(false);
  const [error, setError] = useState('');
  const [marking, setMarking] = useState(false);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    setItems([]);
    setUnread(0);
    setLoading(true);
    setUnavailable(false);
    setError('');
  }, [identity]);

  useEffect(() => {
    if (!company?.empCod || !user?.login) return undefined;
    let active = true;
    let inFlight = false;
    let denied = false;
    const load = async () => {
      if (!active || inFlight || denied || document.hidden) return;
      inFlight = true;
      try {
        const result = await getCasinoNotifications();
        if (!active) return;
        setItems(Array.isArray(result.items) ? result.items : []);
        setUnread(Number(result.unread) || 0);
        setError('');
        setUnavailable(false);
      } catch (cause) {
        if (!active) return;
        if (cause.response?.status === 403) {
          denied = true;
          setUnavailable(true);
        } else {
          setError('No fue posible consultar las notificaciones.');
        }
      } finally {
        inFlight = false;
        if (active) setLoading(false);
      }
    };
    load();
    const timer = window.setInterval(load, 15000);
    document.addEventListener('visibilitychange', load);
    return () => {
      active = false;
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', load);
    };
  }, [company?.empCod, user?.login, reload]);

  const markRead = async (id) => {
    if (marking) return;
    setMarking(true);
    try {
      await markCasinoNotificationRead(id);
      if (id === 'todas') {
        setItems((current) => current.map((item) => ({ ...item, read: true })));
        setUnread(0);
      } else {
        setItems((current) => current.map((item) => (item.id === id ? { ...item, read: true } : item)));
        setUnread((current) => Math.max(0, current - 1));
      }
      setError('');
      setReload((current) => current + 1);
    } catch {
      setError('No fue posible marcar la notificación como leída.');
    } finally {
      setMarking(false);
    }
  };

  const handleClose = (event) => {
    if (anchorRef.current?.contains(event.target)) return;
    setOpen(false);
  };

  return (
    <Box sx={{ flexShrink: 0, ml: 0.75 }}>
      <IconButton
        color="secondary"
        variant="light"
        sx={{ color: 'text.primary', bgcolor: open ? 'grey.100' : 'transparent' }}
        aria-label="Abrir notificaciones"
        ref={anchorRef}
        aria-controls={open ? 'casino-notifications' : undefined}
        aria-haspopup="true"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
      >
        <Badge badgeContent={unread} color="primary">
          <BellOutlined />
        </Badge>
      </IconButton>
      <Popper
        id="casino-notifications"
        placement={downMD ? 'bottom' : 'bottom-end'}
        open={open}
        anchorEl={anchorRef.current}
        transition
        disablePortal
        popperOptions={{ modifiers: [{ name: 'offset', options: { offset: [downMD ? -5 : 0, 9] } }] }}
      >
        {({ TransitionProps }) => (
          <Transitions type="grow" position={downMD ? 'top' : 'top-right'} in={open} {...TransitionProps}>
            <Paper sx={(theme) => ({ boxShadow: theme.customShadows.z1, width: '100%', minWidth: 285, maxWidth: { xs: 285, md: 420 } })}>
              <ClickAwayListener onClickAway={handleClose}>
                <MainCard
                  title="Notificaciones"
                  elevation={0}
                  border={false}
                  content={false}
                  secondary={
                    unread > 0 && !unavailable ? (
                      <Tooltip title="Marcar todas como leídas">
                        <span>
                          <IconButton
                            color="success"
                            size="small"
                            disabled={marking}
                            aria-label="Marcar todas como leídas"
                            onClick={() => markRead('todas')}
                          >
                            <CheckCircleOutlined style={{ fontSize: '1.15rem' }} />
                          </IconButton>
                        </span>
                      </Tooltip>
                    ) : null
                  }
                >
                  {loading && (
                    <Box sx={{ p: 3, textAlign: 'center' }}>
                      <CircularProgress size={24} />
                    </Box>
                  )}
                  {error && (
                    <Alert severity="error" sx={{ m: 1 }} onClose={() => setError('')}>
                      {error}
                    </Alert>
                  )}
                  {unavailable && (
                    <Typography sx={{ p: 2 }} color="text.secondary">
                      Tu perfil no tiene notificaciones de Casino.
                    </Typography>
                  )}
                  {!loading && !unavailable && !items.length && !error && (
                    <Typography sx={{ p: 2 }} color="text.secondary">
                      Sin notificaciones por ahora.
                    </Typography>
                  )}
                  {!!items.length && !unavailable && (
                    <List component="nav" aria-label="Notificaciones de Casino" sx={{ p: 0, maxHeight: 440, overflowY: 'auto' }}>
                      {items.map((item) => (
                        <ListItemButton
                          key={item.id}
                          divider
                          selected={!item.read}
                          disabled={marking && !item.read}
                          onClick={() => !item.read && markRead(item.id)}
                        >
                          <ListItemText
                            primary={<Typography variant="subtitle2">{item.title}</Typography>}
                            secondary={`Pedido N° ${item.number} · ${formatDate(item.createdAt)}${item.read ? '' : ' · Marcar como leída'}`}
                          />
                        </ListItemButton>
                      ))}
                    </List>
                  )}
                </MainCard>
              </ClickAwayListener>
            </Paper>
          </Transitions>
        )}
      </Popper>
    </Box>
  );
}

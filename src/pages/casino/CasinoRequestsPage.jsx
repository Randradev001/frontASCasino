import { useCallback, useEffect, useState } from 'react';
import moment from 'moment';
import { useNavigate } from 'react-router-dom';

import ArrowLeftOutlined from '@ant-design/icons/ArrowLeftOutlined';
import BellFilled from '@ant-design/icons/BellFilled';
import CheckOutlined from '@ant-design/icons/CheckOutlined';
import CheckCircleOutlined from '@ant-design/icons/CheckCircleOutlined';
import CloseOutlined from '@ant-design/icons/CloseOutlined';
import DownloadOutlined from '@ant-design/icons/DownloadOutlined';
import EyeOutlined from '@ant-design/icons/EyeOutlined';
import FileExcelOutlined from '@ant-design/icons/FileExcelOutlined';
import FilePdfOutlined from '@ant-design/icons/FilePdfOutlined';
import HistoryOutlined from '@ant-design/icons/HistoryOutlined';
import ReloadOutlined from '@ant-design/icons/ReloadOutlined';
import SearchOutlined from '@ant-design/icons/SearchOutlined';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Grid from '@mui/material/Grid';
import InputAdornment from '@mui/material/InputAdornment';
import MenuItem from '@mui/material/MenuItem';
import Pagination from '@mui/material/Pagination';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import ChileDatePicker from 'components/ChileDatePicker';
import Typography from '@mui/material/Typography';

import {
  addCasinoOrderObservation,
  approveCasinoRequest,
  deliverCasinoRequest,
  downloadCasinoRequestPdf,
  downloadCasinoRequestsPdf,
  getCasinoRequestDetail,
  getCasinoRequests,
  getRequesterCasinoHistory,
  markCasinoAlertSeen,
  rejectCasinoRequest,
  setCasinoPaymentControl
} from 'api/casinoSolicitudesApi';
import { exportRowsToExcel } from 'utils/listExport';

const BLUE = '#00549F';
const ORANGE = '#FF740C';
const money = new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 });
const integer = new Intl.NumberFormat('es-CL', { maximumFractionDigits: 0 });
const dateFormat = new Intl.DateTimeFormat('es-CL', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' });
const dateTimeFormat = new Intl.DateTimeFormat('es-CL', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'UTC'
});

const formatDate = (value, withTime = false) => (value ? (withTime ? dateTimeFormat : dateFormat).format(new Date(value)) : 'Sin fecha');
const statusColor = (status) => ({ 1: 'info', 2: 'warning', 3: 'success', 4: 'success', 5: 'error' })[status] || 'default';
const evaluationLabel = (value) => ({ 0: 'Sin evaluación', 1: 'Malo', 2: 'Regular', 3: 'Bueno' })[value] || 'Sin evaluación';
const paymentLabel = (value) => ({ 0: 'Pendiente de evaluación', 1: 'Pago liberado', 2: 'Pago bloqueado' })[value] || 'Sin control';
const inputDate = (value) => (value ? new Date(value).toISOString().slice(0, 10) : '');
const inputTime = (value) => (value ? new Date(value).toISOString().slice(11, 16) : '');
const excelText = (value) => {
  const text = String(value ?? '');
  return /^\s*[=+\-@]/.test(text) ? `'${text}` : text;
};
const exportColumns = [
  { field: 'number', headerName: 'Pedido' },
  { field: 'createdAt', headerName: 'Creado', exportValue: (row) => formatDate(row.createdAt, true) },
  { field: 'deliveryTime', headerName: 'Entrega', exportValue: (row) => formatDate(row.deliveryTime, true) },
  { field: 'statusLabel', headerName: 'Estado' },
  { field: 'requesterRut', headerName: 'RUT solicitante' },
  { field: 'requesterName', headerName: 'Solicitante', exportValue: (row) => excelText(row.requesterName || row.requestedBy) },
  { field: 'destination', headerName: 'Destino', exportValue: (row) => excelText(row.destination) },
  { field: 'motive', headerName: 'Motivo', exportValue: (row) => excelText(row.motive) },
  { field: 'description', headerName: 'Indicaciones', exportValue: (row) => excelText(row.description) },
  { field: 'productId', headerName: 'Código producto' },
  { field: 'productName', headerName: 'Producto', exportValue: (row) => excelText(row.productName) },
  { field: 'typeName', headerName: 'Tipo', exportValue: (row) => excelText(row.typeName) },
  { field: 'division', headerName: 'División', exportValue: (row) => excelText(row.division) },
  { field: 'subdivision', headerName: 'Subdivisión', exportValue: (row) => excelText(row.subdivision) },
  { field: 'costCenter', headerName: 'Centro de costo', exportValue: (row) => excelText(row.costCenter) },
  { field: 'lineQuantity', headerName: 'Cantidad' },
  { field: 'linePrice', headerName: 'Precio unitario CLP' },
  { field: 'lineAmount', headerName: 'Total línea CLP' }
];
const timingAt = (scheduledAt, actualAt) => {
  const difference = Math.floor((new Date(actualAt).getTime() - new Date(scheduledAt).getTime()) / 60000);
  if (difference < 0) return { code: 'ANTICIPADO', label: 'Anticipado', minutes: Math.abs(difference), color: 'info' };
  if (difference > 0) return { code: 'ATRASADO', label: 'Tarde', minutes: difference, color: 'error' };
  return { code: 'ATIEMPO', label: 'A tiempo', minutes: 0, color: 'success' };
};
const durationLabel = (minutes) => {
  if (!minutes) return 'en el minuto comprometido';
  const days = Math.floor(minutes / 1440);
  const hours = Math.floor((minutes % 1440) / 60);
  const remainingMinutes = minutes % 60;
  return [days ? `${days} d` : '', hours ? `${hours} h` : '', remainingMinutes ? `${remainingMinutes} min` : ''].filter(Boolean).join(' ');
};

const DetailBody = ({ detail }) => (
  <Stack spacing={2}>
    <Grid container spacing={1.5}>
      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
        <Typography variant="caption" color="text.secondary">
          Estado
        </Typography>
        <Box sx={{ mt: 0.5 }}>
          <Chip size="small" color={statusColor(detail.status)} label={detail.statusLabel} />
        </Box>
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
        <Typography variant="caption" color="text.secondary">
          Solicitante
        </Typography>
        <Typography variant="subtitle2">{detail.requesterName || detail.requestedBy}</Typography>
        <Typography variant="caption">RUT {integer.format(detail.requesterRut)}</Typography>
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
        <Typography variant="caption" color="text.secondary">
          Destino / motivo
        </Typography>
        <Typography variant="subtitle2">{detail.destination}</Typography>
        <Typography variant="caption">{detail.motive}</Typography>
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
        <Typography variant="caption" color="text.secondary">
          Entrega
        </Typography>
        <Typography variant="subtitle2">{formatDate(detail.deliveryTime, true)}</Typography>
      </Grid>
    </Grid>
    {detail.description && (
      <Alert severity="info">
        <strong>Indicaciones:</strong> {detail.description}
      </Alert>
    )}
    {detail.decisionComment && (
      <Alert severity="error">
        <strong>Motivo del rechazo:</strong> {detail.decisionComment}
      </Alert>
    )}
    {detail.delivery && (
      <Alert severity={detail.delivery.code === 'ATRASADO' ? 'error' : detail.delivery.code === 'ANTICIPADO' ? 'info' : 'success'}>
        <strong>Entrega {detail.delivery.label.toLowerCase()}:</strong>{' '}
        {detail.delivery.minutes ? durationLabel(detail.delivery.minutes) : 'en el minuto comprometido'}. Registrada el{' '}
        {formatDate(detail.delivery.actualAt, true)}.
      </Alert>
    )}
    <Paper variant="outlined" sx={{ p: 2 }}>
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Typography variant="caption" color="text.secondary">
            Evaluación del usuario
          </Typography>
          <Typography variant="h4">{evaluationLabel(detail.evaluation.value)}</Typography>
          {detail.evaluation.userComment && <Typography variant="body2">“{detail.evaluation.userComment}”</Typography>}
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Typography variant="caption" color="text.secondary">
            Control de pago
          </Typography>
          <Box sx={{ mt: 0.5 }}>
            <Chip
              color={detail.paymentControl === 2 ? 'error' : detail.paymentControl === 1 ? 'success' : 'default'}
              label={paymentLabel(detail.paymentControl)}
            />
          </Box>
        </Grid>
        {detail.evaluation.casinoComment && (
          <Grid size={12}>
            <Typography variant="caption" color="text.secondary">
              Observación del Casino
            </Typography>
            <Typography variant="body2">{detail.evaluation.casinoComment}</Typography>
          </Grid>
        )}
      </Grid>
    </Paper>
    <TableContainer component={Paper} variant="outlined">
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>Producto</TableCell>
            <TableCell>Ubicación</TableCell>
            <TableCell align="right">Precio</TableCell>
            <TableCell align="right">Cantidad</TableCell>
            <TableCell align="right">Total</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {detail.lines.map((line) => (
            <TableRow key={line.productId}>
              <TableCell>
                <Typography variant="subtitle2">{line.productName}</Typography>
                <Typography variant="caption" color="text.secondary">
                  {line.typeName}
                </Typography>
              </TableCell>
              <TableCell>
                <Typography variant="body2">{line.location.division}</Typography>
                <Typography variant="caption" color="text.secondary">
                  {line.location.subdivision} · {line.location.costCenter}
                </Typography>
              </TableCell>
              <TableCell align="right">{money.format(line.price)}</TableCell>
              <TableCell align="right">{integer.format(line.quantity)}</TableCell>
              <TableCell align="right">{money.format(line.amount)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
    <Stack direction="row" justifyContent="flex-end" spacing={3}>
      <Box textAlign="right">
        <Typography variant="caption" color="text.secondary">
          Unidades
        </Typography>
        <Typography variant="h4">{integer.format(detail.quantity)}</Typography>
      </Box>
      <Box textAlign="right">
        <Typography variant="caption" color="text.secondary">
          Costo total
        </Typography>
        <Typography variant="h3" color={BLUE}>
          {money.format(detail.amount)}
        </Typography>
      </Box>
    </Stack>
  </Stack>
);

export default function CasinoRequestsPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [status, setStatus] = useState('active');
  const [from, setFrom] = useState(() => moment().subtract(1, 'day').format('YYYY-MM-DD'));
  const [to, setTo] = useState(() => moment().add(1, 'day').format('YYYY-MM-DD'));
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [detail, setDetail] = useState(null);
  const [detailNumber, setDetailNumber] = useState(null);
  const [history, setHistory] = useState(null);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [dialogLoading, setDialogLoading] = useState(false);
  const [dialogError, setDialogError] = useState('');
  const [pdfDownloading, setPdfDownloading] = useState(false);
  const [exporting, setExporting] = useState('');
  const [exportError, setExportError] = useState('');
  const [decision, setDecision] = useState(null);
  const [deliveryOrder, setDeliveryOrder] = useState(null);
  const [currentMoment, setCurrentMoment] = useState(new Date());
  const [decisionForm, setDecisionForm] = useState({ deliveryDate: '', deliveryTime: '', comment: '' });
  const [saving, setSaving] = useState(false);
  const [evaluationAction, setEvaluationAction] = useState(null);
  const [evaluationComment, setEvaluationComment] = useState('');
  const [alertOrder, setAlertOrder] = useState(null);
  const [alertSaving, setAlertSaving] = useState(false);
  const [alertError, setAlertError] = useState('');

  const loadRequests = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setData(await getCasinoRequests({ status, from, to, search: appliedSearch, page, pageSize: 10 }));
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'No fue posible cargar las solicitudes del Casino.');
    } finally {
      setLoading(false);
    }
  }, [status, from, to, appliedSearch, page]);

  const exportRequests = async (format) => {
    if (exporting || !data?.summary.total) return;
    setExporting(format);
    setExportError('');
    const params = { status, search: appliedSearch };
    try {
      if (format === 'pdf') {
        const blob = await downloadCasinoRequestsPdf(params);
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'solicitudes_casino_cocina.pdf';
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      } else {
        const result = await getCasinoRequests({ ...params, export: 1 });
        const rows = result.orders.flatMap((order) =>
          order.lines.map((line) => ({
            ...order,
            productId: line.productId,
            productName: line.productName,
            typeName: line.typeName,
            division: line.location.division,
            subdivision: line.location.subdivision,
            costCenter: line.location.costCenter,
            lineQuantity: line.quantity,
            linePrice: line.price,
            lineAmount: line.amount
          }))
        );
        if (!rows.length) throw new Error('No hay solicitudes para exportar con estos filtros.');
        exportRowsToExcel({
          title: 'Solicitudes Casino',
          fileName: 'solicitudes_casino',
          rows,
          columns: exportColumns,
          filters: [
            `Casino: ${result.casino.name}`,
            `Estado: ${status === 'active' ? 'Acciones pendientes' : status === 'all' ? 'Todos' : result.statuses.find((item) => String(item.id) === status)?.name || status}`,
            `Búsqueda: ${appliedSearch || 'Todas'}`
          ]
        });
      }
    } catch (requestError) {
      setExportError(requestError.response?.data?.message || requestError.message || 'No fue posible exportar las solicitudes.');
    } finally {
      setExporting('');
    }
  };

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  useEffect(() => {
    if (!deliveryOrder) return undefined;
    setCurrentMoment(new Date(data?.serverNow || Date.now()));
    const timer = window.setInterval(() => setCurrentMoment((moment) => new Date(moment.getTime() + 1000)), 1000);
    return () => window.clearInterval(timer);
  }, [deliveryOrder, data?.serverNow]);

  const openDetail = async (number) => {
    setDetailNumber(number);
    setDetail(null);
    setDialogError('');
    setDialogLoading(true);
    try {
      setDetail(await getCasinoRequestDetail(number));
    } catch (requestError) {
      setDialogError(requestError.response?.data?.message || 'No fue posible cargar el detalle.');
    } finally {
      setDialogLoading(false);
    }
  };

  const downloadPdf = async () => {
    if (!detail?.hasPdf) return;
    setPdfDownloading(true);
    setDialogError('');
    try {
      const blob = await downloadCasinoRequestPdf(detail.number);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = detail.pdfName || `solicitud-${detail.number}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setDialogError('No fue posible descargar el PDF de la solicitud.');
    } finally {
      setPdfDownloading(false);
    }
  };

  const openHistory = async (order) => {
    setHistoryOpen(true);
    setHistory(null);
    setDialogError('');
    setDialogLoading(true);
    try {
      const response = await getRequesterCasinoHistory(order.requesterRut);
      setHistory({ ...response, orders: response.orders.filter((item) => item.number !== order.number) });
    } catch (requestError) {
      setDialogError(requestError.response?.data?.message || 'No fue posible cargar el historial de la persona.');
    } finally {
      setDialogLoading(false);
    }
  };

  const openDecision = (type, order) => {
    setDecision({ type, order });
    setDecisionForm({ deliveryDate: inputDate(order.deliveryAt), deliveryTime: inputTime(order.deliveryTime), comment: '' });
    setDialogError('');
  };

  const submitDecision = async () => {
    setSaving(true);
    setDialogError('');
    try {
      if (decision.type === 'approve') {
        await approveCasinoRequest(decision.order.number, {
          deliveryDate: decisionForm.deliveryDate,
          deliveryTime: decisionForm.deliveryTime
        });
        setNotice(`Solicitud #${decision.order.number} aprobada y pasada a preparación.`);
      } else {
        await rejectCasinoRequest(decision.order.number, { comment: decisionForm.comment });
        setNotice(`Solicitud #${decision.order.number} rechazada.`);
      }
      setDecision(null);
      await loadRequests();
    } catch (requestError) {
      setDialogError(requestError.response?.data?.message || 'No fue posible registrar la decisión.');
    } finally {
      setSaving(false);
    }
  };

  const submitDelivery = async () => {
    setSaving(true);
    setDialogError('');
    try {
      const result = await deliverCasinoRequest(deliveryOrder.number);
      setNotice(
        `Pedido #${deliveryOrder.number} entregado ${result.label.toLowerCase()}${result.minutes ? ` (${durationLabel(result.minutes)})` : ''}.`
      );
      setDeliveryOrder(null);
      await loadRequests();
    } catch (requestError) {
      setDialogError(requestError.response?.data?.message || 'No fue posible confirmar la entrega.');
    } finally {
      setSaving(false);
    }
  };

  const currentTiming = deliveryOrder ? timingAt(deliveryOrder.deliveryTime, currentMoment) : null;

  const submitMarkAlertSeen = async () => {
    if (!alertOrder || alertOrder.alertStatus !== 1 || alertSaving) return;
    setAlertSaving(true);
    setAlertError('');
    try {
      await markCasinoAlertSeen(alertOrder.number);
      setNotice(`Alerta del pedido #${alertOrder.number} marcada como vista.`);
      setAlertOrder(null);
      await loadRequests();
    } catch (requestError) {
      setAlertError(requestError.response?.data?.message || 'No fue posible marcar la alerta como vista.');
    } finally {
      setAlertSaving(false);
    }
  };

  const submitEvaluationAction = async () => {
    setSaving(true);
    setDialogError('');
    try {
      if (evaluationAction.type === 'observation')
        await addCasinoOrderObservation(evaluationAction.order.number, { comment: evaluationComment });
      else
        await setCasinoPaymentControl(evaluationAction.order.number, {
          paymentControl: evaluationAction.type === 'release' ? 1 : 2,
          comment: evaluationComment
        });
      setNotice(
        evaluationAction.type === 'observation'
          ? 'Observación registrada.'
          : `Control actualizado: ${evaluationAction.type === 'release' ? 'pago liberado' : 'pago bloqueado'}.`
      );
      setEvaluationAction(null);
      setEvaluationComment('');
      if (detailNumber) await openDetail(detailNumber);
      await loadRequests();
    } catch (requestError) {
      setDialogError(requestError.response?.data?.message || 'No fue posible registrar el cambio.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Stack spacing={2.5}>
      <Paper
        elevation={0}
        sx={{
          overflow: 'hidden',
          borderRadius: 3,
          color: 'white',
          background: `linear-gradient(115deg, ${BLUE} 0%, #073D72 72%, #082F55 100%)`,
          p: { xs: 2.5, md: 3.5 },
          position: 'relative'
        }}
      >
        <Box
          sx={{ position: 'absolute', width: 240, height: 240, borderRadius: '50%', bgcolor: ORANGE, opacity: 0.14, right: -65, top: -125 }}
        />
        <Grid container spacing={2} alignItems="center" sx={{ position: 'relative' }}>
          <Grid size={{ xs: 12, md: 8 }}>
            <Button
              color="inherit"
              startIcon={<ArrowLeftOutlined />}
              onClick={() => navigate('/dashboard/default')}
              sx={{ mb: 1, opacity: 0.82 }}
            >
              Panel ejecutivo
            </Button>
            <Chip label="OPERACIONAL" size="small" sx={{ ml: 1, bgcolor: ORANGE, color: 'white', fontWeight: 800 }} />
            <Typography variant="h2" color="inherit">
              Ver solicitudes
            </Typography>
            <Typography sx={{ mt: 1, color: 'rgba(255,255,255,.76)', maxWidth: 760 }}>
              Revisa los pedidos enviados a {data?.casino.name || 'tu Casino'}, consulta su detalle e historial y registra la decisión
              operacional.
            </Typography>
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <Paper
              elevation={0}
              sx={{
                p: 2,
                ml: { md: 'auto' },
                maxWidth: 260,
                bgcolor: 'rgba(255,255,255,.12)',
                color: 'white',
                border: '1px solid rgba(255,255,255,.18)',
                borderRadius: 3
              }}
            >
              <Typography variant="overline" color="inherit">
                Solicitudes visibles
              </Typography>
              <Typography variant="h2" color="inherit">
                {integer.format(data?.summary.total || 0)}
              </Typography>
              <Typography variant="caption" color="inherit">
                {data?.summary.pending || 0} pendientes de decisión
              </Typography>
            </Paper>
          </Grid>
        </Grid>
      </Paper>

      {notice && (
        <Alert severity="success" onClose={() => setNotice('')}>
          {notice}
        </Alert>
      )}
      <Paper
        elevation={0}
        component="form"
        onSubmit={(event) => {
          event.preventDefault();
          setAppliedSearch(search);
          setPage(1);
        }}
        sx={{ p: 2, border: '1px solid', borderColor: 'divider', borderRadius: 3 }}
      >
        <Grid container spacing={1.5} alignItems="center" sx={{ flexWrap: { lg: 'nowrap' } }}>
          <Grid size={{ xs: 12, sm: 6, lg: 'auto' }} sx={{ width: { lg: 190 }, flexShrink: 0 }}>
            <ChileDatePicker
              label="Entrega desde"
              value={from}
              onChange={(value) => {
                setFrom(value);
                setPage(1);
              }}
              slotProps={{ textField: { fullWidth: true } }}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, lg: 'auto' }} sx={{ width: { lg: 190 }, flexShrink: 0 }}>
            <ChileDatePicker
              label="Entrega hasta"
              value={to}
              onChange={(value) => {
                setTo(value);
                setPage(1);
              }}
              slotProps={{ textField: { fullWidth: true } }}
            />
          </Grid>
          <Grid size={{ xs: 12, lg: 'grow' }} sx={{ minWidth: 0 }}>
            <TextField
              fullWidth
              size="small"
              label="Buscar pedido, RUT, persona o destino"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchOutlined />
                    </InputAdornment>
                  )
                }
              }}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, lg: 'auto' }} sx={{ width: { lg: 210 }, flexShrink: 0 }}>
            <TextField
              select
              fullWidth
              size="small"
              label="Estado"
              value={status}
              onChange={(event) => {
                setStatus(event.target.value);
                setPage(1);
              }}
            >
              <MenuItem value="active">Acciones pendientes</MenuItem>
              <MenuItem value="all">Todos</MenuItem>
              {(
                data?.statuses || [
                  { id: 1, name: 'Enviado al casino' },
                  { id: 2, name: 'En preparación' },
                  { id: 3, name: 'Entregado' },
                  { id: 4, name: 'Recibido' },
                  { id: 5, name: 'Anulado' }
                ]
              ).map((item) => (
                <MenuItem key={item.id} value={String(item.id)}>
                  {item.name}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, sm: 6, lg: 'auto' }} sx={{ flexShrink: 0 }}>
            <Stack direction="row" spacing={1} justifyContent="flex-end" sx={{ whiteSpace: 'nowrap' }}>
              <Button type="submit" variant="contained" sx={{ bgcolor: BLUE }}>
                Buscar
              </Button>
              <Button variant="outlined" startIcon={<ReloadOutlined />} onClick={loadRequests}>
                Actualizar
              </Button>
            </Stack>
          </Grid>
        </Grid>
      </Paper>

      {error && (
        <Alert
          severity="error"
          action={
            <Button color="inherit" onClick={loadRequests}>
              Reintentar
            </Button>
          }
        >
          {error}
        </Alert>
      )}
      {exportError && (
        <Alert severity="error" onClose={() => setExportError('')}>
          {exportError}
        </Alert>
      )}
      {loading && !data && (
        <Box sx={{ py: 8, display: 'grid', placeItems: 'center' }}>
          <CircularProgress sx={{ color: BLUE }} />
        </Box>
      )}
      {data && (
        <Paper elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 3, overflow: 'hidden' }}>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} justifyContent="flex-end" sx={{ p: 1.5 }}>
            <Button
              variant="outlined"
              color="success"
              startIcon={<FileExcelOutlined />}
              disabled={loading || Boolean(exporting) || !data.summary.total}
              onClick={() => exportRequests('excel')}
            >
              {exporting === 'excel' ? 'Exportando…' : 'Excel'}
            </Button>
            <Button
              variant="outlined"
              color="secondary"
              startIcon={<FilePdfOutlined />}
              disabled={loading || Boolean(exporting) || !data.summary.total}
              onClick={() => exportRequests('pdf')}
            >
              {exporting === 'pdf' ? 'Generando…' : 'PDF cocina'}
            </Button>
          </Stack>
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Solicitud</TableCell>
                  <TableCell>Solicitante</TableCell>
                  <TableCell>Destino / motivo</TableCell>
                  <TableCell>Entrega</TableCell>
                  <TableCell align="right">Costo</TableCell>
                  <TableCell>Estado</TableCell>
                  <TableCell align="center">Acciones</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {data.orders.map((order) => (
                  <TableRow key={order.number} hover>
                    <TableCell>
                      <Typography variant="subtitle2" color={BLUE}>
                        #{order.number}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Creada {formatDate(order.createdAt)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">{order.requesterName || order.requestedBy}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        RUT {integer.format(order.requesterRut)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">{order.destination}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        {order.motive}
                      </Typography>
                    </TableCell>
                    <TableCell>{formatDate(order.deliveryTime, true)}</TableCell>
                    <TableCell align="right">
                      <Typography variant="subtitle2">{money.format(order.amount)}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        {order.products} prod. · {integer.format(order.quantity)} un.
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip size="small" variant="outlined" color={statusColor(order.status)} label={order.statusLabel} />
                    </TableCell>
                    <TableCell align="center">
                      <Stack direction="row" spacing={0.5} justifyContent="center" flexWrap="wrap" useFlexGap>
                        <Button size="small" startIcon={<EyeOutlined />} onClick={() => openDetail(order.number)}>
                          Ver
                        </Button>
                        <Button size="small" startIcon={<HistoryOutlined />} onClick={() => openHistory(order)}>
                          Historial
                        </Button>
                        {order.canDecide && (
                          <Button size="small" color="success" startIcon={<CheckOutlined />} onClick={() => openDecision('approve', order)}>
                            Aprobar
                          </Button>
                        )}
                        {order.canDeliver && (
                          <Button
                            size="small"
                            color="success"
                            startIcon={<CheckCircleOutlined />}
                            onClick={() => {
                              setDialogError('');
                              setDeliveryOrder(order);
                            }}
                          >
                            Entregar pedido
                          </Button>
                        )}
                        {order.alertStatus > 0 && (
                          <Button
                            size="small"
                            color={order.alertStatus === 2 ? 'success' : 'warning'}
                            startIcon={<BellFilled />}
                            onClick={() => {
                              setAlertError('');
                              setAlertOrder(order);
                            }}
                          >
                            {order.alertStatus === 2 ? 'Vista' : 'Alerta'}
                          </Button>
                        )}
                        {order.canDecide && (
                          <Button size="small" color="error" startIcon={<CloseOutlined />} onClick={() => openDecision('reject', order)}>
                            Rechazar
                          </Button>
                        )}
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))}
                {!data.orders.length && (
                  <TableRow>
                    <TableCell colSpan={7}>
                      <Alert severity="info">No hay solicitudes para los filtros seleccionados.</Alert>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
          {data.pagination.pages > 1 && (
            <Stack direction="row" justifyContent="center" sx={{ p: 2 }}>
              <Pagination color="primary" page={page} count={data.pagination.pages} onChange={(_, value) => setPage(value)} />
            </Stack>
          )}
        </Paper>
      )}

      <Dialog open={Boolean(detailNumber)} onClose={() => setDetailNumber(null)} fullWidth maxWidth="md">
        <DialogTitle>Detalle de la solicitud #{detailNumber}</DialogTitle>
        <DialogContent dividers>
          {dialogLoading && (
            <Box sx={{ py: 6, display: 'grid', placeItems: 'center' }}>
              <CircularProgress />
            </Box>
          )}
          {dialogError && <Alert severity="error">{dialogError}</Alert>}
          {detail && <DetailBody detail={detail} />}
        </DialogContent>
        <DialogActions>
          {detail?.hasPdf && (
            <Button startIcon={<DownloadOutlined />} onClick={downloadPdf} disabled={pdfDownloading}>
              {pdfDownloading ? 'Descargando…' : 'Descargar PDF'}
            </Button>
          )}
          {detail?.canEvaluate && (
            <Button
              variant="contained"
              onClick={() => {
                const number = detail.number;
                setDetailNumber(null);
                navigate(`/casino/pedidos/historial?pedido=${number}`);
              }}
            >
              Evaluar pedido
            </Button>
          )}
          {detail?.canManagePayment && (
            <>
              <Button
                onClick={() => {
                  setEvaluationAction({ type: 'observation', order: detail });
                  setEvaluationComment(detail.evaluation.casinoComment || '');
                }}
              >
                Observación
              </Button>
              <Button
                color="success"
                onClick={() => {
                  setEvaluationAction({ type: 'release', order: detail });
                  setEvaluationComment('');
                }}
              >
                Liberar pago
              </Button>
              <Button
                color="error"
                onClick={() => {
                  setEvaluationAction({ type: 'block', order: detail });
                  setEvaluationComment('');
                }}
              >
                Bloquear pago
              </Button>
            </>
          )}
          <Button onClick={() => setDetailNumber(null)}>Cerrar</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={Boolean(alertOrder)} onClose={() => !alertSaving && setAlertOrder(null)} fullWidth maxWidth="sm">
        <DialogTitle>
          {alertOrder?.alertStatus === 2 ? 'Alerta vista' : 'Alerta'} del pedido #{alertOrder?.number}
        </DialogTitle>
        <DialogContent dividers>
          <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>
            Glosa de la alerta
          </Typography>
          <Typography sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
            {alertOrder?.alertComment || 'Sin glosa registrada.'}
          </Typography>
          {alertOrder?.alertStatus === 2 && alertOrder.alertSeenAt && (
            <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
              Vista el {formatDate(alertOrder.alertSeenAt, true)}
            </Typography>
          )}
          {alertError && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {alertError}
            </Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAlertOrder(null)} disabled={alertSaving}>
            Cerrar
          </Button>
          {alertOrder?.alertStatus === 1 && (
            <Button variant="contained" onClick={submitMarkAlertSeen} disabled={alertSaving}>
              {alertSaving ? 'Guardando…' : 'Marcar como visto'}
            </Button>
          )}
        </DialogActions>
      </Dialog>

      <Dialog open={Boolean(evaluationAction)} onClose={() => !saving && setEvaluationAction(null)} fullWidth maxWidth="sm">
        <DialogTitle>
          {evaluationAction?.type === 'observation'
            ? 'Observación del Casino'
            : evaluationAction?.type === 'release'
              ? 'Liberar pago'
              : 'Bloquear pago'}
        </DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2}>
            {evaluationAction?.type !== 'observation' && (
              <Alert severity={evaluationAction?.type === 'block' ? 'warning' : 'info'}>
                {evaluationAction?.type === 'block'
                  ? 'El motivo es obligatorio y quedará en el historial.'
                  : 'La liberación quedará auditada con su usuario y fecha.'}
              </Alert>
            )}
            <TextField
              autoFocus
              multiline
              minRows={3}
              label={evaluationAction?.type === 'block' ? 'Motivo obligatorio' : 'Comentario'}
              value={evaluationComment}
              onChange={(event) => setEvaluationComment(event.target.value)}
              inputProps={{ maxLength: 200 }}
              helperText={`${evaluationComment.length}/200`}
            />
            {dialogError && <Alert severity="error">{dialogError}</Alert>}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEvaluationAction(null)} disabled={saving}>
            Cancelar
          </Button>
          <Button
            variant="contained"
            color={evaluationAction?.type === 'block' ? 'error' : 'primary'}
            onClick={submitEvaluationAction}
            disabled={saving || (evaluationAction?.type !== 'release' && evaluationComment.trim().length < 3)}
          >
            {saving ? 'Guardando…' : 'Confirmar'}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={historyOpen} onClose={() => setHistoryOpen(false)} fullWidth maxWidth="md">
        <DialogTitle>Historial de {history?.requesterName || 'la persona'}</DialogTitle>
        <DialogContent dividers>
          {dialogLoading && (
            <Box sx={{ py: 6, display: 'grid', placeItems: 'center' }}>
              <CircularProgress />
            </Box>
          )}
          {dialogError && <Alert severity="error">{dialogError}</Alert>}
          {history && (
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Pedido</TableCell>
                    <TableCell>Entrega</TableCell>
                    <TableCell>Destino / motivo</TableCell>
                    <TableCell>Estado</TableCell>
                    <TableCell align="right">Costo</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {history.orders.map((order) => (
                    <TableRow
                      key={order.number}
                      hover
                      sx={{ cursor: 'pointer' }}
                      onClick={() => {
                        setHistoryOpen(false);
                        openDetail(order.number);
                      }}
                    >
                      <TableCell>#{order.number}</TableCell>
                      <TableCell>{formatDate(order.deliveryTime, true)}</TableCell>
                      <TableCell>
                        {order.destination}
                        <Typography display="block" variant="caption" color="text.secondary">
                          {order.motive}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip size="small" color={statusColor(order.status)} label={order.statusLabel} />
                      </TableCell>
                      <TableCell align="right">{money.format(order.amount)}</TableCell>
                    </TableRow>
                  ))}
                  {!history.orders.length && (
                    <TableRow>
                      <TableCell colSpan={5}>No existen pedidos anteriores para esta persona en el Casino.</TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setHistoryOpen(false)}>Cerrar</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={Boolean(deliveryOrder)} onClose={() => !saving && setDeliveryOrder(null)} fullWidth maxWidth="sm">
        <DialogTitle>Entregar pedido #{deliveryOrder?.number}</DialogTitle>
        <DialogContent dividers>
          {deliveryOrder && currentTiming && (
            <Stack spacing={2}>
              <Grid container spacing={1.5}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Typography variant="caption" color="text.secondary">
                    Entrega comprometida
                  </Typography>
                  <Typography variant="h4">{formatDate(deliveryOrder.deliveryTime, true)}</Typography>
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Typography variant="caption" color="text.secondary">
                    Fecha y hora actual del servidor
                  </Typography>
                  <Typography variant="h4">{formatDate(currentMoment, true)}</Typography>
                </Grid>
              </Grid>
              <Paper variant="outlined" sx={{ p: 2, textAlign: 'center', borderColor: `${currentTiming.color}.main` }}>
                <Chip color={currentTiming.color} label={currentTiming.label.toUpperCase()} sx={{ fontWeight: 800 }} />
                <Typography variant="h3" sx={{ mt: 1 }}>
                  {durationLabel(currentTiming.minutes)}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {currentTiming.code === 'ANTICIPADO'
                    ? 'El pedido se entrega antes de la hora comprometida.'
                    : currentTiming.code === 'ATRASADO'
                      ? 'El pedido se entrega después de la hora comprometida.'
                      : 'El pedido se entrega en el minuto comprometido.'}
                </Typography>
              </Paper>
              <Alert severity="info">Al confirmar, el servidor volverá a calcular la diferencia y registrará la hora efectiva.</Alert>
              {dialogError && <Alert severity="error">{dialogError}</Alert>}
            </Stack>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeliveryOrder(null)} disabled={saving}>
            Cancelar
          </Button>
          <Button variant="contained" color="success" startIcon={<CheckCircleOutlined />} onClick={submitDelivery} disabled={saving}>
            {saving ? 'Registrando…' : 'Confirmar entrega'}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={Boolean(decision)} onClose={() => !saving && setDecision(null)} fullWidth maxWidth="sm">
        <DialogTitle>
          {decision?.type === 'approve' ? `Aprobar solicitud #${decision.order.number}` : `Rechazar solicitud #${decision?.order.number}`}
        </DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2}>
            {decision?.type === 'approve' ? (
              <>
                <Alert severity="info">Confirma la fecha y hora comprometidas antes de pasar el pedido a preparación.</Alert>
                <ChileDatePicker
                  label="Fecha de entrega"
                  value={decisionForm.deliveryDate}
                  onChange={(value) => setDecisionForm((current) => ({ ...current, deliveryDate: value }))}
                  clearable={false}
                  required
                />
                <TextField
                  type="time"
                  label="Hora de entrega"
                  value={decisionForm.deliveryTime}
                  onChange={(event) => setDecisionForm((current) => ({ ...current, deliveryTime: event.target.value }))}
                  slotProps={{ inputLabel: { shrink: true } }}
                  required
                />
              </>
            ) : (
              <>
                <Alert severity="warning">El comentario quedará registrado como motivo del rechazo.</Alert>
                <TextField
                  multiline
                  minRows={4}
                  label="Comentario obligatorio"
                  value={decisionForm.comment}
                  onChange={(event) => setDecisionForm((current) => ({ ...current, comment: event.target.value }))}
                  inputProps={{ maxLength: 500 }}
                  required
                  helperText={`${decisionForm.comment.length}/500`}
                />
              </>
            )}
            {dialogError && <Alert severity="error">{dialogError}</Alert>}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDecision(null)} disabled={saving}>
            Cancelar
          </Button>
          <Button
            variant="contained"
            color={decision?.type === 'approve' ? 'success' : 'error'}
            onClick={submitDecision}
            disabled={
              saving ||
              (decision?.type === 'reject'
                ? decisionForm.comment.trim().length < 3
                : !decisionForm.deliveryDate || !decisionForm.deliveryTime)
            }
          >
            {saving ? 'Guardando…' : decision?.type === 'approve' ? 'Confirmar aprobación' : 'Confirmar rechazo'}
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}

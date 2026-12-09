import PropTypes from 'prop-types';
import { useState } from 'react';
import moment from 'moment';
import { DateCalendar } from '@mui/x-date-pickers/DateCalendar';
import { PickersDay } from '@mui/x-date-pickers/PickersDay';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterMoment } from '@mui/x-date-pickers/AdapterMoment';
import { Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Stack, Typography } from '@mui/material';

function ScheduleDay({ day, selectedDates, toggle, original, ...props }) {
  const date = day.format('YYYY-MM-DD');
  return (
    <PickersDay
      {...props}
      day={day}
      selected={selectedDates.includes(date) || date === original}
      disabled={date === original}
      onDaySelect={() => toggle(date)}
    />
  );
}
ScheduleDay.propTypes = {
  day: PropTypes.object.isRequired,
  selectedDates: PropTypes.array.isRequired,
  toggle: PropTypes.func.isRequired,
  original: PropTypes.string.isRequired
};

export default function OrderScheduleDialog({ open, onClose, dates, onApply, original, time }) {
  const [selected, setSelected] = useState(dates);
  const toggle = (date) =>
    setSelected((current) => (current.includes(date) ? current.filter((item) => item !== date) : [...current, date].sort()));
  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Programar pedido para más días</DialogTitle>
      <DialogContent>
        <Typography>
          Selecciona los días adicionales. Se copiarán el pedido completo y su PDF, con el mismo lugar y horario de entrega ({time}).
        </Typography>
        <LocalizationProvider dateAdapter={AdapterMoment} adapterLocale="es-cl">
          <DateCalendar
            defaultValue={moment(original)}
            slots={{ day: ScheduleDay }}
            slotProps={{ day: { selectedDates: selected, toggle, original } }}
          />
        </LocalizationProvider>
        <Typography variant="subtitle2">
          {selected.length} días adicionales · {selected.length + 1} pedidos en total
        </Typography>
        <Stack direction="row" flexWrap="wrap" gap={1} sx={{ mt: 2 }}>
          {selected.map((date) => (
            <Chip key={date} label={moment(date).format('DD/MM/YYYY')} onDelete={() => toggle(date)} />
          ))}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancelar</Button>
        <Button variant="contained" onClick={() => onApply(selected)}>
          Aplicar fechas
        </Button>
      </DialogActions>
    </Dialog>
  );
}
OrderScheduleDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  dates: PropTypes.array.isRequired,
  onApply: PropTypes.func.isRequired,
  original: PropTypes.string.isRequired,
  time: PropTypes.string.isRequired
};

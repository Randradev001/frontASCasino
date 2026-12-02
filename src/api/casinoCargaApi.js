import api from './api';

const upload = async (path, file) => {
  const data = new FormData();
  data.append('file', file);
  // El cliente compartido usa JSON por defecto; este encabezado conserva FormData hasta el adaptador del navegador.
  return (await api.post(`/backendDocker/casino/cargas/${path}`, data, { headers: { 'Content-Type': 'multipart/form-data' } })).data;
};

export const validateCasinoWorkbook = (file) => upload('validar', file);
export const importCasinoWorkbook = (file) => upload('importar', file);
export const downloadCasinoWorkbookTemplate = async () =>
  (await api.get('/backendDocker/casino/cargas/formato', { responseType: 'blob' })).data;

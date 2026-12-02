import api from './api';

const basePath = '/backendDocker/casino/pedidos';

export const getOrderContext = async () => (await api.get(`${basePath}/contexto`)).data;

export const casinoOrderProductImageUrl = (id) =>
  api.getUri({ url: `${basePath}/productos/${encodeURIComponent(id)}/imagen` });

const orderRequest = (payload, pdf) => {
  if (!pdf) return { body: payload };
  const body = new FormData();
  body.append('payload', JSON.stringify(payload));
  body.append('pdf', pdf);
  return { body, config: { headers: { 'Content-Type': undefined } } };
};

export const createOrderDraft = async (payload, pdf) => {
  const request = orderRequest(payload, pdf);
  return (await api.post(basePath, request.body, request.config)).data;
};
export const getOrderDraft = async (number) => (await api.get(`${basePath}/${encodeURIComponent(number)}/borrador`)).data;
export const updateOrderDraft = async (number, payload, pdf) => {
  const request = orderRequest(payload, pdf);
  return (await api.put(`${basePath}/${encodeURIComponent(number)}`, request.body, request.config)).data;
};

export const sendOrder = async (number) => (await api.post(`${basePath}/${encodeURIComponent(number)}/enviar`)).data;

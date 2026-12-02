import api from './api';

const basePath = '/backendDocker/casino/pedidos';

export const getOrderContext = async () => (await api.get(`${basePath}/contexto`)).data;

export const casinoOrderProductImageUrl = (id) =>
  api.getUri({ url: `${basePath}/productos/${encodeURIComponent(id)}/imagen` });

export const createOrderDraft = async (payload) => (await api.post(basePath, payload)).data;
export const getOrderDraft = async (number) => (await api.get(`${basePath}/${encodeURIComponent(number)}/borrador`)).data;
export const updateOrderDraft = async (number, payload) => (await api.put(`${basePath}/${encodeURIComponent(number)}`, payload)).data;

export const sendOrder = async (number) => (await api.post(`${basePath}/${encodeURIComponent(number)}/enviar`)).data;

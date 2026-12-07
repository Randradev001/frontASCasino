import api from './api';

const basePath = '/backendDocker/casino/notificaciones';

export const getCasinoNotifications = async () => (await api.get(basePath)).data;
export const markCasinoNotificationRead = async (id) => (await api.post(`${basePath}/${encodeURIComponent(id)}/leida`)).data;

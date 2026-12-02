import api from './axios';

const normalizeAuthResponse = (response) => {
  const payload = response.data?.data ?? response.data;
  const user = payload?.user;
  const token = payload?.token ?? payload?.accessToken;
  if (!user || !token) throw new Error('Сервер вернул неполный ответ авторизации');
  return {
    ...response,
    data: { ...payload, user, token, refreshToken: payload.refreshToken ?? payload.refresh_token ?? null },
  };
};

export const authApi = {
  register: (data) => api.post('/auth/register', data).then(normalizeAuthResponse),
  login: (credentials) => api.post('/auth/login', credentials).then(normalizeAuthResponse),
  getMe: async () => api.get('/auth/me'),
  refresh: (refreshToken) => api.post('/auth/refresh', { refreshToken }).then(normalizeAuthResponse),
};

export default authApi;

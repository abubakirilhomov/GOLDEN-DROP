import api from './axios';
import { DEFAULT_AVATAR } from '../utils/constants';

const MOCK_USERS_KEY = 'golden-drop-mock-users';

const readMockUsers = () => {
  try { return JSON.parse(localStorage.getItem(MOCK_USERS_KEY) || '[]'); }
  catch { return []; }
};

const hashPassword = async (password) => {
  const bytes = new TextEncoder().encode(password);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
};

const createMockSession = (user) => ({
  data: {
    success: true,
    data: {
      user: { id: user.id, username: user.username, email: user.email, avatar: user.avatar, balance: user.balance },
      token: `mock-${crypto.randomUUID()}`,
      refreshToken: `mock-refresh-${crypto.randomUUID()}`,
    },
  },
});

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

const isNetworkFailure = (error) => Boolean(error.isAxiosError && !error.response);

const registerOffline = async ({ username, email, password }) => {
  const normalizedEmail = email.trim().toLowerCase();
  const users = readMockUsers();
  if (users.some((user) => user.email === normalizedEmail)) throw new Error('Пользователь с таким email уже зарегистрирован');
  const user = {
    id: `mock-user-${crypto.randomUUID()}`,
    username: username.trim(),
    email: normalizedEmail,
    avatar: DEFAULT_AVATAR,
    balance: 15450,
    passwordHash: await hashPassword(password),
  };
  localStorage.setItem(MOCK_USERS_KEY, JSON.stringify([...users, user]));
  return createMockSession(user);
};

const loginOffline = async ({ email, password }) => {
  const normalizedEmail = email.trim().toLowerCase();
  const user = readMockUsers().find((entry) => entry.email === normalizedEmail);
  if (!user || user.passwordHash !== await hashPassword(password)) throw new Error('Неверный email или пароль');
  return createMockSession(user);
};

export const authApi = {
  register: async (data) => {
    try { return normalizeAuthResponse(await api.post('/auth/register', data)); }
    catch (error) {
      if (!isNetworkFailure(error)) throw error;
      return registerOffline(data);
    }
  },

  login: async (credentials) => {
    try { return normalizeAuthResponse(await api.post('/auth/login', credentials)); }
    catch (error) {
      if (!isNetworkFailure(error)) throw error;
      return loginOffline(credentials);
    }
  },

  getMe: async () => api.get('/auth/me'),
  refresh: async (refreshToken) => api.post('/auth/refresh', { refreshToken }),
};

export default authApi;

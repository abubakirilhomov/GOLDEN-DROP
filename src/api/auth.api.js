import api from './axios';

export const authApi = {
  register: async (data) => {
    try {
      const res = await api.post('/auth/register', data);
      return res;
    } catch (err) {
      // Mock fallback
      return {
        data: {
          user: {
            id: `usr-${Date.now()}`,
            username: data.username,
            email: data.email,
            avatar: '/images/avatars/default.png',
            balance: 1000,
          },
          token: `mock-jwt-${Date.now()}`,
        },
      };
    }
  },

  login: async (credentials) => {
    try {
      const res = await api.post('/auth/login', credentials);
      return res;
    } catch (err) {
      // Mock fallback
      const username = credentials.email ? credentials.email.split('@')[0] : 'Player';
      return {
        data: {
          user: {
            id: 'usr-mock',
            username,
            email: credentials.email,
            avatar: '/images/avatars/default.png',
            balance: 15450,
          },
          token: 'mock-jwt-token',
        },
      };
    }
  },

  getMe: async () => {
    return api.get('/auth/me');
  },

  refresh: async () => {
    return api.post('/auth/refresh');
  },
};

export default authApi;

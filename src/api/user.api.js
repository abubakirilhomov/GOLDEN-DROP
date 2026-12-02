import api from './axios';

export const userApi = {
  getProfile: async () => {
    const res = await api.get('/user/profile');
    return res.data?.data ?? res.data;
  },

  updateProfile: async (data) => {
    const res = await api.put('/user/profile', data);
    return res.data?.data ?? res.data;
  },

  getBalance: async () => {
    const res = await api.get('/user/balance');
    return res.data?.data ?? res.data;
  },

  deposit: async (amount, method = 'card') => {
    const res = await api.post('/user/deposit', { amount, method });
    return res.data?.data ?? res.data;
  },

  getTransactions: async (params) => {
    const res = await api.get('/user/transactions', { params });
    return res.data?.data ?? res.data;
  },

  claimDailyBonus: async () => {
    const res = await api.post('/user/daily-bonus');
    return res.data?.data ?? res.data;
  },

  redeemPromo: async (code) => {
    const res = await api.post('/promo/redeem', { code });
    return res.data?.data ?? res.data;
  },

  getLeaderboard: async (sort = 'inventory_value') => {
    const res = await api.get('/leaderboard', { params: { sort } });
    return res.data?.leaderboard ?? res.data?.data ?? res.data ?? [];
  },

  getNotifications: async () => {
    const res = await api.get('/notifications');
    return res.data?.notifications ?? res.data?.data ?? res.data ?? [];
  },

  markNotificationsRead: async (ids) => {
    const res = await api.patch('/notifications/read', ids ? { ids } : {});
    return res.data?.data ?? res.data;
  },
};

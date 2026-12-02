import api from './axios';

export const casesApi = {
  getAll: async (params) => {
    const res = await api.get('/cases', { params });
    return res.data?.data ?? res.data;
  },

  getById: async (id) => {
    const res = await api.get(`/cases/${id}`);
    return res.data?.data ?? res.data;
  },

  open: async (id) => {
    const res = await api.post(`/cases/${id}/open`);
    const payload = res.data?.data ?? res.data;
    return {
      wonSkin: payload.wonSkin ?? res.data.wonSkin,
      newBalance: payload.newBalance ?? res.data.newBalance,
    };
  },

  openMulti: async (id, count) => {
    const res = await api.post(`/cases/${id}/open-multi`, { count });
    const payload = res.data?.data ?? res.data;
    return {
      wonSkins: payload.wonSkins ?? res.data.wonSkins,
      totalValue: payload.totalValue ?? res.data.totalValue,
      newBalance: payload.newBalance ?? res.data.newBalance,
    };
  },
};

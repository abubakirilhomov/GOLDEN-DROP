import api from './axios';

export const marketApi = {
  getListings: async (params) => {
    const res = await api.get('/market', { params });
    return res.data?.data ?? res.data;
  },

  getListing: async (id) => {
    const res = await api.get(`/market/${id}`);
    return res.data?.data ?? res.data;
  },

  buy: async (id) => {
    const res = await api.post(`/market/buy/${id}`);
    return res.data?.data ?? res.data;
  },

  sell: async ({ inventoryItemId, price }) => {
    const res = await api.post('/market/sell', { inventoryItemId, price });
    return res.data?.data ?? res.data;
  },

  cancel: async (id) => {
    const res = await api.delete(`/market/${id}`);
    return res.data?.data ?? res.data;
  },

  getPriceHistory: async (skinId) => {
    const res = await api.get(`/market/price-history/${skinId}`);
    return res.data?.data ?? res.data;
  },
};

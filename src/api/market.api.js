import api from './axios';
import marketData from '../mocks/market.json';

export const marketApi = {
  getListings: async (params) => {
    try {
      const res = await api.get('/market', { params });
      return res.data?.data ?? res.data;
    } catch {
      return marketData;
    }
  },

  buy: async (id) => {
    try {
      const res = await api.post(`/market/buy/${id}`);
      return res.data?.data ?? res.data;
    } catch (err) {
      if (err.response && err.response.status >= 400 && err.response.status < 500) {
        throw new Error(err.response.data?.message || 'Не удалось купить скин');
      }
      return { success: true, mock: true };
    }
  },

  sell: async ({ inventoryItemId, price }) => {
    try {
      const res = await api.post('/market/sell', { inventoryItemId, price });
      return res.data?.data ?? res.data;
    } catch (err) {
      if (err.response && err.response.status >= 400 && err.response.status < 500) {
        throw new Error(err.response.data?.message || 'Не удалось выставить лот');
      }
      return { success: true, mock: true };
    }
  },

  cancel: async (id) => {
    try {
      const res = await api.delete(`/market/${id}`);
      return res.data?.data ?? res.data;
    } catch (err) {
      if (err.response && err.response.status >= 400 && err.response.status < 500) {
        throw new Error(err.response.data?.message || 'Не удалось снять лот');
      }
      return { success: true, mock: true };
    }
  },
};

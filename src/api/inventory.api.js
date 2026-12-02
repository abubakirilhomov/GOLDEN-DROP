import api from './axios';

export const inventoryApi = {
  getAll: async (params) => {
    const res = await api.get('/inventory', { params: { perPage: 100, ...params } });
    return {
      items: res.data?.data ?? res.data ?? [],
      totalValue: res.data?.totalValue ?? 0,
      pagination: res.data?.pagination ?? null,
    };
  },

  getById: async (id) => {
    const res = await api.get(`/inventory/${id}`);
    return res.data?.data ?? res.data;
  },

  quickSell: async (id) => {
    const res = await api.post(`/inventory/${id}/sell`);
    return res.data?.data ?? res.data;
  },

  tradeUp: async (inventoryItemIds) => {
    const res = await api.post('/inventory/trade-up', { inventoryItemIds });
    return res.data?.data ?? res.data;
  },
};

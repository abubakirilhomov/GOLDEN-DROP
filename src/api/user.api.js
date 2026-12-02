import api from './axios';
import mockTransactions from '../mocks/transactions.json';

export const userApi = {
  deposit: async (amount, paymentMethod) => {
    try {
      const response = await api.post('/user/deposit', { amount, paymentMethod });
      return response.data?.data ?? response.data;
    } catch (error) {
      if (error.response) throw new Error(error.response.data?.message || 'Не удалось пополнить баланс');
      return { success: true, mock: true, amount };
    }
  },
  getTransactions: async () => {
    try {
      const response = await api.get('/user/transactions');
      return response.data?.data ?? response.data;
    } catch {
      const saved = JSON.parse(localStorage.getItem('golden-drop-transactions') || '[]');
      return saved.length ? saved : mockTransactions;
    }
  },
};

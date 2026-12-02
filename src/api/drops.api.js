import api from './axios';
import { API_URL } from '../utils/constants';

export const dropsApi = {
  getLive: async (limit = 15) => {
    const res = await api.get('/drops/live', { params: { limit } });
    return res.data?.data ?? res.data;
  },

  getBest: async (limit = 3) => {
    const res = await api.get('/drops/best', { params: { limit } });
    return res.data?.data ?? res.data;
  },

  getStats: async () => {
    const res = await api.get('/stats');
    return res.data?.data ?? res.data;
  },

  subscribeLiveStream: (onDrop, onError) => {
    const es = new EventSource(`${API_URL}/drops/stream`);
    es.addEventListener('drop', (event) => {
      try {
        const drop = JSON.parse(event.data);
        onDrop?.(drop);
      } catch {
        // ignore malformed event
      }
    });
    es.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data);
        if (payload && (payload.skin || payload.skinName)) {
          onDrop?.(payload);
        }
      } catch {
        // ignore ping/heartbeat
      }
    };
    if (onError) {
      es.onerror = onError;
    }
    return () => es.close();
  },
};

import api from './axios';

export const modesApi = {
  // Upgrader
  getUpgradeTargets: async (params) => {
    const res = await api.get('/upgrade/targets', { params });
    return res.data?.targets ?? res.data?.data ?? res.data ?? [];
  },

  upgrade: async ({ inventoryItemId, targetSkinId, multiplier }) => {
    const res = await api.post('/upgrade', {
      itemIds: [inventoryItemId],
      targetSkinId,
      ...(multiplier ? { multiplier } : {}),
    });
    return res.data?.data ?? res.data;
  },

  // Case Battles
  getBattles: async (params) => {
    const res = await api.get('/battles', { params });
    return res.data?.battles ?? res.data?.data ?? res.data ?? [];
  },

  createBattle: async ({ caseId, maxPlayers = 2 }) => {
    const mode = maxPlayers === 3 ? '1v1v1' : '1v1';
    const res = await api.post('/battles', {
      caseIds: [caseId],
      mode,
    });
    return res.data?.data ?? res.data;
  },

  joinBattle: async (id) => {
    const res = await api.post(`/battles/${id}/join`);
    return res.data?.data ?? res.data;
  },

  startBattle: async (id) => {
    const res = await api.post(`/battles/${id}/start`);
    return res.data?.data ?? res.data;
  },

  // Achievements
  getAchievements: async () => {
    const res = await api.get('/achievements');
    return res.data?.achievements ?? res.data?.data ?? res.data ?? [];
  },

  claimAchievement: async (id) => {
    const res = await api.post(`/achievements/${id}/claim`);
    return res.data?.data ?? res.data;
  },

  // Referrals
  getReferrals: async () => {
    const res = await api.get('/referrals');
    return res.data?.data ?? res.data;
  },

  // Provably Fair
  getFairness: async () => {
    const res = await api.get('/fairness');
    return res.data?.data ?? res.data;
  },

  updateClientSeed: async (clientSeed) => {
    const res = await api.put('/fairness/client-seed', { clientSeed });
    return res.data?.data ?? res.data;
  },

  verifyFairness: async (payload) => {
    const res = await api.post('/fairness/verify', payload);
    return res.data?.data ?? res.data;
  },
};

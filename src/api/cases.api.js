import api from './axios';
import casesData from '../mocks/cases.json';
import { getConditionFromFloat } from '../utils/skinConditions';

const RARITY_WEIGHTS = {
  CONSUMER: 7992,
  INDUSTRIAL: 1598,
  MILSPEC: 320,
  RESTRICTED: 64,
  CLASSIFIED: 13,
  COVERT: 3,
  GOLD: 1,
};

const RARITY_PRICE_MULTIPLIER = {
  CONSUMER: 0.25,
  INDUSTRIAL: 0.45,
  MILSPEC: 0.75,
  RESTRICTED: 1.6,
  CLASSIFIED: 3.5,
  COVERT: 9.0,
  GOLD: 25.0,
};

function pickRandomSkin(contents) {
  if (!contents || contents.length === 0) return null;

  const groups = {};
  contents.forEach((s) => {
    const r = s.rarity?.toUpperCase() || 'CONSUMER';
    if (!groups[r]) groups[r] = [];
    groups[r].push(s);
  });

  const totalWeight = Object.keys(groups).reduce(
    (sum, r) => sum + (RARITY_WEIGHTS[r] || 1),
    0,
  );

  let rand = Math.random() * totalWeight;
  for (const [rarity, skins] of Object.entries(groups)) {
    rand -= RARITY_WEIGHTS[rarity] || 1;
    if (rand <= 0) {
      return skins[Math.floor(Math.random() * skins.length)];
    }
  }

  return contents[Math.floor(Math.random() * contents.length)];
}

function buildMockInvItem(caseItem) {
  const won = pickRandomSkin(caseItem.contents) || {
    skinId: 'ak47-vulcan',
    name: 'AK-47 | Vulcan',
    weapon: 'AK-47',
    rarity: 'RESTRICTED',
    image: '/images/skins/ak47-vulcan.png',
  };

  const floatVal = Number((Math.random() * 0.65).toFixed(4));
  const cond = getConditionFromFloat(floatVal);
  const rarityKey = won.rarity?.toUpperCase() || 'CONSUMER';
  const mult = RARITY_PRICE_MULTIPLIER[rarityKey] || 0.5;
  const statTrak = Math.random() < 0.1;
  const price = Math.max(
    15,
    Math.round(caseItem.price * mult * (statTrak ? 1.4 : 1) * (0.85 + Math.random() * 0.3)),
  );

  return {
    id: `inv-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    skin: {
      id: won.skinId || won.id,
      name: won.name,
      weapon: won.weapon,
      rarity: rarityKey,
      image: won.image,
    },
    condition: cond.key,
    conditionFull: cond.name,
    float: floatVal,
    pattern: Math.floor(Math.random() * 999) + 1,
    statTrak,
    price,
    obtainedAt: new Date().toISOString(),
    source: caseItem.name,
    isListed: false,
    listingId: null,
  };
}

export const casesApi = {
  getAll: async (params) => {
    try {
      const res = await api.get('/cases', { params });
      return res.data?.data ?? res.data;
    } catch {
      return casesData;
    }
  },

  getById: async (id) => {
    try {
      const res = await api.get(`/cases/${id}`);
      return res.data?.data ?? res.data;
    } catch {
      return casesData.find((c) => c.id === id) || casesData[0];
    }
  },

  open: async (id) => {
    try {
      const res = await api.post(`/cases/${id}/open`);
      const payload = res.data?.data ?? res.data;
      return {
        wonSkin: payload.wonSkin ?? res.data.wonSkin,
        newBalance: payload.newBalance ?? res.data.newBalance,
      };
    } catch (err) {
      // Если сервер вернул 400 (например, недостаточно средств), пробрасываем ошибку
      if (err.response && err.response.status === 400) {
        throw new Error(err.response.data?.message || 'Недостаточно средств');
      }
      const caseItem = casesData.find((c) => c.id === id) || casesData[0];
      return {
        wonSkin: buildMockInvItem(caseItem),
        newBalance: null,
      };
    }
  },

  openMulti: async (id, count) => {
    try {
      const res = await api.post(`/cases/${id}/open-multi`, { count });
      const payload = res.data?.data ?? res.data;
      return {
        wonSkins: payload.wonSkins ?? res.data.wonSkins,
        totalValue: payload.totalValue ?? res.data.totalValue,
        newBalance: payload.newBalance ?? res.data.newBalance,
      };
    } catch (err) {
      if (err.response && err.response.status === 400) {
        throw new Error(err.response.data?.message || 'Недостаточно средств');
      }
      const caseItem = casesData.find((c) => c.id === id) || casesData[0];
      const wonSkins = Array.from({ length: count }, () => buildMockInvItem(caseItem));
      const totalValue = wonSkins.reduce((sum, item) => sum + item.price, 0);
      return {
        wonSkins,
        totalValue,
        newBalance: null,
      };
    }
  },
};

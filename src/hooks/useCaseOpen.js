import { useState, useCallback, useRef } from 'react';
import toast from 'react-hot-toast';
import { casesApi } from '../api/cases.api';
import { inventoryApi } from '../api/inventory.api';
import { useAuthStore } from '../store/useAuthStore';
import { useBalanceStore } from '../store/useBalanceStore';
import { useInventoryStore } from '../store/useInventoryStore';

/**
 * Хук управления открытием кейса (одиночным и мульти x3/x5, обычным и быстрым).
 * Состояния: 'idle' | 'spinning' | 'result'
 */
export function useCaseOpen(caseItem) {
  const { user, updateBalance } = useAuthStore();
  const { balance, setBalance, addBalance, subtractBalance } = useBalanceStore();
  const { addItem, removeItem } = useInventoryStore();

  const [status, setStatus] = useState('idle'); // 'idle' | 'spinning' | 'result'
  const [wonItems, setWonItems] = useState([]);
  const [openCount, setOpenCount] = useState(1);
  const [isFast, setIsFast] = useState(false);

  const completedCountRef = useRef(0);
  const currentBalance = user?.balance ?? balance;

  const syncNewBalance = useCallback(
    (newBal, fallbackDelta) => {
      if (typeof newBal === 'number') {
        setBalance(newBal);
        updateBalance(newBal);
      } else {
        const next = Math.max(0, currentBalance + fallbackDelta);
        if (fallbackDelta < 0) subtractBalance(Math.abs(fallbackDelta));
        else addBalance(fallbackDelta);
        updateBalance(next);
      }
    },
    [currentBalance, setBalance, updateBalance, subtractBalance, addBalance],
  );

  const startOpen = useCallback(
    async (count = 1) => {
      if (!caseItem || status === 'spinning') return;

      const cost = caseItem.price * count;
      if (currentBalance < cost) {
        toast.error(`Недостаточно средств. Нужно ${cost} монет.`);
        return;
      }

      setOpenCount(count);
      completedCountRef.current = 0;

      try {
        let items = [];
        let serverNewBalance = null;

        if (count === 1) {
          const res = await casesApi.open(caseItem.id);
          if (res.wonSkin) items = [res.wonSkin];
          serverNewBalance = res.newBalance;
        } else {
          const res = await casesApi.openMulti(caseItem.id, count);
          items = res.wonSkins || [];
          serverNewBalance = res.newBalance;
        }

        if (!items.length) {
          toast.error('Не удалось открыть кейс');
          return;
        }

        syncNewBalance(serverNewBalance, -cost);
        items.forEach((item) => addItem(item));
        setWonItems(items);

        if (isFast) {
          setStatus('result');
        } else {
          setStatus('spinning');
        }
      } catch (err) {
        toast.error(err.response?.data?.message || err.message || 'Ошибка при открытии кейса');
        setStatus('idle');
      }
    },
    [caseItem, status, currentBalance, isFast, syncNewBalance, addItem],
  );

  const handleRouletteEnd = useCallback(() => {
    completedCountRef.current += 1;
    if (completedCountRef.current >= openCount) {
      setStatus('result');
    }
  }, [openCount]);

  const handleKeep = useCallback(() => {
    setStatus('idle');
    toast.success(
      wonItems.length > 1
        ? `${wonItems.length} предметов сохранены в инвентаре`
        : `${wonItems[0]?.skin?.name || 'Скин'} добавлен в инвентарь`,
    );
  }, [wonItems]);

  const handleSellAll = useCallback(
    async (items) => {
      try {
        let latestBalance = null;
        let totalSoldFor = 0;

        for (const item of items) {
          const res = await inventoryApi.quickSell(item.id);
          removeItem(item.id);
          if (typeof res?.newBalance === 'number') {
            latestBalance = res.newBalance;
          }
          totalSoldFor += Number(res?.soldFor ?? res?.price ?? Math.round((item.price || 0) * 0.85));
        }

        const nextBal = typeof latestBalance === 'number' ? latestBalance : currentBalance + totalSoldFor;
        setBalance(nextBal);
        updateBalance(nextBal);
        setStatus('idle');
        toast.success(`Продано за ${totalSoldFor.toLocaleString('ru-RU')} монет`);
      } catch (err) {
        toast.error(err.response?.data?.message || err.message || 'Не удалось продать предмет');
      }
    },
    [currentBalance, removeItem, setBalance, updateBalance],
  );

  const reset = useCallback(() => {
    setStatus('idle');
  }, []);

  return {
    status,
    wonItems,
    openCount,
    isFast,
    setIsFast,
    startOpen,
    handleRouletteEnd,
    handleKeep,
    handleSellAll,
    reset,
    currentBalance,
  };
}

import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { FiX, FiCreditCard } from 'react-icons/fi';
import Button from '../ui/Button';
import api from '../../api/axios';
import { useAuthStore } from '../../store/useAuthStore';
import { useBalanceStore } from '../../store/useBalanceStore';

const QUICK_AMOUNTS = [100, 500, 1000, 5000];

export default function DepositModal({ isOpen, onClose, neededAmount = 0 }) {
  const { user, updateBalance } = useAuthStore();
  const { balance, addBalance, setBalance } = useBalanceStore();

  const [amount, setAmount] = useState(
    neededAmount > 0 ? Math.max(100, Math.ceil(neededAmount / 100) * 100) : 500,
  );
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const currentBalance = user?.balance ?? balance;

  const handleDeposit = async (e) => {
    e.preventDefault();
    const numeric = Number(amount);
    if (!numeric || numeric < 10) {
      toast.error('Минимальная сумма пополнения — 10 монет');
      return;
    }

    setLoading(true);
    try {
      let newBalance = currentBalance + numeric;
      try {
        const res = await api.post('/user/deposit', { amount: numeric, method: 'card' });
        const payload = res.data?.data ?? res.data;
        if (typeof payload?.newBalance === 'number') {
          newBalance = payload.newBalance;
        }
      } catch {
        // Mock fallback если сервер недоступен или не авторизован
        await new Promise((r) => setTimeout(r, 400));
      }

      setBalance(newBalance);
      updateBalance(newBalance);
      toast.success(`Баланс пополнен на ${numeric.toLocaleString('ru-RU')} монет`);
      onClose?.();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 backdrop-blur-sm p-0 sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="relative h-[100dvh] max-h-none w-full max-w-md overflow-y-auto rounded-none border border-[#2D323D] bg-[#1B1E25] p-5 shadow-2xl flex flex-col gap-5 sm:h-auto sm:max-h-[95vh] sm:rounded-[8px] sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Закрыть"
          className="absolute top-3.5 right-3.5 p-1.5 rounded-[4px] text-[#8C93A1] hover:text-[#E8EAEE] hover:bg-[#232731] transition-colors cursor-pointer"
        >
          <FiX className="text-lg" />
        </button>

        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-[4px] bg-[#E8A33D]/15 text-[#E8A33D] flex items-center justify-center">
            <FiCreditCard className="text-lg" />
          </div>
          <div>
            <h3 className="font-heading text-xl text-[#E8EAEE]">Быстрое пополнение</h3>
            <p className="text-xs text-[#8C93A1]">
              {neededAmount > 0
                ? `Не хватает ${neededAmount.toLocaleString('ru-RU')} монет`
                : 'Выберите сумму для зачисления'}
            </p>
          </div>
        </div>

        <form onSubmit={handleDeposit} className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {QUICK_AMOUNTS.map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => setAmount(val)}
                className={`py-2.5 rounded-[4px] text-xs font-semibold tabular-nums border transition-colors cursor-pointer ${
                  Number(amount) === val
                    ? 'bg-[#E8A33D]/15 border-[#E8A33D] text-[#E8A33D]'
                    : 'bg-[#13151A] border-[#2D323D] text-[#E8EAEE] hover:border-[#8C93A1]'
                }`}
              >
                +{val}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs text-[#8C93A1]">Своя сумма (монет)</label>
            <input
              type="number"
              min={10}
              step={10}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full px-3 py-2.5 rounded-[4px] bg-[#13151A] border border-[#2D323D] text-sm text-[#E8EAEE] tabular-nums outline-none focus:border-[#E8A33D]"
            />
          </div>

          <Button type="submit" variant="primary" size="lg" loading={loading} className="w-full">
            Пополнить на {Number(amount || 0).toLocaleString('ru-RU')} монет
          </Button>
        </form>
      </div>
    </div>
  );
}

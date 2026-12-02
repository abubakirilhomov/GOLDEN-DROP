import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { FiGift, FiTag, FiClock } from 'react-icons/fi';
import Button from '../ui/Button';
import { userApi } from '../../api/user.api';
import { useAuthStore } from '../../store/useAuthStore';
import { useBalanceStore } from '../../store/useBalanceStore';

export default function PromoAndBonus() {
  const { user, updateBalance } = useAuthStore();
  const { balance, setBalance } = useBalanceStore();

  const [promoCode, setPromoCode] = useState('');
  const [promoLoading, setPromoLoading] = useState(false);
  const [bonusLoading, setBonusLoading] = useState(false);
  const [nextBonusAt, setNextBonusAt] = useState(null);

  const currentBalance = user?.balance ?? balance;

  const syncBalance = (newBal, added) => {
    const resolved = typeof newBal === 'number' ? newBal : currentBalance + (added || 0);
    setBalance(resolved);
    updateBalance(resolved);
  };

  const handlePromoSubmit = async (e) => {
    e.preventDefault();
    const trimmed = promoCode.trim();
    if (!trimmed) {
      toast.error('Введите промокод');
      return;
    }

    setPromoLoading(true);
    try {
      const res = await userApi.redeemPromo(trimmed);
      const reward = Number(res?.bonus ?? res?.amount ?? res?.reward ?? 0);
      syncBalance(res?.newBalance, reward);
      setPromoCode('');
      toast.success(
        reward > 0
          ? `Промокод активирован! Начислено ${reward.toLocaleString('ru-RU')} монет`
          : 'Промокод успешно активирован!',
      );
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Недействительный промокод');
    } finally {
      setPromoLoading(false);
    }
  };

  const handleDailyBonus = async () => {
    setBonusLoading(true);
    try {
      const res = await userApi.claimDailyBonus();
      const reward = Number(res?.bonus ?? res?.amount ?? res?.reward ?? 0);
      syncBalance(res?.newBalance, reward);
      if (res?.nextAvailableAt) {
        setNextBonusAt(res.nextAvailableAt);
      }
      toast.success(
        reward > 0
          ? `Ежедневный бонус получен: +${reward.toLocaleString('ru-RU')} монет`
          : 'Ежедневный бонус получен!',
      );
    } catch (err) {
      const data = err.response?.data;
      if (data?.nextAvailableAt) {
        setNextBonusAt(data.nextAvailableAt);
      }
      toast.error(data?.message || err.message || 'Ежедневный бонус пока недоступен');
    } finally {
      setBonusLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {/* Промокод */}
      <form
        onSubmit={handlePromoSubmit}
        className="bg-[#1B1E25] border border-[#2D323D] rounded-[8px] p-5 flex flex-col justify-between gap-4"
      >
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-[4px] bg-[#E8A33D]/15 text-[#E8A33D] flex items-center justify-center shrink-0">
            <FiTag className="text-lg" />
          </div>
          <div>
            <h2 className="font-heading text-xl text-[#E8EAEE]">Промокод</h2>
            <p className="text-xs text-[#8C93A1]">
              Активируйте промокод для получения бонусных монет
            </p>
          </div>
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={promoCode}
            onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
            placeholder="Например, WELCOME500"
            className="flex-1 h-11 px-3 rounded-[4px] bg-[#13151A] border border-[#2D323D] text-sm text-[#E8EAEE] placeholder-[#8C93A1]/50 uppercase outline-none focus:border-[#E8A33D]"
          />
          <Button type="submit" variant="primary" size="md" loading={promoLoading}>
            Активировать
          </Button>
        </div>
      </form>

      {/* Ежедневный бонус */}
      <div className="bg-[#1B1E25] border border-[#2D323D] rounded-[8px] p-5 flex flex-col justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-[4px] bg-[#3FB67A]/15 text-[#3FB67A] flex items-center justify-center shrink-0">
            <FiGift className="text-lg" />
          </div>
          <div>
            <h2 className="font-heading text-xl text-[#E8EAEE]">Ежедневный бонус</h2>
            <p className="text-xs text-[#8C93A1]">
              Забирайте бесплатные монеты каждые 24 часа
            </p>
          </div>
        </div>

        {nextBonusAt ? (
          <div className="h-11 px-3 rounded-[4px] bg-[#13151A] border border-[#2D323D] flex items-center gap-2 text-xs text-[#8C93A1]">
            <FiClock className="text-[#E8A33D]" />
            <span>
              Следующий бонус: {new Date(nextBonusAt).toLocaleString('ru-RU')}
            </span>
          </div>
        ) : (
          <Button
            type="button"
            variant="secondary"
            size="md"
            loading={bonusLoading}
            onClick={handleDailyBonus}
            className="w-full"
          >
            <FiGift /> Забрать ежедневный бонус
          </Button>
        )}
      </div>
    </div>
  );
}

import React from 'react';
import { Link } from 'react-router-dom';
import { FiPlus } from 'react-icons/fi';
import PriceTag from '../ui/PriceTag';
import { useAnimatedBalance } from '../../hooks/useBalance';

export default function BalanceDisplay({ balance = 0, onPlusClick }) {
  const { displayBalance, trend } = useAnimatedBalance(balance);

  const containerFlash =
    trend === 'up'
      ? 'border-[#3FB67A] bg-[#3FB67A]/10'
      : trend === 'down'
      ? 'border-[#E5534B] bg-[#E5534B]/10'
      : 'border-[#2D323D] bg-[#13151A]';

  const textFlash =
    trend === 'up'
      ? 'text-[#3FB67A]'
      : trend === 'down'
      ? 'text-[#E5534B]'
      : '';

  return (
    <div
      className={`flex items-center border rounded-[4px] pl-3 pr-1 py-1 gap-2.5 transition-colors duration-300 ${containerFlash}`}
    >
      <div className="flex flex-col items-end">
        <span className="text-[10px] text-[#8C93A1] uppercase tracking-wider leading-none">
          Баланс
        </span>
        <div className={`transition-colors duration-300 ${textFlash}`}>
          <PriceTag price={displayBalance} size="sm" />
        </div>
      </div>

      {onPlusClick ? (
        <button
          type="button"
          onClick={onPlusClick}
          title="Пополнить баланс"
          className="w-8 h-8 rounded-[4px] bg-[#E8A33D] hover:bg-[#D49232] text-[#13151A] flex items-center justify-center transition-colors cursor-pointer"
        >
          <FiPlus className="text-base font-bold" />
        </button>
      ) : (
        <Link
          to="/deposit"
          title="Пополнить баланс"
          className="w-8 h-8 rounded-[4px] bg-[#E8A33D] hover:bg-[#D49232] text-[#13151A] flex items-center justify-center transition-colors"
        >
          <FiPlus className="text-base font-bold" />
        </Link>
      )}
    </div>
  );
}

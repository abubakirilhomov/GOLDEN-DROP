import React from 'react';
import { FiX, FiShoppingCart, FiAlertCircle } from 'react-icons/fi';
import Button from '../ui/Button';
import Badge from '../ui/Badge';
import PriceTag from '../ui/PriceTag';
import WearBar from '../ui/WearBar';

export default function BuyModal({
  listing,
  currentBalance = 0,
  loading = false,
  onConfirm,
  onOpenDeposit,
  onClose,
}) {
  if (!listing) return null;

  const canAfford = currentBalance >= listing.price;
  const deficit = Math.max(0, listing.price - currentBalance);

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

        <div>
          <p className="text-xs uppercase tracking-wider text-[#E8A33D] font-semibold">
            Подтверждение покупки
          </p>
          <h3 className="font-heading text-2xl text-[#E8EAEE] mt-0.5">
            {listing.skin.name}
          </h3>
        </div>

        {/* Превью скина */}
        <div className="bg-[#13151A] border border-[#2D323D] rounded-[8px] p-4 flex flex-col items-center gap-3">
          {listing.skin.image && (
            <img
              src={listing.skin.image}
              alt={listing.skin.name}
              className="h-28 w-auto object-contain"
            />
          )}
          <div className="flex items-center gap-2">
            <Badge rarity={listing.skin.rarity} />
            {listing.skin.statTrak && (
              <span className="px-2 py-0.5 text-[11px] font-semibold rounded-[4px] bg-[#E8A33D]/15 text-[#E8A33D] border border-[#E8A33D]/40">
                ST™
              </span>
            )}
          </div>
          <div className="w-full max-w-xs flex flex-col gap-1">
            <div className="flex justify-between text-xs text-[#8C93A1] tabular-nums">
              <span>{listing.skin.conditionFull || listing.skin.condition}</span>
              <span>Float: {listing.skin.float?.toFixed(4)}</span>
            </div>
            <WearBar floatValue={listing.skin.float} />
          </div>
        </div>

        {/* Информация о сделке */}
        <div className="flex flex-col gap-2 text-sm bg-[#13151A] border border-[#2D323D] rounded-[6px] p-3.5">
          <div className="flex justify-between">
            <span className="text-[#8C93A1]">Продавец</span>
            <span className="text-[#E8EAEE] font-medium">{listing.seller?.username || 'Player'}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#8C93A1]">Ваш баланс</span>
            <PriceTag price={currentBalance} size="sm" />
          </div>
          <div className="border-t border-[#2D323D] pt-2 mt-1 flex justify-between items-center">
            <span className="text-[#E8EAEE] font-medium">К оплате</span>
            <PriceTag price={listing.price} size="md" />
          </div>
        </div>

        {!canAfford && (
          <div className="flex items-center gap-2.5 p-3 rounded-[6px] bg-[#E5534B]/10 border border-[#E5534B]/40 text-xs text-[#E5534B]">
            <FiAlertCircle className="text-base shrink-0" />
            <span>Недостаточно средств. Не хватает {deficit.toLocaleString('ru-RU')} монет.</span>
          </div>
        )}

        <div className="flex gap-2.5">
          <Button variant="secondary" size="md" className="flex-1" onClick={onClose}>
            Отмена
          </Button>
          {canAfford ? (
            <Button
              variant="primary"
              size="md"
              className="flex-1"
              loading={loading}
              onClick={() => onConfirm(listing)}
            >
              <FiShoppingCart /> Купить
            </Button>
          ) : (
            <Button
              variant="primary"
              size="md"
              className="flex-1"
              onClick={() => onOpenDeposit(deficit)}
            >
              Пополнить баланс
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

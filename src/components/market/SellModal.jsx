import React, { useEffect, useState } from 'react';
import { FiX, FiTag } from 'react-icons/fi';
import Button from '../ui/Button';
import PriceTag from '../ui/PriceTag';

const COMMISSION_RATE = 0.05;

export default function SellModal({
  isOpen,
  inventoryItems = [],
  initialItem = null,
  loading = false,
  onSubmit,
  onClose,
}) {
  const availableItems = inventoryItems.filter((i) => !i.isListed);
  const [selectedId, setSelectedId] = useState(initialItem?.id || availableItems[0]?.id || '');
  const [price, setPrice] = useState(initialItem?.price || availableItems[0]?.price || 100);

  useEffect(() => {
    if (!isOpen) return;
    const target = initialItem || availableItems[0];
    if (target) {
      setSelectedId(target.id);
      setPrice(target.price || 100);
    }
  }, [isOpen, initialItem]);

  if (!isOpen) return null;

  const selectedItem = availableItems.find((i) => i.id === selectedId) || availableItems[0];
  const recommendedPrice = selectedItem?.price || 100;
  const numericPrice = Math.max(1, Math.round(Number(price) || 0));
  const fee = Math.round(numericPrice * COMMISSION_RATE);
  const netReceive = Math.max(1, numericPrice - fee);

  const handleSelectChange = (id) => {
    setSelectedId(id);
    const found = availableItems.find((i) => i.id === id);
    if (found) setPrice(found.price || 100);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedItem || numericPrice < 10) return;
    onSubmit(selectedItem, numericPrice);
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
            <FiTag className="text-lg" />
          </div>
          <div>
            <h3 className="font-heading text-xl text-[#E8EAEE]">Выставить на продажу</h3>
            <p className="text-xs text-[#8C93A1]">Комиссия площадки составляет 5%</p>
          </div>
        </div>

        {availableItems.length === 0 ? (
          <div className="py-6 text-center text-sm text-[#8C93A1]">
            В вашем инвентаре нет свободных предметов для продажи. Откройте кейсы или снимите активный лот.
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {/* Выбор предмета */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-[#8C93A1]">Предмет из инвентаря</label>
              <select
                value={selectedItem?.id || ''}
                onChange={(e) => handleSelectChange(e.target.value)}
                className="w-full px-3 py-2.5 rounded-[4px] bg-[#13151A] border border-[#2D323D] text-sm text-[#E8EAEE] outline-none focus:border-[#E8A33D]"
              >
                {availableItems.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.skin?.name} ({item.condition}) — {item.price} монет
                  </option>
                ))}
              </select>
            </div>

            {selectedItem && (
              <div className="flex items-center gap-3 bg-[#13151A] border border-[#2D323D] rounded-[6px] p-3">
                {selectedItem.skin?.image && (
                  <img
                    src={selectedItem.skin.image}
                    alt={selectedItem.skin.name}
                    className="h-12 w-16 object-contain"
                  />
                )}
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-[#E8EAEE] truncate">{selectedItem.skin?.name}</p>
                  <p className="text-xs text-[#8C93A1] tabular-nums">
                    {selectedItem.condition} · Float {selectedItem.float?.toFixed(4)}
                  </p>
                </div>
              </div>
            )}

            {/* Цена + рекомендованная */}
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs text-[#8C93A1]">Цена продажи (монет)</label>
                <button
                  type="button"
                  onClick={() => setPrice(recommendedPrice)}
                  className="text-xs text-[#E8A33D] hover:underline cursor-pointer"
                >
                  Рекомендованная: {recommendedPrice}
                </button>
              </div>
              <input
                type="number"
                min={10}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full px-3 py-2.5 rounded-[4px] bg-[#13151A] border border-[#2D323D] text-sm text-[#E8EAEE] tabular-nums outline-none focus:border-[#E8A33D]"
              />
            </div>

            {/* Расчёт комиссии 5% */}
            <div className="bg-[#13151A] border border-[#2D323D] rounded-[6px] p-3.5 flex flex-col gap-2 text-xs">
              <div className="flex justify-between text-[#8C93A1]">
                <span>Цена лота</span>
                <span className="tabular-nums text-[#E8EAEE]">{numericPrice.toLocaleString('ru-RU')} монет</span>
              </div>
              <div className="flex justify-between text-[#8C93A1]">
                <span>Комиссия площадки (5%)</span>
                <span className="tabular-nums text-[#E5534B]">-{fee.toLocaleString('ru-RU')} монет</span>
              </div>
              <div className="border-t border-[#2D323D] pt-2 flex justify-between items-center font-medium">
                <span className="text-[#E8EAEE]">Вы получите</span>
                <PriceTag price={netReceive} size="sm" />
              </div>
            </div>

            <Button type="submit" variant="primary" size="lg" loading={loading} className="w-full">
              Выставить за {numericPrice.toLocaleString('ru-RU')} монет
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}

import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import Button from '../ui/Button';
import Badge from '../ui/Badge';
import PriceTag from '../ui/PriceTag';
import RarityGlow from './RarityGlow';
import { getRarity } from '../../utils/rarities';
import { WEAR_CONDITIONS } from '../../utils/skinConditions';
import { useSound } from '../../hooks/useSound';
import { FiCheck, FiRefreshCw, FiDollarSign, FiX } from 'react-icons/fi';

const RARITY_RANK = {
  CONSUMER: 1,
  INDUSTRIAL: 2,
  MILSPEC: 3,
  RESTRICTED: 4,
  CLASSIFIED: 5,
  COVERT: 6,
  GOLD: 7,
};

export default function CaseOpenResult({
  items = [],
  casePrice = 0,
  onKeep,
  onSellAll,
  onOpenAgain,
  onClose,
}) {
  const { playWin } = useSound();

  const isMulti = items.length > 1;
  const totalValue = items.reduce((sum, item) => sum + (item.price || 0), 0);

  // Определяем наивысшую редкость среди выпавших скинов
  const bestItem = items.reduce((best, cur) => {
    const curRank = RARITY_RANK[cur?.skin?.rarity?.toUpperCase()] || 0;
    const bestRank = RARITY_RANK[best?.skin?.rarity?.toUpperCase()] || 0;
    return curRank > bestRank ? cur : best;
  }, items[0]);

  const bestRarityKey = bestItem?.skin?.rarity?.toUpperCase() || 'CONSUMER';

  useEffect(() => {
    if (!items.length) return;

    playWin(bestRarityKey);

    if (bestRarityKey === 'GOLD') {
      confetti({
        particleCount: 110,
        spread: 80,
        origin: { y: 0.55 },
        colors: ['#FFD700', '#E8A33D', '#FFF3B0', '#FFFFFF'],
      });
      const timer = setTimeout(() => {
        confetti({
          particleCount: 60,
          angle: 60,
          spread: 55,
          origin: { x: 0.1, y: 0.6 },
        });
        confetti({
          particleCount: 60,
          angle: 120,
          spread: 55,
          origin: { x: 0.9, y: 0.6 },
        });
      }, 260);
      return () => clearTimeout(timer);
    }

    if (bestRarityKey === 'COVERT') {
      confetti({
        particleCount: 45,
        spread: 60,
        origin: { y: 0.6 },
        colors: ['#EB4B4B', '#E8A33D', '#FFFFFF'],
      });
    }
  }, [items, bestRarityKey, playWin]);

  if (!items.length) return null;

  const single = !isMulti ? items[0] : null;
  const singleRarity = single ? getRarity(single.skin?.rarity) : null;
  const singleCondition = single ? WEAR_CONDITIONS[single.condition] : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg bg-[#1B1E25] border border-[#2D323D] rounded-[8px] p-6 shadow-2xl flex flex-col gap-5 max-h-[92vh] overflow-y-auto"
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

        <div className="text-center">
          <p className="text-xs uppercase tracking-widest text-[#E8A33D] font-semibold">
            {isMulti ? `Открыто кейсов: ${items.length}` : 'Вы получили'}
          </p>
          <h3 className="font-heading text-2xl sm:text-3xl text-[#E8EAEE] mt-0.5">
            {isMulti ? 'Результаты открытия' : single.skin?.name}
          </h3>
        </div>

        {/* Одиночный результат */}
        {!isMulti && single && (
          <div className="flex flex-col items-center gap-3 py-2">
            <RarityGlow rarity={single.skin?.rarity} className="w-full py-4">
              {single.skin?.image ? (
                <img
                  src={single.skin.image}
                  alt={single.skin.name}
                  className="h-36 sm:h-44 w-auto object-contain drop-shadow-xl transition-transform duration-300 scale-105"
                />
              ) : (
                <div className="h-36 flex items-center justify-center text-[#8C93A1]">
                  {single.skin?.weapon}
                </div>
              )}
            </RarityGlow>

            <div className="flex flex-wrap items-center justify-center gap-2">
              <Badge rarity={single.skin?.rarity}>{singleRarity.name}</Badge>
              {single.statTrak && (
                <span className="px-2 py-0.5 text-[11px] font-semibold uppercase rounded-[4px] bg-[#E8A33D]/20 text-[#E8A33D] border border-[#E8A33D]/40">
                  StatTrak™
                </span>
              )}
            </div>

            <div className="text-xs text-[#8C93A1] font-mono tabular-nums">
              {singleCondition?.name || single.condition} ({single.float?.toFixed(4)})
            </div>

            <div className="flex items-center gap-2 bg-[#13151A] border border-[#2D323D] rounded-[6px] px-4 py-2 mt-1">
              <span className="text-xs text-[#8C93A1]">Стоимость:</span>
              <PriceTag price={single.price} size="md" />
            </div>
          </div>
        )}

        {/* Мультирезультат (x3, x5) */}
        {isMulti && (
          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-72 overflow-y-auto pr-1">
              {items.map((item, idx) => {
                const r = getRarity(item.skin?.rarity);
                return (
                  <div
                    key={`${item.id}-${idx}`}
                    style={{ borderLeft: `3px solid ${r.color}` }}
                    className="flex items-center gap-3 bg-[#13151A] border border-[#2D323D] rounded-[6px] p-2.5"
                  >
                    {item.skin?.image && (
                      <img
                        src={item.skin.image}
                        alt={item.skin.name}
                        className="h-12 w-16 object-contain flex-shrink-0"
                      />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-[#E8EAEE] truncate">
                        {item.skin?.name}
                      </p>
                      <div className="flex items-center justify-between gap-2 mt-1">
                        <span className="text-[10px] font-mono text-[#8C93A1]">
                          {item.condition} · {item.float?.toFixed(3)}
                        </span>
                        <PriceTag price={item.price} size="sm" />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-between bg-[#13151A] border border-[#2D323D] rounded-[6px] px-4 py-2.5">
              <span className="text-xs text-[#8C93A1]">Суммарная стоимость дропов:</span>
              <PriceTag price={totalValue} size="md" />
            </div>
          </div>
        )}

        {/* Кнопки действий */}
        <div className="flex flex-col gap-2.5 pt-1">
          <div className="grid grid-cols-2 gap-2.5">
            <Button variant="primary" size="md" onClick={onKeep}>
              <FiCheck /> В инвентарь
            </Button>
            <Button variant="secondary" size="md" onClick={() => onSellAll(items, totalValue)}>
              <FiDollarSign /> Продать ({totalValue})
            </Button>
          </div>
          <Button variant="ghost" size="md" onClick={onOpenAgain}>
            <FiRefreshCw /> Открыть ещё ({casePrice * items.length})
          </Button>
        </div>
      </div>
    </div>
  );
}

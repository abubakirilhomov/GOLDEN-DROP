import React, { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { FiTrendingUp, FiCheckCircle, FiXCircle } from 'react-icons/fi';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import PriceTag from '../components/ui/PriceTag';
import Skeleton from '../components/ui/Skeleton';
import { inventoryApi } from '../api/inventory.api';
import { modesApi } from '../api/modes.api';

export default function UpgraderPage() {
  const [inventory, setInventory] = useState([]);
  const [targets, setTargets] = useState([]);
  const [selectedSource, setSelectedSource] = useState(null);
  const [selectedTarget, setSelectedTarget] = useState(null);
  const [loading, setLoading] = useState(true);
  const [upgrading, setUpgrading] = useState(false);
  const [result, setResult] = useState(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [invRes, targetsRes] = await Promise.all([
        inventoryApi.getAll(),
        modesApi.getUpgradeTargets(),
      ]);
      const freeItems = (invRes.items || []).filter((i) => !i.isListed);
      setInventory(freeItems);
      const targetList = Array.isArray(targetsRes) ? targetsRes : targetsRes?.items || [];
      setTargets(targetList);
      if (freeItems.length && !selectedSource) setSelectedSource(freeItems[0]);
    } catch {
      toast.error('Не удалось загрузить данные апгрейдера');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Расчёт шанса успеха: (sourcePrice / targetPrice) * 0.9, макс 80%
  const { chance, multiplier } = useMemo(() => {
    if (!selectedSource || !selectedTarget) return { chance: 0, multiplier: 0 };
    const srcPrice = Number(selectedSource.price) || 1;
    const tgtPrice = Number(selectedTarget.price ?? selectedTarget.minPrice) || 100;
    if (tgtPrice <= srcPrice) return { chance: 0, multiplier: 1 };
    const raw = (srcPrice / tgtPrice) * 90;
    return {
      chance: Math.max(1, Math.min(80, Number(raw.toFixed(2)))),
      multiplier: Number((tgtPrice / srcPrice).toFixed(2)),
    };
  }, [selectedSource, selectedTarget]);

  const eligibleTargets = useMemo(() => {
    if (!selectedSource) return targets;
    const srcPrice = Number(selectedSource.price) || 0;
    return targets.filter((t) => Number(t.price ?? t.minPrice ?? 0) > srcPrice);
  }, [targets, selectedSource]);

  const handleUpgrade = async () => {
    if (!selectedSource || !selectedTarget) {
      toast.error('Выберите ваш скин и целевой скин');
      return;
    }

    setUpgrading(true);
    setResult(null);
    try {
      const res = await modesApi.upgrade({
        inventoryItemId: selectedSource.id,
        targetSkinId: selectedTarget.id || selectedTarget.skinId,
      });
      const won = Boolean(res?.won ?? res?.success);
      setResult({
        won,
        chance: res?.chance ?? chance,
        roll: res?.roll,
        newItem: res?.wonItem || res?.item || null,
      });

      if (won) {
        toast.success(`Апгрейд успешен! Получен ${selectedTarget.name}`);
      } else {
        toast.error('Апгрейд не удался. Повезёт в следующий раз!');
      }

      setSelectedSource(null);
      await loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Ошибка апгрейда');
    } finally {
      setUpgrading(false);
    }
  };

  return (
    <main className="flex flex-col gap-6">
      <header className="border-b border-[#2D323D] pb-4">
        <h1 className="font-heading text-3xl text-[#E8EAEE]">Апгрейдер скинов</h1>
        <p className="mt-1 text-sm text-[#8C93A1]">
          Обменяйте ваш скин на более дорогой с рассчитанным шансом успеха
        </p>
      </header>

      {/* Центральная панель шанса и запуска */}
      <section className="bg-[#1B1E25] border border-[#2D323D] rounded-[8px] p-6 grid grid-cols-1 md:grid-cols-3 items-center gap-6">
        {/* Выбранный ваш скин */}
        <div className="bg-[#13151A] border border-[#2D323D] rounded-[8px] p-4 flex flex-col items-center justify-center min-h-[160px] gap-2 text-center">
          {selectedSource ? (
            <>
              <img
                src={selectedSource.skin?.image}
                alt={selectedSource.skin?.name}
                className="h-20 object-contain"
              />
              <p className="text-sm font-medium text-[#E8EAEE] line-clamp-1">
                {selectedSource.skin?.name}
              </p>
              <PriceTag price={selectedSource.price} size="sm" />
            </>
          ) : (
            <span className="text-xs text-[#8C93A1]">Выберите ваш скин слева ниже</span>
          )}
        </div>

        {/* Шанс и кнопка */}
        <div className="flex flex-col items-center gap-4">
          <div className="w-36 h-36 rounded-full border-4 border-[#2D323D] bg-[#13151A] flex flex-col items-center justify-center relative">
            <span className="font-heading text-3xl text-[#E8A33D] tabular-nums">
              {chance ? `${chance}%` : '0%'}
            </span>
            <span className="text-[11px] text-[#8C93A1] tabular-nums">
              {multiplier > 1 ? `x${multiplier}` : 'Шанс успеха'}
            </span>
          </div>

          <Button
            variant="primary"
            size="lg"
            loading={upgrading}
            disabled={!selectedSource || !selectedTarget || chance <= 0}
            onClick={handleUpgrade}
            className="w-full max-w-[220px]"
          >
            <FiTrendingUp /> Апгрейднуть
          </Button>

          {result && (
            <div
              className={`flex items-center gap-2 px-3 py-2 rounded-[4px] text-xs font-medium ${
                result.won
                  ? 'bg-[#3FB67A]/15 text-[#3FB67A] border border-[#3FB67A]/40'
                  : 'bg-[#E5534B]/15 text-[#E5534B] border border-[#E5534B]/40'
              }`}
            >
              {result.won ? <FiCheckCircle /> : <FiXCircle />}
              <span>
                {result.won ? 'Успех!' : 'Неудача'}
                {typeof result.roll === 'number' ? ` (roll: ${result.roll.toFixed(2)})` : ''}
              </span>
            </div>
          )}
        </div>

        {/* Выбранный целевой скин */}
        <div className="bg-[#13151A] border border-[#2D323D] rounded-[8px] p-4 flex flex-col items-center justify-center min-h-[160px] gap-2 text-center">
          {selectedTarget ? (
            <>
              <img
                src={selectedTarget.image}
                alt={selectedTarget.name}
                className="h-20 object-contain"
              />
              <p className="text-sm font-medium text-[#E8EAEE] line-clamp-1">
                {selectedTarget.name}
              </p>
              <PriceTag price={selectedTarget.price ?? selectedTarget.minPrice} size="sm" />
            </>
          ) : (
            <span className="text-xs text-[#8C93A1]">Выберите желаемый скин справа ниже</span>
          )}
        </div>
      </section>

      {/* Списки выбора */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Skeleton className="h-64 rounded-[8px]" />
          <Skeleton className="h-64 rounded-[8px]" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Ваш инвентарь */}
          <div className="flex flex-col gap-3">
            <h2 className="font-heading text-xl text-[#E8EAEE]">
              Ваш инвентарь ({inventory.length})
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-96 overflow-y-auto pr-1">
              {inventory.map((item) => {
                const isSel = selectedSource?.id === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setSelectedSource(item);
                      setSelectedTarget(null);
                    }}
                    className={`text-left p-2.5 rounded-[8px] border transition-colors cursor-pointer flex flex-col gap-1.5 ${
                      isSel
                        ? 'bg-[#232731] border-[#E8A33D]'
                        : 'bg-[#1B1E25] border-[#2D323D] hover:border-[#8C93A1]'
                    }`}
                  >
                    <img
                      src={item.skin?.image}
                      alt={item.skin?.name}
                      className="h-14 w-full object-contain"
                    />
                    <p className="text-xs text-[#E8EAEE] truncate">{item.skin?.name}</p>
                    <PriceTag price={item.price} size="xs" />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Целевые скины */}
          <div className="flex flex-col gap-3">
            <h2 className="font-heading text-xl text-[#E8EAEE]">
              Целевые скины ({eligibleTargets.length})
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-96 overflow-y-auto pr-1">
              {eligibleTargets.map((tgt) => {
                const tgtId = tgt.id || tgt.skinId;
                const isSel = (selectedTarget?.id || selectedTarget?.skinId) === tgtId;
                return (
                  <button
                    key={tgtId}
                    type="button"
                    onClick={() => setSelectedTarget(tgt)}
                    className={`text-left p-2.5 rounded-[8px] border transition-colors cursor-pointer flex flex-col gap-1.5 ${
                      isSel
                        ? 'bg-[#232731] border-[#E8A33D]'
                        : 'bg-[#1B1E25] border-[#2D323D] hover:border-[#8C93A1]'
                    }`}
                  >
                    <Badge rarity={tgt.rarity} />
                    <img
                      src={tgt.image}
                      alt={tgt.name}
                      className="h-14 w-full object-contain"
                    />
                    <p className="text-xs text-[#E8EAEE] truncate">{tgt.name}</p>
                    <PriceTag price={tgt.price ?? tgt.minPrice} size="xs" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

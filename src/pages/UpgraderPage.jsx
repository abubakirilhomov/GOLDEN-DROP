import React, { useEffect, useMemo, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import confetti from 'canvas-confetti';
import { FiTrendingUp, FiCheckCircle, FiXCircle } from 'react-icons/fi';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import PriceTag from '../components/ui/PriceTag';
import Skeleton from '../components/ui/Skeleton';
import { inventoryApi } from '../api/inventory.api';
import { modesApi } from '../api/modes.api';
import { useSound } from '../hooks/useSound';

function getTargetPrice(t) {
  return Number(t?.estimatedPrice ?? t?.price ?? t?.maxPrice ?? t?.minPrice ?? 0);
}

const SPIN_DURATION_MS = 2800;

export default function UpgraderPage() {
  const { playSound, playWin } = useSound();

  const [inventory, setInventory] = useState([]);
  const [targets, setTargets] = useState([]);
  const [selectedSource, setSelectedSource] = useState(null);
  const [selectedTarget, setSelectedTarget] = useState(null);
  const [loading, setLoading] = useState(true);
  const [upgrading, setUpgrading] = useState(false);
  const [isSpinning, setIsSpinning] = useState(false);
  const [pointerAngle, setPointerAngle] = useState(0);
  const [result, setResult] = useState(null);

  const spinTimerRef = useRef(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [invRes, targetsRes] = await Promise.all([
        inventoryApi.getAll(),
        modesApi.getUpgradeTargets(),
      ]);
      const freeItems = (invRes.items || []).filter((i) => !i.isListed);
      setInventory(freeItems);
      const targetList = Array.isArray(targetsRes)
        ? targetsRes
        : targetsRes?.targets || targetsRes?.items || [];
      setTargets(targetList);

      if (freeItems.length && !selectedSource) {
        const maxTargetPrice = Math.max(0, ...targetList.map(getTargetPrice));
        const upgradable = freeItems.find((i) => Number(i.price) < maxTargetPrice) || freeItems[0];
        setSelectedSource(upgradable);
      }
    } catch {
      toast.error('Не удалось загрузить данные апгрейдера');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    return () => {
      if (spinTimerRef.current) clearTimeout(spinTimerRef.current);
    };
  }, []);

  const { chance, multiplier } = useMemo(() => {
    if (!selectedSource || !selectedTarget) return { chance: 0, multiplier: 0 };
    const srcPrice = Number(selectedSource.price) || 1;
    const tgtPrice = getTargetPrice(selectedTarget) || 100;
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
    return targets
      .filter((t) => getTargetPrice(t) > srcPrice)
      .sort((a, b) => getTargetPrice(a) - getTargetPrice(b));
  }, [targets, selectedSource]);

  const handleUpgrade = async () => {
    if (!selectedSource || !selectedTarget || upgrading || isSpinning) return;

    setUpgrading(true);
    setResult(null);

    try {
      const res = await modesApi.upgrade({
        inventoryItemId: selectedSource.id,
        targetSkinId: selectedTarget.skinId || selectedTarget.id,
        multiplier: multiplier > 1 ? multiplier : undefined,
      });

      const won = Boolean(res?.won ?? res?.success);
      const effectiveChance = Number(res?.chance ?? chance);
      const winSectorDeg = (effectiveChance / 100) * 360;

      // Определяем угол остановки внутри или вне победного сектора [0 .. winSectorDeg]
      let targetOffsetDeg;
      if (won) {
        const padding = Math.min(8, winSectorDeg * 0.15);
        targetOffsetDeg =
          padding + Math.random() * Math.max(2, winSectorDeg - padding * 2);
      } else {
        const loseSpan = 360 - winSectorDeg;
        const padding = Math.min(8, loseSpan * 0.15);
        targetOffsetDeg =
          winSectorDeg + padding + Math.random() * Math.max(2, loseSpan - padding * 2);
      }

      // 4 полных оборота вперёд от текущего угла + целевой угол
      const baseTurns = Math.ceil(pointerAngle / 360) * 360 + 360 * 4;
      const finalAngle = baseTurns + targetOffsetDeg;

      setIsSpinning(true);
      setPointerAngle(finalAngle);
      playSound('tick');

      spinTimerRef.current = setTimeout(async () => {
        setIsSpinning(false);
        setUpgrading(false);
        setResult({
          won,
          chance: effectiveChance,
          roll: res?.roll,
          newItem: res?.wonItem || res?.item || null,
        });

        if (won) {
          playWin(selectedTarget.rarity || 'CLASSIFIED');
          confetti({
            particleCount: 70,
            spread: 65,
            origin: { y: 0.5 },
            colors: ['#E8A33D', '#3FB67A', '#FFFFFF'],
          });
          toast.success(`Апгрейд успешен! Получен ${selectedTarget.name}`);
        } else {
          toast.error('Апгрейд не удался. Повезёт в следующий раз!');
        }

        setSelectedSource(null);
        setSelectedTarget(null);
        await loadData();
      }, SPIN_DURATION_MS + 80);
    } catch (err) {
      setUpgrading(false);
      setIsSpinning(false);
      toast.error(err.response?.data?.message || err.message || 'Ошибка апгрейда');
    }
  };

  // Параметры SVG-кольца (r = 70, окружность ~ 439.82)
  const radius = 70;
  const circumference = 2 * Math.PI * radius;
  const arcLength = (chance / 100) * circumference;

  return (
    <main className="flex flex-col gap-6">
      <header className="border-b border-[#2D323D] pb-4">
        <h1 className="font-heading text-3xl text-[#E8EAEE]">Апгрейдер скинов</h1>
        <p className="mt-1 text-sm text-[#8C93A1]">
          Обменяйте ваш скин на более дорогой с рассчитанным шансом успеха
        </p>
      </header>

      {/* Центральная панель шанса и колеса */}
      <section className="bg-[#1B1E25] border border-[#2D323D] rounded-[8px] p-6 grid grid-cols-1 md:grid-cols-3 items-center gap-6">
        <div
          className={`bg-[#13151A] border rounded-[8px] p-4 flex flex-col items-center justify-center min-h-[170px] gap-2 text-center transition-all duration-300 ${
            result?.won === false ? 'border-[#E5534B]/60 opacity-60' : 'border-[#2D323D]'
          }`}
        >
          {selectedSource ? (
            <>
              <img
                src={selectedSource.skin?.image}
                alt={selectedSource.skin?.name}
                className="h-20 object-contain transition-transform duration-300 hover:scale-105"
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

        {/* Анимированное колесо апгрейда */}
        <div className="flex flex-col items-center gap-4">
          <div className="relative w-44 h-44 flex items-center justify-center">
            <svg className="w-44 h-44 -rotate-90" viewBox="0 0 160 160">
              {/* Фоновое кольцо */}
              <circle
                cx="80"
                cy="80"
                r={radius}
                fill="#13151A"
                stroke="#2D323D"
                strokeWidth="10"
              />
              {/* Сектор шанса победы */}
              <circle
                cx="80"
                cy="80"
                r={radius}
                fill="transparent"
                stroke={result?.won ? '#3FB67A' : '#E8A33D'}
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={`${arcLength} ${circumference}`}
                className="transition-all duration-500 ease-out"
              />
            </svg>

            {/* Вращающийся указатель по окружности */}
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                transform: `rotate(${pointerAngle}deg)`,
                transition: isSpinning
                  ? `transform ${SPIN_DURATION_MS}ms cubic-bezier(0.12, 0.85, 0.16, 1)`
                  : 'none',
              }}
            >
              <div className="absolute top-0.5 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[10px] border-t-[#E8EAEE] drop-shadow-[0_0_6px_rgba(255,255,255,0.8)]" />
            </div>

            {/* Процент в центре */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="font-heading text-3xl text-[#E8A33D] tabular-nums">
                {chance ? `${chance}%` : '0%'}
              </span>
              <span className="text-[11px] text-[#8C93A1] tabular-nums">
                {multiplier > 1 ? `x${multiplier}` : 'Шанс успеха'}
              </span>
            </div>
          </div>

          <Button
            variant="primary"
            size="lg"
            loading={upgrading}
            disabled={!selectedSource || !selectedTarget || chance <= 0 || isSpinning}
            onClick={handleUpgrade}
            className="w-full max-w-[220px]"
          >
            <FiTrendingUp /> {isSpinning ? 'Крутим...' : 'Апгрейднуть'}
          </Button>

          {result && (
            <div
              className={`flex items-center gap-2 px-3 py-2 rounded-[4px] text-xs font-medium transition-all duration-300 ${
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

        <div
          className={`bg-[#13151A] border rounded-[8px] p-4 flex flex-col items-center justify-center min-h-[170px] gap-2 text-center transition-all duration-300 ${
            result?.won ? 'border-[#3FB67A] shadow-[0_0_24px_rgba(63,182,122,0.25)]' : 'border-[#2D323D]'
          }`}
        >
          {selectedTarget ? (
            <>
              <img
                src={selectedTarget.image}
                alt={selectedTarget.name}
                className="h-20 object-contain transition-transform duration-300 hover:scale-105"
              />
              <p className="text-sm font-medium text-[#E8EAEE] line-clamp-1">
                {selectedTarget.name}
              </p>
              <PriceTag price={getTargetPrice(selectedTarget)} size="sm" />
            </>
          ) : (
            <span className="text-xs text-[#8C93A1]">Выберите желаемый скин справа ниже</span>
          )}
        </div>
      </section>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Skeleton className="h-64 rounded-[8px]" />
          <Skeleton className="h-64 rounded-[8px]" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
                    disabled={isSpinning}
                    onClick={() => {
                      setSelectedSource(item);
                      setSelectedTarget(null);
                      setResult(null);
                    }}
                    className={`text-left p-2.5 rounded-[8px] border transition-all duration-200 cursor-pointer flex flex-col gap-1.5 disabled:opacity-60 ${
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

          <div className="flex flex-col gap-3">
            <h2 className="font-heading text-xl text-[#E8EAEE]">
              Целевые скины ({eligibleTargets.length})
            </h2>
            {eligibleTargets.length === 0 ? (
              <div className="bg-[#1B1E25] border border-[#2D323D] rounded-[8px] p-6 text-center text-xs text-[#8C93A1]">
                Выбранный скин дороже всех доступных целей. Выберите более дешёвый скин из инвентаря слева.
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-96 overflow-y-auto pr-1">
                {eligibleTargets.map((tgt) => {
                  const tgtId = tgt.skinId || tgt.id;
                  const isSel = (selectedTarget?.skinId || selectedTarget?.id) === tgtId;
                  return (
                    <button
                      key={tgtId}
                      type="button"
                      disabled={isSpinning}
                      onClick={() => {
                        setSelectedTarget(tgt);
                        setResult(null);
                      }}
                      className={`text-left p-2.5 rounded-[8px] border transition-all duration-200 cursor-pointer flex flex-col gap-1.5 disabled:opacity-60 ${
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
                      <PriceTag price={getTargetPrice(tgt)} size="xs" />
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}

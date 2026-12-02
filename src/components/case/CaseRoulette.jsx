import React, { useEffect, useMemo, useRef, useState } from 'react';
import { getRarity } from '../../utils/rarities';
import { useSound } from '../../hooks/useSound';

export const ROULETTE_CONFIG = {
  ITEM_WIDTH: 160,
  ITEMS_COUNT: 60,
  WINNING_POSITION: 45,
  SPIN_DURATION: 5000,
  EASING: 'cubic-bezier(0.12, 0.82, 0.16, 1)',
};

const RARITY_WEIGHTS = {
  CONSUMER: 7992,
  INDUSTRIAL: 1598,
  MILSPEC: 320,
  RESTRICTED: 64,
  CLASSIFIED: 13,
  COVERT: 3,
  GOLD: 1,
};

function pickWeighted(contents) {
  if (!contents?.length) return null;
  // Слегка сглаженные веса для зрелищности ленты (чтобы редкие тоже мелькали)
  const pool = contents.map((item) => {
    const w = RARITY_WEIGHTS[item.rarity?.toUpperCase()] || 100;
    return { item, weight: Math.sqrt(w) };
  });
  const total = pool.reduce((s, p) => s + p.weight, 0);
  let r = Math.random() * total;
  for (const p of pool) {
    r -= p.weight;
    if (r <= 0) return p.item;
  }
  return contents[0];
}

function normalizeSkin(wonItem) {
  if (!wonItem) return null;
  if (wonItem.skin) {
    return {
      skinId: wonItem.skin.id,
      name: wonItem.skin.name,
      weapon: wonItem.skin.weapon,
      rarity: wonItem.skin.rarity,
      image: wonItem.skin.image,
    };
  }
  return wonItem;
}

/**
 * Горизонтальная рулетка открытия кейса (60fps, GPU translate3d, rAF-тики звука).
 */
export default function CaseRoulette({
  contents = [],
  wonItem = null,
  isSpinning = false,
  startDelay = 0,
  compact = false,
  muted = false,
  onSpinEnd,
}) {
  const containerRef = useRef(null);
  const tapeRef = useRef(null);
  const rafRef = useRef(null);
  const lastTickIdxRef = useRef(-1);
  const { playSound } = useSound();

  const [translateX, setTranslateX] = useState(0);
  const [transitionActive, setTransitionActive] = useState(false);
  const [finished, setFinished] = useState(false);
  const [itemWidth, setItemWidth] = useState(ROULETTE_CONFIG.ITEM_WIDTH);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;
    const observer = new ResizeObserver(([entry]) => setItemWidth(entry.contentRect.width < 480 ? 120 : ROULETTE_CONFIG.ITEM_WIDTH));
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  const normalizedWinner = useMemo(() => normalizeSkin(wonItem), [wonItem]);

  // Генерируем ленту из 60 элементов при каждом новом wonItem
  const tape = useMemo(() => {
    if (!contents.length) return [];
    const items = [];
    for (let i = 0; i < ROULETTE_CONFIG.ITEMS_COUNT; i++) {
      if (i === ROULETTE_CONFIG.WINNING_POSITION && normalizedWinner) {
        items.push({ ...normalizedWinner, _isWinner: true, _idx: i });
      } else {
        const picked = pickWeighted(contents) || contents[0];
        items.push({ ...picked, _isWinner: false, _idx: i });
      }
    }
    return items;
  }, [contents, normalizedWinner]);

  useEffect(() => {
    if (!isSpinning || !normalizedWinner || !tape.length) {
      return;
    }

    setFinished(false);
    setTransitionActive(false);
    setTranslateX(0);
    lastTickIdxRef.current = -1;

    let delayTimer = null;
    let frame1 = null;
    let frame2 = null;
    let endTimer = null;

    const startSpin = () => {
      const containerWidth = containerRef.current?.clientWidth || 800;
      const { WINNING_POSITION, SPIN_DURATION } = ROULETTE_CONFIG;

      // Случайное смещение внутри выигрышной карточки (±30% ширины)
      const jitter = (Math.random() - 0.5) * itemWidth * 0.55;
      const targetX = -(
        WINNING_POSITION * itemWidth +
        itemWidth / 2 -
        containerWidth / 2 +
        jitter
      );

      // Два rAF гарантируют, что браузер применит translateX(0) без transition перед стартом
      frame1 = requestAnimationFrame(() => {
        frame2 = requestAnimationFrame(() => {
          setTransitionActive(true);
          setTranslateX(targetX);

          // Отслеживаем прохождение карточек под указателем для звукового тика
          const trackTicks = () => {
            if (!tapeRef.current || !containerRef.current) return;
            const style = window.getComputedStyle(tapeRef.current);
            const matrix = new DOMMatrixReadOnly(style.transform);
            const currentX = matrix.m41;
            const centerOffset = containerRef.current.clientWidth / 2;
            const currentIdx = Math.floor((-currentX + centerOffset) / itemWidth);

            if (currentIdx !== lastTickIdxRef.current && currentIdx >= 0) {
              if (lastTickIdxRef.current !== -1 && !muted) {
                playSound('tick');
              }
              lastTickIdxRef.current = currentIdx;
            }
            rafRef.current = requestAnimationFrame(trackTicks);
          };
          rafRef.current = requestAnimationFrame(trackTicks);

          endTimer = setTimeout(() => {
            if (rafRef.current) cancelAnimationFrame(rafRef.current);
            setFinished(true);
            onSpinEnd?.(wonItem);
          }, SPIN_DURATION + 60);
        });
      });
    };

    if (startDelay > 0) {
      delayTimer = setTimeout(startSpin, startDelay);
    } else {
      startSpin();
    }

    return () => {
      if (delayTimer) clearTimeout(delayTimer);
      if (frame1) cancelAnimationFrame(frame1);
      if (frame2) cancelAnimationFrame(frame2);
      if (endTimer) clearTimeout(endTimer);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [isSpinning, normalizedWinner, tape.length, startDelay, muted, playSound, onSpinEnd, wonItem, itemWidth]);

  const heightClass = compact ? 'h-36' : 'h-48';

  return (
    <div
      ref={containerRef}
      className={`relative w-full ${heightClass} bg-[#13151A] border-2 border-[#2D323D] rounded-[8px] overflow-hidden select-none`}
    >
      {/* Боковые градиенты затемнения */}
      <div className="pointer-events-none absolute inset-y-0 left-0 w-16 sm:w-24 bg-gradient-to-r from-[#13151A] to-transparent z-10" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-16 sm:w-24 bg-gradient-to-l from-[#13151A] to-transparent z-10" />

      {/* Центральный указатель (линия + треугольники сверху/снизу) */}
      <div className="pointer-events-none absolute top-0 bottom-0 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center justify-between">
        <div className="w-0 h-0 border-l-[7px] border-l-transparent border-r-[7px] border-r-transparent border-t-[9px] border-t-[#E8A33D]" />
        <div className="w-0.5 flex-1 bg-gradient-to-b from-[#E8A33D] via-[#E8A33D]/70 to-[#E8A33D] shadow-[0_0_10px_#E8A33D]" />
        <div className="w-0 h-0 border-l-[7px] border-l-transparent border-r-[7px] border-r-transparent border-b-[9px] border-b-[#E8A33D]" />
      </div>

      {/* Лента скинов */}
      <div
        ref={tapeRef}
        className="flex items-center h-full will-change-transform"
        style={{
          transform: `translate3d(${translateX}px, 0, 0)`,
          transition: transitionActive
            ? `transform ${ROULETTE_CONFIG.SPIN_DURATION}ms ${ROULETTE_CONFIG.EASING}`
            : 'none',
        }}
      >
        {tape.map((skin, idx) => {
          const r = getRarity(skin.rarity);
          const isWinnerHighlight = finished && skin._isWinner;

          return (
            <div
              key={`${skin.skinId || skin.name}-${idx}`}
              style={{
                width: `${itemWidth}px`,
                borderBottom: `3px solid ${r.color}`,
                boxShadow: isWinnerHighlight ? `inset 0 0 28px ${r.color}40` : undefined,
              }}
              className={`flex-shrink-0 h-full flex flex-col items-center justify-center px-3 py-2 border-r border-[#2D323D]/60 bg-[#1B1E25]/60 transition-shadow duration-300 ${
                isWinnerHighlight ? 'bg-[#232731]' : ''
              }`}
            >
              <div className="flex-1 flex items-center justify-center w-full overflow-hidden">
                {skin.image ? (
                  <img
                    src={skin.image}
                    alt={skin.name}
                    draggable={false}
                    className={`${
                      compact ? 'h-16' : 'h-24'
                    } w-auto object-contain transition-transform duration-300 ${
                      isWinnerHighlight ? 'scale-110' : ''
                    }`}
                  />
                ) : (
                  <span className="text-xs text-[#8C93A1] font-mono">{skin.weapon}</span>
                )}
              </div>

              <div className="w-full text-center mt-1">
                <p
                  className="text-[11px] font-medium text-[#E8EAEE] truncate leading-tight"
                  title={skin.name}
                >
                  {skin.name}
                </p>
                <p className="text-[10px] font-semibold uppercase tracking-wider truncate" style={{ color: r.color }}>
                  {r.nameRu}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

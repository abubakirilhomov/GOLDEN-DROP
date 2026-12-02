import React from 'react';
import { getRarity } from '../../utils/rarities';

/**
 * Декоративное свечение и эффекты по редкости скина.
 * - Consumer / Mil-Spec: спокойный фон
 * - Restricted: мягкое свечение
 * - Classified: яркое свечение + пульсация
 * - Covert: свечение + радиальные лучи
 * - Gold: золотое свечение + интенсивная пульсация
 */
export default function RarityGlow({ rarity, children, className = '' }) {
  const info = getRarity(rarity);
  const key = info.id;

  const isPulsing = key === 'CLASSIFIED' || key === 'COVERT' || key === 'GOLD';
  const hasRays = key === 'COVERT' || key === 'GOLD';

  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      {/* Базовое радиальное свечение */}
      {key !== 'CONSUMER' && (
        <div
          className={`pointer-events-none absolute inset-0 rounded-full blur-3xl opacity-35 ${
            isPulsing ? 'animate-pulse' : ''
          }`}
          style={{
            background: `radial-gradient(circle, ${info.color} 0%, transparent 70%)`,
          }}
        />
      )}

      {/* Дополнительное кольцо для Covert и Gold */}
      {hasRays && (
        <div
          className="pointer-events-none absolute w-48 h-48 rounded-full border opacity-30 animate-ping"
          style={{
            borderColor: info.color,
            animationDuration: '2.4s',
          }}
        />
      )}

      <div className="relative z-10 flex items-center justify-center w-full">
        {children}
      </div>
    </div>
  );
}

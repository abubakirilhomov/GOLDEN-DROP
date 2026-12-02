import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { casesApi } from '../api/cases.api';
import Button from '../components/ui/Button';
import PriceTag from '../components/ui/PriceTag';
import Skeleton from '../components/ui/Skeleton';
import CaseRoulette from '../components/case/CaseRoulette';
import CaseContents from '../components/case/CaseContents';
import CaseOpenResult from '../components/case/CaseOpenResult';
import { useCaseOpen } from '../hooks/useCaseOpen';
import { FiArrowLeft, FiZap, FiVolume2, FiVolumeX } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function CaseOpenPage() {
  const { id } = useParams();

  const [caseItem, setCaseItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);

    casesApi
      .getById(id)
      .then((data) => {
        if (active && data && data.id) {
          setCaseItem(data);
        }
      })
      .catch(() => {
        if (active) toast.error('Не удалось загрузить кейс');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  const {
    status,
    wonItems,
    openCount,
    isFast,
    setIsFast,
    startOpen,
    handleRouletteEnd,
    handleKeep,
    handleSellAll,
    reset,
  } = useCaseOpen(caseItem);

  const isSpinning = status === 'spinning';
  const showResult = status === 'result';

  if (loading || !caseItem) {
    return (
      <div className="flex flex-col gap-6 max-w-5xl mx-auto py-2">
        <Skeleton className="h-10 w-48 rounded-[4px]" />
        <Skeleton className="h-80 w-full rounded-[8px]" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8 max-w-5xl mx-auto py-2">
      {/* Навигация назад и стоимость */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#2D323D] pb-4">
        <Link
          to="/cases"
          className="inline-flex items-center gap-2 text-xs text-[#8C93A1] hover:text-[#E8EAEE] transition-colors"
        >
          <FiArrowLeft /> Назад к списку кейсов
        </Link>

        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            title={muted ? 'Включить звук' : 'Выключить звук'}
            className="p-2 rounded-[4px] bg-[#1B1E25] border border-[#2D323D] text-[#8C93A1] hover:text-[#E8EAEE] transition-colors cursor-pointer"
          >
            {muted ? <FiVolumeX className="text-base" /> : <FiVolume2 className="text-base" />}
          </button>

          <div className="flex items-center gap-2">
            <span className="text-xs text-[#8C93A1]">Стоимость:</span>
            <PriceTag price={caseItem.price} size="md" />
          </div>
        </div>
      </div>

      {/* Верхний блок: Кейс и Рулетка */}
      <div className="flex flex-col items-center gap-6 bg-[#1B1E25] border border-[#2D323D] rounded-[8px] p-4 sm:p-6 text-center">
        <h1 className="font-heading text-3xl md:text-4xl text-[#E8EAEE] tracking-wide">
          {caseItem.name}
        </h1>

        {/* Зона рулетки (одиночная или мультиоткрытие x3/x5) */}
        {status === 'idle' ? (
          <div className="relative w-full h-48 bg-[#13151A] border-2 border-[#2D323D] rounded-[8px] flex flex-col items-center justify-center gap-3 overflow-hidden">
            <img
              src={caseItem.image}
              alt={caseItem.name}
              className="h-28 w-auto object-contain drop-shadow-lg transition-transform duration-300 hover:scale-105"
            />
            <span className="text-xs text-[#8C93A1]">
              Выберите количество кейсов и нажмите «Открыть»
            </span>
          </div>
        ) : (
          <div className="w-full flex flex-col gap-3">
            {wonItems.map((item, idx) => (
              <CaseRoulette
                key={`${item.id}-${idx}`}
                contents={caseItem.contents}
                wonItem={item}
                isSpinning={isSpinning}
                startDelay={idx * 200}
                compact={openCount > 1}
                muted={muted || idx > 0}
                onSpinEnd={handleRouletteEnd}
              />
            ))}
          </div>
        )}

        {/* Панель управления открытием */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-1 w-full">
          <Button
            variant="primary"
            size="lg"
            loading={isSpinning && openCount === 1}
            disabled={isSpinning}
            onClick={() => startOpen(1)}
            className="min-w-[190px]"
          >
            Открыть за {caseItem.price}
          </Button>

          <Button
            variant="secondary"
            size="lg"
            loading={isSpinning && openCount === 3}
            disabled={isSpinning}
            onClick={() => startOpen(3)}
          >
            x3 ({caseItem.price * 3})
          </Button>

          <Button
            variant="secondary"
            size="lg"
            loading={isSpinning && openCount === 5}
            disabled={isSpinning}
            onClick={() => startOpen(5)}
          >
            x5 ({caseItem.price * 5})
          </Button>

          <button
            type="button"
            disabled={isSpinning}
            onClick={() => setIsFast((f) => !f)}
            className={`inline-flex items-center gap-1.5 px-3.5 h-11 rounded-[4px] text-sm font-medium border transition-colors cursor-pointer disabled:opacity-50 ${
              isFast
                ? 'bg-[#E8A33D]/15 border-[#E8A33D] text-[#E8A33D]'
                : 'bg-[#13151A] border-[#2D323D] text-[#8C93A1] hover:text-[#E8EAEE]'
            }`}
          >
            <FiZap className="text-base" />
            Быстро
          </button>
        </div>
      </div>

      {/* Содержимое кейса с группировкой и вероятностями */}
      <CaseContents contents={caseItem.contents} />

      {/* Модалка результата открытия */}
      {showResult && (
        <CaseOpenResult
          items={wonItems}
          casePrice={caseItem.price}
          onKeep={handleKeep}
          onSellAll={handleSellAll}
          onOpenAgain={() => startOpen(openCount)}
          onClose={reset}
        />
      )}
    </div>
  );
}

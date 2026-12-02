import { useMemo, useState } from 'react';
import { formatPrice } from '../../utils/formatPrice';

const PERIODS = [{ id: '7', label: '7 дней', points: 7 }, { id: '30', label: '30 дней', points: 12 }, { id: 'all', label: 'Всё время', points: 18 }];

export default function PriceHistory({ basePrice = 1000, skinId = '' }) {
  const [period, setPeriod] = useState('7');
  const prices = useMemo(() => {
    const { points } = PERIODS.find((item) => item.id === period);
    return Array.from({ length: points }, (_, index) => {
      const seed = skinId.split('').reduce((sum, char) => sum + char.charCodeAt(0), 0);
      const wave = Math.sin((index + seed) * 1.73) * 0.12 + Math.cos((index + seed) * 0.61) * 0.07;
      return Math.max(1, Math.round(basePrice * (1 + wave)));
    });
  }, [basePrice, period, skinId]);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const average = Math.round(prices.reduce((sum, price) => sum + price, 0) / prices.length);
  const range = Math.max(1, max - min);
  const points = prices.map((price, index) => `${(index / Math.max(1, prices.length - 1)) * 100},${94 - ((price - min) / range) * 82}`).join(' ');

  return <section className="rounded border border-[#2D323D] bg-[#1B1E25] p-4"><div className="flex flex-wrap items-center justify-between gap-3"><h3 className="font-medium text-[#E8EAEE]">История цен</h3><div className="flex gap-1">{PERIODS.map((item) => <button type="button" key={item.id} onClick={() => setPeriod(item.id)} aria-pressed={period === item.id} className={`min-h-9 rounded px-2 text-xs ${period === item.id ? 'bg-[#E8A33D] text-[#13151A]' : 'text-[#8C93A1] hover:text-[#E8EAEE]'}`}>{item.label}</button>)}</div></div><svg viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label={`История цен за ${PERIODS.find((item) => item.id === period).label}`} className="mt-4 h-32 w-full overflow-visible"><polyline points={points} fill="none" stroke="#E8A33D" strokeWidth="2" vectorEffect="non-scaling-stroke" /></svg><div className="grid grid-cols-3 gap-2 border-t border-[#2D323D] pt-3 text-xs"><div><p className="text-[#8C93A1]">Средняя</p><p className="mt-1 text-[#E8EAEE]">{formatPrice(average)}</p></div><div><p className="text-[#8C93A1]">Минимум</p><p className="mt-1 text-[#E8EAEE]">{formatPrice(min)}</p></div><div><p className="text-[#8C93A1]">Максимум</p><p className="mt-1 text-[#E8EAEE]">{formatPrice(max)}</p></div></div><p className="mt-3 text-[10px] text-[#8C93A1]">Демонстрационные значения для макета, не реальные рыночные котировки.</p></section>;
}

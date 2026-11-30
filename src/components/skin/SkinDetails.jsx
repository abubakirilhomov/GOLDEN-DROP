import { FiX } from 'react-icons/fi';
import Badge from '../ui/Badge';
import PriceTag from '../ui/PriceTag';
import SkinFloat from './SkinFloat';

export default function SkinDetails({ item, onClose, onSell }) {
  if (!item) return null;
  return <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-0 sm:items-center sm:p-4" onMouseDown={onClose}>
    <section role="dialog" aria-modal="true" aria-labelledby="skin-detail-title" onMouseDown={(event) => event.stopPropagation()} className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-lg border border-[#2D323D] bg-[#1B1E25] p-5 sm:rounded-lg">
      <button type="button" aria-label="Закрыть" onClick={onClose} className="absolute right-4 top-4 rounded p-2 text-[#8C93A1] hover:text-white"><FiX /></button>
      <div className="flex h-48 items-center justify-center rounded bg-[#232731] p-4"><img src={item.skin.image} alt={item.skin.name} className="h-full max-w-full object-contain" /></div>
      <h2 id="skin-detail-title" className="mt-4 text-xl font-semibold text-[#E8EAEE]">{item.skin.name}</h2>
      <div className="mt-2"><Badge rarity={item.skin.rarity} /></div>
      <dl className="my-4 grid grid-cols-2 gap-3 text-sm"><dt className="text-[#8C93A1]">Износ</dt><dd className="text-right text-[#E8EAEE]">{item.conditionFull} ({item.condition})</dd><dt className="text-[#8C93A1]">Float</dt><dd className="text-right text-[#E8EAEE]">{Number(item.float).toFixed(4)}</dd><dt className="text-[#8C93A1]">Паттерн</dt><dd className="text-right text-[#E8EAEE]">#{item.pattern ?? '—'}</dd><dt className="text-[#8C93A1]">StatTrak</dt><dd className="text-right text-[#E8EAEE]">{item.statTrak ? 'Да' : 'Нет'}</dd><dt className="text-[#8C93A1]">Источник</dt><dd className="text-right text-[#E8EAEE]">{item.source || '—'}</dd></dl>
      <SkinFloat value={item.float} />
      <div className="mt-5 flex items-center justify-between"><PriceTag price={item.price} size="lg" />{!item.isListed && <button type="button" onClick={() => onSell(item)} className="min-h-11 rounded bg-[#E8A33D] px-4 font-semibold text-[#13151A]">Выставить на продажу</button>}</div>
    </section>
  </div>;
}

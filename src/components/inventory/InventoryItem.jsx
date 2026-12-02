import Badge from '../ui/Badge';
import PriceTag from '../ui/PriceTag';
import SkinFloat from '../skin/SkinFloat';

export default function InventoryItem({ item, onClick }) {
  return <button type="button" onClick={() => onClick(item)} className="group flex min-w-0 flex-col overflow-hidden rounded-lg border border-[#2D323D] bg-[#1B1E25] text-left transition hover:-translate-y-0.5 hover:border-[#E8A33D]/60">
    <div className="relative flex h-32 items-center justify-center bg-[#232731] p-3"><img src={item.skin.image} alt={item.skin.name} loading="lazy" className="h-full max-w-full object-contain transition-transform group-hover:scale-105" />{item.statTrak && <span className="absolute left-2 top-2 rounded bg-[#E8A33D]/15 px-1.5 py-1 text-[10px] text-[#E8A33D]">ST™</span>}{item.isListed && <span className="absolute right-2 top-2 rounded bg-[#3FB67A]/15 px-1.5 py-1 text-[10px] text-[#3FB67A]">На продаже</span>}</div>
    <div className="flex flex-1 flex-col gap-2 p-3"><p className="line-clamp-2 min-h-10 text-sm font-medium text-[#E8EAEE]">{item.skin.name}</p><Badge rarity={item.skin.rarity} /><div className="mt-auto"><SkinFloat value={item.float} /></div><div className="flex items-center justify-between"><span className="text-xs text-[#8C93A1]">{item.condition}</span><PriceTag price={item.price} size="xs" /></div></div>
  </button>;
}

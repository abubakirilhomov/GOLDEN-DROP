import Badge from '../ui/Badge';
import PriceTag from '../ui/PriceTag';
import WearBar from '../ui/WearBar';
import Button from '../ui/Button';
import { FiTrash2 } from 'react-icons/fi';

export default function MarketSkinCard({ listing, isMine, onSelect, onBuy, onCancel }) {
  return <article className="group flex flex-col overflow-hidden rounded-lg border border-[#2D323D] bg-[#1B1E25] transition hover:-translate-y-0.5 hover:border-[#E8A33D]/50">
    <button type="button" onClick={() => onSelect(listing)} className="flex h-40 items-center justify-center bg-[#232731] p-4"><img src={listing.skin.image} alt={listing.skin.name} loading="lazy" className="h-full max-w-full object-contain transition-transform group-hover:scale-105" /></button>
    <div className="flex flex-1 flex-col gap-3 p-4"><div className="flex items-start justify-between gap-2"><button type="button" onClick={() => onSelect(listing)} className="line-clamp-2 text-left text-sm font-semibold text-[#E8EAEE] hover:text-[#E8A33D]">{listing.skin.statTrak && <span className="mr-1 text-[#E8A33D]">ST™</span>}{listing.skin.name}</button><Badge rarity={listing.skin.rarity} /></div><div className="text-xs text-[#8C93A1]">{listing.skin.conditionFull || listing.skin.condition} · {listing.seller?.username || 'Игрок'}</div><WearBar float={listing.skin.float || 0} /><div className="mt-auto flex items-center justify-between gap-2"><PriceTag price={listing.price} size="md" />{isMine ? <Button variant="danger" size="sm" onClick={() => onCancel(listing)}><FiTrash2 /> Снять</Button> : <Button variant="primary" size="sm" onClick={() => onBuy(listing)}>Купить</Button>}</div></div>
  </article>;
}

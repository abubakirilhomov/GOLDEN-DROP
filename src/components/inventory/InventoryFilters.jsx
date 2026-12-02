const RARITIES = ['CONSUMER', 'INDUSTRIAL', 'MILSPEC', 'RESTRICTED', 'CLASSIFIED', 'COVERT', 'GOLD'];
const CONDITIONS = ['FN', 'MW', 'FT', 'WW', 'BS'];

export default function InventoryFilters({ filters, onChange, weapons, maxPrice }) {
  const update = (key, value) => onChange({ ...filters, [key]: value });
  return <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
    <input aria-label="Поиск по названию" value={filters.search} onChange={(e) => update('search', e.target.value)} placeholder="Поиск по названию" className="col-span-2 min-h-10 rounded border border-[#2D323D] bg-[#1B1E25] px-3 text-sm text-[#E8EAEE] outline-none focus:border-[#E8A33D] md:col-span-1" />
    <select aria-label="Оружие" value={filters.weapon} onChange={(e) => update('weapon', e.target.value)} className="min-h-10 rounded border border-[#2D323D] bg-[#1B1E25] px-3 text-sm text-[#E8EAEE]"><option value="">Все оружие</option>{weapons.map((weapon) => <option key={weapon}>{weapon}</option>)}</select>
    <select aria-label="Редкость" value={filters.rarity} onChange={(e) => update('rarity', e.target.value)} className="min-h-10 rounded border border-[#2D323D] bg-[#1B1E25] px-3 text-sm text-[#E8EAEE]"><option value="">Все редкости</option>{RARITIES.map((rarity) => <option key={rarity}>{rarity}</option>)}</select>
    <select aria-label="Состояние" value={filters.condition} onChange={(e) => update('condition', e.target.value)} className="min-h-10 rounded border border-[#2D323D] bg-[#1B1E25] px-3 text-sm text-[#E8EAEE]"><option value="">Любое состояние</option>{CONDITIONS.map((condition) => <option key={condition}>{condition}</option>)}</select>
    <label className="flex min-h-10 items-center gap-2 rounded border border-[#2D323D] bg-[#1B1E25] px-3 text-xs text-[#8C93A1]">Цена до {filters.maxPrice}<input aria-label="Максимальная цена" type="range" min="0" max={maxPrice || 1} value={filters.maxPrice} onChange={(e) => update('maxPrice', Number(e.target.value))} className="min-w-0 flex-1 accent-[#E8A33D]" /></label>
    <select aria-label="StatTrak" value={filters.statTrak} onChange={(e) => update('statTrak', e.target.value)} className="min-h-10 rounded border border-[#2D323D] bg-[#1B1E25] px-3 text-sm text-[#E8EAEE]"><option value="all">Любой StatTrak</option><option value="yes">Только StatTrak</option><option value="no">Без StatTrak</option></select>
    <select aria-label="Сортировка" value={filters.sort} onChange={(e) => update('sort', e.target.value)} className="min-h-10 rounded border border-[#2D323D] bg-[#1B1E25] px-3 text-sm text-[#E8EAEE]"><option value="date">Сначала новые</option><option value="price-asc">Сначала дешевле</option><option value="price-desc">Сначала дороже</option><option value="rarity">Редкость</option><option value="name">По имени</option></select>
  </div>;
}

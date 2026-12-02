import { useEffect, useMemo, useState } from 'react';
import { FiBriefcase } from 'react-icons/fi';
import toast from 'react-hot-toast';
import inventoryMock from '../mocks/inventory.json';
import EmptyState from '../components/ui/EmptyState';
import PriceTag from '../components/ui/PriceTag';
import InventoryFilters from '../components/inventory/InventoryFilters';
import InventoryGrid from '../components/inventory/InventoryGrid';
import SkinDetails from '../components/skin/SkinDetails';
import SellModal from '../components/market/SellModal';
import { marketApi } from '../api/market.api';
import { useInventoryStore } from '../store/useInventoryStore';

const PAGE_SIZE = 10;
const RARITY_ORDER = ['CONSUMER', 'INDUSTRIAL', 'MILSPEC', 'RESTRICTED', 'CLASSIFIED', 'COVERT', 'GOLD'];
const EMPTY_FILTERS = { search: '', weapon: '', rarity: '', condition: '', maxPrice: 0, statTrak: 'all', sort: 'date' };

export default function InventoryPage() {
  const { items: storedItems, setItems } = useInventoryStore();
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);
  const [sellItem, setSellItem] = useState(null);
  const [selling, setSelling] = useState(false);
  const [listedIds, setListedIds] = useState([]);

  useEffect(() => { if (storedItems.length === 0) setItems(inventoryMock, inventoryMock.length); }, [storedItems.length, setItems]);
  useEffect(() => { const timer = setTimeout(() => setDebouncedSearch(filters.search.trim().toLowerCase()), 300); return () => clearTimeout(timer); }, [filters.search]);

  const items = useMemo(() => storedItems.map((item) => listedIds.includes(item.id) ? { ...item, isListed: true } : item), [storedItems, listedIds]);
  const maxPrice = Math.max(0, ...items.map((item) => Number(item.price) || 0));
  useEffect(() => { if (!filters.maxPrice && maxPrice) setFilters((current) => ({ ...current, maxPrice })); }, [filters.maxPrice, maxPrice]);
  const filtered = useMemo(() => {
    const result = items.filter((item) => {
      const name = item.skin?.name?.toLowerCase() || '';
      return (!debouncedSearch || name.includes(debouncedSearch))
        && (!filters.weapon || item.skin?.weapon === filters.weapon)
        && (!filters.rarity || item.skin?.rarity === filters.rarity)
        && (!filters.condition || item.condition === filters.condition)
        && Number(item.price) <= (filters.maxPrice || maxPrice)
        && (filters.statTrak === 'all' || Boolean(item.statTrak) === (filters.statTrak === 'yes'));
    });
    const rarityIndex = (item) => RARITY_ORDER.indexOf(item.skin?.rarity);
    result.sort((a, b) => filters.sort === 'price-asc' ? a.price - b.price
      : filters.sort === 'price-desc' ? b.price - a.price
        : filters.sort === 'rarity' ? rarityIndex(b) - rarityIndex(a)
          : filters.sort === 'name' ? a.skin.name.localeCompare(b.skin.name, 'ru')
            : new Date(b.obtainedAt || 0) - new Date(a.obtainedAt || 0));
    return result;
  }, [items, debouncedSearch, filters, maxPrice]);

  useEffect(() => setPage(1), [debouncedSearch, filters.weapon, filters.rarity, filters.condition, filters.maxPrice, filters.statTrak, filters.sort]);
  const totalValue = items.reduce((sum, item) => sum + (Number(item.price) || 0), 0);
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const visibleItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const weapons = [...new Set(items.map((item) => item.skin?.weapon).filter(Boolean))].sort();

  const handleSell = async (item, price) => {
    setSelling(true);
    try {
      await marketApi.sell({ inventoryItemId: item.id, price });
      setListedIds((current) => [...new Set([...current, item.id])]);
      setSellItem(null);
      setSelected(null);
      toast.success(`${item.skin.name} выставлен на продажу`);
    } catch (error) { toast.error(error.message || 'Не удалось выставить скин'); }
    finally { setSelling(false); }
  };

  return <main className="flex flex-col gap-5">
    <header className="flex flex-col gap-1 border-b border-[#2D323D] pb-4"><h1 className="font-heading text-3xl text-[#E8EAEE]">Инвентарь</h1><p className="text-sm text-[#8C93A1]">Ваши скины и их оценочная стоимость</p></header>
    <section className="flex flex-wrap items-center gap-6" aria-label="Статистика инвентаря"><div><p className="text-xs text-[#8C93A1]">Предметов</p><p className="font-heading text-xl text-[#E8EAEE]">{items.length}</p></div><div className="hidden h-9 w-px bg-[#2D323D] sm:block" /><div><p className="text-xs text-[#8C93A1]">Общая стоимость</p><PriceTag price={totalValue} size="lg" /></div></section>
    <InventoryFilters filters={filters} onChange={setFilters} weapons={weapons} maxPrice={maxPrice} />
    {filtered.length ? <><p className="text-xs text-[#8C93A1]">Показано {visibleItems.length} из {filtered.length}</p><InventoryGrid items={visibleItems} onSelect={setSelected} />{pageCount > 1 && <nav className="flex flex-wrap justify-center gap-2" aria-label="Страницы инвентаря">{Array.from({ length: pageCount }, (_, i) => i + 1).map((n) => <button type="button" key={n} onClick={() => setPage(n)} aria-current={page === n ? 'page' : undefined} className={`min-h-10 min-w-10 rounded border px-3 ${page === n ? 'border-[#E8A33D] bg-[#E8A33D] text-[#13151A]' : 'border-[#2D323D] bg-[#1B1E25] text-[#E8EAEE]'}`}>{n}</button>)}</nav>}</> : <EmptyState icon={<FiBriefcase size={44} />} title={items.length ? 'Ничего не найдено' : 'Инвентарь пуст'} text={items.length ? 'Измените параметры поиска или фильтры.' : 'Открывайте кейсы, чтобы получить скины.'} action={items.length ? undefined : { label: 'Перейти к кейсам', onClick: () => { window.location.href = '/cases'; } }} />}
    <SkinDetails item={selected} onClose={() => setSelected(null)} onSell={setSellItem} />
    <SellModal isOpen={Boolean(sellItem)} inventoryItems={items} initialItem={sellItem} loading={selling} onSubmit={handleSell} onClose={() => setSellItem(null)} />
  </main>;
}

import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import EmptyState from '../components/ui/EmptyState';
import Button from '../components/ui/Button';
import BuyModal from '../components/market/BuyModal';
import SellModal from '../components/market/SellModal';
import DepositModal from '../components/wallet/DepositModal';
import { FiSearch, FiPackage, FiPlus } from 'react-icons/fi';
import { marketApi } from '../api/market.api';
import { inventoryApi } from '../api/inventory.api';
import toast from 'react-hot-toast';
import { useBalanceStore } from '../store/useBalanceStore';
import { useAuthStore } from '../store/useAuthStore';
import { useInventoryStore } from '../store/useInventoryStore';
import PriceHistory from '../components/market/PriceHistory';
import MarketGrid from '../components/market/MarketGrid';

const SORT_OPTIONS = [
  { id: 'price-asc', label: 'Дешевле' },
  { id: 'price-desc', label: 'Дороже' },
  { id: 'float-asc', label: 'По float' },
  { id: 'date-desc', label: 'Сначала новые' },
  { id: 'views-desc', label: 'Популярные' },
];

const RARITY_FILTERS = [
  { id: '', label: 'Все' },
  { id: 'CONSUMER', label: 'Ширпотреб' },
  { id: 'INDUSTRIAL', label: 'Промышленное' },
  { id: 'MILSPEC', label: 'Армейское' },
  { id: 'RESTRICTED', label: 'Запрещённое' },
  { id: 'CLASSIFIED', label: 'Засекреченное' },
  { id: 'COVERT', label: 'Тайное' },
  { id: 'GOLD', label: 'Редкое' },
];

export default function MarketPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState('all'); // 'all' | 'my'
  const [listings, setListings] = useState([]);
  const [search, setSearch] = useState(searchParams.get('q') || '');
  const [debouncedSearch, setDebouncedSearch] = useState(searchParams.get('q') || '');
  const [sortBy, setSortBy] = useState(searchParams.get('sort') || 'price-asc');
  const [rarityFilter, setRarityFilter] = useState(searchParams.get('rarity') || '');
  const [weaponFilter, setWeaponFilter] = useState(searchParams.get('weapon') || '');
  const [categoryFilter, setCategoryFilter] = useState(searchParams.get('category') || '');
  const [conditionFilter, setConditionFilter] = useState(searchParams.get('condition') || '');
  const [statTrakFilter, setStatTrakFilter] = useState(searchParams.get('statTrak') || 'all');
  const [minPrice, setMinPrice] = useState(searchParams.get('min') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('max') || '');
  const [page, setPage] = useState(1);
  const [selectedListing, setSelectedListing] = useState(null);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const [buyTarget, setBuyTarget] = useState(null);
  const [isBuying, setIsBuying] = useState(false);
  const [isSellOpen, setIsSellOpen] = useState(false);
  const [isSelling, setIsSelling] = useState(false);
  const [depositNeeded, setDepositNeeded] = useState(null);

  const { balance, setBalance } = useBalanceStore();
  const { user, updateBalance } = useAuthStore();
  const { items: invItems, addItem, removeItem, setItems: setInvItems } = useInventoryStore();

  const currentBalance = user?.balance ?? balance;
  const currentUserId = user?.id || 'usr-mock';

  useEffect(() => {
    marketApi
      .getListings()
      .then((data) => {
        if (Array.isArray(data)) {
          setListings(data);
        }
      })
      .catch(() => {
        toast.error('Не удалось загрузить лоты маркета');
      });

    if (user?.id) {
      inventoryApi
        .getAll()
        .then((res) => {
          if (Array.isArray(res.items)) {
            setInvItems(res.items, res.items.length);
          }
        })
        .catch(() => {});
    }
  }, [user?.id, setInvItems]);

  useEffect(() => { const timer = setTimeout(() => setDebouncedSearch(search.trim().toLowerCase()), 300); return () => clearTimeout(timer); }, [search]);
  useEffect(() => {
    const next = {};
    if (search) next.q = search;
    if (sortBy !== 'price-asc') next.sort = sortBy;
    if (rarityFilter) next.rarity = rarityFilter;
    if (weaponFilter) next.weapon = weaponFilter;
    if (categoryFilter) next.category = categoryFilter;
    if (conditionFilter) next.condition = conditionFilter;
    if (statTrakFilter !== 'all') next.statTrak = statTrakFilter;
    if (minPrice) next.min = minPrice;
    if (maxPrice) next.max = maxPrice;
    setSearchParams(next, { replace: true });
    setPage(1);
  }, [search, sortBy, rarityFilter, weaponFilter, categoryFilter, conditionFilter, statTrakFilter, minPrice, maxPrice, setSearchParams]);

  // Оптимистичная покупка с откатом при ошибке
  const handleConfirmBuy = async (listing) => {
    if (currentBalance < listing.price) {
      setBuyTarget(null);
      setDepositNeeded(listing.price - currentBalance);
      return;
    }

    setIsBuying(true);
    const prevBalance = currentBalance;
    const prevListings = listings;
    const newBal = prevBalance - listing.price;

    const purchasedInvItem = {
      id: `inv-${Date.now()}`,
      skin: { ...listing.skin },
      condition: listing.skin.condition || 'FT',
      conditionFull: listing.skin.conditionFull || 'Field-Tested',
      float: listing.skin.float || 0.15,
      price: listing.price,
      obtainedAt: new Date().toISOString(),
      source: 'Маркетплейс',
      isListed: false,
    };

    // Оптимистичное обновление
    setBalance(newBal);
    updateBalance(newBal);
    addItem(purchasedInvItem);
    setListings((prev) => prev.filter((l) => l.id !== listing.id));
    setBuyTarget(null);

    try {
      await marketApi.buy(listing.id);
      toast.success(`Куплен ${listing.skin.name}`);
    } catch (err) {
      // Откат при ошибке
      setBalance(prevBalance);
      updateBalance(prevBalance);
      removeItem(purchasedInvItem.id);
      setListings(prevListings);
      toast.error(err.message || 'Ошибка покупки');
    } finally {
      setIsBuying(false);
    }
  };

  // Выставление скина на продажу
  const handleSellSubmit = async (invItem, price) => {
    setIsSelling(true);
    const newListing = {
      id: `lot-${Date.now()}`,
      price,
      listedAt: new Date().toISOString(),
      seller: {
        id: currentUserId,
        username: user?.username || 'Вы',
      },
      skin: {
        id: invItem.skin?.id,
        name: invItem.skin?.name,
        weapon: invItem.skin?.weapon,
        rarity: invItem.skin?.rarity,
        image: invItem.skin?.image,
        float: invItem.float ?? 0.12,
        condition: invItem.condition || 'MW',
        conditionFull: invItem.conditionFull || 'Minimal Wear',
        statTrak: invItem.statTrak || false,
      },
      _sourceInvItem: invItem,
    };

    try {
      await marketApi.sell({ inventoryItemId: invItem.id, price });
      removeItem(invItem.id);
      setListings((prev) => [newListing, ...prev]);
      setIsSellOpen(false);
      setActiveTab('my');
      toast.success(`${invItem.skin?.name} выставлен за ${price} монет`);
    } catch (err) {
      toast.error(err.message || 'Не удалось выставить лот');
    } finally {
      setIsSelling(false);
    }
  };

  // Снятие лота с продажи
  const handleCancelListing = async (listing) => {
    const prevListings = listings;
    setListings((prev) => prev.filter((l) => l.id !== listing.id));

    const returnedItem = listing._sourceInvItem || {
      id: `inv-${Date.now()}`,
      skin: { ...listing.skin },
      condition: listing.skin.condition || 'MW',
      conditionFull: listing.skin.conditionFull || 'Minimal Wear',
      float: listing.skin.float || 0.12,
      price: listing.price,
      obtainedAt: new Date().toISOString(),
      source: 'Маркетплейс (снят)',
      isListed: false,
    };
    addItem(returnedItem);

    try {
      await marketApi.cancel(listing.id);
      toast.success(`${listing.skin.name} снят с продажи и возвращён в инвентарь`);
    } catch (err) {
      setListings(prevListings);
      removeItem(returnedItem.id);
      toast.error(err.message || 'Не удалось снять лот');
    }
  };

  const myListingsCount = listings.filter((l) => l.seller?.id === currentUserId).length;

  let items = [...listings];
  if (activeTab === 'my') {
    items = items.filter((l) => l.seller?.id === currentUserId);
  }
  if (debouncedSearch) items = items.filter((l) => l.skin.name.toLowerCase().includes(debouncedSearch));
  if (rarityFilter) {
    items = items.filter((l) => l.skin.rarity === rarityFilter);
  }
  if (weaponFilter) items = items.filter((l) => l.skin.weapon === weaponFilter);
  if (categoryFilter) items = items.filter((l) => l.skin.category === categoryFilter);
  if (conditionFilter) items = items.filter((l) => l.skin.condition === conditionFilter);
  if (statTrakFilter !== 'all') items = items.filter((l) => Boolean(l.skin.statTrak) === (statTrakFilter === 'yes'));
  if (minPrice) items = items.filter((l) => l.price >= Number(minPrice));
  if (maxPrice) items = items.filter((l) => l.price <= Number(maxPrice));

  items.sort((a, b) => {
    if (sortBy === 'price-asc') return a.price - b.price;
    if (sortBy === 'price-desc') return b.price - a.price;
    if (sortBy === 'float-asc') return (a.skin.float || 0) - (b.skin.float || 0);
    if (sortBy === 'date-desc') return new Date(b.listedAt || 0) - new Date(a.listedAt || 0);
    if (sortBy === 'views-desc') return (b.views || 0) - (a.views || 0);
    return 0;
  });

  const pageCount = Math.max(1, Math.ceil(items.length / 12));
  const visibleItems = items.slice((page - 1) * 12, page * 12);
  const weapons = [...new Set(listings.map((item) => item.skin.weapon).filter(Boolean))].sort();
  const categories = [...new Set(listings.map((item) => item.skin.category).filter(Boolean))].sort();

  return (
    <div className="flex flex-col gap-6">
      {/* Header + кнопка продажи */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#2D323D]">
        <div>
          <h1 className="font-heading text-3xl text-[#E8EAEE]">Маркет</h1>
          <p className="text-sm text-[#8C93A1]">Торговая площадка скинов CS2</p>
        </div>

        <Button variant="primary" size="md" onClick={() => setIsSellOpen(true)}>
          <FiPlus /> Продать скин
        </Button>
      </div>

      {/* Вкладки: Все лоты / Мои лоты */}
      <div className="flex items-center gap-2 border-b border-[#2D323D]">
        <button
          type="button"
          onClick={() => setActiveTab('all')}
          className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors cursor-pointer ${
            activeTab === 'all'
              ? 'border-[#E8A33D] text-[#E8A33D]'
              : 'border-transparent text-[#8C93A1] hover:text-[#E8EAEE]'
          }`}
        >
          Все лоты ({listings.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('my')}
          className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors cursor-pointer ${
            activeTab === 'my'
              ? 'border-[#E8A33D] text-[#E8A33D]'
              : 'border-transparent text-[#8C93A1] hover:text-[#E8EAEE]'
          }`}
        >
          Мои лоты ({myListingsCount})
        </button>
      </div>

      {/* Controls */}
      <div className="flex flex-col gap-3">
        <div className="relative flex-1 max-w-sm">
          <FiSearch size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8C93A1]" />
          <input
            type="text"
            placeholder="Поиск по названию..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded bg-[#1B1E25] border border-[#2D323D] text-sm text-[#E8EAEE] placeholder-[#8C93A1] outline-none focus:border-[#E8A33D] transition-colors"
          />
        </div>

        <button type="button" aria-expanded={filtersOpen} onClick={() => setFiltersOpen((open) => !open)} className="min-h-11 rounded border border-[#2D323D] bg-[#1B1E25] px-4 text-sm text-[#E8EAEE] md:hidden">{filtersOpen ? 'Скрыть фильтры' : 'Фильтры и сортировка'}</button>
        <div className={`${filtersOpen ? 'grid' : 'hidden'} grid-cols-2 gap-2 md:flex md:flex-wrap`}>

        <select
          value={rarityFilter}
          onChange={(e) => setRarityFilter(e.target.value)}
          className="px-3 py-2 rounded bg-[#1B1E25] border border-[#2D323D] text-sm text-[#E8EAEE] outline-none focus:border-[#E8A33D] transition-colors"
        >
          {RARITY_FILTERS.map((r) => (
            <option key={r.id} value={r.id}>
              {r.label}
            </option>
          ))}
        </select>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="px-3 py-2 rounded bg-[#1B1E25] border border-[#2D323D] text-sm text-[#E8EAEE] outline-none focus:border-[#E8A33D] transition-colors"
        >
          {SORT_OPTIONS.map((s) => (
            <option key={s.id} value={s.id}>
              {s.label}
            </option>
          ))}
        </select>
        <select aria-label="Оружие" value={weaponFilter} onChange={(e) => setWeaponFilter(e.target.value)} className="rounded border border-[#2D323D] bg-[#1B1E25] px-3 py-2 text-sm text-[#E8EAEE]"><option value="">Все оружие</option>{weapons.map((weapon) => <option key={weapon}>{weapon}</option>)}</select>
        <select aria-label="Категория оружия" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="rounded border border-[#2D323D] bg-[#1B1E25] px-3 py-2 text-sm text-[#E8EAEE]"><option value="">Все категории</option>{categories.map((category) => <option key={category}>{category}</option>)}</select>
        <select aria-label="Состояние" value={conditionFilter} onChange={(e) => setConditionFilter(e.target.value)} className="rounded border border-[#2D323D] bg-[#1B1E25] px-3 py-2 text-sm text-[#E8EAEE]"><option value="">Любое состояние</option>{['FN', 'MW', 'FT', 'WW', 'BS'].map((condition) => <option key={condition}>{condition}</option>)}</select>
        <select aria-label="StatTrak" value={statTrakFilter} onChange={(e) => setStatTrakFilter(e.target.value)} className="rounded border border-[#2D323D] bg-[#1B1E25] px-3 py-2 text-sm text-[#E8EAEE]"><option value="all">Любой StatTrak</option><option value="yes">StatTrak</option><option value="no">Без StatTrak</option></select>
        <input aria-label="Цена от" type="number" min="0" placeholder="Цена от" value={minPrice} onChange={(e) => setMinPrice(e.target.value)} className="w-24 rounded border border-[#2D323D] bg-[#1B1E25] px-3 py-2 text-sm text-[#E8EAEE]" />
        <input aria-label="Цена до" type="number" min="0" placeholder="Цена до" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} className="w-24 rounded border border-[#2D323D] bg-[#1B1E25] px-3 py-2 text-sm text-[#E8EAEE]" />
        </div>
      </div>

      {/* Listings grid */}
      {items.length === 0 ? (
        <EmptyState
          icon={<FiPackage size={48} />}
          title={activeTab === 'my' ? 'У вас нет активных лотов' : 'Ничего не найдено'}
          text={
            activeTab === 'my'
              ? 'Выставьте скин из инвентаря на продажу, чтобы он появился здесь.'
              : 'Попробуйте изменить параметры поиска или фильтры.'
          }
        />
      ) : (
        <MarketGrid listings={visibleItems} currentUserId={currentUserId} onSelect={setSelectedListing} onBuy={setBuyTarget} onCancel={handleCancelListing} />
      )}
      {pageCount > 1 && <nav aria-label="Страницы маркета" className="flex justify-center gap-2">{Array.from({ length: pageCount }, (_, i) => i + 1).map((n) => <button key={n} type="button" onClick={() => setPage(n)} aria-current={page === n ? 'page' : undefined} className={`min-h-10 min-w-10 rounded border ${page === n ? 'border-[#E8A33D] bg-[#E8A33D] text-[#13151A]' : 'border-[#2D323D] bg-[#1B1E25] text-[#E8EAEE]'}`}>{n}</button>)}</nav>}

      {selectedListing && <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-0 sm:items-center sm:p-4" onMouseDown={() => setSelectedListing(null)}><section role="dialog" aria-modal="true" aria-labelledby="listing-detail-title" onMouseDown={(event) => event.stopPropagation()} className="max-h-[92vh] w-full max-w-xl space-y-4 overflow-y-auto rounded-t-lg border border-[#2D323D] bg-[#1B1E25] p-5 sm:rounded-lg"><div className="flex items-start justify-between gap-3"><h2 id="listing-detail-title" className="text-xl font-semibold text-[#E8EAEE]">{selectedListing.skin.name}</h2><button type="button" aria-label="Закрыть" onClick={() => setSelectedListing(null)} className="min-h-10 min-w-10 rounded text-[#8C93A1] hover:text-white">×</button></div><div className="flex items-center gap-4"><img src={selectedListing.skin.image} alt={selectedListing.skin.name} className="h-24 w-32 rounded bg-[#232731] object-contain p-2" /><div className="space-y-1 text-sm text-[#8C93A1]"><p>{selectedListing.skin.conditionFull || selectedListing.skin.condition}</p><p>Float: {(selectedListing.skin.float || 0).toFixed(4)}</p><p>Паттерн: #{selectedListing.skin.pattern ?? '—'}</p><p>Продавец: {selectedListing.seller?.username || 'Игрок'}</p></div></div><PriceHistory basePrice={selectedListing.price} skinId={selectedListing.skin.id} /><Button variant="primary" className="w-full" onClick={() => { setSelectedListing(null); setBuyTarget(selectedListing); }}>Купить за {selectedListing.price.toLocaleString('ru-RU')} монет</Button></section></div>}

      {/* Модалка подтверждения покупки */}
      <BuyModal
        listing={buyTarget}
        currentBalance={currentBalance}
        loading={isBuying}
        onConfirm={handleConfirmBuy}
        onOpenDeposit={(deficit) => {
          setBuyTarget(null);
          setDepositNeeded(deficit);
        }}
        onClose={() => setBuyTarget(null)}
      />

      {/* Модалка продажи скина */}
      <SellModal
        isOpen={isSellOpen}
        inventoryItems={invItems}
        loading={isSelling}
        onSubmit={handleSellSubmit}
        onClose={() => setIsSellOpen(false)}
      />

      {/* Модалка пополнения при нехватке средств */}
      <DepositModal
        isOpen={depositNeeded !== null}
        neededAmount={depositNeeded || 0}
        onClose={() => setDepositNeeded(null)}
      />
    </div>
  );
}

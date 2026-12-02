import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../components/ui/Button';
import PriceTag from '../components/ui/PriceTag';
import Badge from '../components/ui/Badge';
import Skeleton from '../components/ui/Skeleton';
import { FiPackage, FiShoppingBag, FiUsers } from 'react-icons/fi';
import { casesApi } from '../api/cases.api';
import { dropsApi } from '../api/drops.api';

function normalizeDrop(d) {
  if (!d) return null;
  const skinObj = typeof d.skin === 'object' && d.skin !== null ? d.skin : null;
  return {
    id: d.id || `drop-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    user: d.username || d.user?.username || d.user || 'Player',
    skin: skinObj?.name || d.skinName || d.skin || 'Skin',
    image: skinObj?.image || d.skinImage || d.image || '/images/skins/ak47-vulcan.png',
    rarity: (skinObj?.rarity || d.rarity || 'CONSUMER').toUpperCase(),
    price: Number(d.price || 0),
    caseId: d.caseId || null,
  };
}

export default function HomePage() {
  const [popularCases, setPopularCases] = useState([]);
  const [liveDrops, setLiveDrops] = useState([]);
  const [bestDrops, setBestDrops] = useState([]);
  const [stats, setStats] = useState({
    casesOpened: 0,
    marketListings: 0,
    onlineUsers: 1,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    Promise.allSettled([
      casesApi.getAll(),
      dropsApi.getLive(10),
      dropsApi.getBest(3),
      dropsApi.getStats(),
    ]).then(([casesRes, liveRes, bestRes, statsRes]) => {
      if (!active) return;

      if (casesRes.status === 'fulfilled' && Array.isArray(casesRes.value)) {
        const hot = casesRes.value.filter((c) => c.isHot);
        setPopularCases((hot.length ? hot : casesRes.value).slice(0, 4));
      }

      if (liveRes.status === 'fulfilled' && Array.isArray(liveRes.value)) {
        setLiveDrops(liveRes.value.map(normalizeDrop).filter(Boolean));
      }

      if (bestRes.status === 'fulfilled' && Array.isArray(bestRes.value)) {
        setBestDrops(bestRes.value.map(normalizeDrop).filter(Boolean));
      }

      if (statsRes.status === 'fulfilled' && statsRes.value) {
        setStats((prev) => ({ ...prev, ...statsRes.value }));
      }

      setLoading(false);
    });

    const unsubscribe = dropsApi.subscribeLiveStream((rawDrop) => {
      const drop = normalizeDrop(rawDrop);
      if (!drop) return;
      setLiveDrops((prev) => [drop, ...prev.filter((x) => x.id !== drop.id)].slice(0, 12));
      setStats((prev) => ({ ...prev, casesOpened: (prev.casesOpened || 0) + 1 }));
    });

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, []);

  const statCards = [
    { label: 'Кейсов открыто', value: Number(stats.casesOpened || 0).toLocaleString('ru-RU'), icon: FiPackage },
    { label: 'Скинов на маркете', value: Number(stats.marketListings || 0).toLocaleString('ru-RU'), icon: FiShoppingBag },
    { label: 'Онлайн сейчас', value: Number(stats.onlineUsers || 1).toLocaleString('ru-RU'), icon: FiUsers },
  ];

  return (
    <div className="flex flex-col gap-14 py-2">
      {/* Hero */}
      <section className="flex flex-col md:flex-row items-center md:items-start gap-8 pt-4">
        <div className="flex flex-col gap-5 max-w-lg">
          <h1 className="font-heading text-5xl md:text-6xl text-[#E8EAEE] leading-tight">
            Кейсы CS2.<br />
            <span className="text-[#E8A33D]">Маркет скинов.</span>
          </h1>
          <p className="text-sm text-[#8C93A1] leading-relaxed max-w-md">
            Открывай кейсы с реальными шансами дропа. Покупай и продавай скины на маркете между игроками.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Link to="/cases">
              <Button variant="primary" size="lg">
                <FiPackage size={16} />
                Открыть кейс
              </Button>
            </Link>
            <Link to="/market">
              <Button variant="outline" size="lg">
                <FiShoppingBag size={16} />
                Маркет
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Статистика */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {statCards.map(({ label, value, icon: Icon }) => (
          <div
            key={label}
            className="bg-[#1B1E25] border border-[#2D323D] rounded-lg px-5 py-4 flex flex-col gap-1"
          >
            <span className="font-heading text-2xl md:text-3xl tabular-nums text-[#E8EAEE]">{value}</span>
            <span className="text-xs text-[#8C93A1] flex items-center gap-1.5">
              <Icon size={12} />
              {label}
            </span>
          </div>
        ))}
      </section>

      {/* Популярные кейсы */}
      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-2xl text-[#E8EAEE]">Популярные кейсы</h2>
          <Link
            to="/cases"
            className="text-sm text-[#8C93A1] hover:text-[#E8EAEE] transition-colors"
          >
            Все кейсы →
          </Link>
        </div>

        {loading && !popularCases.length ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-56 rounded-lg" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {popularCases.map((cs) => (
              <Link
                key={cs.id}
                to={`/cases/${cs.id}`}
                className="group bg-[#1B1E25] border border-[#2D323D] rounded-lg overflow-hidden hover:border-[#E8A33D]/40 transition-colors"
              >
                <div className="h-36 bg-[#232731] flex items-center justify-center p-3">
                  <img
                    src={cs.image}
                    alt={cs.name}
                    loading="lazy"
                    className="h-28 w-auto object-contain transition-transform duration-200 group-hover:scale-105"
                  />
                </div>

                <div className="p-3 flex flex-col gap-2">
                  <p className="text-sm font-medium text-[#E8EAEE] leading-tight line-clamp-2">
                    {cs.name}
                  </p>
                  <div className="flex items-center justify-between">
                    <PriceTag price={cs.price} size="sm" />
                    {cs.isHot && (
                      <span className="text-xs text-[#E8A33D] font-medium">Хит</span>
                    )}
                  </div>
                </div>

                <div className="h-1 flex overflow-hidden">
                  {['#B0C3D9', '#5E98D9', '#4B69FF', '#8847FF', '#D32CE6', '#EB4B4B', '#FFD700'].map((c, i) => (
                    <div key={i} className="flex-1" style={{ backgroundColor: c }} />
                  ))}
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Последние дропы (SSE) */}
      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-2xl text-[#E8EAEE]">Последние дропы</h2>
          <span className="inline-flex items-center gap-1.5 text-xs text-[#3FB67A]">
            <span className="w-2 h-2 rounded-full bg-[#3FB67A] animate-pulse" />
            Live
          </span>
        </div>

        <div className="bg-[#1B1E25] border border-[#2D323D] rounded-lg overflow-hidden">
          {liveDrops.length === 0 ? (
            <p className="p-6 text-center text-sm text-[#8C93A1]">
              Ожидание новых дропов... Откройте кейс, чтобы стать первым!
            </p>
          ) : (
            liveDrops.map((drop, idx) => (
              <div
                key={drop.id}
                className={`flex items-center justify-between gap-4 px-4 py-3 ${
                  idx < liveDrops.length - 1 ? 'border-b border-[#2D323D]' : ''
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-8 rounded bg-[#232731] flex items-center justify-center shrink-0 p-1">
                    <img
                      src={drop.image}
                      alt={drop.skin}
                      loading="lazy"
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm text-[#E8EAEE] font-medium truncate">{drop.skin}</p>
                    <p className="text-xs text-[#8C93A1] truncate">{drop.user}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 shrink-0">
                  <Badge rarity={drop.rarity} />
                  <PriceTag price={drop.price} size="sm" />
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Лучшие дропы недели */}
      {bestDrops.length > 0 && (
        <section className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-2xl text-[#E8EAEE]">Лучшие дропы</h2>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {bestDrops.map((drop) => (
              <article
                key={`best-${drop.id}`}
                className="flex items-center gap-3 rounded-lg border border-[#2D323D] bg-[#1B1E25] p-3"
              >
                <img
                  src={drop.image}
                  alt={drop.skin}
                  loading="lazy"
                  className="h-16 w-20 rounded bg-[#232731] object-contain p-2"
                />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-[#E8EAEE]">{drop.skin}</p>
                  <p className="text-xs text-[#8C93A1]">{drop.user}</p>
                  <PriceTag price={drop.price} size="sm" />
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

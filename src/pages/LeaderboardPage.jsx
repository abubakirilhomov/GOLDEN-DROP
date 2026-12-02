import React, { useEffect, useState } from 'react';
import { FiAward } from 'react-icons/fi';
import { userApi } from '../api/user.api';
import PriceTag from '../components/ui/PriceTag';
import Skeleton from '../components/ui/Skeleton';
import EmptyState from '../components/ui/EmptyState';

const TABS = [
  { id: 'inventory_value', label: 'Топ по инвентарю' },
  { id: 'cases_opened', label: 'Открыто кейсов' },
  { id: 'best_drop', label: 'Лучший дроп' },
];

export default function LeaderboardPage() {
  const [type, setType] = useState('inventory_value');
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    userApi
      .getLeaderboard(type)
      .then((data) => {
        if (active && Array.isArray(data)) {
          setRows(data);
        }
      })
      .catch(() => {
        if (active) setRows([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [type]);

  return (
    <main className="flex flex-col gap-6 max-w-4xl mx-auto">
      <header className="border-b border-[#2D323D] pb-4">
        <h1 className="font-heading text-3xl text-[#E8EAEE]">Таблица лидеров</h1>
        <p className="mt-1 text-sm text-[#8C93A1]">
          Рейтинг лучших игроков платформы GOLDEN-DROP
        </p>
      </header>

      <div className="flex flex-wrap gap-2">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setType(tab.id)}
            className={`min-h-10 px-4 rounded-[4px] text-sm transition-colors cursor-pointer ${
              type === tab.id
                ? 'bg-[#E8A33D] text-[#13151A] font-semibold'
                : 'bg-[#1B1E25] border border-[#2D323D] text-[#8C93A1] hover:text-[#E8EAEE]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex flex-col gap-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-14 rounded-[8px]" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <EmptyState
          icon={<FiAward size={44} />}
          title="Рейтинг пока пуст"
          text="Открывайте кейсы и собирайте скины, чтобы возглавить таблицу."
        />
      ) : (
        <div className="bg-[#1B1E25] border border-[#2D323D] rounded-[8px] overflow-hidden">
          {rows.map((entry, idx) => {
            const rank = entry.rank ?? idx + 1;
            const rankStyle =
              rank === 1
                ? 'bg-[#FFD700]/20 text-[#FFD700] border-[#FFD700]/40'
                : rank === 2
                ? 'bg-[#C0C0C0]/20 text-[#E8EAEE] border-[#C0C0C0]/40'
                : rank === 3
                ? 'bg-[#CD7F32]/20 text-[#E8A33D] border-[#CD7F32]/40'
                : 'bg-[#13151A] text-[#8C93A1] border-[#2D323D]';

            return (
              <div
                key={entry.userId || entry.id || idx}
                className={`flex items-center justify-between gap-4 px-4 py-3 ${
                  idx < rows.length - 1 ? 'border-b border-[#2D323D]' : ''
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`w-8 h-8 rounded-[4px] border flex items-center justify-center text-xs font-bold tabular-nums shrink-0 ${rankStyle}`}
                  >
                    #{rank}
                  </span>
                  {entry.avatar && (
                    <img
                      src={entry.avatar}
                      alt={entry.username}
                      className="w-8 h-8 rounded-[4px] object-cover bg-[#232731] shrink-0"
                    />
                  )}
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#E8EAEE] truncate">
                      {entry.username || 'Player'}
                    </p>
                    {entry.bestSkinName && (
                      <p className="text-xs text-[#8C93A1] truncate">{entry.bestSkinName}</p>
                    )}
                  </div>
                </div>

                <div className="shrink-0 text-right">
                  {type === 'cases_opened' ? (
                    <span className="font-heading text-lg text-[#E8EAEE] tabular-nums">
                      {Number(entry.casesOpened ?? entry.value ?? 0).toLocaleString('ru-RU')} кейсов
                    </span>
                  ) : type === 'best_drop' ? (
                    <div className="flex flex-col items-end">
                      <PriceTag
                        price={Number(entry.bestDrop?.value ?? entry.bestDropValue ?? entry.value ?? 0)}
                        size="md"
                      />
                      {entry.bestDrop?.name && (
                        <span className="text-[11px] text-[#8C93A1] truncate max-w-[180px]">
                          {entry.bestDrop.name}
                        </span>
                      )}
                    </div>
                  ) : (
                    <PriceTag
                      price={Number(entry.inventoryValue ?? entry.totalValue ?? entry.value ?? 0)}
                      size="md"
                    />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
}

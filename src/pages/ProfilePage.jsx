import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useAuthStore } from '../store/useAuthStore';
import { useBalanceStore } from '../store/useBalanceStore';
import PriceTag from '../components/ui/PriceTag';
import Button from '../components/ui/Button';
import TransactionHistory from '../components/wallet/TransactionHistory';
import { userApi } from '../api/user.api';
import { modesApi } from '../api/modes.api';
import {
  FiUser,
  FiPackage,
  FiTrendingUp,
  FiLogOut,
  FiAward,
  FiUsers,
  FiShield,
  FiCopy,
  FiCheck,
} from 'react-icons/fi';

const TABS = [
  { id: 'overview', label: 'Обзор и история' },
  { id: 'achievements', label: 'Достижения', icon: FiAward },
  { id: 'referrals', label: 'Рефералы', icon: FiUsers },
  { id: 'fairness', label: 'Provably Fair', icon: FiShield },
];

export default function ProfilePage() {
  const { user, logout, updateBalance } = useAuthStore();
  const { setBalance } = useBalanceStore();

  const [tab, setTab] = useState('overview');
  const [transactions, setTransactions] = useState([]);

  // Achievements
  const [achievements, setAchievements] = useState([]);
  const [claimingId, setClaimingId] = useState(null);

  // Referrals
  const [referrals, setReferrals] = useState(null);

  // Fairness
  const [fairness, setFairness] = useState(null);
  const [clientSeed, setClientSeed] = useState('');
  const [savingSeed, setSavingSeed] = useState(false);
  const [verifyForm, setVerifyForm] = useState({ serverSeed: '', clientSeed: '', nonce: 0 });
  const [verifyResult, setVerifyResult] = useState(null);

  useEffect(() => {
    userApi.getTransactions().then((res) => {
      if (Array.isArray(res)) setTransactions(res);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (tab === 'achievements') {
      modesApi.getAchievements().then((data) => {
        setAchievements(Array.isArray(data) ? data : data?.items || []);
      }).catch(() => {});
    } else if (tab === 'referrals') {
      modesApi.getReferrals().then(setReferrals).catch(() => {});
    } else if (tab === 'fairness') {
      modesApi.getFairness().then((data) => {
        setFairness(data);
        if (data?.clientSeed) setClientSeed(data.clientSeed);
      }).catch(() => {});
    }
  }, [tab]);

  const handleClaimAchievement = async (id) => {
    setClaimingId(id);
    try {
      const res = await modesApi.claimAchievement(id);
      if (typeof res?.newBalance === 'number') {
        setBalance(res.newBalance);
        updateBalance(res.newBalance);
      }
      setAchievements((prev) =>
        prev.map((a) => (a.id === id ? { ...a, claimed: true, isClaimed: true } : a)),
      );
      toast.success('Награда получена!');
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Не удалось забрать награду');
    } finally {
      setClaimingId(null);
    }
  };

  const handleSaveSeed = async (e) => {
    e.preventDefault();
    if (!clientSeed.trim()) return;
    setSavingSeed(true);
    try {
      const res = await modesApi.updateClientSeed(clientSeed.trim());
      setFairness((prev) => ({ ...prev, ...res, clientSeed: clientSeed.trim() }));
      toast.success('Client seed обновлён');
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Ошибка сохранения seed');
    } finally {
      setSavingSeed(false);
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    try {
      const res = await modesApi.verifyFairness({
        serverSeed: verifyForm.serverSeed,
        clientSeed: verifyForm.clientSeed,
        nonce: Number(verifyForm.nonce),
      });
      setVerifyResult(res);
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Ошибка проверки');
    }
  };

  const copyRefCode = () => {
    const code = referrals?.referralCode || user?.referralCode || '';
    if (!code) return;
    navigator.clipboard.writeText(code);
    toast.success('Реферальный код скопирован');
  };

  const stats = [
    { label: 'Кейсов открыто', value: user?.stats?.casesOpened ?? 0, icon: FiPackage },
    { label: 'Дропов на сумму', value: null, price: user?.stats?.totalDropValue ?? 0, icon: FiTrendingUp },
  ];

  return (
    <div className="flex flex-col gap-6 max-w-3xl mx-auto py-4">
      {/* Карточка профиля */}
      <div className="bg-[#1B1E25] border border-[#2D323D] rounded-lg p-6 flex items-center gap-5">
        <div className="w-16 h-16 rounded-lg bg-[#232731] flex items-center justify-center shrink-0">
          {user?.avatar ? (
            <img
              src={user.avatar}
              alt={user.username}
              className="w-full h-full object-cover rounded-lg"
            />
          ) : (
            <FiUser size={28} className="text-[#8C93A1]" />
          )}
        </div>

        <div className="flex-1 min-w-0">
          <h1 className="font-heading text-2xl text-[#E8EAEE] truncate">{user?.username ?? 'Пользователь'}</h1>
          <p className="text-sm text-[#8C93A1] truncate">{user?.email}</p>
          <div className="flex items-center gap-2 mt-1.5">
            <span className="text-xs text-[#8C93A1]">Баланс:</span>
            <PriceTag price={user?.balance ?? 0} size="md" />
          </div>
        </div>
      </div>

      {/* Вкладки профиля */}
      <div className="flex flex-wrap gap-2 border-b border-[#2D323D] pb-2">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`inline-flex items-center gap-1.5 min-h-10 px-4 rounded-[4px] text-sm transition-colors cursor-pointer ${
              tab === id
                ? 'bg-[#E8A33D] text-[#13151A] font-semibold'
                : 'bg-[#1B1E25] border border-[#2D323D] text-[#8C93A1] hover:text-[#E8EAEE]'
            }`}
          >
            {Icon && <Icon size={14} />}
            {label}
          </button>
        ))}
      </div>

      {/* Вкладка: Обзор и история */}
      {tab === 'overview' && (
        <>
          <div className="grid grid-cols-2 gap-4">
            {stats.map(({ label, value, price, icon: Icon }) => (
              <div
                key={label}
                className="bg-[#1B1E25] border border-[#2D323D] rounded-lg px-5 py-4 flex flex-col gap-1"
              >
                <div className="flex items-center gap-1.5 text-xs text-[#8C93A1]">
                  <Icon size={12} />
                  {label}
                </div>
                {price != null ? (
                  <PriceTag price={price} size="lg" />
                ) : (
                  <span className="font-heading text-2xl tabular-nums text-[#E8EAEE]">{value}</span>
                )}
              </div>
            ))}
          </div>

          {user?.stats?.bestDrop && (
            <div className="bg-[#1B1E25] border border-[#2D323D] rounded-lg p-5">
              <p className="text-xs text-[#8C93A1] mb-2">Лучший дроп</p>
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-[#E8EAEE]">{user.stats.bestDrop.name}</p>
                <PriceTag price={user.stats.bestDrop.value} size="md" />
              </div>
            </div>
          )}

          <TransactionHistory transactions={transactions} />
        </>
      )}

      {/* Вкладка: Достижения */}
      {tab === 'achievements' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {achievements.length === 0 ? (
            <p className="text-sm text-[#8C93A1] col-span-full py-4">Достижения загружаются или пока недоступны.</p>
          ) : (
            achievements.map((ach) => {
              const unlocked = Boolean(ach.unlocked ?? ach.completed);
              const claimed = Boolean(ach.claimed ?? ach.isClaimed);
              return (
                <div
                  key={ach.id}
                  className="bg-[#1B1E25] border border-[#2D323D] rounded-[8px] p-4 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-heading text-lg text-[#E8EAEE]">{ach.title || ach.name}</h3>
                      <PriceTag price={ach.reward || 0} size="sm" />
                    </div>
                    <p className="text-xs text-[#8C93A1] mt-1">{ach.description}</p>
                  </div>

                  {claimed ? (
                    <span className="inline-flex items-center gap-1 text-xs text-[#3FB67A]">
                      <FiCheck /> Получено
                    </span>
                  ) : unlocked ? (
                    <Button
                      variant="primary"
                      size="sm"
                      loading={claimingId === ach.id}
                      onClick={() => handleClaimAchievement(ach.id)}
                    >
                      Забрать награду
                    </Button>
                  ) : (
                    <span className="text-xs text-[#8C93A1]">
                      Прогресс: {ach.progress ?? 0} / {ach.target ?? 1}
                    </span>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Вкладка: Рефералы */}
      {tab === 'referrals' && (
        <div className="bg-[#1B1E25] border border-[#2D323D] rounded-[8px] p-5 flex flex-col gap-4">
          <div>
            <h2 className="font-heading text-xl text-[#E8EAEE]">Реферальная программа</h2>
            <p className="text-xs text-[#8C93A1] mt-1">
              Приглашайте друзей по своему коду и получайте бонусные монеты
            </p>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="text"
              readOnly
              value={referrals?.referralCode || user?.referralCode || 'Загрузка...'}
              className="flex-1 h-11 px-3 rounded-[4px] bg-[#13151A] border border-[#2D323D] text-sm font-mono text-[#E8EAEE]"
            />
            <Button variant="secondary" size="md" onClick={copyRefCode}>
              <FiCopy /> Копировать
            </Button>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="bg-[#13151A] border border-[#2D323D] rounded-[6px] p-3">
              <p className="text-xs text-[#8C93A1]">Приглашено друзей</p>
              <p className="font-heading text-2xl text-[#E8EAEE] tabular-nums">
                {referrals?.invitedCount ?? referrals?.referrals?.length ?? 0}
              </p>
            </div>
            <div className="bg-[#13151A] border border-[#2D323D] rounded-[6px] p-3">
              <p className="text-xs text-[#8C93A1]">Заработано монет</p>
              <PriceTag price={referrals?.totalEarned ?? 0} size="lg" />
            </div>
          </div>
        </div>
      )}

      {/* Вкладка: Provably Fair */}
      {tab === 'fairness' && (
        <div className="flex flex-col gap-4">
          <form
            onSubmit={handleSaveSeed}
            className="bg-[#1B1E25] border border-[#2D323D] rounded-[8px] p-5 flex flex-col gap-3"
          >
            <h2 className="font-heading text-xl text-[#E8EAEE]">Текущие сиды (Provably Fair)</h2>
            <div className="text-xs text-[#8C93A1] break-all">
              <span className="text-[#E8EAEE]">Server Seed Hash:</span>{' '}
              <span className="font-mono">{fairness?.serverSeedHash || '—'}</span>
            </div>
            <div className="text-xs text-[#8C93A1]">
              <span className="text-[#E8EAEE]">Nonce:</span>{' '}
              <span className="font-mono tabular-nums">{fairness?.nonce ?? 0}</span>
            </div>
            <div className="flex gap-2 pt-1">
              <input
                type="text"
                value={clientSeed}
                onChange={(e) => setClientSeed(e.target.value)}
                placeholder="Ваш client seed"
                className="flex-1 h-10 px-3 rounded-[4px] bg-[#13151A] border border-[#2D323D] text-sm font-mono text-[#E8EAEE]"
              />
              <Button type="submit" variant="primary" size="sm" loading={savingSeed}>
                Обновить seed
              </Button>
            </div>
          </form>

          <form
            onSubmit={handleVerify}
            className="bg-[#1B1E25] border border-[#2D323D] rounded-[8px] p-5 flex flex-col gap-3"
          >
            <h3 className="font-heading text-lg text-[#E8EAEE]">Проверка честности ролла</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                type="text"
                placeholder="Server Seed"
                value={verifyForm.serverSeed}
                onChange={(e) => setVerifyForm((f) => ({ ...f, serverSeed: e.target.value }))}
                className="h-10 px-3 rounded-[4px] bg-[#13151A] border border-[#2D323D] text-xs font-mono text-[#E8EAEE]"
              />
              <input
                type="text"
                placeholder="Client Seed"
                value={verifyForm.clientSeed}
                onChange={(e) => setVerifyForm((f) => ({ ...f, clientSeed: e.target.value }))}
                className="h-10 px-3 rounded-[4px] bg-[#13151A] border border-[#2D323D] text-xs font-mono text-[#E8EAEE]"
              />
              <input
                type="number"
                placeholder="Nonce"
                value={verifyForm.nonce}
                onChange={(e) => setVerifyForm((f) => ({ ...f, nonce: e.target.value }))}
                className="h-10 px-3 rounded-[4px] bg-[#13151A] border border-[#2D323D] text-xs font-mono text-[#E8EAEE]"
              />
            </div>
            <Button type="submit" variant="secondary" size="sm" className="self-start">
              Проверить
            </Button>
            {verifyResult && (
              <pre className="p-3 rounded bg-[#13151A] border border-[#2D323D] text-xs font-mono text-[#3FB67A] overflow-x-auto">
                {JSON.stringify(verifyResult, null, 2)}
              </pre>
            )}
          </form>
        </div>
      )}

      {/* Logout */}
      <div className="pt-2">
        <Button variant="danger" onClick={logout} className="gap-2">
          <FiLogOut size={15} />
          Выйти из аккаунта
        </Button>
      </div>
    </div>
  );
}

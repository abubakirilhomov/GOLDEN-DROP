import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { FiUsers, FiPlay, FiPlus, FiAward } from 'react-icons/fi';
import Button from '../components/ui/Button';
import PriceTag from '../components/ui/PriceTag';
import Skeleton from '../components/ui/Skeleton';
import EmptyState from '../components/ui/EmptyState';
import { casesApi } from '../api/cases.api';
import { modesApi } from '../api/modes.api';
import { useAuthStore } from '../store/useAuthStore';
import { useBalanceStore } from '../store/useBalanceStore';

export default function BattlesPage() {
  const { user, updateBalance } = useAuthStore();
  const { setBalance } = useBalanceStore();

  const [battles, setBattles] = useState([]);
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedCaseId, setSelectedCaseId] = useState('');
  const [maxPlayers, setMaxPlayers] = useState(2);
  const [creating, setCreating] = useState(false);
  const [busyId, setBusyId] = useState(null);

  const loadAll = async () => {
    try {
      const [battlesData, casesData] = await Promise.all([
        modesApi.getBattles(),
        casesApi.getAll(),
      ]);
      setBattles(Array.isArray(battlesData) ? battlesData : battlesData?.items || []);
      const caseList = Array.isArray(casesData) ? casesData : [];
      setCases(caseList);
      if (caseList.length && !selectedCaseId) {
        setSelectedCaseId(caseList[0].id);
      }
    } catch {
      toast.error('Не удалось загрузить кейс-баттлы');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const syncUserBalance = (newBal) => {
    if (typeof newBal === 'number') {
      setBalance(newBal);
      updateBalance(newBal);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!selectedCaseId) return;
    setCreating(true);
    try {
      const res = await modesApi.createBattle({ caseId: selectedCaseId, maxPlayers });
      syncUserBalance(res?.newBalance);
      toast.success('Комната создана!');
      await loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Не удалось создать баттл');
    } finally {
      setCreating(false);
    }
  };

  const handleJoin = async (battleId) => {
    setBusyId(battleId);
    try {
      const res = await modesApi.joinBattle(battleId);
      syncUserBalance(res?.newBalance);
      toast.success('Вы присоединились к баттлу');
      await loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Не удалось войти');
    } finally {
      setBusyId(null);
    }
  };

  const handleStart = async (battleId) => {
    setBusyId(battleId);
    try {
      const res = await modesApi.startBattle(battleId);
      syncUserBalance(res?.newBalance);
      const winner = res?.winnerUsername || res?.winner?.username;
      toast.success(winner ? `Победитель: ${winner}!` : 'Баттл завершён!');
      await loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Не удалось запустить баттл');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <main className="flex flex-col gap-6">
      <header className="border-b border-[#2D323D] pb-4">
        <h1 className="font-heading text-3xl text-[#E8EAEE]">Кейс-баттлы</h1>
        <p className="mt-1 text-sm text-[#8C93A1]">
          Соревнуйтесь с другими игроками — победитель забирает весь банк дропов
        </p>
      </header>

      {/* Создание комнаты */}
      <form
        onSubmit={handleCreate}
        className="bg-[#1B1E25] border border-[#2D323D] rounded-[8px] p-4 flex flex-wrap items-end gap-4"
      >
        <div className="flex-1 min-w-[200px] flex flex-col gap-1.5">
          <label className="text-xs text-[#8C93A1]">Кейс для баттла</label>
          <select
            value={selectedCaseId}
            onChange={(e) => setSelectedCaseId(e.target.value)}
            className="h-11 px-3 rounded-[4px] bg-[#13151A] border border-[#2D323D] text-sm text-[#E8EAEE] outline-none focus:border-[#E8A33D]"
          >
            {cases.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.price} монет)
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-xs text-[#8C93A1]">Режим</label>
          <div className="flex gap-1.5">
            {[
              { count: 2, label: '1v1' },
              { count: 3, label: '1v1v1' },
            ].map((opt) => (
              <button
                key={opt.count}
                type="button"
                onClick={() => setMaxPlayers(opt.count)}
                className={`h-11 px-4 rounded-[4px] text-sm font-semibold border cursor-pointer transition-colors ${
                  maxPlayers === opt.count
                    ? 'bg-[#E8A33D]/15 border-[#E8A33D] text-[#E8A33D]'
                    : 'bg-[#13151A] border-[#2D323D] text-[#8C93A1] hover:text-[#E8EAEE]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <Button type="submit" variant="primary" size="md" loading={creating}>
          <FiPlus /> Создать комнату
        </Button>
      </form>

      {/* Список комнат */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-36 rounded-[8px]" />
          ))}
        </div>
      ) : battles.length === 0 ? (
        <EmptyState
          icon={<FiUsers size={44} />}
          title="Комнат пока нет"
          text="Создайте первую комнату кейс-баттла выше!"
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {battles.map((b) => {
            const participants = b.participants || [];
            const isJoined = participants.some((p) => p.userId === user?.id || p.id === user?.id);
            const isFinished = b.status === 'finished' || b.status === 'completed';

            return (
              <div
                key={b.id}
                className="bg-[#1B1E25] border border-[#2D323D] rounded-[8px] p-4 flex flex-col justify-between gap-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-heading text-xl text-[#E8EAEE]">
                      {b.caseName || b.case?.name || 'Кейс-баттл'}
                    </p>
                    <p className="text-xs text-[#8C93A1] mt-0.5">
                      Участников: {participants.length} / {b.maxPlayers || 2} ·{' '}
                      <span className={isFinished ? 'text-[#3FB67A]' : 'text-[#E8A33D]'}>
                        {isFinished ? 'Завершён' : 'Ожидание'}
                      </span>
                    </p>
                  </div>
                  <PriceTag price={b.entryPrice ?? b.casePrice ?? b.case?.price ?? 0} size="sm" />
                </div>

                {/* Участники */}
                <div className="flex flex-wrap gap-2">
                  {participants.map((p, i) => (
                    <span
                      key={p.userId || i}
                      className={`px-2.5 py-1 rounded-[4px] text-xs border ${
                        b.winnerId && (b.winnerId === p.userId || b.winnerId === p.id)
                          ? 'bg-[#3FB67A]/15 border-[#3FB67A] text-[#3FB67A]'
                          : 'bg-[#13151A] border-[#2D323D] text-[#E8EAEE]'
                      }`}
                    >
                      {p.username || `Игрок ${i + 1}`}
                      {typeof p.totalValue === 'number' ? ` (${p.totalValue})` : ''}
                    </span>
                  ))}
                </div>

                {/* Действия */}
                <div className="flex items-center justify-between gap-2 pt-1">
                  {isFinished ? (
                    <div className="flex items-center gap-1.5 text-xs text-[#3FB67A]">
                      <FiAward />
                      <span>Победитель: {b.winnerUsername || 'Определён'}</span>
                    </div>
                  ) : (
                    <div className="flex gap-2 w-full">
                      {!isJoined && participants.length < (b.maxPlayers || 2) && (
                        <Button
                          variant="primary"
                          size="sm"
                          loading={busyId === b.id}
                          onClick={() => handleJoin(b.id)}
                          className="flex-1"
                        >
                          Войти
                        </Button>
                      )}
                      {isJoined && (
                        <Button
                          variant="secondary"
                          size="sm"
                          loading={busyId === b.id}
                          onClick={() => handleStart(b.id)}
                          className="flex-1"
                        >
                          <FiPlay /> Запустить
                        </Button>
                      )}
                    </div>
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

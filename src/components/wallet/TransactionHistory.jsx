import { useMemo, useState } from 'react';
import { FiArrowDownCircle, FiArrowUpCircle, FiRefreshCw, FiShoppingCart, FiGift, FiBox } from 'react-icons/fi';
import PriceTag from '../ui/PriceTag';

const PAGE_SIZE = 5;
const TYPES = {
  deposit: { label: 'Пополнение', icon: FiArrowUpCircle, tone: 'text-[#3FB67A]' },
  case_open: { label: 'Открытие кейса', icon: FiBox, tone: 'text-[#E5534B]' },
  case_drop: { label: 'Дроп', icon: FiGift, tone: 'text-[#8C93A1]' },
  market_buy: { label: 'Покупка', icon: FiShoppingCart, tone: 'text-[#E5534B]' },
  market_sell: { label: 'Продажа', icon: FiArrowUpCircle, tone: 'text-[#3FB67A]' },
  market_cancel: { label: 'Возврат', icon: FiRefreshCw, tone: 'text-[#8C93A1]' },
};

export default function TransactionHistory({ transactions = [] }) {
  const [type, setType] = useState('all');
  const [period, setPeriod] = useState('all');
  const [page, setPage] = useState(1);
  const rows = useMemo(() => {
    const cutoff = period === '7' ? Date.now() - 7 * 86400000 : period === '30' ? Date.now() - 30 * 86400000 : 0;
    return transactions.filter((item) => (type === 'all' || item.type === type) && new Date(item.createdAt).getTime() >= cutoff);
  }, [transactions, type, period]);
  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  return <section className="flex flex-col gap-3"><div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-heading text-xl text-[#E8EAEE]">История операций</h2><div className="flex gap-2"><select aria-label="Тип операции" value={type} onChange={(e) => { setType(e.target.value); setPage(1); }} className="min-h-10 rounded border border-[#2D323D] bg-[#1B1E25] px-2 text-xs text-[#E8EAEE]"><option value="all">Все операции</option>{Object.entries(TYPES).map(([key, value]) => <option key={key} value={key}>{value.label}</option>)}</select><select aria-label="Период" value={period} onChange={(e) => { setPeriod(e.target.value); setPage(1); }} className="min-h-10 rounded border border-[#2D323D] bg-[#1B1E25] px-2 text-xs text-[#E8EAEE]"><option value="all">Всё время</option><option value="7">7 дней</option><option value="30">30 дней</option></select></div></div>
    {!rows.length ? <p className="rounded border border-[#2D323D] bg-[#1B1E25] p-6 text-center text-sm text-[#8C93A1]">Операций пока нет.</p> : <div className="overflow-x-auto rounded border border-[#2D323D] bg-[#1B1E25]"><table className="w-full min-w-[520px] text-left text-sm"><thead className="border-b border-[#2D323D] text-xs text-[#8C93A1]"><tr><th className="p-3">Дата</th><th className="p-3">Операция</th><th className="p-3 text-right">Сумма</th><th className="p-3 text-right">Баланс</th></tr></thead><tbody>{rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map((item) => { const config = TYPES[item.type] || TYPES.case_drop; const Icon = config.icon; return <tr key={item.id} className="border-b border-[#2D323D] last:border-0"><td className="whitespace-nowrap p-3 text-xs text-[#8C93A1]">{new Date(item.createdAt).toLocaleDateString('ru-RU')}</td><td className="p-3"><span className={`flex items-center gap-2 ${config.tone}`}><Icon /> <span className="text-[#E8EAEE]">{item.description || config.label}</span></span></td><td className={`p-3 text-right tabular-nums ${item.amount > 0 ? 'text-[#3FB67A]' : item.amount < 0 ? 'text-[#E5534B]' : 'text-[#8C93A1]'}`}>{item.amount > 0 ? '+' : ''}{Number(item.amount).toLocaleString('ru-RU')}</td><td className="p-3 text-right"><PriceTag price={item.balanceAfter || 0} size="xs" /></td></tr>; })}</tbody></table></div>}
    {pages > 1 && <nav aria-label="Страницы истории" className="flex justify-center gap-2">{Array.from({ length: pages }, (_, i) => i + 1).map((n) => <button key={n} type="button" onClick={() => setPage(n)} aria-current={page === n ? 'page' : undefined} className={`min-h-10 min-w-10 rounded border ${page === n ? 'border-[#E8A33D] bg-[#E8A33D] text-[#13151A]' : 'border-[#2D323D] bg-[#1B1E25] text-[#E8EAEE]'}`}>{n}</button>)}</nav>}</section>;
}

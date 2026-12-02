import { useMemo, useState } from 'react';
import casesData from '../mocks/cases.json';
import CaseCard from '../components/case/CaseCard';
import EmptyState from '../components/ui/EmptyState';
import { FiPackage } from 'react-icons/fi';

const FILTERS = [
  { id: 'all', label: 'Все' },
  { id: 'cheap', label: 'До 500' },
  { id: 'mid', label: '500–1000' },
  { id: 'expensive', label: 'От 1000' },
];

export default function CasesPage() {
  const [filter, setFilter] = useState('all');
  const filtered = useMemo(() => casesData.filter((item) => {
    if (filter === 'cheap') return item.price < 500;
    if (filter === 'mid') return item.price >= 500 && item.price < 1000;
    if (filter === 'expensive') return item.price >= 1000;
    return true;
  }), [filter]);

  return (
    <main className="flex flex-col gap-6">
      <header className="border-b border-[#2D323D] pb-4">
        <h1 className="font-heading text-3xl text-[#E8EAEE]">Кейсы</h1>
        <p className="mt-1 text-sm text-[#8C93A1]">Выберите кейс и посмотрите, какие скины могут выпасть</p>
      </header>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Фильтр цены">
        {FILTERS.map((option) => <button key={option.id} type="button" onClick={() => setFilter(option.id)} aria-pressed={filter === option.id} className={`min-h-10 rounded px-4 text-sm ${filter === option.id ? 'bg-[#E8A33D] font-semibold text-[#13151A]' : 'border border-[#2D323D] bg-[#1B1E25] text-[#8C93A1] hover:text-[#E8EAEE]'}`}>{option.label}</button>)}
      </div>
      {filtered.length ? <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{filtered.map((item) => <CaseCard key={item.id} caseData={item} />)}</div> : <EmptyState icon={<FiPackage size={44} />} title="Кейсы не найдены" text="Попробуйте выбрать другую категорию." />}
    </main>
  );
}

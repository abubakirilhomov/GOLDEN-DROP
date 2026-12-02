import { Link } from 'react-router-dom';
import PriceTag from '../ui/PriceTag';
import RarityStrip from '../ui/RarityStrip';

export default function CaseCard({ caseData }) {
  return (
    <article className="group overflow-hidden rounded-lg border border-[#2D323D] bg-[#1B1E25] transition hover:-translate-y-1 hover:border-[#E8A33D]/60 hover:shadow-lg hover:shadow-[#E8A33D]/10">
      <div className="relative flex h-40 items-center justify-center bg-[#232731] p-4">
        <img src={caseData.image} alt={caseData.name} loading="lazy" className="h-32 w-full object-contain transition-transform group-hover:scale-105" />
        <div className="absolute left-2 top-2 flex gap-1">
          {caseData.isNew && <span className="rounded bg-[#3FB67A]/15 px-2 py-1 text-[10px] text-[#3FB67A]">Новинка</span>}
          {caseData.isHot && <span className="rounded bg-[#E8A33D]/15 px-2 py-1 text-[10px] text-[#E8A33D]">Хит</span>}
          {caseData.discount && <span className="rounded bg-[#E5534B]/15 px-2 py-1 text-[10px] text-[#E5534B]">-{caseData.discount.percent}%</span>}
        </div>
      </div>
      <div className="flex min-h-36 flex-col gap-3 p-4">
        <h2 className="font-medium text-[#E8EAEE]">{caseData.name}</h2>
        <PriceTag price={caseData.price} size="sm" />
        <Link to={`/cases/${caseData.id}`} className="mt-auto rounded bg-[#E8A33D] px-3 py-2 text-center text-sm font-semibold text-[#13151A] hover:bg-[#D49232]">Открыть кейс</Link>
      </div>
      <RarityStrip contents={caseData.contents || []} />
    </article>
  );
}

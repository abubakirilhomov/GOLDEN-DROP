import WearBar from '../ui/WearBar';

export default function SkinFloat({ value }) {
  return <div className="flex flex-col gap-2"><WearBar float={value} /><div className="flex justify-between text-[10px] text-[#8C93A1]"><span>FN</span><span>MW</span><span>FT</span><span>WW</span><span>BS</span></div></div>;
}

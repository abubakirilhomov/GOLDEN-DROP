import React, { useMemo } from 'react';
import Badge from '../ui/Badge';
import RarityStrip from '../ui/RarityStrip';
import { getRarity, RARITIES } from '../../utils/rarities';

const RARITY_ORDER = ['GOLD', 'COVERT', 'CLASSIFIED', 'RESTRICTED', 'MILSPEC', 'INDUSTRIAL', 'CONSUMER'];

export default function CaseContents({ contents = [] }) {
  // Группировка по редкости и подсчёт шансов внутри кейса
  const { grouped, rarityBars } = useMemo(() => {
    if (!contents.length) return { grouped: [], rarityBars: [] };

    const map = {};
    contents.forEach((skin) => {
      const key = skin.rarity?.toUpperCase() || 'CONSUMER';
      if (!map[key]) map[key] = [];
      map[key].push(skin);
    });

    const presentRarities = RARITY_ORDER.filter((r) => map[r]?.length > 0);
    const totalWeight = presentRarities.reduce(
      (sum, r) => sum + (RARITIES[r]?.dropChance || 1),
      0,
    );

    const bars = presentRarities.map((r) => {
      const info = getRarity(r);
      const raw = info.dropChance || 1;
      const pct = totalWeight > 0 ? (raw / totalWeight) * 100 : 0;
      return {
        key: r,
        info,
        pct,
        perSkinPct: pct / map[r].length,
      };
    });

    const groups = presentRarities.map((r) => ({
      rarity: r,
      info: getRarity(r),
      skins: map[r],
      chancePerSkin: (bars.find((b) => b.key === r)?.perSkinPct || 0),
    }));

    return { grouped: groups, rarityBars: bars };
  }, [contents]);

  if (!contents.length) {
    return null;
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h2 className="font-heading text-2xl text-[#E8EAEE] tracking-wide">
          Содержимое кейса ({contents.length})
        </h2>

        {/* Визуальная полоска вероятностей */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-[#8C93A1]">Шансы:</span>
          <div className="flex h-2 w-40 sm:w-56 rounded-full overflow-hidden bg-[#13151A] border border-[#2D323D]">
            {rarityBars.map((bar) => (
              <div
                key={bar.key}
                style={{
                  width: `${Math.max(bar.pct, 3)}%`,
                  backgroundColor: bar.info.color,
                }}
                title={`${bar.info.nameRu}: ${bar.pct.toFixed(2)}%`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Сетка с группировкой по редкости */}
      <div className="flex flex-col gap-6">
        {grouped.map((group) => (
          <div key={group.rarity} className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between border-b border-[#2D323D]/70 pb-1.5">
              <div className="flex items-center gap-2">
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: group.info.color }}
                />
                <span className="font-heading text-sm uppercase tracking-wider text-[#E8EAEE]">
                  {group.info.name}
                </span>
                <span className="text-xs text-[#8C93A1]">({group.info.nameRu})</span>
              </div>
              <span className="text-xs font-mono text-[#8C93A1] tabular-nums">
                ~{group.chancePerSkin < 0.01 ? '<0.01' : group.chancePerSkin.toFixed(2)}% / скин
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
              {group.skins.map((skin, idx) => (
                <div
                  key={`${skin.skinId || skin.name}-${idx}`}
                  className="group relative bg-[#1B1E25] border border-[#2D323D] hover:border-[#3E4554] rounded-[8px] overflow-hidden flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5"
                >
                  <div className="p-3 flex flex-col gap-2">
                    <div className="flex justify-between items-center gap-1">
                      <Badge rarity={skin.rarity} />
                      <span className="text-[10px] font-mono text-[#8C93A1] opacity-0 group-hover:opacity-100 transition-opacity tabular-nums">
                        {group.chancePerSkin < 0.01 ? '<0.01%' : `${group.chancePerSkin.toFixed(2)}%`}
                      </span>
                    </div>

                    <div className="h-24 bg-[#13151A] rounded-[4px] flex items-center justify-center my-1 p-2 overflow-hidden">
                      {skin.image ? (
                        <img
                          src={skin.image}
                          alt={skin.name}
                          loading="lazy"
                          className="h-20 w-auto object-contain transition-transform duration-200 group-hover:scale-110"
                        />
                      ) : (
                        <span className="text-[11px] text-[#8C93A1] font-mono">{skin.weapon}</span>
                      )}
                    </div>

                    <p
                      className="text-xs font-medium text-[#E8EAEE] leading-tight line-clamp-1"
                      title={skin.name}
                    >
                      {skin.name}
                    </p>
                  </div>
                  <RarityStrip rarities={skin.rarity} height={3} />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

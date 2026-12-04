import React from 'react';
import { Compass, Shield, Skull } from 'lucide-react';
import type { HudSnapshot } from '../game/types';

interface MinimapProps {
  hud: HudSnapshot;
  onToggleCombatMode: () => void;
  onOpenWorldMap: () => void;
}

export const Minimap: React.FC<MinimapProps> = ({
  hud,
  onToggleCombatMode,
  onOpenWorldMap,
}) => {
  const isPk = hud.combatMode === 'pk';
  const isIceZone = hud.zoneId === 'huyen_bang_coc';

  return (
    <div className="pointer-events-auto flex flex-col items-end gap-1 select-none">
      {/* Compact Square Top-Right Minimap */}
      <div
        data-testid="minimap"
        className={`relative w-[104px] h-[74px] sm:w-[122px] sm:h-[86px] rounded-md overflow-hidden border border-amber-400/55 ${
          isIceZone ? 'bg-[#2a4d6c]/92' : 'bg-[#1e4632]/92'
        }`}
      >
        {/* Static World Region Landmarks per Zone */}
        {isIceZone ? (
          <>
            {/* West Cloud-Sea & Tuyết Cảng Pier */}
            <div className="absolute inset-y-0 left-0 w-[14%] bg-sky-200/45 border-r border-sky-200/50" />
            <div
              className="absolute bg-slate-300/80"
              style={{ left: '10%', top: '50%', width: '16%', height: '8%' }}
            />
            {/* North Hàn Băng Tế Đàn */}
            <div
              className="absolute rounded-full bg-[#15304d] border border-sky-300/65"
              style={{ left: '38%', top: '8%', width: '32%', height: '28%' }}
            />
            {/* Frozen Stream in East */}
            <div
              className="absolute top-2 bottom-2 w-[3px] bg-cyan-200/80"
              style={{ left: '68%' }}
            />
            {/* Snow Paths */}
            <div
              className="absolute bg-slate-100/55"
              style={{ left: '24%', top: '52%', width: '62%', height: '4%' }}
            />
            <div
              className="absolute bg-slate-100/55"
              style={{ left: '52%', top: '28%', width: '4%', height: '26%' }}
            />
          </>
        ) : (
          <>
            {/* West Cloud-Sea & Bến Linh Chu Pier */}
            <div className="absolute inset-y-0 left-0 w-[12%] bg-sky-400/55 border-r border-sky-200/45" />
            <div
              className="absolute bg-[#b4a792]/85"
              style={{ left: '8%', top: '54%', width: '28%', height: '5%' }}
            />
            {/* North Cổ Kiếm Đàn (Dark Altar) */}
            <div
              className="absolute rounded-full bg-[#2a1d35] border border-rose-500/45"
              style={{ left: '32%', top: '7%', width: '28%', height: '26%' }}
            />
            {/* Central Thanh Vân Trấn (Safe Plaza) */}
            <div
              className="absolute rounded-md bg-[#64748b]/85 border border-amber-300/55"
              style={{ left: '34%', top: '44%', width: '24%', height: '24%' }}
            />
            {/* East Bamboo Stream */}
            <div
              className="absolute top-2 bottom-2 w-[3px] bg-sky-400/75"
              style={{ left: '75%' }}
            />
            {/* Stone Roads */}
            <div
              className="absolute bg-[#a39987]/70"
              style={{ left: '44%', top: '28%', width: '3.5%', height: '20%' }}
            />
            <div
              className="absolute bg-[#a39987]/70"
              style={{ left: '56%', top: '55%', width: '32%', height: '4%' }}
            />
          </>
        )}

        {/* Live Entity Dots */}
        {hud.minimapDots.map((dot, idx) => {
          const leftPct = Math.max(3, Math.min(97, (dot.x / hud.worldWidth) * 100));
          const topPct = Math.max(3, Math.min(97, (dot.y / hud.worldHeight) * 100));
          if (dot.kind === 'player') {
            return (
              <span
                key={`p_${idx}`}
                className="absolute -translate-x-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-white border border-teal-400 z-20"
                style={{ left: `${leftPct}%`, top: `${topPct}%` }}
              />
            );
          }
          if (dot.kind === 'dock') {
            return (
              <span
                key={`d_${idx}`}
                className="absolute -translate-x-1/2 -translate-y-1/2 w-2.5 h-2.5 rotate-45 bg-cyan-300 border border-amber-200 z-10"
                style={{ left: `${leftPct}%`, top: `${topPct}%` }}
              />
            );
          }
          if (dot.kind === 'boss') {
            return (
              <span
                key={`b_${idx}`}
                className="absolute -translate-x-1/2 -translate-y-1/2 w-2.5 h-2.5 rotate-45 bg-rose-500 border border-amber-200 z-10"
                style={{ left: `${leftPct}%`, top: `${topPct}%` }}
              />
            );
          }
          if (dot.kind === 'remote') {
            return (
              <span
                key={`r_${idx}`}
                className="absolute -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-sky-400 z-10"
                style={{ left: `${leftPct}%`, top: `${topPct}%` }}
              />
            );
          }
          if (dot.kind === 'npc') {
            return (
              <span
                key={`n_${idx}`}
                className="absolute -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-sm bg-amber-300"
                style={{ left: `${leftPct}%`, top: `${topPct}%` }}
              />
            );
          }
          return (
            <span
              key={`e_${idx}`}
              className="absolute -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-rose-500/90"
              style={{ left: `${leftPct}%`, top: `${topPct}%` }}
            />
          );
        })}

        {/* Region micro-label inside minimap */}
        <div className="absolute inset-x-0 bottom-0 px-1 py-[1px] bg-[#040914]/84 text-[8px] font-bold text-teal-200 truncate text-center">
          {hud.regionName.split('·')[0].trim()}
        </div>
      </div>

      {/* World Map Button (Open Bản Đồ Thế Giới anytime) */}
      <button
        type="button"
        data-testid="btn-open-world-map"
        onClick={onOpenWorldMap}
        className="touch-btn flex items-center justify-center gap-1 w-[104px] sm:w-[122px] min-h-[26px] px-2 py-0.5 rounded-md border bg-[#1b160d]/92 border-amber-400/75 text-amber-200 text-[10px] font-bold hover:bg-[#2a2113]"
      >
        <Compass className="w-3 h-3 text-amber-300 shrink-0" />
        <span>Bản Đồ Thế Giới</span>
      </button>

      {/* Hòa Bình / Đồ Sát (PvP) Toggle */}
      <button
        type="button"
        data-testid="btn-pvp-toggle"
        onClick={onToggleCombatMode}
        className={`touch-btn flex items-center justify-center gap-1 w-[104px] sm:w-[122px] min-h-[26px] px-2 py-0.5 rounded-md border text-[10px] font-bold ${
          isPk
            ? 'bg-rose-950/90 border-rose-400 text-rose-200'
            : 'bg-[#081524]/88 border-teal-400/55 text-teal-200'
        }`}
      >
        {isPk ? <Skull className="w-3 h-3 shrink-0" /> : <Shield className="w-3 h-3 shrink-0" />}
        <span>{isPk ? 'Đồ Sát (PvP)' : 'Hòa Bình'}</span>
      </button>
    </div>
  );
};

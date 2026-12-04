import React from 'react';
import { Shield, Skull } from 'lucide-react';
import type { HudSnapshot } from '../game/types';

interface MinimapProps {
  hud: HudSnapshot;
  onToggleCombatMode: () => void;
}

export const Minimap: React.FC<MinimapProps> = ({ hud, onToggleCombatMode }) => {
  const isPk = hud.combatMode === 'pk';

  return (
    <div className="pointer-events-auto flex flex-col items-end gap-1 select-none">
      {/* Compact Square Top-Right Minimap */}
      <div
        data-testid="minimap"
        className="relative w-[96px] h-[72px] sm:w-[116px] sm:h-[86px] rounded-md overflow-hidden bg-[#1e4632]/92 border border-amber-400/55"
      >
        {/* Static World Region Landmarks on Minimap */}
        {/* North Cổ Kiếm Đàn (Dark Altar) */}
        <div
          className="absolute rounded-full bg-[#2a1d35] border border-rose-500/45"
          style={{ left: '31%', top: '8%', width: '32%', height: '28%' }}
        />
        {/* Central Thanh Vân Trấn (Safe Plaza) */}
        <div
          className="absolute rounded-full bg-[#64748b]/85 border border-teal-300/50"
          style={{ left: '32%', top: '44%', width: '28%', height: '28%' }}
        />
        {/* East Bamboo Stream */}
        <div
          className="absolute top-2 bottom-2 w-[3px] bg-sky-400/75"
          style={{ left: '75%' }}
        />
        {/* Stone Roads */}
        <div className="absolute bg-[#a39987]/65" style={{ left: '44.5%', top: '30%', width: '4%', height: '20%' }} />
        <div className="absolute bg-[#a39987]/65" style={{ left: '54%', top: '57%', width: '32%', height: '4%' }} />

        {/* Live Entity Dots: Player (white), Remote Online Players (cyan-blue), Monsters (red), Boss (gold-red), NPCs (emerald) */}
        {hud.minimapDots.map((dot, idx) => {
          const leftPct = Math.max(2, Math.min(98, (dot.x / hud.worldWidth) * 100));
          const topPct = Math.max(2, Math.min(98, (dot.y / hud.worldHeight) * 100));
          if (dot.kind === 'player') {
            return (
              <span
                key={`p_${idx}`}
                className="absolute -translate-x-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-white border border-teal-400 z-20"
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
        <div className="absolute inset-x-0 bottom-0 px-1 py-[1px] bg-[#040914]/82 text-[8px] font-bold text-teal-200 truncate text-center">
          {hud.regionName.split('·')[0].trim()}
        </div>
      </div>

      {/* Hòa Bình / Đồ Sát (PvP) Toggle */}
      <button
        type="button"
        data-testid="btn-pvp-toggle"
        onClick={onToggleCombatMode}
        className={`touch-btn flex items-center justify-center gap-1 w-[96px] sm:w-[116px] min-h-[28px] px-2 py-0.5 rounded-md border text-[10px] font-bold ${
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

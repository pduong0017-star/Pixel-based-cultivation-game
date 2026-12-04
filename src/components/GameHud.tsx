import React from 'react';
import {
  Droplets,
  Gem,
  Heart,
  Maximize2,
  Minimize2,
  Pause,
  RotateCw,
  Store,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { HudSnapshot } from '../game/types';
import { Minimap } from './Minimap';
import { WorldChat } from './WorldChat';

interface GameHudProps {
  hud: HudSnapshot;
  forceLandscape: boolean;
  isFullscreen: boolean;
  onToggleCombatMode: () => void;
  onSendChat: (text: string) => void;
  onUsePill: (kind: 'hp' | 'mp') => void;
  onOpenShop: () => void;
  onOpenWorldMap: () => void;
  onToggleLandscape: () => void;
  onToggleFullscreen: () => void;
  onToggleMute: () => void;
  onPause: () => void;
}

export const GameHud: React.FC<GameHudProps> = ({
  hud,
  forceLandscape,
  isFullscreen,
  onToggleCombatMode,
  onSendChat,
  onUsePill,
  onOpenShop,
  onOpenWorldMap,
  onToggleLandscape,
  onToggleFullscreen,
  onToggleMute,
  onPause,
}) => {
  const hpPct = Math.max(0, Math.min(100, (hud.hp / Math.max(1, hud.maxHp)) * 100));
  const mpPct = Math.max(0, Math.min(100, (hud.mp / Math.max(1, hud.maxMp)) * 100));
  const tuViPct =
    hud.tuViRequired > 0
      ? Math.max(0, Math.min(100, (hud.tuVi / hud.tuViRequired) * 100))
      : 100;

  const bannerCls =
    hud.bannerTone === 'gold'
      ? 'border-amber-300 text-amber-200'
      : hud.bannerTone === 'crimson'
        ? 'border-rose-400 text-rose-200'
        : hud.bannerTone === 'violet'
          ? 'border-violet-400 text-violet-200'
          : 'border-teal-300 text-teal-200';

  return (
    <div
      data-testid="game-hud"
      className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between p-2 sm:p-3 select-none"
      style={{
        paddingLeft: 'max(0.5rem, env(safe-area-inset-left))',
        paddingRight: 'max(0.5rem, env(safe-area-inset-right))',
      }}
    >
      {/* TOP BAR: Left (Vitals + Chat) | Center (Boss HP / Banner) | Right (Minimap + PvP + Controls) */}
      <div className="flex items-start justify-between gap-2 w-full">
        {/* TOP-LEFT: Compact Cultivator Vitals + Collapsible World Chat */}
        <div className="flex flex-col gap-1.5">
          <div className="pointer-events-auto w-[198px] sm:w-[244px] p-1.5 sm:p-2 rounded-md bg-[#060c18]/84 border border-amber-400/40">
            <div className="flex items-center justify-between gap-1 text-[10px] sm:text-xs mb-1">
              <div className="flex items-center gap-1 min-w-0">
                <span
                  data-testid="hud-realm"
                  className="font-display font-bold text-amber-200 truncate"
                >
                  {hud.realmName}
                </span>
                <span
                  data-testid="hud-sect"
                  className={`px-1 py-[0.5px] rounded text-[8px] font-bold shrink-0 ${
                    hud.sectId === 'thunder'
                      ? 'bg-violet-950/90 text-violet-200 border border-violet-400/45'
                      : hud.sectId === 'blade'
                        ? 'bg-rose-950/90 text-rose-200 border border-rose-400/45'
                        : 'bg-teal-950/90 text-teal-200 border border-teal-400/45'
                  }`}
                >
                  {hud.sectShortName}
                </span>
              </div>
              <span
                data-testid="hud-stones"
                className="flex items-center gap-0.5 font-mono font-bold text-amber-300 tabular-nums shrink-0"
              >
                <Gem className="w-3 h-3" />
                {hud.spiritStones}
              </span>
            </div>

            {/* HP + Qi Shield Overlay */}
            <div className="relative h-2.5 rounded-sm bg-[#1b0b12] border border-rose-500/40 overflow-hidden mb-1">
              <div
                className="absolute inset-y-0 left-0 bg-gradient-to-r from-rose-600 to-rose-400"
                style={{ width: `${hpPct}%` }}
              />
              {hud.shieldHp > 0 && (
                <div
                  className="absolute inset-y-0 left-0 bg-amber-400/65 border-r border-amber-200"
                  style={{
                    width: `${Math.min(100, (hud.shieldHp / Math.max(1, hud.maxHp)) * 100)}%`,
                  }}
                />
              )}
              <span className="absolute inset-0 flex items-center justify-center font-mono text-[8px] font-bold text-white leading-none tabular-nums">
                HP {hud.hp}/{hud.maxHp}
                {hud.shieldHp > 0 ? ` (+${hud.shieldHp})` : ''}
              </span>
            </div>

            {/* MP */}
            <div className="relative h-2 rounded-sm bg-[#09162b] border border-sky-400/35 overflow-hidden mb-1">
              <div
                className="absolute inset-y-0 left-0 bg-gradient-to-r from-sky-600 to-cyan-300"
                style={{ width: `${mpPct}%` }}
              />
            </div>

            {/* Tu Vi + Quick Pills */}
            <div className="flex items-center justify-between gap-1">
              <div className="flex items-center gap-1 flex-1 min-w-0">
                <div className="relative flex-1 h-1.5 rounded-sm bg-[#120d26] border border-violet-400/35 overflow-hidden">
                  <div
                    className={`absolute inset-y-0 left-0 ${
                      hud.canBreakthrough ? 'bg-amber-300' : 'bg-teal-400'
                    }`}
                    style={{ width: `${tuViPct}%` }}
                  />
                </div>
                <span
                  data-testid="hud-tuvi"
                  className="font-mono text-[8px] font-bold text-teal-200 tabular-nums shrink-0"
                >
                  {hud.tuViRequired > 0 ? `${hud.tuVi}/${hud.tuViRequired}` : 'Đỉnh'}
                </span>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  data-testid="btn-hp-pill"
                  onClick={() => onUsePill('hp')}
                  disabled={hud.hpPills <= 0}
                  className="touch-btn flex items-center gap-0.5 px-1.5 py-[1px] rounded bg-emerald-950/90 border border-emerald-400/50 text-[9px] font-bold text-emerald-200 disabled:opacity-40"
                >
                  <Heart className="w-2.5 h-2.5 text-emerald-400" />
                  {hud.hpPills}
                </button>
                <button
                  type="button"
                  data-testid="btn-mp-pill"
                  onClick={() => onUsePill('mp')}
                  disabled={hud.mpPills <= 0}
                  className="touch-btn flex items-center gap-0.5 px-1.5 py-[1px] rounded bg-sky-950/90 border border-sky-400/50 text-[9px] font-bold text-sky-200 disabled:opacity-40"
                >
                  <Droplets className="w-2.5 h-2.5 text-sky-300" />
                  {hud.mpPills}
                </button>
              </div>
            </div>
          </div>

          {/* Collapsible World Chat */}
          <WorldChat
            messages={hud.chatMessages}
            onlineCount={hud.onlineCount}
            onSend={onSendChat}
          />
        </div>

        {/* TOP-CENTER: World Boss Bar when engaged + Target Lock Chip */}
        <div className="flex flex-col items-center gap-1 flex-1 max-w-[300px] px-1">
          {hud.boss.engaged ? (
            <div
              data-testid="world-boss-hud"
              className="w-full px-2.5 py-1.5 rounded-md bg-[#1a070e]/92 border border-rose-400/75"
            >
              <div className="flex items-center justify-between text-[10px] sm:text-xs mb-0.5">
                <span className="font-display font-bold text-rose-200 truncate">
                  {hud.boss.name}
                </span>
                <span className="font-mono text-[9px] text-amber-200 tabular-nums shrink-0">
                  {hud.boss.hp}/{hud.boss.maxHp}
                </span>
              </div>
              <div className="relative h-2 rounded-sm bg-[#2b0b16] border border-rose-500/50 overflow-hidden">
                <div
                  className="absolute inset-y-0 left-0 bg-gradient-to-r from-red-600 to-amber-400"
                  style={{ width: `${(hud.boss.hp / Math.max(1, hud.boss.maxHp)) * 100}%` }}
                />
              </div>
            </div>
          ) : (
            <div className="px-2.5 py-1 rounded-md bg-[#060c18]/80 border border-slate-700/70 text-[10px] text-center">
              <span className="font-semibold text-amber-200">
                {hud.boss.alive
                  ? `${hud.zoneName} · Boss ${hud.boss.name.split('·')[0].trim()} (Bắc)`
                  : `${hud.zoneName} · Boss hồi sinh sau ${hud.boss.respawnIn}s`}
              </span>
            </div>
          )}

          {hud.targetName && (
            <div className="px-2 py-[1px] rounded bg-[#180d14]/84 border border-amber-400/45 text-[9px] text-amber-200 font-semibold">
              Khóa mục tiêu: {hud.targetName}
            </div>
          )}
        </div>

        {/* TOP-RIGHT: Compact Utility Cluster (Shop, Landscape, Fullscreen, Mute, Pause) + Minimap */}
        <div className="flex items-start gap-1.5">
          <div className="pointer-events-auto grid grid-cols-2 gap-1">
            <button
              type="button"
              data-testid="btn-quick-shop"
              aria-label="Thương Hội & Luyện Kiếm"
              onClick={onOpenShop}
              className="touch-btn flex items-center justify-center w-8 h-8 rounded-md bg-[#161a2e]/88 border border-amber-400/55 text-amber-200"
            >
              <Store className="w-4 h-4" />
            </button>
            <button
              type="button"
              data-testid="btn-hud-landscape"
              aria-label={forceLandscape ? 'Tắt xoay màn hình ngang' : 'Bật xoay màn hình ngang'}
              aria-pressed={forceLandscape}
              onClick={onToggleLandscape}
              className={`touch-btn flex items-center justify-center w-8 h-8 rounded-md border ${
                forceLandscape
                  ? 'bg-emerald-950/90 border-emerald-400/75 text-emerald-200'
                  : 'bg-[#081020]/86 border-slate-700 text-slate-300'
              }`}
            >
              <RotateCw className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              data-testid="btn-hud-fullscreen"
              aria-label={isFullscreen ? 'Thoát toàn màn hình' : 'Toàn màn hình ngang'}
              onClick={onToggleFullscreen}
              className="touch-btn flex items-center justify-center w-8 h-8 rounded-md bg-[#081020]/86 border border-teal-400/50 text-teal-200"
            >
              {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              data-testid="btn-mute"
              aria-label={hud.muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
              onClick={onToggleMute}
              className="touch-btn flex items-center justify-center w-8 h-8 rounded-md bg-[#081020]/86 border border-slate-700 text-slate-200"
            >
              {hud.muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              data-testid="btn-pause"
              aria-label="Tạm dừng"
              onClick={onPause}
              className="touch-btn col-span-2 flex items-center justify-center h-7 rounded-md bg-[#081020]/86 border border-slate-700 text-slate-200 gap-1 text-[10px] font-semibold"
            >
              <Pause className="w-3 h-3" />
              <span>Tạm Dừng</span>
            </button>
          </div>

          <Minimap
            hud={hud}
            onToggleCombatMode={onToggleCombatMode}
            onOpenWorldMap={onOpenWorldMap}
          />
        </div>
      </div>

      {/* CENTER TRANSIENT BANNER */}
      {hud.bannerTitle && (
        <div className="pointer-events-none fixed inset-x-0 top-[13%] sm:top-[15%] flex justify-center px-4">
          <div className={`px-3.5 py-1 rounded-lg bg-[#060c18]/92 border text-center max-w-[300px] sm:max-w-[380px] ${bannerCls}`}>
            <div className="font-display text-xs sm:text-base font-extrabold tracking-wide">
              {hud.bannerTitle}
            </div>
            {hud.bannerSubtitle && (
              <div className="text-[9px] sm:text-xs text-slate-200/90 mt-0.5">
                {hud.bannerSubtitle}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

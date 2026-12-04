import React from 'react';
import { Gem, Home, Play, RotateCcw, Swords } from 'lucide-react';
import type { HudSnapshot } from '../game/types';

interface GameModalsProps {
  hud: HudSnapshot;
  onResume: () => void;
  onRevive: () => void;
  onRestartFresh: () => void;
  onReturnToTitle: () => void;
}

export const GameModals: React.FC<GameModalsProps> = ({
  hud,
  onResume,
  onRevive,
  onRestartFresh,
  onReturnToTitle,
}) => {
  if (hud.phase !== 'paused' && hud.phase !== 'gameover') return null;
  const isPaused = hud.phase === 'paused';

  return (
    <div
      role="dialog"
      aria-modal="true"
      data-testid={isPaused ? 'pause-modal' : 'gameover-modal'}
      className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#03060f]/82"
    >
      <div className="w-full max-w-[360px] rounded-xl bg-[#091224]/96 border border-amber-400/50 p-4 text-center">
        <h2
          className={`font-display text-xl font-extrabold ${
            isPaused ? 'text-amber-200' : 'text-rose-300'
          }`}
        >
          {isPaused ? 'Tạm Dừng Tu Luyện' : 'Đạo Tâm Trọng Thương'}
        </h2>
        <p className="mt-1 text-xs text-slate-300/85">
          {isPaused
            ? `${hud.regionName} · ${hud.realmName}`
            : 'Hồi sinh tại quảng trường Thanh Vân Trấn, giữ nguyên Tu Vi & Linh Thạch.'}
        </p>

        <div className="mt-3 grid grid-cols-3 gap-2 p-2 rounded-lg bg-[#060c18] border border-slate-800">
          <div>
            <div className="text-[10px] text-slate-400">Cảnh Giới</div>
            <div className="text-xs font-bold text-amber-200 truncate">{hud.realmName}</div>
          </div>
          <div>
            <div className="text-[10px] text-slate-400 flex items-center justify-center gap-0.5">
              <Gem className="w-3 h-3 text-amber-300" />
              Linh Thạch
            </div>
            <div className="font-mono text-xs font-bold text-amber-300">{hud.spiritStones}</div>
          </div>
          <div>
            <div className="text-[10px] text-slate-400 flex items-center justify-center gap-0.5">
              <Swords className="w-3 h-3 text-teal-300" />
              Yêu Thú
            </div>
            <div className="font-mono text-xs font-bold text-teal-200">{hud.monstersSlain}</div>
          </div>
        </div>

        <div className="mt-3.5 flex flex-col gap-2">
          {isPaused ? (
            <button
              type="button"
              data-testid="btn-resume"
              onClick={onResume}
              className="touch-btn w-full min-h-[42px] rounded-lg bg-teal-500/24 border border-teal-300 text-teal-100 font-bold text-sm flex items-center justify-center gap-1.5"
            >
              <Play className="w-4 h-4" />
              Tiếp Tục Hành Tẩu
            </button>
          ) : (
            <button
              type="button"
              data-start="true"
              data-testid="btn-revive"
              onClick={onRevive}
              className="touch-btn w-full min-h-[44px] rounded-lg bg-teal-500/24 border-2 border-teal-300 text-teal-100 font-display font-bold text-sm flex items-center justify-center gap-1.5"
            >
              <RotateCcw className="w-4 h-4" />
              Hồi Sinh Tại Thanh Vân Trấn
            </button>
          )}

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onRestartFresh}
              className="touch-btn min-h-[38px] rounded-lg bg-[#0d172a] border border-slate-700 text-slate-200 font-semibold text-xs flex items-center justify-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Tu Luyện Mới
            </button>
            <button
              type="button"
              onClick={onReturnToTitle}
              className="touch-btn min-h-[38px] rounded-lg bg-[#0a101f] border border-slate-800 text-slate-400 font-semibold text-xs flex items-center justify-center gap-1"
            >
              <Home className="w-3.5 h-3.5" />
              Màn Hình Chính
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

import React from 'react';
import { Maximize2, Minimize2, RotateCw, Volume2, VolumeX } from 'lucide-react';
import type { HudSnapshot } from '../game/types';

interface TitleScreenProps {
  hud: HudSnapshot;
  forceLandscape: boolean;
  isFullscreen: boolean;
  onStart: (freshReset: boolean) => void;
  onToggleMute: () => void;
  onToggleLandscape: () => void;
  onToggleFullscreen: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  hud,
  forceLandscape,
  isFullscreen,
  onStart,
  onToggleMute,
  onToggleLandscape,
  onToggleFullscreen,
}) => {
  return (
    <div
      data-testid="title-screen"
      className="pointer-events-none fixed inset-0 z-20 flex flex-col items-center justify-between px-4 py-2.5 sm:py-5 select-none bg-gradient-to-b from-[#040914]/65 via-transparent to-[#040914]/78"
    >
      {/* Top-Right Landscape, Fullscreen & Mute Controls */}
      <div className="w-full flex items-center justify-end gap-1.5">
        <button
          type="button"
          data-testid="btn-toggle-landscape"
          onClick={onToggleLandscape}
          aria-pressed={forceLandscape}
          className={`touch-btn pointer-events-auto flex items-center gap-1.5 h-9 px-2.5 rounded-lg border text-[11px] font-bold ${
            forceLandscape
              ? 'bg-emerald-950/90 border-emerald-400/75 text-emerald-200'
              : 'bg-[#081020]/88 border-slate-600 text-slate-300'
          }`}
        >
          <RotateCw className="w-3.5 h-3.5" />
          <span>{forceLandscape ? 'Màn Hình Ngang: BẬT' : 'Màn Hình Ngang: TẮT'}</span>
        </button>
        <button
          type="button"
          data-testid="btn-fullscreen-landscape"
          onClick={onToggleFullscreen}
          aria-label={isFullscreen ? 'Thoát toàn màn hình' : 'Toàn màn hình ngang'}
          className="touch-btn pointer-events-auto flex items-center gap-1 h-9 px-2.5 rounded-lg bg-[#081020]/88 border border-teal-400/55 text-teal-200 text-[11px] font-bold"
        >
          {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          <span className="hidden xs:inline sm:inline">{isFullscreen ? 'Thu Nhỏ' : 'Toàn MH'}</span>
        </button>
        <button
          type="button"
          onClick={onToggleMute}
          aria-label={hud.muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
          className="touch-btn pointer-events-auto flex items-center justify-center w-9 h-9 rounded-lg bg-[#081020]/88 border border-amber-400/50 text-amber-200"
        >
          {hud.muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>
      </div>

      {/* Upper-Center Emblem leaving Thanh Vân Trấn live pixel world visible */}
      <div className="flex flex-col items-center text-center w-full max-w-[540px] -mt-4 sm:-mt-2">
        <span className="px-2.5 py-0.5 rounded bg-[#040914]/65 text-[9px] sm:text-xs font-bold uppercase tracking-[0.24em] text-teal-200">
          2D TOP-DOWN ACTION MMORPG · TU TIÊN
        </span>

        <svg
          viewBox="0 0 780 120"
          className="w-full max-w-[360px] sm:max-w-[500px] h-auto"
          role="img"
          aria-label="Kiếm Đạo Phá Thiên"
        >
          <defs>
            <linearGradient id="mmorpgGold" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fef9c3" />
              <stop offset="50%" stopColor="#facc15" />
              <stop offset="100%" stopColor="#b45309" />
            </linearGradient>
          </defs>
          <text
            x="390"
            y="82"
            textAnchor="middle"
            fontFamily="'Playfair Display', Georgia, serif"
            fontWeight="800"
            fontSize="54"
            letterSpacing="2"
            fill="#040812"
            stroke="#040812"
            strokeWidth="10"
            strokeLinejoin="round"
          >
            KIẾM ĐẠO PHÁ THIÊN
          </text>
          <text
            x="390"
            y="82"
            textAnchor="middle"
            fontFamily="'Playfair Display', Georgia, serif"
            fontWeight="800"
            fontSize="54"
            letterSpacing="2"
            fill="url(#mmorpgGold)"
          >
            KIẾM ĐẠO PHÁ THIÊN
          </text>
        </svg>
      </div>

      {/* Middle Breathing Room showing live Thanh Vân Trấn plaza, fountain, NPCs & online players */}
      <div className="flex-1 min-h-[56px]" aria-hidden="true" />

      {/* Bottom CTA Cluster */}
      <div className="pointer-events-auto flex flex-col items-center gap-2 w-full max-w-[380px]">
        {hud.hasSavedProgress ? (
          <div className="flex items-center gap-2.5 w-full">
            <button
              type="button"
              data-start="true"
              data-testid="btn-continue-game"
              onClick={() => onStart(false)}
              className="touch-btn flex-1 min-h-[46px] px-5 py-2.5 rounded-lg bg-[#10263b]/95 border-2 border-amber-300 text-amber-100 font-display text-base font-bold tracking-wide"
            >
              Tiếp Tục Tu Luyện
            </button>
            <button
              type="button"
              data-testid="btn-new-game"
              onClick={() => onStart(true)}
              className="touch-btn min-h-[46px] px-4 py-2.5 rounded-lg bg-[#081020]/92 border border-teal-400/60 text-teal-200 font-semibold text-xs sm:text-sm"
            >
              Tu Luyện Mới
            </button>
          </div>
        ) : (
          <button
            type="button"
            data-start="true"
            data-testid="btn-start-game"
            onClick={() => onStart(true)}
            className="touch-btn w-full max-w-[260px] min-h-[48px] px-6 py-2.5 rounded-lg bg-[#10263b]/95 border-2 border-amber-300 text-amber-100 font-display text-base sm:text-lg font-bold tracking-wide"
          >
            Vào Giang Hồ
          </button>
        )}

        <p className="text-[10px] sm:text-xs text-slate-100/90 text-center text-stroke-dark">
          Thanh Vân Trấn · Rừng Trúc Yêu Thú · Cổ Kiếm Đàn · {hud.onlineCount} tu sĩ trực tuyến
        </p>
      </div>
    </div>
  );
};

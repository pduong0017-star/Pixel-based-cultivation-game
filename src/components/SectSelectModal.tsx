import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Check, Flame, Sparkles, Swords, Zap } from 'lucide-react';
import {
  CharacterRenderer,
  createSecondaryMotionState,
  getAppearanceForSect,
  updateSecondaryMotion,
} from '../game/characterRenderer';
import { getTopDownSpriteBank } from '../game/pixelArt';
import { SECT_CONFIGS, SECT_LIST } from '../game/rules';
import type { SectId } from '../game/types';

export const SectPreviewCanvas: React.FC<{
  sectId: SectId;
  size?: number;
}> = ({ sectId, size = 84 }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const renderer = new CharacterRenderer();
    const sprites = getTopDownSpriteBank();
    const motion = createSecondaryMotionState(size / 2, size * 0.72);
    const appearance = getAppearanceForSect(sectId, 2);

    let rafId = 0;
    let lastTs = performance.now();
    let t = 0;

    const drawFrame = (ts: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
      lastTs = ts;
      t += dt;

      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, size, size);

      // Soft sect pedestal halo
      ctx.save();
      ctx.translate(size / 2, size * 0.74);
      ctx.scale(1, 0.45);
      const grad = ctx.createRadialGradient(0, 0, 2, 0, 0, size * 0.34);
      grad.addColorStop(
        0,
        sectId === 'thunder'
          ? 'rgba(192, 132, 252, 0.42)'
          : sectId === 'blade'
            ? 'rgba(239, 68, 68, 0.42)'
            : 'rgba(45, 212, 191, 0.42)'
      );
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.34, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      const cx = size / 2;
      const cy = size * 0.72;
      updateSecondaryMotion(motion, cx, cy, 0, 0, 'idle', Math.PI * 0.5, t, dt);

      ctx.save();
      const scale = size >= 80 ? 1.38 : 1.15;
      ctx.translate(cx, cy);
      ctx.scale(scale, scale);
      ctx.translate(-cx, -cy);
      renderer.drawCultivator(ctx, {
        x: cx,
        y: cy,
        facing: 'down',
        animState: 'idle',
        vx: 0,
        vy: 0,
        time: t,
        comboStep: 0,
        actionProgress: 0,
        aimAngle: Math.PI * 0.5,
        hitFlash: false,
        appearance,
        motion,
        flyingSwordSprite: sprites.flyingSword,
      });
      ctx.restore();

      rafId = requestAnimationFrame(drawFrame);
    };

    rafId = requestAnimationFrame(drawFrame);
    return () => cancelAnimationFrame(rafId);
  }, [sectId, size]);

  return (
    <canvas
      ref={canvasRef}
      width={size}
      height={size}
      className="pixel-canvas block mx-auto"
      style={{ width: size, height: size }}
    />
  );
};

interface SectSelectModalProps {
  initialSect?: SectId;
  onConfirm: (sectId: SectId) => void;
  onBack: () => void;
}

function SectIcon({ id }: { id: SectId }) {
  if (id === 'thunder') return <Zap className="w-3.5 h-3.5 text-violet-300" />;
  if (id === 'blade') return <Flame className="w-3.5 h-3.5 text-rose-400" />;
  return <Swords className="w-3.5 h-3.5 text-teal-300" />;
}

export const SectSelectModal: React.FC<SectSelectModalProps> = ({
  initialSect = 'sword',
  onConfirm,
  onBack,
}) => {
  const [selected, setSelected] = useState<SectId>(initialSect);

  return (
    <div
      role="dialog"
      aria-modal="true"
      data-testid="sect-select-modal"
      className="fixed inset-0 z-40 flex items-center justify-center p-2.5 sm:p-4 bg-[#030712]/88 select-none"
    >
      <div className="w-full max-w-[780px] max-h-[94dvh] flex flex-col rounded-xl bg-[#081122]/98 border border-amber-400/55 overflow-hidden">
        {/* Compact Header */}
        <div className="flex items-center justify-between gap-2 px-3.5 py-2 bg-[#0d1a31] border-b border-amber-400/25 shrink-0">
          <div className="min-w-0">
            <h2 className="font-display text-sm sm:text-lg font-extrabold text-amber-200 tracking-wide truncate">
              CHỌN MÔN PHÁI NHẬP ĐẠO
            </h2>
            <p className="text-[10px] sm:text-xs text-slate-300/85 truncate">
              Mỗi môn phái sở hữu ngoại hình, đòn đánh & tuyệt kỹ Lãnh Địa riêng · Có thể đổi miễn phí tại Chưởng Môn
            </p>
          </div>
          <button
            type="button"
            data-testid="btn-sect-back"
            onClick={onBack}
            className="touch-btn flex items-center gap-1 h-8 px-2.5 rounded-lg bg-[#14233d] border border-slate-600 text-slate-200 text-[11px] font-bold shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Quay lại</span>
          </button>
        </div>

        {/* 3-Sect Horizontal Landscape Grid */}
        <div className="flex-1 overflow-y-auto p-2.5 sm:p-3 grid grid-cols-3 gap-2 sm:gap-3">
          {SECT_LIST.map((sectId) => {
            const sect = SECT_CONFIGS[sectId];
            const isSelected = selected === sect.id;
            const borderTone =
              sect.id === 'thunder'
                ? isSelected
                  ? 'border-violet-400 bg-[#150f29] ring-2 ring-violet-400/45'
                  : 'border-slate-700/80 bg-[#0c1426]'
                : sect.id === 'blade'
                  ? isSelected
                    ? 'border-rose-400 bg-[#230e14] ring-2 ring-rose-400/45'
                    : 'border-slate-700/80 bg-[#0c1426]'
                  : isSelected
                    ? 'border-teal-300 bg-[#0b1f28] ring-2 ring-teal-300/45'
                    : 'border-slate-700/80 bg-[#0c1426]';

            const tagTone =
              sect.id === 'thunder'
                ? 'text-violet-200 bg-violet-950/80 border-violet-400/50'
                : sect.id === 'blade'
                  ? 'text-rose-200 bg-rose-950/80 border-rose-400/50'
                  : 'text-teal-200 bg-teal-950/80 border-teal-400/50';

            return (
              <button
                key={sect.id}
                type="button"
                data-testid={`sect-card-${sect.id}`}
                onClick={() => setSelected(sect.id)}
                className={`touch-btn relative flex flex-col items-stretch text-left rounded-lg border-2 p-2 sm:p-2.5 transition-transform ${borderTone}`}
              >
                {isSelected && (
                  <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-amber-400 text-[#091120] flex items-center justify-center">
                    <Check className="w-3 h-3 stroke-[3]" />
                  </span>
                )}

                <div className="flex items-center gap-1.5 mb-0.5 pr-5">
                  <SectIcon id={sect.id} />
                  <span className="font-display text-xs sm:text-sm font-extrabold text-amber-100 truncate">
                    {sect.name}
                  </span>
                </div>

                <div className="flex items-center gap-1 mb-1">
                  <span className={`px-1.5 py-[1px] rounded border text-[9px] font-bold ${tagTone}`}>
                    {sect.shortName}
                  </span>
                  <span className="text-[9px] text-slate-300/85 truncate">{sect.archetypeTag}</span>
                </div>

                {/* Live Animated HD-Pixel Preview */}
                <div className="my-0.5 rounded-md bg-[#050b16]/85 border border-slate-800/90 py-0.5">
                  <SectPreviewCanvas sectId={sect.id} size={76} />
                </div>

                <p className="text-[9px] sm:text-[10px] text-slate-200/90 leading-snug line-clamp-2 mt-1">
                  {sect.summary}
                </p>

                {/* Concise Skill Kit Preview */}
                <div className="mt-1.5 pt-1.5 border-t border-slate-700/60 space-y-0.5 text-[9px]">
                  <div className="flex items-center justify-between text-slate-300">
                    <span className="text-slate-400">Chiêu 1:</span>
                    <span className="font-semibold text-slate-100 truncate ml-1">{sect.skills.swords.name}</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-300">
                    <span className="text-slate-400">Trúc Cơ:</span>
                    <span className="font-semibold text-slate-100 truncate ml-1">{sect.skills.sword_rain.name}</span>
                  </div>
                  <div className="flex items-center justify-between text-amber-200">
                    <span className="text-amber-300/80 flex items-center gap-0.5">
                      <Sparkles className="w-2.5 h-2.5" />
                      Kim Đan:
                    </span>
                    <span className="font-bold truncate ml-1">{sect.skills.taiji_domain.name}</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Footer Confirm Bar */}
        <div className="flex items-center justify-between gap-2 px-3.5 py-2 bg-[#0b162a] border-t border-amber-400/25 shrink-0">
          <span className="text-[10px] sm:text-xs text-slate-300 truncate">
            Đang chọn:{' '}
            <strong className="text-amber-200">
              {SECT_CONFIGS[selected].name}
            </strong>
          </span>
          <button
            type="button"
            data-testid="btn-confirm-sect"
            onClick={() => onConfirm(selected)}
            className="touch-btn min-h-[38px] px-5 py-1.5 rounded-lg bg-[#16344c] border-2 border-amber-300 text-amber-100 font-display text-xs sm:text-sm font-extrabold tracking-wide shrink-0"
          >
            Chọn Môn Phái & Nhập Đạo
          </button>
        </div>
      </div>
    </div>
  );
};

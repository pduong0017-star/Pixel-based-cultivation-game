import React, { useState } from 'react';
import {
  CloudLightning,
  Flame,
  Lock,
  MessageSquare,
  Ship,
  Sparkles,
  Sword,
  Swords,
  Wind,
  Zap,
} from 'lucide-react';
import type { HudSnapshot, SkillId, SkillSlotSnapshot } from '../game/types';

interface ActionButtonsProps {
  hud: HudSnapshot;
  onAttack: () => void;
  onDash: () => void;
  onSkill: (id: SkillId) => void;
  onMeditate: () => void;
  onBreakthrough: () => void;
  onInteractNpc: () => void;
  onOpenWorldMap: () => void;
}

function RadialSweep({ ratio, stroke, size }: { ratio: number; stroke: string; size: number }) {
  const c = Math.max(0, Math.min(1, ratio));
  if (c <= 0.01) return null;
  const r = size / 2 - 2.5;
  const circ = 2 * Math.PI * r;
  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className="pointer-events-none absolute inset-0 -rotate-90"
      aria-hidden="true"
    >
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="rgba(5, 8, 16, 0.52)"
        stroke="rgba(255,255,255,0.12)"
        strokeWidth="2.5"
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke={stroke}
        strokeWidth="3"
        strokeDasharray={circ}
        strokeDashoffset={circ * (1 - c)}
        strokeLinecap="round"
      />
    </svg>
  );
}

function SkillGlyph({ id }: { id: SkillId }) {
  switch (id) {
    case 'swords':
      return <Swords className="w-4 h-4" />;
    case 'sword_rain':
      return <Flame className="w-4 h-4" />;
    case 'thunder_chain':
      return <CloudLightning className="w-4 h-4" />;
    case 'taiji_domain':
      return <Sparkles className="w-4 h-4" />;
  }
}

export const ActionButtons: React.FC<ActionButtonsProps> = ({
  hud,
  onAttack,
  onDash,
  onSkill,
  onMeditate,
  onBreakthrough,
  onInteractNpc,
  onOpenWorldMap,
}) => {
  const [pressed, setPressed] = useState<string | null>(null);

  const s1 = hud.skills.find((s) => s.id === 'swords');
  const s2 = hud.skills.find((s) => s.id === 'sword_rain');
  const s3 = hud.skills.find((s) => s.id === 'thunder_chain');
  const ult = hud.skills.find((s) => s.id === 'taiji_domain');

  const dashRatio = hud.dashMaxCooldown > 0 ? hud.dashCooldown / hud.dashMaxCooldown : 0;
  const ultPct = Math.min(100, hud.daoIntent);
  const ultReady = Boolean(ult?.unlocked && ultPct >= 100);

  const renderSkill = (skill: SkillSlotSnapshot | undefined, ringColor: string, borderCls: string, textCls: string) => {
    if (!skill) return null;
    const onCd = skill.cooldown > 0.05;
    const locked = !skill.unlocked;
    const enoughMp = hud.mp >= skill.mpCost;
    const cdRatio = skill.maxCooldown > 0 ? skill.cooldown / skill.maxCooldown : 0;

    return (
      <button
        type="button"
        data-testid={`skill-${skill.id}`}
        aria-label={skill.name}
        onPointerDown={(e) => {
          e.preventDefault();
          setPressed(skill.id);
          onSkill(skill.id);
        }}
        onPointerUp={() => setPressed(null)}
        onPointerCancel={() => setPressed(null)}
        className={`touch-btn pointer-events-auto relative flex flex-col items-center justify-center rounded-full w-[48px] h-[48px] sm:w-[54px] sm:h-[54px] border ${
          pressed === skill.id ? 'scale-92' : 'scale-100'
        } ${
          locked
            ? 'bg-[#080d18]/72 border-slate-700/70 text-slate-400'
            : !onCd && enoughMp
              ? `bg-[#091424]/78 ${borderCls} ${textCls}`
              : 'bg-[#080d18]/78 border-slate-700/80 text-slate-400'
        }`}
      >
        <RadialSweep ratio={cdRatio} stroke={ringColor} size={48} />
        <div className="relative z-10 flex flex-col items-center leading-none">
          {locked ? (
            <>
              <Lock className="w-3 h-3 mb-0.5 text-slate-400" />
              <span className="text-[7px] font-bold">{skill.unlockRealm}</span>
            </>
          ) : onCd ? (
            <span className="font-mono text-xs font-bold text-amber-200 tabular-nums">
              {skill.cooldown.toFixed(1)}
            </span>
          ) : (
            <>
              <SkillGlyph id={skill.id} />
              <span className="mt-0.5 text-[8px] font-bold tracking-tight whitespace-nowrap">
                {skill.shortName}
              </span>
            </>
          )}
        </div>
      </button>
    );
  };

  return (
    <div className="pointer-events-none flex flex-col items-end gap-1.5 select-none">
      {/* Contextual Prompts right above skill cluster: Breakthrough & NPC Interact */}
      <div className="flex items-center gap-1.5 mb-0.5">
        {hud.canBreakthrough && !hud.isTribulation && (
          <button
            type="button"
            data-testid="btn-breakthrough"
            onClick={onBreakthrough}
            className="touch-btn pointer-events-auto flex items-center gap-1.5 min-h-[38px] px-3 py-1 rounded-lg bg-[#2a1b05]/92 border-2 border-amber-300 text-amber-100 font-display text-xs font-bold ring-2 ring-amber-400/45"
          >
            <Zap className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            <span>Đột Phá · {hud.nextRealmName}</span>
          </button>
        )}

        {(hud.nearDock || hud.nearbyNpc?.role === 'boatman') && (
          <button
            type="button"
            data-testid="btn-board-linh-chu"
            onClick={onOpenWorldMap}
            className="touch-btn pointer-events-auto flex items-center gap-1.5 min-h-[38px] px-3 py-1 rounded-lg bg-[#082436]/94 border-2 border-cyan-300 text-cyan-100 font-display text-xs font-bold ring-2 ring-cyan-400/35"
          >
            <Ship className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            <span>Lên Linh Chu</span>
          </button>
        )}

        {hud.nearbyNpc && hud.nearbyNpc.role !== 'boatman' && (
          <button
            type="button"
            data-testid="btn-interact-npc"
            onClick={onInteractNpc}
            className={`touch-btn pointer-events-auto flex items-center gap-1.5 min-h-[38px] px-3 py-1 rounded-lg border-2 text-xs font-bold ${
              hud.nearbyNpc.role === 'sect_master'
                ? 'bg-[#221706]/94 border-amber-300 text-amber-100'
                : 'bg-[#08222a]/92 border-teal-300 text-teal-100'
            }`}
          >
            <MessageSquare
              className={`w-3.5 h-3.5 shrink-0 ${
                hud.nearbyNpc.role === 'sect_master' ? 'text-amber-300' : 'text-teal-300'
              }`}
            />
            <span>
              {hud.nearbyNpc.role === 'sect_master'
                ? `Đổi Môn Phái · ${hud.nearbyNpc.name}`
                : `Nói chuyện · ${hud.nearbyNpc.name}`}
            </span>
          </button>
        )}
      </div>

      {/* Upper Arc Row: Compact Tọa Thiền + Ultimate (Thái Cực Trận) + Skill 2 (Vạn Kiếm) */}
      <div className="flex items-center gap-2 pr-1">
        <button
          type="button"
          data-testid="btn-meditate"
          aria-label="Tọa Thiền"
          aria-pressed={hud.isMeditating}
          onPointerDown={(e) => {
            e.preventDefault();
            setPressed('meditate');
            onMeditate();
          }}
          onPointerUp={() => setPressed(null)}
          onPointerCancel={() => setPressed(null)}
          className={`touch-btn pointer-events-auto flex flex-col items-center justify-center rounded-full w-[42px] h-[42px] sm:w-[46px] sm:h-[46px] border ${
            pressed === 'meditate' ? 'scale-92' : 'scale-100'
          } ${
            hud.isMeditating
              ? 'bg-teal-500/32 border-teal-300 text-teal-100 ring-2 ring-teal-300/50'
              : 'bg-[#081322]/76 border-teal-400/50 text-teal-200'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span className="text-[7px] font-bold leading-none mt-0.5">
            {hud.isMeditating ? 'Đang Thiền' : 'Tọa Thiền'}
          </span>
        </button>

        {ult && (
          <button
            type="button"
            data-testid="skill-taiji_domain"
            aria-label={ult.name}
            onPointerDown={(e) => {
              e.preventDefault();
              setPressed('ult');
              onSkill('taiji_domain');
            }}
            onPointerUp={() => setPressed(null)}
            onPointerCancel={() => setPressed(null)}
            className={`touch-btn pointer-events-auto relative flex flex-col items-center justify-center rounded-full w-[52px] h-[52px] sm:w-[58px] sm:h-[58px] border-2 ${
              pressed === 'ult' ? 'scale-92' : 'scale-100'
            } ${
              !ult.unlocked
                ? 'bg-[#080d18]/72 border-slate-700/70 text-slate-400'
                : ultReady
                  ? 'bg-[#2a1c06]/90 border-amber-300 text-amber-100 ring-2 ring-amber-400/50'
                  : 'bg-[#0a1220]/78 border-amber-500/45 text-amber-300/80'
            }`}
          >
            {ult.unlocked && !ultReady && (
              <RadialSweep ratio={1 - ultPct / 100} stroke="#f59e0b" size={52} />
            )}
            <div className="relative z-10 flex flex-col items-center leading-none">
              {!ult.unlocked ? (
                <>
                  <Lock className="w-3 h-3 mb-0.5" />
                  <span className="text-[7px] font-bold">{ult.unlockRealm}</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  <span className="text-[8px] font-bold mt-0.5">{ult.shortName}</span>
                  <span className="font-mono text-[7px] text-amber-200 tabular-nums">
                    {hud.domainActive ? `${hud.domainTimer.toFixed(1)}s` : `${ultPct}%`}
                  </span>
                </>
              )}
            </div>
          </button>
        )}

        {renderSkill(s2, '#38bdf8', 'border-sky-400/70', 'text-sky-200')}
      </div>

      {/* Bottom Arc Row: Dash (Thuấn Bộ) + Skill 3 (Lôi Độn) + Skill 1 (Ngự Kiếm) + Large Attack */}
      <div className="flex items-end gap-2">
        <div className="flex items-center gap-1.5 pb-1">
          <button
            type="button"
            data-testid="btn-dash"
            aria-label="Thuấn Bộ"
            onPointerDown={(e) => {
              e.preventDefault();
              setPressed('dash');
              onDash();
            }}
            onPointerUp={() => setPressed(null)}
            onPointerCancel={() => setPressed(null)}
            className={`touch-btn pointer-events-auto relative flex flex-col items-center justify-center rounded-full w-[44px] h-[44px] sm:w-[48px] sm:h-[48px] border bg-[#091424]/78 ${
              pressed === 'dash' ? 'scale-92' : 'scale-100'
            } ${dashRatio > 0.05 ? 'border-slate-600 text-slate-400' : 'border-amber-400/65 text-amber-200'}`}
          >
            <RadialSweep ratio={dashRatio} stroke="#facc15" size={44} />
            <div className="relative z-10 flex flex-col items-center leading-none">
              {hud.dashCooldown > 0.08 ? (
                <span className="font-mono text-[10px] font-bold text-amber-200">
                  {hud.dashCooldown.toFixed(1)}
                </span>
              ) : (
                <>
                  <Wind className="w-3.5 h-3.5" />
                  <span className="text-[7px] font-bold mt-0.5">Thuấn Bộ</span>
                </>
              )}
            </div>
          </button>

          {renderSkill(s3, '#c084fc', 'border-violet-400/70', 'text-violet-200')}
          {renderSkill(s1, '#2dd4bf', 'border-teal-400/70', 'text-teal-200')}
        </div>

        {/* Large Semi-Transparent Primary Attack Button */}
        <button
          type="button"
          data-testid="btn-attack"
          aria-label="Đánh thường"
          onPointerDown={(e) => {
            e.preventDefault();
            setPressed('atk');
            onAttack();
          }}
          onPointerUp={() => setPressed(null)}
          onPointerCancel={() => setPressed(null)}
          className={`touch-btn pointer-events-auto relative flex flex-col items-center justify-center rounded-full w-[68px] h-[68px] sm:w-[76px] sm:h-[76px] border-2 ring-2 ${
            hud.sectId === 'thunder'
              ? 'border-violet-300/90 bg-[#1b0e2e]/86 text-violet-100 ring-violet-400/30'
              : hud.sectId === 'blade'
                ? 'border-rose-400/90 bg-[#2a0c12]/86 text-rose-100 ring-rose-500/30'
                : 'border-teal-300/90 bg-[#0b1e2e]/84 text-teal-100 ring-teal-400/25'
          } ${pressed === 'atk' ? 'scale-92' : 'scale-100'}`}
        >
          <div className="pointer-events-none absolute inset-1.5 rounded-full border border-amber-300/35" />
          {hud.sectId === 'thunder' ? (
            <Zap className="w-6 h-6 sm:w-7 sm:h-7 text-violet-200" />
          ) : hud.sectId === 'blade' ? (
            <Flame className="w-6 h-6 sm:w-7 sm:h-7 text-orange-300" />
          ) : (
            <Sword className="w-6 h-6 sm:w-7 sm:h-7 text-amber-200" />
          )}
          <span className="text-[9px] sm:text-[10px] font-bold tracking-tight mt-0.5 leading-none">
            {hud.basicAttackLabel}
          </span>
        </button>
      </div>
    </div>
  );
};

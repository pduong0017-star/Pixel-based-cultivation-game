import { useCallback, useEffect, useRef, useState } from 'react';
import { ActionButtons } from './components/ActionButtons';
import { GameHud } from './components/GameHud';
import { GameModals } from './components/GameModals';
import { LinhChuTransition } from './components/LinhChuTransition';
import { NpcModal } from './components/NpcModal';
import { SectSelectModal } from './components/SectSelectModal';
import { TitleScreen } from './components/TitleScreen';
import { VirtualJoystick } from './components/VirtualJoystick';
import { WorldMapModal } from './components/WorldMapModal';
import { TopDownXianxiaEngine } from './game/engine';
import { shouldApplyLandscapeRotation } from './game/rules';
import type { HudSnapshot, PlayableZoneId, SectId, SkillId, UpgradeId } from './game/types';
import { getZoneConfig } from './game/zoneConfig';

const LANDSCAPE_PREF_KEY = 'kiem_dao_force_landscape_v1';

interface TravelOverlayState {
  targetZone: PlayableZoneId;
  targetName: string;
  targetTier: string;
}

function readInitialForceLandscape(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const saved = window.localStorage.getItem(LANDSCAPE_PREF_KEY);
    if (saved === '0') return false;
  } catch {
    // ignore storage errors
  }
  return true;
}

function readViewportSize(): { width: number; height: number } {
  if (typeof window === 'undefined') return { width: 844, height: 390 };
  const vv = window.visualViewport;
  return {
    width: Math.round(vv?.width ?? window.innerWidth),
    height: Math.round(vv?.height ?? window.innerHeight),
  };
}

async function tryLockHardwareLandscape(): Promise<void> {
  try {
    const orientation = screen.orientation as ScreenOrientation & {
      lock?: (orientation: string) => Promise<void>;
    };
    if (orientation?.lock) {
      await orientation.lock('landscape');
    }
  } catch {
    // Fallback CSS landscape rotation handles browsers/iFrames where lock() is restricted
  }
}

export default function App() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<TopDownXianxiaEngine | null>(null);
  const travelTimersRef = useRef<number[]>([]);
  const [hud, setHud] = useState<HudSnapshot | null>(null);
  const [forceLandscape, setForceLandscape] = useState<boolean>(readInitialForceLandscape);
  const [viewport, setViewport] = useState(readViewportSize);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [travelState, setTravelState] = useState<TravelOverlayState | null>(null);

  useEffect(() => {
    const updateViewport = () => setViewport(readViewportSize());
    window.addEventListener('resize', updateViewport);
    window.addEventListener('orientationchange', updateViewport);
    window.visualViewport?.addEventListener('resize', updateViewport);

    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
      updateViewport();
    };
    document.addEventListener('fullscreenchange', onFsChange);

    return () => {
      window.removeEventListener('resize', updateViewport);
      window.removeEventListener('orientationchange', updateViewport);
      window.visualViewport?.removeEventListener('resize', updateViewport);
      document.removeEventListener('fullscreenchange', onFsChange);
    };
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const engine = new TopDownXianxiaEngine(container, (snapshot) => {
      setHud(snapshot);
    });
    engineRef.current = engine;

    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      engine.startGame(false);
    }

    return () => {
      for (const timerId of travelTimersRef.current) {
        window.clearTimeout(timerId);
      }
      travelTimersRef.current = [];
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  const isRotated = shouldApplyLandscapeRotation(viewport.width, viewport.height, forceLandscape);

  const handleToggleLandscape = useCallback(() => {
    setForceLandscape((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(LANDSCAPE_PREF_KEY, next ? '1' : '0');
      } catch {
        // ignore
      }
      if (next) {
        void tryLockHardwareLandscape();
      } else {
        try {
          screen.orientation?.unlock?.();
        } catch {
          // ignore
        }
      }
      return next;
    });
  }, []);

  const handleToggleFullscreen = useCallback(async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        setForceLandscape(true);
        try {
          window.localStorage.setItem(LANDSCAPE_PREF_KEY, '1');
        } catch {
          // ignore
        }
        if (document.documentElement.requestFullscreen) {
          await document.documentElement.requestFullscreen();
        }
        await tryLockHardwareLandscape();
      }
    } catch {
      // If fullscreen is blocked by iframe policy, keep CSS landscape rotation active
      setForceLandscape(true);
    }
  }, []);

  const handleDepartZone = useCallback((targetZone: PlayableZoneId) => {
    const cfg = getZoneConfig(targetZone);
    for (const timerId of travelTimersRef.current) {
      window.clearTimeout(timerId);
    }
    travelTimersRef.current = [];

    engineRef.current?.closeWorldMap();
    setTravelState({
      targetZone,
      targetName: cfg.name,
      targetTier: cfg.realmTier,
    });

    const swapTimer = window.setTimeout(() => {
      engineRef.current?.travelToZone(targetZone, true);
    }, 740);
    const finishTimer = window.setTimeout(() => {
      setTravelState(null);
      travelTimersRef.current = [];
    }, 1560);

    travelTimersRef.current = [swapTimer, finishTimer];
  }, []);

  const handleStart = (fresh: boolean) => {
    if (forceLandscape && viewport.height > viewport.width) {
      void tryLockHardwareLandscape();
    }
    engineRef.current?.startGame(fresh);
  };
  const handleStartWithSect = (sectId: SectId) => {
    if (forceLandscape && viewport.height > viewport.width) {
      void tryLockHardwareLandscape();
    }
    engineRef.current?.startWithSect(sectId);
  };
  const handleSwitchSect = (sectId: SectId) => engineRef.current?.switchSect(sectId);
  const handleRevive = () => engineRef.current?.reviveAtTown();
  const handlePause = () => engineRef.current?.pauseGame();
  const handleResume = () => engineRef.current?.resumeGame();
  const handleReturnToTitle = () => engineRef.current?.returnToTitle();
  const handleToggleMute = () => engineRef.current?.toggleMute();
  const handleToggleCombatMode = () => engineRef.current?.toggleCombatMode();
  const handleJoystick = (dx: number, dy: number) => engineRef.current?.setJoystick(dx, dy);
  const handleAttack = () => engineRef.current?.triggerAttack();
  const handleDash = () => engineRef.current?.triggerDash();
  const handleSkill = (id: SkillId) => engineRef.current?.triggerSkill(id);
  const handleMeditate = () => engineRef.current?.toggleMeditate();
  const handleBreakthrough = () => engineRef.current?.triggerBreakthrough();
  const handleInteractNpc = () => engineRef.current?.interactNearbyNpc();
  const handleOpenShop = () => engineRef.current?.openMerchantShop();
  const handleOpenWorldMap = () => engineRef.current?.openWorldMap();
  const handleCloseWorldMap = () => engineRef.current?.closeWorldMap();
  const handleClaimQuest = (questId: string) => engineRef.current?.claimQuest(questId);
  const handleBuyUpgrade = (id: UpgradeId) => engineRef.current?.buyUpgrade(id);
  const handleBuyPill = (kind: 'hp' | 'mp') => engineRef.current?.buyPill(kind);
  const handleUsePill = (kind: 'hp' | 'mp') => engineRef.current?.usePill(kind);
  const handleSendChat = (text: string) => engineRef.current?.sendWorldChat(text);

  const stageStyle: React.CSSProperties | undefined = isRotated
    ? {
        position: 'fixed',
        top: '50%',
        left: '50%',
        width: `${viewport.height}px`,
        height: `${viewport.width}px`,
        transform: 'translate(-50%, -50%) rotate(90deg)',
        transformOrigin: 'center center',
      }
    : undefined;

  return (
    <div className="fixed inset-0 w-screen h-dvh overflow-hidden bg-[#060911]">
      <main
        data-landscape-rotated={isRotated ? 'true' : 'false'}
        className={
          isRotated
            ? 'overflow-hidden bg-[#163022] select-none touch-none'
            : 'fixed inset-0 w-screen h-dvh overflow-hidden bg-[#163022] select-none touch-none'
        }
        style={stageStyle}
        onContextMenu={(e) => e.preventDefault()}
      >
        {/* Fullscreen Landscape Top-Down 2.5D Pixel World Canvas */}
        <div ref={containerRef} className="w-full h-full" />

        {/* Title Screen */}
        {hud && hud.phase === 'title' && (
          <TitleScreen
            hud={hud}
            forceLandscape={forceLandscape}
            isFullscreen={isFullscreen}
            onStart={handleStart}
            onToggleMute={handleToggleMute}
            onToggleLandscape={handleToggleLandscape}
            onToggleFullscreen={handleToggleFullscreen}
          />
        )}

        {/* Sect Selection Modal (Kiếm Tu / Lôi Tu / Đao Tu) */}
        {hud && hud.phase === 'sect_select' && (
          <SectSelectModal
            initialSect={hud.sectId}
            onConfirm={handleStartWithSect}
            onBack={handleReturnToTitle}
          />
        )}

        {/* Landscape MMORPG HUD (Top-Left Vitals+Chat, Top-Center Boss, Top-Right Minimap+WorldMap+PvP) */}
        {hud && hud.phase !== 'title' && hud.phase !== 'sect_select' && (
          <GameHud
            hud={hud}
            forceLandscape={forceLandscape}
            isFullscreen={isFullscreen}
            onToggleCombatMode={handleToggleCombatMode}
            onSendChat={handleSendChat}
            onUsePill={handleUsePill}
            onOpenShop={handleOpenShop}
            onOpenWorldMap={handleOpenWorldMap}
            onToggleLandscape={handleToggleLandscape}
            onToggleFullscreen={handleToggleFullscreen}
            onToggleMute={handleToggleMute}
            onPause={handlePause}
          />
        )}

        {/* Bottom Multi-Touch Landscape Controls (Left: 8-Dir Joystick, Right: Skill Arc) */}
        {hud && hud.phase === 'playing' && !travelState && (
          <div
            data-testid="touch-controls"
            className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex items-end justify-between px-4 pb-3 sm:px-6 sm:pb-4"
            style={{
              paddingLeft: isRotated ? '1rem' : 'max(1rem, env(safe-area-inset-left))',
              paddingRight: isRotated ? '1rem' : 'max(1rem, env(safe-area-inset-right))',
              paddingBottom: isRotated ? '0.75rem' : 'max(0.75rem, env(safe-area-inset-bottom))',
            }}
          >
            <VirtualJoystick onChange={handleJoystick} rotatedLandscape={isRotated} />
            <ActionButtons
              hud={hud}
              onAttack={handleAttack}
              onDash={handleDash}
              onSkill={handleSkill}
              onMeditate={handleMeditate}
              onBreakthrough={handleBreakthrough}
              onInteractNpc={handleInteractNpc}
              onOpenWorldMap={handleOpenWorldMap}
            />
          </div>
        )}

        {/* NPC Dialog (Trưởng Lão Quests / Linh Dược Tiên Cô Shop / Chưởng Môn Truyền Công) */}
        {hud && hud.phase === 'npc' && (
          <NpcModal
            hud={hud}
            onClose={handleResume}
            onClaimQuest={handleClaimQuest}
            onBuyUpgrade={handleBuyUpgrade}
            onBuyPill={handleBuyPill}
            onSwitchSect={handleSwitchSect}
          />
        )}

        {/* World Map Modal (Hạ Giới 7 Khu Vực & Tiên Giới) */}
        {hud && hud.phase === 'world_map' && (
          <WorldMapModal
            hud={hud}
            onClose={handleCloseWorldMap}
            onDepartZone={handleDepartZone}
          />
        )}

        {/* Pause & Defeat Modals */}
        {hud && (hud.phase === 'paused' || hud.phase === 'gameover') && (
          <GameModals
            hud={hud}
            onResume={handleResume}
            onRevive={handleRevive}
            onRestartFresh={() => handleStart(true)}
            onReturnToTitle={handleReturnToTitle}
          />
        )}

        {/* 1.5s Linh Chu Cloud-Sea Travel Cutscene */}
        {travelState && (
          <LinhChuTransition
            targetName={travelState.targetName}
            targetTier={travelState.targetTier}
          />
        )}
      </main>
    </div>
  );
}

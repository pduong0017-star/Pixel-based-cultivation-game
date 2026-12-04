import { XianxiaAudio } from './audio';
import {
  CharacterRenderer,
  createSecondaryMotionState,
  getAppearanceForCultivator,
  getAppearanceForSect,
  updateSecondaryMotion,
  type SecondaryMotionState,
} from './characterRenderer';
import { NetworkManager } from './networkManager';
import {
  getTopDownSpriteBank,
  type TopDownSpriteBank,
} from './pixelArt';
import {
  BASE_MOVE_SPEED,
  canAttackRemotePlayer,
  canBreakthrough,
  clampDt,
  clearSavedProgress,
  createDefaultSave,
  createInitialQuests,
  findAutoAimTarget,
  getDerivedPlayerStats,
  getEnemyStats,
  getNextRealmConfig,
  getRealmConfig,
  getSectConfig,
  getSectSkillMeta,
  getShopUpgrades,
  getUpgradeCost,
  HP_PILL_COST,
  isPointInTelegraph,
  isSkillUnlocked,
  loadSavedProgress,
  MAX_UPGRADE_LEVEL,
  MEDITATE_HP_PER_SEC,
  MEDITATE_MP_PER_SEC,
  MP_PILL_COST,
  normalizeVector,
  resolveNameplateOffsets,
  saveProgress,
  SKILL_COOLDOWNS,
  SKILL_MP_COSTS,
  TAIJI_DOMAIN_DURATION,
  vectorToDirection4,
  WORLD_BOSS_RESPAWN_SECONDS,
} from './rules';
import type {
  AmbientParticleTheme,
  AnimState,
  BossSkillKind,
  BossTelegraph,
  CombatMode,
  Direction4,
  EnemyArchetype,
  EnemyKind,
  GamePhase,
  HudSnapshot,
  MinimapDot,
  NpcRole,
  PlayableZoneId,
  QuestProgress,
  RemotePlayerState,
  SectId,
  SkillId,
  SkillSlotSnapshot,
  UpgradeId,
  UpgradeLevels,
  WorldNpc,
} from './types';
import {
  drawBloodBladeDomain,
  drawQiShield,
  drawSealingChains,
  drawTaijiGroundDomain,
  drawThunderDomain,
  TopDownVfx,
  type DustBiome,
} from './vfx';
import { AmbientWildlifeManager } from './wildlife';
import {
  getRegionAt,
  getWorldMap,
  isPointBlockedByTerrain,
  resolvePropCollisions,
  TILE_CLOUD_WATER,
  TILE_SIZE,
  TILE_WATER,
  type WorldMapData,
} from './worldMap';
import { getZoneConfig, type PlayableZoneConfig } from './zoneConfig';

interface LocalPlayer {
  name: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: Direction4;
  animState: AnimState;
  animTimer: number;
  animDuration: number;
  aimAngle: number;
  hp: number;
  maxHp: number;
  mp: number;
  maxMp: number;
  daoIntent: number;
  comboStep: 0 | 1 | 2;
  comboResetTimer: number;
  attackCooldown: number;
  dashTimer: number;
  dashDirX: number;
  dashDirY: number;
  afterimageTick: number;
  dustTick: number;
  hitFlashTimer: number;
  invulnTimer: number;
  cdDash: number;
  cdSwords: number;
  cdSwordRain: number;
  cdThunder: number;
  domainTimer: number;
  domainAttackTick: number;
  meditateParticleTick: number;
  shieldHp: number;
  maxShieldHp: number;
  shieldTimer: number;
  whirlwindTimer: number;
  whirlwindTick: number;
  chatBubble: string | null;
  chatBubbleTimer: number;
}

interface WorldEnemy {
  id: string;
  kind: EnemyKind;
  archetype: EnemyArchetype;
  name: string;
  isBoss: boolean;
  homeX: number;
  homeY: number;
  patrolRadius: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: Direction4;
  hp: number;
  maxHp: number;
  speed: number;
  damage: number;
  attackRange: number;
  preferredRange: number;
  aggroRange: number;
  windupDuration: number;
  tuViDrop: number;
  stoneDrop: number;
  radius: number;
  alive: boolean;
  respawnTimer: number;
  hitFlashTimer: number;
  hitShakeTimer: number;
  damagedRevealTimer: number;
  kbVx: number;
  kbVy: number;
  stunTimer: number;
  attackCooldown: number;
  combatPhase: 'idle' | 'move' | 'windup' | 'lunge' | 'charge';
  attackAngle: number;
  windupTimer: number;
  lungeTimer: number;
  lungeHitApplied: boolean;
  bossSkillCycle: number;
  bossEnragedTriggered: boolean;
  bossRoarTimer: number;
  patrolTargetX: number;
  patrolTargetY: number;
  patrolWait: number;
}

interface HomingProjectile {
  id: number;
  fromPlayer: boolean;
  fromRemote: boolean;
  kind:
    | 'flying_sword'
    | 'qi_wave'
    | 'enemy_orb'
    | 'bamboo_orb'
    | 'ice_shard'
    | 'thunder_orb'
    | 'thunder_bolt'
    | 'blade_wave';
  x: number;
  y: number;
  vx: number;
  vy: number;
  speed: number;
  damage: number;
  radius: number;
  color: string;
  life: number;
  targetEnemyId: string | null;
  homing: boolean;
  piercing?: boolean;
  aoeRadius?: number;
  hitIds?: Set<string>;
}

interface LootDrop {
  id: number;
  kind: 'tuvi' | 'stone';
  x: number;
  y: number;
  vx: number;
  vy: number;
  value: number;
  life: number;
}

interface DrawableItem {
  sortY: number;
  draw: (ctx: CanvasRenderingContext2D) => void;
}

export class TopDownXianxiaEngine {
  private container: HTMLElement;
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private map: WorldMapData;
  private sprites: TopDownSpriteBank;
  private audio: XianxiaAudio;
  private vfx: TopDownVfx;
  private network: NetworkManager;
  private onHudUpdate: (snapshot: HudSnapshot) => void;

  private viewW = 840;
  private viewH = 440;
  private cameraX = 0;
  private cameraY = 0;

  private rafId: number | null = null;
  private lastTimestamp = 0;
  private hudEmitAccum = 0;
  private lastHudHash = '';
  private resizeObserver: ResizeObserver | null = null;

  private phase: GamePhase = 'title';
  private worldTime = 0;
  private hitstopTimer = 0;
  private shakeTrauma = 0;

  // Multi-touch joystick vector (-1..1, -1..1)
  private joyX = 0;
  private joyY = 0;

  // Persistent RPG Progression
  private hasSavedProgress = false;
  private sectId: SectId = 'sword';
  private realmLevel = 0;
  private tuVi = 0;
  private spiritStones = 30;
  private hpPills = 3;
  private mpPills = 2;
  private upgrades: UpgradeLevels = { flying_sword: 0, qi_meridian: 0, jade_body: 0 };
  private monstersSlain = 0;
  private combatMode: CombatMode = 'peace';
  private quests: QuestProgress[] = createInitialQuests();
  private activeNpcRole: NpcRole | null = null;
  private wildlife = new AmbientWildlifeManager('thanh_van_chau');

  // Tribulation state
  private tribulationTimer = 0;
  private tribulationStrikesLeft = 0;
  private tribulationNextStrike = 0;

  // World Boss tracking & Modular Character Renderer + Secondary Motion states
  private bossDamageByPlayer = 0;
  private botLastSkillSeqSeen = new Map<string, number>();
  private charRenderer = new CharacterRenderer();
  private localMotion: SecondaryMotionState = createSecondaryMotionState();
  private remoteMotions = new Map<string, SecondaryMotionState>();
  private remoteDustTicks = new Map<string, number>();
  private remoteDashTicks = new Map<string, number>();

  // Banners
  private bannerTitle: string | null = null;
  private bannerSubtitle: string | null = null;
  private bannerTone: 'jade' | 'gold' | 'crimson' | 'violet' = 'jade';
  private bannerTimer = 0;

  // Entities & Active Zone
  private zoneId: PlayableZoneId = 'thanh_van_chau';
  private zoneConfig: PlayableZoneConfig = getZoneConfig('thanh_van_chau');
  private player: LocalPlayer;
  private enemies: WorldEnemy[] = [];
  private bossTelegraphs: BossTelegraph[] = [];
  private projectiles: HomingProjectile[] = [];
  private drops: LootDrop[] = [];
  private nextId = 1;
  private ambientParticles: Array<{
    x: number;
    y: number;
    vx: number;
    vy: number;
    size: number;
    phase: number;
    alpha: number;
  }> = [];

  constructor(container: HTMLElement, onHudUpdate: (snapshot: HudSnapshot) => void) {
    this.container = container;
    this.onHudUpdate = onHudUpdate;
    this.sprites = getTopDownSpriteBank();
    this.audio = new XianxiaAudio();
    this.vfx = new TopDownVfx();
    this.network = new NetworkManager();

    const saved = loadSavedProgress();
    this.hasSavedProgress = saved !== null;
    if (saved) this.applySave(saved);

    this.zoneConfig = getZoneConfig(this.zoneId);
    this.map = getWorldMap(this.zoneId);
    this.wildlife.loadZone(this.zoneId);

    this.canvas = document.createElement('canvas');
    this.canvas.className = 'w-full h-full block pixel-canvas';
    this.canvas.setAttribute('data-testid', 'game-canvas');
    this.container.appendChild(this.canvas);
    this.ctx = this.canvas.getContext('2d')!;

    this.player = this.createPlayer();
    this.initAmbientParticles();
    this.spawnAllWorldEnemies();
    this.network.connect('local_player', this.player.name);
    if (this.zoneId !== 'thanh_van_chau') {
      this.network.switchZone(this.zoneId);
    }

    this.handleResize();
    this.snapCameraToPlayer();
    this.syncBodyState();

    window.addEventListener('blur', this.onBlur);
    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(this.container);

    this.lastTimestamp = performance.now();
    this.emitHud(true);
    this.rafId = requestAnimationFrame(this.loop);
  }

  private initAmbientParticles(): void {
    this.ambientParticles = [];
    for (let i = 0; i < 38; i++) {
      this.ambientParticles.push({
        x: Math.random() * 960,
        y: Math.random() * 540,
        vx: (Math.random() - 0.5) * 18,
        vy: 10 + Math.random() * 18,
        size: 1.5 + Math.random() * 2.2,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.35 + Math.random() * 0.5,
      });
    }
  }

  private applySave(data: ReturnType<typeof createDefaultSave>): void {
    this.sectId = data.sectId === 'thunder' || data.sectId === 'blade' ? data.sectId : 'sword';
    this.realmLevel = data.realmLevel;
    this.tuVi = data.tuVi;
    this.spiritStones = data.spiritStones;
    this.hpPills = data.hpPills;
    this.mpPills = data.mpPills;
    this.upgrades = { ...data.upgrades };
    this.monstersSlain = data.monstersSlain;
    this.quests = createInitialQuests(data.claimedQuestIds);
    this.zoneId = data.zoneId === 'huyen_bang_coc' ? 'huyen_bang_coc' : 'thanh_van_chau';
  }

  private persist(): void {
    this.hasSavedProgress = true;
    saveProgress({
      sectId: this.sectId,
      realmLevel: this.realmLevel,
      tuVi: Math.round(this.tuVi),
      spiritStones: Math.round(this.spiritStones),
      hpPills: this.hpPills,
      mpPills: this.mpPills,
      upgrades: { ...this.upgrades },
      monstersSlain: this.monstersSlain,
      claimedQuestIds: this.quests.filter((q) => q.claimed).map((q) => q.id),
      zoneId: this.zoneId,
    });
  }

  private createPlayer(): LocalPlayer {
    const derived = getDerivedPlayerStats(this.realmLevel, this.upgrades, this.sectId);
    return {
      name: 'Thanh Phong',
      x: this.zoneConfig.playerSpawnAtTown.x,
      y: this.zoneConfig.playerSpawnAtTown.y,
      vx: 0,
      vy: 0,
      facing: 'down',
      animState: 'idle',
      animTimer: 0,
      animDuration: 0.2,
      aimAngle: Math.PI * 0.5,
      hp: derived.maxHp,
      maxHp: derived.maxHp,
      mp: derived.maxMp,
      maxMp: derived.maxMp,
      daoIntent: 45,
      comboStep: 0,
      comboResetTimer: 0,
      attackCooldown: 0,
      dashTimer: 0,
      dashDirX: 0,
      dashDirY: 1,
      afterimageTick: 0,
      dustTick: 0,
      hitFlashTimer: 0,
      invulnTimer: 0,
      cdDash: 0,
      cdSwords: 0,
      cdSwordRain: 0,
      cdThunder: 0,
      domainTimer: 0,
      domainAttackTick: 0,
      meditateParticleTick: 0,
      shieldHp: 0,
      maxShieldHp: 0,
      shieldTimer: 0,
      whirlwindTimer: 0,
      whirlwindTick: 0,
      chatBubble: null,
      chatBubbleTimer: 0,
    };
  }

  private spawnAllWorldEnemies(): void {
    this.enemies = [];
    this.bossTelegraphs = [];
    for (const sp of this.zoneConfig.monsterSpawns) {
      const st = getEnemyStats(sp.kind);
      this.enemies.push({
        id: sp.id,
        kind: sp.kind,
        archetype: st.archetype,
        name: sp.name,
        isBoss: false,
        homeX: sp.x,
        homeY: sp.y,
        patrolRadius: sp.patrolRadius,
        x: sp.x,
        y: sp.y,
        vx: 0,
        vy: 0,
        facing: 'down',
        hp: st.hp,
        maxHp: st.hp,
        speed: st.speed,
        damage: st.damage,
        attackRange: st.attackRange,
        preferredRange: st.preferredRange,
        aggroRange: st.aggroRange,
        windupDuration: st.windupDuration,
        tuViDrop: st.tuViDrop,
        stoneDrop: st.stoneDrop,
        radius: st.radius,
        alive: true,
        respawnTimer: 0,
        hitFlashTimer: 0,
        hitShakeTimer: 0,
        damagedRevealTimer: 0,
        kbVx: 0,
        kbVy: 0,
        stunTimer: 0,
        attackCooldown: 1 + Math.random(),
        combatPhase: 'idle',
        attackAngle: 0,
        windupTimer: 0,
        lungeTimer: 0,
        lungeHitApplied: false,
        bossSkillCycle: 0,
        bossEnragedTriggered: false,
        bossRoarTimer: 0,
        patrolTargetX: sp.x,
        patrolTargetY: sp.y,
        patrolWait: 1 + Math.random() * 2,
      });
    }

    // Spawn Zone World Boss (Huyết Ma Long in Thanh Vân Châu / Băng Phượng in Huyền Băng Cốc!)
    const bossStats = getEnemyStats(this.zoneConfig.bossKind);
    const altar = this.zoneConfig.bossAltarCenter;
    this.enemies.push({
      id: `${this.zoneConfig.id}_boss_main`,
      kind: this.zoneConfig.bossKind,
      archetype: 'boss',
      name: this.zoneConfig.bossName.split('·')[0].trim(),
      isBoss: true,
      homeX: altar.x,
      homeY: altar.y,
      patrolRadius: 95,
      x: altar.x,
      y: altar.y,
      vx: 0,
      vy: 0,
      facing: 'down',
      hp: bossStats.hp,
      maxHp: bossStats.hp,
      speed: bossStats.speed,
      damage: bossStats.damage,
      attackRange: bossStats.attackRange,
      preferredRange: bossStats.preferredRange,
      aggroRange: bossStats.aggroRange,
      windupDuration: bossStats.windupDuration,
      tuViDrop: bossStats.tuViDrop,
      stoneDrop: bossStats.stoneDrop,
      radius: bossStats.radius,
      alive: true,
      respawnTimer: 0,
      hitFlashTimer: 0,
      hitShakeTimer: 0,
      damagedRevealTimer: 0,
      kbVx: 0,
      kbVy: 0,
      stunTimer: 0,
      attackCooldown: 1.6,
      combatPhase: 'idle',
      attackAngle: Math.PI * 0.5,
      windupTimer: 0,
      lungeTimer: 0,
      lungeHitApplied: false,
      bossSkillCycle: 0,
      bossEnragedTriggered: false,
      bossRoarTimer: 0,
      patrolTargetX: altar.x,
      patrolTargetY: altar.y,
      patrolWait: 1,
    });
  }

  private handleResize(): void {
    const rect = this.container.getBoundingClientRect();
    const w = Math.max(320, this.container.clientWidth || rect.width || window.innerWidth);
    const h = Math.max(240, this.container.clientHeight || rect.height || window.innerHeight);
    const aspect = w / h;

    // Fixed crisp pixel vertical resolution (~420px) adapted cleanly to any landscape or portrait ratio!
    const targetH = aspect >= 1 ? 420 : 540;
    const targetW = Math.max(360, Math.min(960, Math.round(targetH * aspect)));
    if (this.viewW !== targetW || this.viewH !== targetH) {
      this.viewW = targetW;
      this.viewH = targetH;
      this.canvas.width = targetW;
      this.canvas.height = targetH;
      this.snapCameraToPlayer();
    }
  }

  private snapCameraToPlayer(): void {
    this.cameraX = Math.max(
      0,
      Math.min(this.map.width - this.viewW, this.player.x - this.viewW * 0.5)
    );
    this.cameraY = Math.max(
      0,
      Math.min(this.map.height - this.viewH, this.player.y - this.viewH * 0.5)
    );
  }

  private syncBodyState(): void {
    if (typeof document !== 'undefined') {
      document.body.dataset.state = this.phase;
    }
  }

  private onBlur = (): void => {
    this.joyX = 0;
    this.joyY = 0;
  };

  public destroy(): void {
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    window.removeEventListener('blur', this.onBlur);
    this.resizeObserver?.disconnect();
    this.network.disconnect();
    if (this.canvas.parentElement === this.container) {
      this.container.removeChild(this.canvas);
    }
  }

  // ---------------------------------------------------------------------------
  // PUBLIC CONTROLS (100% TOUCH & MOBILE-LANDSCAPE NATIVE)
  // ---------------------------------------------------------------------------
  public openSectSelect(): void {
    this.joyX = 0;
    this.joyY = 0;
    this.activeNpcRole = null;
    this.phase = 'sect_select';
    this.syncBodyState();
    this.emitHud(true);
  }

  public startWithSect(sectId: SectId): void {
    clearSavedProgress();
    this.applySave(createDefaultSave(sectId));
    this.hasSavedProgress = false;
    this.zoneId = 'thanh_van_chau';
    this.zoneConfig = getZoneConfig(this.zoneId);
    this.map = getWorldMap(this.zoneId);
    this.wildlife.loadZone(this.zoneId);
    this.network.switchZone(this.zoneId);
    this.spawnAllWorldEnemies();

    this.joyX = 0;
    this.joyY = 0;
    this.player = this.createPlayer();
    this.localMotion = createSecondaryMotionState(this.player.x, this.player.y);
    this.projectiles = [];
    this.drops = [];
    this.bossTelegraphs = [];
    this.vfx.clear();
    this.tribulationTimer = 0;
    this.activeNpcRole = null;
    this.snapCameraToPlayer();

    const sect = getSectConfig(this.sectId);
    this.phase = 'playing';
    this.syncBodyState();
    this.showBanner(
      `${sect.name.toUpperCase()} · NHẬP ĐẠO!`,
      `${this.zoneConfig.name} · ${sect.shortName}`,
      sectId === 'thunder' ? 'violet' : sectId === 'blade' ? 'crimson' : 'jade',
      3.0
    );
    this.persist();
    this.audio.playBreakthrough();
    this.emitHud(true);
  }

  public switchSect(sectId: SectId): void {
    if (this.sectId === sectId) {
      this.activeNpcRole = null;
      this.phase = 'playing';
      this.syncBodyState();
      this.emitHud(true);
      return;
    }

    const p = this.player;
    const hpRatio = p.maxHp > 0 ? p.hp / p.maxHp : 1;
    const mpRatio = p.maxMp > 0 ? p.mp / p.maxMp : 1;

    this.sectId = sectId;
    const derived = getDerivedPlayerStats(this.realmLevel, this.upgrades, this.sectId);
    p.maxHp = derived.maxHp;
    p.maxMp = derived.maxMp;
    p.hp = Math.max(1, Math.min(derived.maxHp, Math.round(derived.maxHp * hpRatio)));
    p.mp = Math.max(0, Math.min(derived.maxMp, Math.round(derived.maxMp * mpRatio)));
    p.cdSwords = 0;
    p.cdSwordRain = 0;
    p.cdThunder = 0;
    p.domainTimer = 0;
    p.whirlwindTimer = 0;
    p.shieldHp = 0;
    p.maxShieldHp = 0;
    p.shieldTimer = 0;
    p.comboStep = 0;
    p.animState = 'idle';

    const sect = getSectConfig(sectId);
    this.activeNpcRole = null;
    this.phase = 'playing';
    this.syncBodyState();
    this.vfx.addRing(p.x, p.y, 120, sect.accentHex, 0.52, 0.2);
    this.vfx.burst(p.x, p.y, 26, [sect.accentHex, sect.secondaryHex, '#ffffff'], 55, 190, 3.8, true);
    this.vfx.addText(p.x, p.y - 44, `CHUYỂN PHÁI · ${sect.shortName.toUpperCase()}!`, sect.secondaryHex, 13);
    this.showBanner(
      `CHUYỂN SANG ${sect.name.toUpperCase()}`,
      `Toàn bộ chiêu thức & ngoại hình đã đổi thành ${sect.shortName}`,
      sectId === 'thunder' ? 'violet' : sectId === 'blade' ? 'crimson' : 'jade',
      2.6
    );
    this.audio.playBreakthrough();
    this.persist();
    this.emitHud(true);
  }

  public startGame(freshReset = false): void {
    if (freshReset) {
      this.openSectSelect();
      return;
    }
    const saved = loadSavedProgress();
    if (saved) this.applySave(saved);

    this.zoneConfig = getZoneConfig(this.zoneId);
    this.map = getWorldMap(this.zoneId);
    this.wildlife.loadZone(this.zoneId);
    this.network.switchZone(this.zoneId);
    this.spawnAllWorldEnemies();

    this.joyX = 0;
    this.joyY = 0;
    this.player = this.createPlayer();
    this.localMotion = createSecondaryMotionState(this.player.x, this.player.y);
    this.projectiles = [];
    this.drops = [];
    this.bossTelegraphs = [];
    this.vfx.clear();
    this.tribulationTimer = 0;
    this.activeNpcRole = null;
    this.snapCameraToPlayer();

    this.phase = 'playing';
    this.syncBodyState();
    this.showBanner(
      this.zoneConfig.name.toUpperCase(),
      this.zoneConfig.subtitle,
      this.zoneId === 'huyen_bang_coc' ? 'violet' : 'jade',
      3.0
    );
    this.persist();
    this.audio.playBreakthrough();
    this.emitHud(true);
  }

  public openWorldMap(): void {
    if (this.phase !== 'playing' && this.phase !== 'paused' && this.phase !== 'npc') return;
    this.joyX = 0;
    this.joyY = 0;
    this.activeNpcRole = null;
    this.phase = 'world_map';
    this.syncBodyState();
    this.emitHud(true);
  }

  public closeWorldMap(): void {
    if (this.phase !== 'world_map') return;
    this.phase = 'playing';
    this.syncBodyState();
    this.emitHud(true);
  }

  public travelToZone(targetZone: PlayableZoneId, spawnAtDock = true): void {
    this.zoneId = targetZone;
    this.zoneConfig = getZoneConfig(targetZone);
    this.map = getWorldMap(targetZone);
    this.wildlife.loadZone(targetZone);

    this.joyX = 0;
    this.joyY = 0;
    this.projectiles = [];
    this.drops = [];
    this.bossTelegraphs = [];
    this.vfx.clear();
    this.botLastSkillSeqSeen.clear();
    this.bossDamageByPlayer = 0;
    this.activeNpcRole = null;

    const spawn = spawnAtDock ? this.zoneConfig.playerSpawnAtDock : this.zoneConfig.playerSpawnAtTown;
    this.player.x = spawn.x;
    this.player.y = spawn.y;
    this.player.vx = 0;
    this.player.vy = 0;
    this.player.facing = 'right';
    this.player.animState = 'idle';
    this.player.invulnTimer = 1.8;

    this.spawnAllWorldEnemies();
    this.network.switchZone(targetZone);
    this.localMotion = createSecondaryMotionState(this.player.x, this.player.y);
    this.remoteMotions.clear();
    this.remoteDustTicks.clear();
    this.remoteDashTicks.clear();
    this.snapCameraToPlayer();

    this.phase = 'playing';
    this.syncBodyState();
    this.showBanner(
      this.zoneConfig.name.toUpperCase(),
      `Linh Chu đã cập bến · ${this.zoneConfig.subtitle}`,
      targetZone === 'huyen_bang_coc' ? 'violet' : 'jade',
      3.2
    );
    this.persist();
    this.audio.playBreakthrough();
    this.emitHud(true);
  }

  public reviveAtTown(): void {
    const derived = getDerivedPlayerStats(this.realmLevel, this.upgrades, this.sectId);
    this.player.hp = derived.maxHp;
    this.player.maxHp = derived.maxHp;
    this.player.mp = derived.maxMp;
    this.player.maxMp = derived.maxMp;
    this.player.x = this.zoneConfig.playerSpawnAtTown.x;
    this.player.y = this.zoneConfig.playerSpawnAtTown.y;
    this.player.animState = 'idle';
    this.player.invulnTimer = 2.0;
    this.snapCameraToPlayer();
    this.phase = 'playing';
    this.syncBodyState();
    this.audio.playHeal();
    this.emitHud(true);
  }

  public pauseGame(): void {
    if (this.phase !== 'playing') return;
    this.joyX = 0;
    this.joyY = 0;
    this.phase = 'paused';
    this.syncBodyState();
    this.emitHud(true);
  }

  public resumeGame(): void {
    if (this.phase !== 'paused' && this.phase !== 'npc' && this.phase !== 'world_map') return;
    this.activeNpcRole = null;
    this.phase = 'playing';
    this.syncBodyState();
    this.emitHud(true);
  }

  public returnToTitle(): void {
    this.joyX = 0;
    this.joyY = 0;
    this.activeNpcRole = null;
    this.phase = 'title';
    this.player.x = this.zoneConfig.playerSpawnAtTown.x;
    this.player.y = this.zoneConfig.playerSpawnAtTown.y;
    this.snapCameraToPlayer();
    this.syncBodyState();
    this.emitHud(true);
  }

  public toggleMute(): void {
    this.audio.toggleMute();
    this.emitHud(true);
  }

  public toggleCombatMode(): void {
    this.combatMode = this.combatMode === 'peace' ? 'pk' : 'peace';
    this.vfx.addText(
      this.player.x,
      this.player.y - 34,
      this.combatMode === 'pk' ? 'BẬT ĐỒ SÁT (PvP)!' : 'CHẾ ĐỘ HÒA BÌNH',
      this.combatMode === 'pk' ? '#fb7185' : '#5eead4',
      12
    );
    this.emitHud(true);
  }

  public setJoystick(dx: number, dy: number): void {
    this.joyX = Math.max(-1, Math.min(1, dx));
    this.joyY = Math.max(-1, Math.min(1, dy));
    if (Math.hypot(this.joyX, this.joyY) > 0.15 && this.player.animState === 'meditate') {
      this.player.animState = 'idle';
      this.emitHud(true);
    }
  }

  public triggerDash(): void {
    if (this.phase !== 'playing') return;
    const p = this.player;
    if (p.animState === 'tribulation' || p.animState === 'dead' || p.cdDash > 0) return;

    if (p.animState === 'meditate') p.animState = 'idle';
    const norm =
      Math.hypot(this.joyX, this.joyY) > 0.15
        ? normalizeVector(this.joyX, this.joyY)
        : this.facingToVector(p.facing);
    p.dashDirX = norm.x;
    p.dashDirY = norm.y;
    p.dashTimer = 0.21;
    p.afterimageTick = 0; // Immediately emit first afterimage so 3-4 trail clearly!
    p.cdDash = SKILL_COOLDOWNS.dash;
    p.invulnTimer = Math.max(p.invulnTimer, 0.28);
    p.animState = 'dash';
    p.aimAngle = Math.atan2(norm.y, norm.x);
    p.facing = vectorToDirection4(norm.x, norm.y, p.facing);
    this.audio.playDash();
    const realm = getRealmConfig(this.realmLevel);
    this.vfx.burst(p.x, p.y, 10, [realm.auraPrimary, '#ffffff'], 40, 120, 3, true);
    this.emitHud(true);
  }

  public triggerAttack(): void {
    if (this.phase !== 'playing') return;
    const p = this.player;
    if (p.animState === 'tribulation' || p.animState === 'dead' || p.attackCooldown > 0) return;

    const cancelledMeditate = p.animState === 'meditate';
    if (cancelledMeditate) p.animState = 'idle';
    const domainBoost =
      p.domainTimer > 0 ? (this.sectId === 'blade' ? 0.56 : 0.65) : 1;
    p.comboStep = ((p.comboStep + 1) % 3) as 0 | 1 | 2;
    const isThirdHit = p.comboStep === 2;
    p.attackCooldown =
      (this.sectId === 'blade'
        ? isThirdHit
          ? 0.34
          : 0.27
        : this.sectId === 'thunder'
          ? isThirdHit
            ? 0.3
            : 0.23
          : isThirdHit
            ? 0.31
            : 0.24) * domainBoost;
    p.comboResetTimer = 1.25;
    p.animState = 'attack';
    p.animDuration = isThirdHit ? 0.26 : 0.19;
    p.animTimer = p.animDuration;

    const aimRange = this.sectId === 'thunder' ? 330 : 260;
    const aimAngle = this.getAutoAimAngle(aimRange);
    p.aimAngle = aimAngle;
    p.facing = vectorToDirection4(Math.cos(aimAngle), Math.sin(aimAngle), p.facing);

    const derived = getDerivedPlayerStats(this.realmLevel, this.upgrades, this.sectId);
    const realm = getRealmConfig(this.realmLevel);

    // -----------------------------------------------------------------------
    // SECT 2: CỬU TIÊU LÔI ĐIỆN (LÔI TU) — Ranged Lightning Bolts + Hit 3 Chain Lightning!
    // -----------------------------------------------------------------------
    if (this.sectId === 'thunder') {
      if (!isThirdHit) {
        this.audio.playSlash(((p.comboStep + 1) as 1 | 2 | 3));
        const boltDmg = Math.round((p.comboStep === 1 ? 24 : 21) * derived.attackMult);
        this.projectiles.push({
          id: this.nextId++,
          fromPlayer: true,
          fromRemote: false,
          kind: 'thunder_bolt',
          x: p.x + Math.cos(aimAngle) * 16,
          y: p.y + Math.sin(aimAngle) * 16,
          vx: Math.cos(aimAngle) * 520,
          vy: Math.sin(aimAngle) * 520,
          speed: 520,
          damage: boltDmg,
          radius: 14,
          color: '#c084fc',
          life: 0.65,
          targetEnemyId: null,
          homing: false,
        });
        this.vfx.burst(
          p.x + Math.cos(aimAngle) * 16,
          p.y - 10 + Math.sin(aimAngle) * 10,
          6,
          ['#c084fc', '#fde047', '#ffffff'],
          35,
          110,
          2.6,
          true
        );
      } else {
        // Hit 3: Chain Lightning bouncing across up to 3 nearby enemies!
        this.audio.playThunder();
        const primary = this.findNearestHostileEnemy(300);
        const chainDmg = Math.round(35 * derived.attackMult);
        if (primary) {
          const hitChain: WorldEnemy[] = [primary];
          let prevX = p.x;
          let prevY = p.y - 14;
          let cur: WorldEnemy | null = primary;
          while (cur && hitChain.length <= 3) {
            const crit = Math.random() < derived.critChance || hitChain.length === 1;
            const dmg = Math.round(chainDmg * (crit ? 1.4 : 1) * (hitChain.length === 1 ? 1 : 0.82));
            const dx = cur.x - prevX;
            const dy = cur.y - prevY;
            const d = Math.hypot(dx, dy) || 1;
            this.vfx.addLightning(prevX, prevY, cur.x, cur.y - 12, '#c084fc', false, 0.3);
            this.vfx.addLightning(prevX, prevY, cur.x, cur.y - 12, '#fde047', false, 0.22);
            this.damageEnemy(cur, dmg, crit, true, { x: dx / d, y: dy / d }, 185);
            prevX = cur.x;
            prevY = cur.y - 12;

            if (hitChain.length >= 3) break;
            let nextHop: WorldEnemy | null = null;
            let bestDist = 175;
            for (const cand of this.enemies) {
              if (!cand.alive || hitChain.includes(cand)) continue;
              const cd = Math.hypot(cand.x - cur.x, cand.y - cur.y);
              if (cd < bestDist) {
                bestDist = cd;
                nextHop = cand;
              }
            }
            if (nextHop) hitChain.push(nextHop);
            cur = nextHop;
          }
          this.hitstopTimer = Math.max(this.hitstopTimer, 0.032);
          this.shakeTrauma = Math.min(1, this.shakeTrauma + 0.22);
          p.daoIntent = Math.min(100, p.daoIntent + 10);
          p.mp = Math.min(p.maxMp, p.mp + 5);
        } else {
          // Whiff lightning arc forward so player feels immediate punch
          const tx = p.x + Math.cos(aimAngle) * 155;
          const ty = p.y + Math.sin(aimAngle) * 155;
          this.vfx.addLightning(p.x, p.y - 12, tx, ty - 12, '#c084fc', false, 0.28);
          this.vfx.addRing(tx, ty, 42, '#c084fc', 0.25);
        }
      }
      if (cancelledMeditate) this.emitHud(true);
      return;
    }

    // -----------------------------------------------------------------------
    // SECT 3: HUYẾT SÁT ĐAO MÔN (ĐAO TU) — Wide Heavy Fiery Arcs + Hit 3 Slam Heal!
    // -----------------------------------------------------------------------
    if (this.sectId === 'blade') {
      if (isThirdHit) {
        this.moveWithWorldCollision(p, Math.cos(aimAngle) * 20, Math.sin(aimAngle) * 20, 13);
        this.vfx.addDust(p.x, p.y, this.getDustBiomeAt(p.x, p.y));
      }

      const baseDmg = isThirdHit ? 42 : p.comboStep === 1 ? 28 : 25;
      const reach = isThirdHit ? 116 : 96;
      const slamX = p.x + Math.cos(aimAngle) * (isThirdHit ? 26 : 16);
      const slamY = p.y + Math.sin(aimAngle) * (isThirdHit ? 26 : 16);

      this.audio.playSlash(((p.comboStep + 1) as 1 | 2 | 3));
      this.vfx.addSlash(
        slamX,
        slamY,
        aimAngle,
        reach * (isThirdHit ? 0.8 : 0.75),
        isThirdHit ? '#ef4444' : '#f97316',
        '#fef08a',
        isThirdHit ? 'spin360' : p.comboStep === 1 ? 'right' : 'left'
      );

      if (isThirdHit) {
        this.vfx.addRing(slamX, slamY, 102, '#ef4444', 0.34, 0.16);
        this.vfx.addRing(slamX, slamY, 64, '#fb923c', 0.26, 0.12);
        this.vfx.burst(slamX, slamY, 18, ['#ef4444', '#fb923c', '#fde047'], 50, 175, 3.6, true);
      }

      // Huyết Ma Lãnh Địa passive: EVERY basic slash explodes in a fiery shockwave!
      const domainExplosion = p.domainTimer > 0;
      if (domainExplosion) {
        this.vfx.addRing(slamX, slamY, 92, '#dc2626', 0.28, 0.14);
        this.vfx.burst(slamX, slamY, 12, ['#dc2626', '#fb923c', '#fde047'], 55, 165, 3.2, true);
      }

      let landed = false;
      let landedCrit = false;
      for (const e of this.enemies) {
        if (!e.alive) continue;
        const dx = e.x - p.x;
        const dy = e.y - p.y;
        const dist = Math.hypot(dx, dy);
        const distToSlam = Math.hypot(e.x - slamX, e.y - slamY);
        const inHit =
          (dist <= reach + e.radius &&
            (isThirdHit || Math.abs(this.angleDiff(Math.atan2(dy, dx), aimAngle)) <= 1.52 || dist < 40)) ||
          (domainExplosion && distToSlam <= 96 + e.radius);
        if (inHit) {
          const crit = Math.random() < derived.critChance || isThirdHit;
          const dmg = Math.round(
            baseDmg * derived.attackMult * (crit ? 1.5 : 1) * (domainExplosion ? 1.2 : 1)
          );
          const kbDir =
            dist > 1 ? { x: dx / dist, y: dy / dist } : { x: Math.cos(aimAngle), y: Math.sin(aimAngle) };
          this.damageEnemy(e, dmg, crit, true, kbDir, isThirdHit ? 350 : 210);
          landed = true;
          if (crit) landedCrit = true;
        }
      }

      this.tryPvpMelee(aimAngle, reach, Math.round(baseDmg * derived.attackMult));

      if (landed) {
        if (isThirdHit) {
          // Hit 3 Huyết Hấp lifesteal!
          const heal = Math.max(8, Math.round(p.maxHp * 0.06));
          p.hp = Math.min(p.maxHp, p.hp + heal);
          this.vfx.addText(p.x, p.y - 42, `+${heal} HP`, '#4ade80', 12);
        }
        if (isThirdHit || landedCrit) {
          this.hitstopTimer = Math.max(this.hitstopTimer, isThirdHit ? 0.042 : 0.034);
        }
        this.shakeTrauma = Math.min(1, this.shakeTrauma + (isThirdHit ? 0.34 : landedCrit ? 0.22 : 0.14));
        p.daoIntent = Math.min(100, p.daoIntent + (isThirdHit ? 10 : 7));
        p.mp = Math.min(p.maxMp, p.mp + 4);
      }
      if (cancelledMeditate) this.emitHud(true);
      return;
    }

    // -----------------------------------------------------------------------
    // SECT 1: THANH VÂN KIẾM TÔNG (KIẾM TU) — Classic Crisp 3-Hit Sword Combo
    // -----------------------------------------------------------------------
    if (isThirdHit) {
      this.moveWithWorldCollision(p, Math.cos(aimAngle) * 16, Math.sin(aimAngle) * 16, 13);
      this.vfx.addDust(p.x, p.y, this.getDustBiomeAt(p.x, p.y));
    }

    const baseDmg = isThirdHit ? 36 : p.comboStep === 1 ? 24 : 22;
    const reach = isThirdHit ? 96 : 78;

    this.audio.playSlash(((p.comboStep + 1) as 1 | 2 | 3));
    this.vfx.addSlash(
      p.x + Math.cos(aimAngle) * (isThirdHit ? 8 : 15),
      p.y + Math.sin(aimAngle) * (isThirdHit ? 8 : 15),
      aimAngle,
      reach * (isThirdHit ? 0.72 : 0.68),
      isThirdHit ? '#facc15' : realm.auraPrimary,
      isThirdHit ? '#5eead4' : '#ffffff',
      isThirdHit ? 'spin360' : p.comboStep === 1 ? 'right' : 'left'
    );
    if (isThirdHit) {
      this.vfx.addRing(p.x, p.y, 74, '#facc15', 0.28, 0.1);
    }

    let landed = false;
    let landedCrit = false;
    for (const e of this.enemies) {
      if (!e.alive) continue;
      const dx = e.x - p.x;
      const dy = e.y - p.y;
      const dist = Math.hypot(dx, dy);
      if (dist > reach + e.radius) continue;
      const diff = Math.abs(this.angleDiff(Math.atan2(dy, dx), aimAngle));
      if (isThirdHit || diff <= 1.25 || dist < 34) {
        const crit = Math.random() < derived.critChance || isThirdHit;
        const dmg = Math.round(baseDmg * derived.attackMult * (crit ? 1.48 : 1));
        const kbDir = dist > 1 ? { x: dx / dist, y: dy / dist } : { x: Math.cos(aimAngle), y: Math.sin(aimAngle) };
        this.damageEnemy(e, dmg, crit, true, kbDir, isThirdHit ? 310 : 155);
        landed = true;
        if (crit) landedCrit = true;
      }
    }

    this.tryPvpMelee(aimAngle, reach, Math.round(baseDmg * derived.attackMult));

    if (landed) {
      if (isThirdHit || landedCrit) {
        this.hitstopTimer = Math.max(this.hitstopTimer, isThirdHit ? 0.038 : 0.032);
      }
      this.shakeTrauma = Math.min(1, this.shakeTrauma + (isThirdHit ? 0.28 : landedCrit ? 0.2 : 0.1));
      p.daoIntent = Math.min(100, p.daoIntent + (isThirdHit ? 9 : 6));
      p.mp = Math.min(p.maxMp, p.mp + 4);
    }
    if (cancelledMeditate) this.emitHud(true);
  }

  public triggerSkill(skillId: SkillId): void {
    if (this.phase !== 'playing') return;
    const p = this.player;
    if (p.animState === 'tribulation' || p.animState === 'dead') return;

    if (!isSkillUnlocked(skillId, this.realmLevel)) {
      const req = skillId === 'sword_rain' ? 'Trúc Cơ Kỳ' : 'Kim Đan Kỳ';
      this.vfx.addText(p.x, p.y - 36, `Cần đột phá ${req}!`, '#fda4af', 12);
      return;
    }

    if (p.animState === 'meditate') p.animState = 'idle';
    const derived = getDerivedPlayerStats(this.realmLevel, this.upgrades, this.sectId);
    const realm = getRealmConfig(this.realmLevel);

    // -----------------------------------------------------------------------
    // SKILL 1 ('swords' slot)
    // -----------------------------------------------------------------------
    if (skillId === 'swords') {
      if (p.cdSwords > 0 || p.mp < SKILL_MP_COSTS.swords) return;
      p.cdSwords = SKILL_COOLDOWNS.swords;
      p.mp -= SKILL_MP_COSTS.swords;
      p.animState = 'skill';
      p.animDuration = 0.28;
      p.animTimer = p.animDuration;
      const aim = this.getAutoAimAngle(360);
      p.aimAngle = aim;
      p.facing = vectorToDirection4(Math.cos(aim), Math.sin(aim), p.facing);

      if (this.sectId === 'thunder') {
        // Lôi Cầu Truy Kích — 3 slow homing AoE exploding lightning orbs!
        const target = this.findNearestHostileEnemy(400);
        this.audio.playThunder();
        for (let i = 0; i < 3; i++) {
          const spread = (i - 1) * 0.44;
          const a = aim + spread;
          this.projectiles.push({
            id: this.nextId++,
            fromPlayer: true,
            fromRemote: false,
            kind: 'thunder_orb',
            x: p.x + Math.cos(a) * 18,
            y: p.y + Math.sin(a) * 18,
            vx: Math.cos(a) * 225,
            vy: Math.sin(a) * 225,
            speed: 245,
            damage: Math.round(32 * derived.attackMult),
            radius: 15,
            color: '#a855f7',
            life: 2.3,
            targetEnemyId: target?.id ?? null,
            homing: true,
            aoeRadius: 78,
          });
        }
        this.vfx.addRing(p.x, p.y, 48, '#c084fc', 0.32);
        this.vfx.addText(p.x, p.y - 38, 'LÔI CẦU TRUY KÍCH!', '#e9d5ff', 12);
        this.emitHud(true);
        return;
      }

      if (this.sectId === 'blade') {
        // Liệt Hỏa Đao Mang — Huge piercing fiery crescent wave slicing through a line!
        this.audio.playSlash(3);
        this.projectiles.push({
          id: this.nextId++,
          fromPlayer: true,
          fromRemote: false,
          kind: 'blade_wave',
          x: p.x + Math.cos(aim) * 24,
          y: p.y + Math.sin(aim) * 24,
          vx: Math.cos(aim) * 370,
          vy: Math.sin(aim) * 370,
          speed: 370,
          damage: Math.round(48 * derived.attackMult),
          radius: 38,
          color: '#f97316',
          life: 1.05,
          targetEnemyId: null,
          homing: false,
          piercing: true,
          hitIds: new Set<string>(),
        });
        this.vfx.addRing(p.x, p.y, 52, '#f97316', 0.3);
        this.vfx.addText(p.x, p.y - 38, 'LIỆT HỎA ĐAO MANG!', '#fed7aa', 12);
        this.emitHud(true);
        return;
      }

      // Kiếm Tu: Ngự Kiếm Truy Hồn
      const count = 3 + Math.min(2, this.realmLevel);
      const target = this.findNearestHostileEnemy(380);
      this.audio.playSkillSwords();
      for (let i = 0; i < count; i++) {
        const spread = (i - (count - 1) / 2) * 0.28;
        const a = aim + spread;
        this.projectiles.push({
          id: this.nextId++,
          fromPlayer: true,
          fromRemote: false,
          kind: 'flying_sword',
          x: p.x + Math.cos(a) * 18,
          y: p.y + Math.sin(a) * 18,
          vx: Math.cos(a) * 380,
          vy: Math.sin(a) * 380,
          speed: 410,
          damage: Math.round(28 * derived.attackMult),
          radius: 14,
          color: realm.auraPrimary,
          life: 1.5,
          targetEnemyId: target?.id ?? null,
          homing: true,
        });
      }
      this.vfx.addRing(p.x, p.y, 44, realm.auraPrimary, 0.3);
      this.emitHud(true);
      return;
    }

    // -----------------------------------------------------------------------
    // SKILL 2 ('sword_rain' slot — Trúc Cơ)
    // -----------------------------------------------------------------------
    if (skillId === 'sword_rain') {
      if (p.cdSwordRain > 0 || p.mp < SKILL_MP_COSTS.sword_rain) return;
      p.cdSwordRain = SKILL_COOLDOWNS.sword_rain;
      p.mp -= SKILL_MP_COSTS.sword_rain;
      p.animState = 'skill';
      p.animDuration = 0.32;
      p.animTimer = p.animDuration;
      const target = this.findNearestHostileEnemy(360);
      const aim = this.getAutoAimAngle(360);
      p.aimAngle = aim;
      p.facing = vectorToDirection4(Math.cos(aim), Math.sin(aim), p.facing);

      if (this.sectId === 'thunder') {
        // Cửu Thiên Thần Lôi — Colossal purple sky lightning pillar + stun!
        const tx = target ? target.x : p.x + Math.cos(aim) * 145;
        const ty = target ? target.y : p.y + Math.sin(aim) * 145;
        this.vfx.addLightning(tx, ty - 290, tx, ty, '#a855f7', true, 0.55);
        this.vfx.addLightning(tx - 8, ty - 290, tx + 4, ty, '#fde047', true, 0.46);
        this.vfx.addLightning(tx + 8, ty - 290, tx - 4, ty, '#ffffff', false, 0.38);
        this.vfx.addRing(tx, ty, 114, '#c084fc', 0.5, 0.24);
        this.vfx.addRing(tx, ty, 70, '#fde047', 0.38, 0.16);
        this.vfx.burst(tx, ty, 28, ['#c084fc', '#fde047', '#ffffff'], 65, 220, 4, true);
        this.audio.playThunder();
        this.shakeTrauma = Math.min(1, this.shakeTrauma + 0.45);
        this.hitstopTimer = Math.max(this.hitstopTimer, 0.038);

        for (const e of this.enemies) {
          if (!e.alive) continue;
          const dx = e.x - tx;
          const dy = e.y - ty;
          const dist = Math.hypot(dx, dy);
          if (dist <= 114 + e.radius) {
            e.stunTimer = Math.max(e.stunTimer, e.isBoss ? 1.1 : 2.2);
            const dir = dist > 1 ? { x: dx / dist, y: dy / dist } : { x: 0, y: 1 };
            this.damageEnemy(e, Math.round(78 * derived.attackMult), true, true, dir, 260);
          }
        }
        this.vfx.addText(tx, ty - 48, 'CỬU THIÊN THẦN LÔI!', '#e9d5ff', 13);
        this.emitHud(true);
        return;
      }

      if (this.sectId === 'blade') {
        // Toàn Phong Hỏa Đao — 1.5s spinning fiery whirlwind pulling mobs gently inward!
        p.whirlwindTimer = 1.5;
        p.whirlwindTick = 0.04;
        this.audio.playDomainExpansion();
        this.vfx.addRing(p.x, p.y, 125, '#f97316', 0.42, 0.18);
        this.vfx.addText(p.x, p.y - 42, 'TOÀN PHONG HỎA ĐAO!', '#fed7aa', 13);
        this.emitHud(true);
        return;
      }

      // Kiếm Tu: Vạn Kiếm Quy Tông
      const tx = target ? target.x : p.x + Math.cos(aim) * 130;
      const ty = target ? target.y : p.y + Math.sin(aim) * 130;
      this.vfx.addSwordRainZone(tx, ty, 96, Math.round(34 * derived.attackMult), true, '#38bdf8');
      this.vfx.addText(tx, ty - 42, 'VẠN KIẾM QUY TÔNG!', '#7dd3fc', 12);
      this.audio.playDomainExpansion();
      this.emitHud(true);
      return;
    }

    // -----------------------------------------------------------------------
    // SKILL 3 ('thunder_chain' slot)
    // -----------------------------------------------------------------------
    if (skillId === 'thunder_chain') {
      if (p.cdThunder > 0 || p.mp < SKILL_MP_COSTS.thunder_chain) return;
      p.cdThunder = SKILL_COOLDOWNS.thunder_chain;
      p.mp -= SKILL_MP_COSTS.thunder_chain;
      p.animState = 'skill';
      p.animDuration = 0.3;
      p.animTimer = p.animDuration;

      const target = this.findNearestHostileEnemy(320);
      const aim = this.getAutoAimAngle(320);
      p.aimAngle = aim;
      p.facing = vectorToDirection4(Math.cos(aim), Math.sin(aim), p.facing);
      const oldX = p.x;
      const oldY = p.y;

      if (this.sectId === 'thunder') {
        // Lôi Quang Độn — Transform into lightning dashing 165px leaving electric trail!
        const destX = p.x + Math.cos(aim) * 165;
        const destY = p.y + Math.sin(aim) * 165;
        for (let step = 1; step <= 6; step++) {
          const sx = oldX + ((destX - oldX) * step) / 6;
          const sy = oldY + ((destY - oldY) * step) / 6;
          if (!isPointBlockedByTerrain(sx, sy, this.map)) {
            const safe = resolvePropCollisions(sx, sy, 14, this.map.props);
            p.x = safe.x;
            p.y = safe.y;
          }
        }
        p.invulnTimer = Math.max(p.invulnTimer, 0.42);
        this.vfx.addLightning(oldX, oldY - 12, p.x, p.y - 12, '#c084fc', true, 0.48);
        this.vfx.addLightning(oldX, oldY - 18, p.x, p.y - 6, '#fde047', false, 0.42);
        this.vfx.addRing(oldX, oldY, 55, '#c084fc', 0.35);
        this.vfx.addRing(p.x, p.y, 75, '#fde047', 0.35);
        this.audio.playThunder();

        // Damage all enemies along the lightning path!
        const segDx = p.x - oldX;
        const segDy = p.y - oldY;
        const segLenSq = Math.max(1, segDx * segDx + segDy * segDy);
        for (const e of this.enemies) {
          if (!e.alive) continue;
          const t = Math.max(0, Math.min(1, ((e.x - oldX) * segDx + (e.y - oldY) * segDy) / segLenSq));
          const projX = oldX + segDx * t;
          const projY = oldY + segDy * t;
          const dist = Math.hypot(e.x - projX, e.y - projY);
          if (dist <= 62 + e.radius) {
            e.stunTimer = Math.max(e.stunTimer, e.isBoss ? 0.6 : 1.5);
            this.vfx.addLightning(projX, projY - 10, e.x, e.y - 10, '#fde047', false, 0.28);
            this.damageEnemy(e, Math.round(48 * derived.attackMult), true, true, { x: Math.cos(aim), y: Math.sin(aim) }, 220);
          }
        }
        this.vfx.addText(p.x, p.y - 38, 'LÔI QUANG ĐỘN!', '#e9d5ff', 12);
        this.emitHud(true);
        return;
      }

      if (this.sectId === 'blade') {
        // Bá Thể Xung Phong — Heavy forward charge knocking mobs aside + Qi Shield!
        const destX = p.x + Math.cos(aim) * 145;
        const destY = p.y + Math.sin(aim) * 145;
        for (let step = 1; step <= 6; step++) {
          const sx = oldX + ((destX - oldX) * step) / 6;
          const sy = oldY + ((destY - oldY) * step) / 6;
          if (!isPointBlockedByTerrain(sx, sy, this.map)) {
            const safe = resolvePropCollisions(sx, sy, 14, this.map.props);
            p.x = safe.x;
            p.y = safe.y;
          }
        }
        const shieldAmt = Math.round(p.maxHp * 0.35);
        p.shieldHp = shieldAmt;
        p.maxShieldHp = shieldAmt;
        p.shieldTimer = 5.5;
        p.invulnTimer = Math.max(p.invulnTimer, 0.35);
        this.audio.playHit(true);
        this.vfx.addRing(p.x, p.y, 108, '#fb923c', 0.42, 0.18);
        this.vfx.burst(p.x, p.y, 22, ['#ef4444', '#fb923c', '#fde047'], 55, 195, 3.6, true);

        const segDx = p.x - oldX;
        const segDy = p.y - oldY;
        const segLenSq = Math.max(1, segDx * segDx + segDy * segDy);
        let hitAny = false;
        for (const e of this.enemies) {
          if (!e.alive) continue;
          const t = Math.max(0, Math.min(1, ((e.x - oldX) * segDx + (e.y - oldY) * segDy) / segLenSq));
          const projX = oldX + segDx * t;
          const projY = oldY + segDy * t;
          const dist = Math.hypot(e.x - projX, e.y - projY);
          if (dist <= 78 + e.radius) {
            const kdx = e.x - projX;
            const kdy = e.y - projY;
            const kd = Math.hypot(kdx, kdy) || 1;
            this.damageEnemy(e, Math.round(45 * derived.attackMult), true, true, { x: kdx / kd, y: kdy / kd }, 370);
            hitAny = true;
          }
        }
        if (hitAny) {
          this.hitstopTimer = Math.max(this.hitstopTimer, 0.036);
          this.shakeTrauma = Math.min(1, this.shakeTrauma + 0.32);
        }
        this.vfx.addText(p.x, p.y - 40, `BÁ THỂ XUNG PHONG · +${shieldAmt} GIÁP!`, '#fed7aa', 12);
        this.emitHud(true);
        return;
      }

      // Kiếm Tu: Lôi Độn · Tỏa Tiên
      const destX = target ? target.x - Math.cos(aim) * 44 : p.x + Math.cos(aim) * 130;
      const destY = target ? target.y - Math.sin(aim) * 44 : p.y + Math.sin(aim) * 130;

      if (!isPointBlockedByTerrain(destX, destY, this.map)) {
        const safe = resolvePropCollisions(destX, destY, 14, this.map.props);
        p.x = safe.x;
        p.y = safe.y;
      }
      p.invulnTimer = Math.max(p.invulnTimer, 0.35);
      this.vfx.addLightning(oldX, oldY - 12, p.x, p.y - 12, '#c084fc', false, 0.35);
      this.vfx.addRing(p.x, p.y, 115, '#c084fc', 0.4, 0.15);
      this.audio.playThunder();

      let hitAny = false;
      for (const e of this.enemies) {
        if (!e.alive) continue;
        const dx = e.x - p.x;
        const dy = e.y - p.y;
        const dist = Math.hypot(dx, dy);
        if (dist <= 125 + e.radius) {
          e.stunTimer = Math.max(e.stunTimer, e.isBoss ? 1.2 : 2.6);
          this.vfx.addLightning(p.x, p.y - 14, e.x, e.y - 14, '#fde047', false, 0.32);
          const dir = dist > 1 ? { x: dx / dist, y: dy / dist } : { x: Math.cos(aim), y: Math.sin(aim) };
          this.damageEnemy(e, Math.round(42 * derived.attackMult), true, true, dir, 290);
          hitAny = true;
        }
      }
      if (hitAny) {
        this.hitstopTimer = Math.max(this.hitstopTimer, 0.036);
        this.shakeTrauma = Math.min(1, this.shakeTrauma + 0.3);
      }
      this.vfx.addText(p.x, p.y - 38, 'LÔI ĐỘN · TỎA TIÊN!', '#e9d5ff', 12);
      this.emitHud(true);
      return;
    }

    // -----------------------------------------------------------------------
    // ULTIMATE ('taiji_domain' slot — Kim Đan)
    // -----------------------------------------------------------------------
    if (skillId === 'taiji_domain') {
      if (p.daoIntent < 100) {
        this.vfx.addText(p.x, p.y - 36, 'Chưa đủ 100% Đạo Ý!', '#fde047', 12);
        return;
      }
      p.daoIntent = 0;
      p.domainTimer = TAIJI_DOMAIN_DURATION;
      p.domainAttackTick = 0.2;
      p.animState = 'skill';
      p.animDuration = 0.38;
      p.animTimer = p.animDuration;
      p.aimAngle = this.getAutoAimAngle(260);
      p.invulnTimer = Math.max(p.invulnTimer, 0.8);
      this.hitstopTimer = Math.max(this.hitstopTimer, 0.04);
      this.shakeTrauma = 0.65;
      this.audio.playDomainExpansion();

      const ringColor =
        this.sectId === 'thunder' ? '#c084fc' : this.sectId === 'blade' ? '#ef4444' : '#facc15';
      this.vfx.addRing(p.x, p.y, 195, ringColor, 0.55, 0.2);

      for (const e of this.enemies) {
        if (!e.alive) continue;
        const dx = e.x - p.x;
        const dy = e.y - p.y;
        const dist = Math.hypot(dx, dy);
        if (dist <= 190 + e.radius) {
          const dir = dist > 1 ? { x: dx / dist, y: dy / dist } : { x: 1, y: 0 };
          this.damageEnemy(e, Math.round(35 * derived.attackMult), true, true, dir, 330);
        }
      }

      if (this.sectId === 'thunder') {
        this.showBanner('MỞ LÔI TRÌ LÃNH ĐỊA!', 'Thiên Lôi giáng xuống liên tục trong 6 giây', 'violet', 2.4);
      } else if (this.sectId === 'blade') {
        this.showBanner('MỞ HUYẾT MA LÃNH ĐỊA!', 'Cuồng tốc & mỗi đòn đao bùng nổ hỏa chấn 6 giây', 'crimson', 2.4);
      } else {
        this.showBanner('MỞ KIẾM VỰC · THÁI CỰC TRẬN!', 'Tăng tốc đánh & tự phóng kiếm khí trong 6 giây', 'gold', 2.2);
      }
      this.emitHud(true);
    }
  }

  public toggleMeditate(): void {
    if (this.phase !== 'playing') return;
    const p = this.player;
    if (p.animState === 'tribulation' || p.animState === 'dead') return;
    if (p.animState === 'meditate') {
      p.animState = 'idle';
      this.emitHud(true);
      return;
    }
    this.joyX = 0;
    this.joyY = 0;
    p.vx = 0;
    p.vy = 0;
    p.animTimer = 0;
    p.dashTimer = 0;
    p.facing = 'down';
    p.animState = 'meditate';
    this.vfx.addRing(p.x, p.y, 52, getRealmConfig(this.realmLevel).auraPrimary, 0.45);
    this.vfx.addText(p.x, p.y - 42, 'TỌA THIỀN · HẤP THỤ LINH KHÍ', '#5eead4', 12);
    this.audio.playHeal();
    this.emitHud(true);
  }

  public triggerBreakthrough(): void {
    if (this.phase !== 'playing') return;
    if (!canBreakthrough(this.realmLevel, this.tuVi)) return;
    const p = this.player;
    if (p.animState === 'tribulation' || p.animState === 'dead') return;

    this.joyX = 0;
    this.joyY = 0;
    p.vx = 0;
    p.vy = 0;
    p.animState = 'tribulation';
    p.invulnTimer = 3.2;
    this.tribulationTimer = 2.5;
    this.tribulationStrikesLeft = 3;
    this.tribulationNextStrike = 0.3;

    const next = getNextRealmConfig(this.realmLevel);
    this.showBanner(
      'THIÊN KIẾP GIÁNG LÂM!',
      `Độ Lôi Kiếp đột phá ${next?.name ?? 'Cảnh Giới Mới'}`,
      'violet',
      2.6
    );
    this.audio.playDomainExpansion();
    this.emitHud(true);
  }

  public interactNearbyNpc(): void {
    if (this.phase !== 'playing') return;
    const npc = this.findNearbyNpc();
    if (!npc) return;
    if (npc.role === 'boatman') {
      this.openWorldMap();
      return;
    }
    this.joyX = 0;
    this.joyY = 0;
    this.activeNpcRole = npc.role;
    this.phase = 'npc';
    this.syncBodyState();
    this.emitHud(true);
  }

  public openMerchantShop(): void {
    if (this.phase !== 'playing' && this.phase !== 'paused') return;
    this.joyX = 0;
    this.joyY = 0;
    this.activeNpcRole = 'merchant';
    this.phase = 'npc';
    this.syncBodyState();
    this.emitHud(true);
  }

  public claimQuest(questId: string): void {
    const q = this.quests.find((item) => item.id === questId);
    if (!q || !q.completed || q.claimed) return;
    q.claimed = true;
    this.tuVi += q.rewardTuVi;
    this.spiritStones += q.rewardStones;
    this.audio.playBreakthrough();
    this.vfx.addText(
      this.player.x,
      this.player.y - 38,
      `+${q.rewardTuVi} Tu Vi · +${q.rewardStones} Linh Thạch`,
      '#fde047',
      12
    );
    this.persist();
    this.emitHud(true);
  }

  public buyUpgrade(id: UpgradeId): void {
    const cur = this.upgrades[id];
    if (cur >= MAX_UPGRADE_LEVEL) return;
    const cost = getUpgradeCost(id, cur);
    if (this.spiritStones < cost) return;
    this.spiritStones -= cost;
    this.upgrades = { ...this.upgrades, [id]: cur + 1 };
    const derived = getDerivedPlayerStats(this.realmLevel, this.upgrades, this.sectId);
    const hpDiff = derived.maxHp - this.player.maxHp;
    this.player.maxHp = derived.maxHp;
    this.player.maxMp = derived.maxMp;
    if (hpDiff > 0) this.player.hp = Math.min(derived.maxHp, this.player.hp + hpDiff);
    this.audio.playBreakthrough();
    this.persist();
    this.emitHud(true);
  }

  public buyPill(kind: 'hp' | 'mp'): void {
    const cost = kind === 'hp' ? HP_PILL_COST : MP_PILL_COST;
    if (this.spiritStones < cost) return;
    this.spiritStones -= cost;
    if (kind === 'hp') this.hpPills += 1;
    else this.mpPills += 1;
    this.audio.playPickup(true);
    this.persist();
    this.emitHud(true);
  }

  public usePill(kind: 'hp' | 'mp'): void {
    if (this.player.animState === 'dead') return;
    if (kind === 'hp') {
      if (this.hpPills <= 0 || this.player.hp >= this.player.maxHp) return;
      this.hpPills -= 1;
      const heal = Math.round(this.player.maxHp * 0.55);
      this.player.hp = Math.min(this.player.maxHp, this.player.hp + heal);
      this.vfx.addText(this.player.x, this.player.y - 34, `+${heal} HP`, '#4ade80', 13);
    } else {
      if (this.mpPills <= 0 || this.player.mp >= this.player.maxMp) return;
      this.mpPills -= 1;
      const restore = Math.round(this.player.maxMp * 0.65);
      this.player.mp = Math.min(this.player.maxMp, this.player.mp + restore);
      this.vfx.addText(this.player.x, this.player.y - 34, `+${restore} MP`, '#38bdf8', 13);
    }
    this.audio.playHeal();
    this.persist();
    this.emitHud(true);
  }

  public sendWorldChat(text: string): void {
    const clean = text.trim();
    if (!clean) return;
    const realm = getRealmConfig(this.realmLevel);
    this.network.sendChat(this.player.name, realm.shortName, clean);
    this.player.chatBubble = clean.slice(0, 48);
    this.player.chatBubbleTimer = 3.6;
    this.emitHud(true);
  }

  // ---------------------------------------------------------------------------
  // MAIN 60FPS LOOP
  // ---------------------------------------------------------------------------
  private loop = (ts: number): void => {
    const dt = clampDt((ts - this.lastTimestamp) / 1000);
    this.lastTimestamp = ts;

    const isStaticModal =
      this.phase === 'world_map' ||
      this.phase === 'paused' ||
      this.phase === 'npc' ||
      this.phase === 'sect_select';

    if (!isStaticModal) {
      this.worldTime += dt;
      if (this.phase === 'title') {
        this.updateTitleAmbient(dt);
      } else if (this.phase === 'playing') {
        this.updatePlaying(dt);
      }
      this.render();
    }

    if (this.phase === 'playing') {
      this.hudEmitAccum += dt;
      if (this.hudEmitAccum >= 0.24) {
        this.hudEmitAccum = 0;
        this.emitHud(false);
      }
    }

    this.rafId = requestAnimationFrame(this.loop);
  };

  private updateTitleAmbient(dt: number): void {
    const boss = this.enemies.find((e) => e.isBoss);
    this.network.update(dt, {
      bossAlive: Boolean(boss?.alive),
      bossPosition: boss ? { x: boss.x, y: boss.y } : this.zoneConfig.bossAltarCenter,
      activeMonsters: [],
    });
    updateSecondaryMotion(
      this.localMotion,
      this.player.x,
      this.player.y,
      0,
      0,
      'idle',
      this.player.aimAngle,
      this.worldTime,
      dt
    );
    this.syncRemoteSecondaryMotion(dt, false);
    this.wildlife.update(dt, this.player.x, this.player.y, this.worldTime);
    this.updateAmbientParticles(dt, this.zoneConfig.defaultAmbient);
    this.cameraX = Math.max(
      0,
      Math.min(
        this.map.width - this.viewW,
        this.zoneConfig.safeCenter.x - this.viewW * 0.5 + Math.sin(this.worldTime * 0.35) * 55
      )
    );
    this.cameraY = Math.max(
      0,
      Math.min(
        this.map.height - this.viewH,
        this.zoneConfig.safeCenter.y - 35 - this.viewH * 0.5 + Math.cos(this.worldTime * 0.28) * 26
      )
    );
  }

  private getDustBiomeAt(x: number, y: number): DustBiome {
    if (this.zoneId === 'huyen_bang_coc') return 'snow';
    const region = getRegionAt(x, y, this.zoneId);
    if (region.id === 'thanh_van_tran' || region.id === 'ben_linh_chu') return 'stone';
    if (region.id === 'co_kiem_dan') return 'altar';
    return 'earth';
  }

  private getOrCreateRemoteMotion(bot: RemotePlayerState): SecondaryMotionState {
    let st = this.remoteMotions.get(bot.id);
    if (!st) {
      st = createSecondaryMotionState(bot.x, bot.y);
      this.remoteMotions.set(bot.id, st);
    }
    return st;
  }

  private syncRemoteSecondaryMotion(dt: number, emitDust: boolean): void {
    for (const bot of this.network.getRemotePlayers()) {
      if (bot.respawnTimer > 0) continue;
      const st = this.getOrCreateRemoteMotion(bot);
      const aim = bot.lastSkillTarget
        ? Math.atan2(bot.lastSkillTarget.y - bot.y, bot.lastSkillTarget.x - bot.x)
        : Math.hypot(bot.vx, bot.vy) > 5
          ? Math.atan2(bot.vy, bot.vx)
          : Math.PI * 0.5;
      updateSecondaryMotion(st, bot.x, bot.y, bot.vx, bot.vy, bot.animState, aim, this.worldTime, dt);

      if (emitDust && bot.animState === 'dash' && Math.hypot(bot.vx, bot.vy) > 120) {
        const nextDash = (this.remoteDashTicks.get(bot.id) ?? 0) - dt;
        if (nextDash <= 0) {
          this.remoteDashTicks.set(bot.id, 0.055);
          const realm = getRealmConfig(bot.realmLevel);
          const dashAng = Math.atan2(bot.vy, bot.vx);
          const lean = Math.max(-0.34, Math.min(0.34, Math.cos(dashAng) * 0.34));
          this.vfx.addPoseAfterimage(bot.x, bot.y, lean, 1.18, 0.87, realm.auraPrimary, 0.24);
        } else {
          this.remoteDashTicks.set(bot.id, nextDash);
        }
      } else if (emitDust && bot.animState === 'run' && Math.hypot(bot.vx, bot.vy) > 25) {
        const nextTick = (this.remoteDustTicks.get(bot.id) ?? 0) - dt;
        if (nextTick <= 0) {
          this.remoteDustTicks.set(bot.id, 0.22);
          this.vfx.addDust(bot.x, bot.y, this.getDustBiomeAt(bot.x, bot.y));
        } else {
          this.remoteDustTicks.set(bot.id, nextTick);
        }
      }
    }
  }

  private updateAmbientParticles(dt: number, theme: AmbientParticleTheme): void {
    const w = this.viewW || 844;
    const h = this.viewH || 420;
    for (let i = 0; i < this.ambientParticles.length; i++) {
      const pt = this.ambientParticles[i];
      pt.phase += dt * 2.1;
      if (theme === 'petals') {
        pt.x += (12 + Math.sin(pt.phase) * 10) * dt;
        pt.y += (14 + Math.cos(pt.phase * 0.7) * 5) * dt;
      } else if (theme === 'bamboo') {
        pt.x -= (32 + Math.sin(pt.phase) * 8) * dt;
        pt.y += (26 + Math.cos(pt.phase) * 6) * dt;
      } else if (theme === 'embers') {
        pt.x += Math.sin(pt.phase * 1.4) * 14 * dt;
        pt.y -= (22 + (i % 5) * 4) * dt;
      } else {
        // snow
        pt.x += (-14 + Math.sin(pt.phase) * 12) * dt;
        pt.y += (28 + (i % 4) * 6) * dt;
      }
      if (pt.x < -12) pt.x = w + 10;
      if (pt.x > w + 12) pt.x = -10;
      if (pt.y < -12) pt.y = h + 10;
      if (pt.y > h + 12) pt.y = -10;
    }
  }

  private updatePlaying(dt: number): void {
    if (this.bannerTimer > 0) {
      this.bannerTimer -= dt;
      if (this.bannerTimer <= 0) {
        this.bannerTitle = null;
        this.bannerSubtitle = null;
      }
    }

    this.shakeTrauma = Math.max(0, this.shakeTrauma - dt * 2.2);

    if (this.hitstopTimer > 0) {
      this.hitstopTimer -= dt;
      return;
    }

    this.updateLocalPlayer(dt);
    this.updateCamera(dt);
    this.updateEnemies(dt);
    this.updateBossTelegraphs(dt);
    this.updateNetworkAndBotCombat(dt);
    this.updateSwordRainZones(dt);
    this.updateFallingSwords(dt);
    this.updateProjectiles(dt);
    this.updateDrops(dt);
    this.wildlife.update(dt, this.player.x, this.player.y, this.worldTime);
    this.vfx.update(dt);
    const pRegion = getRegionAt(this.player.x, this.player.y, this.zoneId);
    this.updateAmbientParticles(dt, pRegion.ambient);
  }

  private updateLocalPlayer(dt: number): void {
    const p = this.player;
    const derived = getDerivedPlayerStats(this.realmLevel, this.upgrades, this.sectId);
    p.maxHp = derived.maxHp;
    p.maxMp = derived.maxMp;

    p.attackCooldown = Math.max(0, p.attackCooldown - dt);
    p.comboResetTimer = Math.max(0, p.comboResetTimer - dt);
    if (p.comboResetTimer <= 0) p.comboStep = 0;
    p.cdDash = Math.max(0, p.cdDash - dt);
    p.cdSwords = Math.max(0, p.cdSwords - dt);
    p.cdSwordRain = Math.max(0, p.cdSwordRain - dt);
    p.cdThunder = Math.max(0, p.cdThunder - dt);
    p.hitFlashTimer = Math.max(0, p.hitFlashTimer - dt);
    p.invulnTimer = Math.max(0, p.invulnTimer - dt);
    if (p.shieldTimer > 0) {
      p.shieldTimer -= dt;
      if (p.shieldTimer <= 0) {
        p.shieldHp = 0;
        p.maxShieldHp = 0;
      }
    }
    if (p.chatBubbleTimer > 0) {
      p.chatBubbleTimer -= dt;
      if (p.chatBubbleTimer <= 0) p.chatBubble = null;
    }

    // Passive MP regen + Safe-zone Qi Fountain / Ice Spire bonus regen!
    const nearFountain = Math.hypot(p.x - this.zoneConfig.safeCenter.x, p.y - this.zoneConfig.safeCenter.y) < 160;
    p.mp = Math.min(p.maxMp, p.mp + (derived.mpRegenPerSec + (nearFountain ? 10 : 0)) * dt);
    if (nearFountain) {
      p.hp = Math.min(p.maxHp, p.hp + 12 * dt);
    }

    // Active Đao Tu Whirlwind (Toàn Phong Hỏa Đao) — spins 1.5s, gently pulls mobs inward & slashes!
    if (p.whirlwindTimer > 0) {
      p.whirlwindTimer = Math.max(0, p.whirlwindTimer - dt);
      p.whirlwindTick -= dt;
      if (p.whirlwindTick <= 0) {
        p.whirlwindTick = 0.22;
        const spinAng = this.worldTime * 14;
        this.vfx.addSlash(p.x, p.y, spinAng, 86, '#ef4444', '#fde047', 'spin360');
        this.vfx.addRing(p.x, p.y, 108, '#fb923c', 0.22, 0.1);
        this.audio.playSlash(2);
        for (const e of this.enemies) {
          if (!e.alive) continue;
          const dx = p.x - e.x;
          const dy = p.y - e.y;
          const dist = Math.hypot(dx, dy);
          if (dist <= 148 + e.radius) {
            if (!e.isBoss && dist > 38) {
              const pull = Math.min(26, dist - 32);
              this.moveWithWorldCollision(e, (dx / dist) * pull, (dy / dist) * pull, e.radius * 0.8);
            }
            if (dist <= 118 + e.radius) {
              const crit = Math.random() < derived.critChance;
              this.damageEnemy(e, Math.round(24 * derived.attackMult * (crit ? 1.4 : 1)), crit, true);
            }
          }
        }
      }
    }

    // Active Ultimate Domain per Sect (6 seconds)
    if (p.domainTimer > 0) {
      p.domainTimer = Math.max(0, p.domainTimer - dt);
      p.domainAttackTick -= dt;
      if (p.domainAttackTick <= 0) {
        if (this.sectId === 'thunder') {
          // Lôi Trì Lãnh Địa: sky lightning strikes random enemy inside domain every 0.45s!
          p.domainAttackTick = 0.45;
          const inside = this.enemies.filter(
            (e) => e.alive && Math.hypot(e.x - p.x, e.y - p.y) <= 215
          );
          if (inside.length > 0) {
            const target = inside[Math.floor(Math.random() * inside.length)];
            this.vfx.addLightning(target.x, target.y - 230, target.x, target.y, '#c084fc', false, 0.34);
            this.vfx.addLightning(target.x + 4, target.y - 230, target.x, target.y, '#fde047', false, 0.25);
            this.vfx.addRing(target.x, target.y, 52, '#c084fc', 0.28, 0.14);
            this.audio.playThunder();
            this.damageEnemy(target, Math.round(34 * derived.attackMult), Math.random() < 0.35, true);
          }
        } else if (this.sectId === 'blade') {
          // Huyết Ma Lãnh Địa: rising hellfire embers + passive burn pulse around caster
          p.domainAttackTick = 0.4;
          const ang = Math.random() * Math.PI * 2;
          const r = 30 + Math.random() * 145;
          this.vfx.burst(
            p.x + Math.cos(ang) * r,
            p.y + Math.sin(ang) * r * 0.72,
            5,
            ['#ef4444', '#fb923c', '#fde047'],
            25,
            85,
            3,
            true
          );
          for (const e of this.enemies) {
            if (!e.alive) continue;
            if (Math.hypot(e.x - p.x, e.y - p.y) <= 180 + e.radius) {
              this.damageEnemy(e, Math.round(14 * derived.attackMult), false, true);
            }
          }
        } else {
          // Thái Cực Kiếm Vực: auto-fires golden flying sword at enemies inside!
          p.domainAttackTick = 0.42;
          const target = this.findNearestHostileEnemy(210);
          if (target) {
            const ang = Math.atan2(target.y - p.y, target.x - p.x);
            this.projectiles.push({
              id: this.nextId++,
              fromPlayer: true,
              fromRemote: false,
              kind: 'flying_sword',
              x: p.x + Math.cos(ang) * 20,
              y: p.y + Math.sin(ang) * 20,
              vx: Math.cos(ang) * 440,
              vy: Math.sin(ang) * 440,
              speed: 460,
              damage: Math.round(24 * derived.attackMult),
              radius: 14,
              color: '#facc15',
              life: 0.9,
              targetEnemyId: target.id,
              homing: true,
            });
            this.vfx.addSlash(target.x, target.y, ang, 38, '#facc15', '#5eead4');
          }
        }
      }
    }

    // 1. Heavenly Tribulation Lôi Kiếp Breakthrough Sequence!
    if (p.animState === 'tribulation') {
      this.tribulationTimer -= dt;
      this.tribulationNextStrike -= dt;
      if (this.tribulationStrikesLeft > 0 && this.tribulationNextStrike <= 0) {
        this.tribulationStrikesLeft -= 1;
        this.tribulationNextStrike = 0.72;
        this.vfx.addLightning(
          p.x + (Math.random() - 0.5) * 24,
          p.y - 280,
          p.x,
          p.y,
          this.tribulationStrikesLeft === 0 ? '#facc15' : '#c084fc',
          true,
          0.42
        );
        this.vfx.addRing(p.x, p.y, 120, '#fde047', 0.45, 0.25);
        this.vfx.burst(p.x, p.y, 24, ['#fde047', '#e9d5ff', '#ffffff', '#38bdf8'], 70, 220, 4, true);
        this.shakeTrauma = 0.85;
        this.audio.playThunder();
        this.vfx.addText(
          p.x,
          p.y - 44,
          this.tribulationStrikesLeft === 0 ? 'CỬU THIÊN LÔI KIẾP · ĐỘT PHÁ!' : 'THIÊN LÔI RÈN CỐT!',
          '#fde047',
          13
        );
      }
      if (this.tribulationTimer <= 0) {
        this.completeBreakthrough();
      }
      return;
    }

    // 2. Meditation (Tọa Thiền)
    if (p.animState === 'meditate') {
      p.vx = 0;
      p.vy = 0;
      const fountainBonus = nearFountain ? 1.5 : 1;
      p.hp = Math.min(p.maxHp, p.hp + MEDITATE_HP_PER_SEC * fountainBonus * dt);
      p.mp = Math.min(p.maxMp, p.mp + MEDITATE_MP_PER_SEC * fountainBonus * dt);
      const curRealm = getRealmConfig(this.realmLevel);
      if (curRealm.tuViRequired > 0) {
        this.tuVi = Math.min(
          curRealm.tuViRequired,
          this.tuVi + derived.meditateTuViPerSec * fountainBonus * dt
        );
      }
      this.advanceQuest('meditate_seconds', dt);

      p.meditateParticleTick -= dt;
      if (p.meditateParticleTick <= 0) {
        p.meditateParticleTick = 0.08;
        const ang = Math.random() * Math.PI * 2;
        const dist = 54 + Math.random() * 44;
        const sx = p.x + Math.cos(ang) * dist;
        const sy = p.y + Math.sin(ang) * dist * 0.72;
        this.vfx.spawnParticle(
          sx,
          sy,
          (p.x - sx) * 2.1,
          (p.y - sy) * 2.1,
          3,
          Math.random() > 0.4 ? curRealm.auraPrimary : '#fef08a',
          0.48,
          true,
          8,
          12
        );
      }
      updateSecondaryMotion(
        this.localMotion,
        p.x,
        p.y,
        0,
        0,
        p.animState,
        p.aimAngle,
        this.worldTime,
        dt
      );
      return;
    }

    // 3. Dash (Thuấn Bộ) — stretched dash silhouette + 3-4 Qi-tinted afterimages!
    if (p.dashTimer > 0) {
      p.dashTimer -= dt;
      p.vx = p.dashDirX * 520;
      p.vy = p.dashDirY * 520;
      this.moveWithWorldCollision(p, p.vx * dt, p.vy * dt, 13);
      p.afterimageTick -= dt;
      if (p.afterimageTick <= 0) {
        p.afterimageTick = 0.048;
        const realm = getRealmConfig(this.realmLevel);
        const dashAngle = Math.atan2(p.dashDirY, p.dashDirX);
        const leanRad = Math.max(-0.34, Math.min(0.34, Math.cos(dashAngle) * 0.34));
        this.vfx.addPoseAfterimage(p.x, p.y, leanRad, 1.18, 0.87, realm.auraPrimary, 0.25);
      }
      updateSecondaryMotion(
        this.localMotion,
        p.x,
        p.y,
        p.vx,
        p.vy,
        'dash',
        p.aimAngle,
        this.worldTime,
        dt
      );
      if (p.dashTimer <= 0) p.animState = 'idle';
      return;
    }

    // 4. Smooth 8-Direction Free Movement + Biome Footstep Dust!
    const mag = Math.hypot(this.joyX, this.joyY);
    const speed = BASE_MOVE_SPEED * (p.domainTimer > 0 ? 1.18 : 1);
    if (mag > 0.12) {
      const n = normalizeVector(this.joyX, this.joyY);
      const scale = Math.min(1, mag);
      p.vx = n.x * speed * scale;
      p.vy = n.y * speed * scale;
      this.moveWithWorldCollision(p, p.vx * dt, p.vy * dt, 13);
      p.facing = vectorToDirection4(p.vx, p.vy, p.facing);
      if (p.animTimer <= 0) {
        p.animState = 'run';
        p.aimAngle = Math.atan2(p.vy, p.vx);
      }

      p.dustTick -= dt;
      if (p.dustTick <= 0) {
        p.dustTick = 0.13;
        this.vfx.addDust(p.x, p.y, this.getDustBiomeAt(p.x, p.y));
      }
    } else {
      p.vx = 0;
      p.vy = 0;
      if (p.animTimer <= 0) p.animState = 'idle';
    }

    if (p.animTimer > 0) {
      p.animTimer -= dt;
      if (p.animTimer <= 0 && (p.animState === 'attack' || p.animState === 'skill')) {
        p.animState = mag > 0.12 ? 'run' : 'idle';
      }
    }

    updateSecondaryMotion(
      this.localMotion,
      p.x,
      p.y,
      p.vx,
      p.vy,
      p.animState,
      p.aimAngle,
      this.worldTime,
      dt
    );

    // Sync to NetworkManager (ready for Firebase Realtime DB)
    this.network.syncLocalPlayer({
      x: Math.round(p.x),
      y: Math.round(p.y),
      vx: Math.round(p.vx),
      vy: Math.round(p.vy),
      facing: p.facing,
      animState: p.animState,
      realmLevel: this.realmLevel,
      sectId: this.sectId,
      hp: Math.round(p.hp),
      maxHp: Math.round(p.maxHp),
      pvpMode: this.combatMode,
    });
  }

  private completeBreakthrough(): void {
    const cur = getRealmConfig(this.realmLevel);
    const next = getNextRealmConfig(this.realmLevel);
    if (!next) {
      this.player.animState = 'idle';
      return;
    }
    this.tuVi = Math.max(0, this.tuVi - cur.tuViRequired);
    this.realmLevel = next.level;
    const derived = getDerivedPlayerStats(this.realmLevel, this.upgrades, this.sectId);
    this.player.maxHp = derived.maxHp;
    this.player.maxMp = derived.maxMp;
    this.player.hp = derived.maxHp;
    this.player.mp = derived.maxMp;
    this.player.daoIntent = 100;
    this.player.animState = 'idle';

    this.advanceQuest('reach_realm', this.realmLevel, true);
    this.audio.playBreakthrough();
    this.vfx.addRing(this.player.x, this.player.y, 170, next.auraPrimary, 0.65, 0.2);
    this.vfx.burst(this.player.x, this.player.y, 36, [next.auraPrimary, next.auraSecondary, '#ffffff'], 70, 230, 4, true);
    this.showBanner(`ĐỘT PHÁ THÀNH CÔNG · ${next.name.toUpperCase()}!`, next.unlockSummary, 'gold', 3.4);
    this.network.announceSystem(
      'system',
      `Chúc mừng ${this.player.name} vượt qua Thiên Lôi Kiếp, đột phá ${next.name}!`
    );
    this.persist();
    this.emitHud(true);
  }

  private moveWithWorldCollision(
    entity: { x: number; y: number },
    dx: number,
    dy: number,
    radius: number
  ): void {
    // Axis-separated movement so player slides smoothly along riverbanks & trees
    const nextX = entity.x + dx;
    if (!isPointBlockedByTerrain(nextX, entity.y, this.map)) {
      entity.x = nextX;
    }
    const nextY = entity.y + dy;
    if (!isPointBlockedByTerrain(entity.x, nextY, this.map)) {
      entity.y = nextY;
    }
    const resolved = resolvePropCollisions(entity.x, entity.y, radius, this.map.props);
    if (!isPointBlockedByTerrain(resolved.x, resolved.y, this.map)) {
      entity.x = resolved.x;
      entity.y = resolved.y;
    }
  }

  private updateCamera(dt: number): void {
    const targetX = Math.max(
      0,
      Math.min(this.map.width - this.viewW, this.player.x - this.viewW * 0.5)
    );
    const targetY = Math.max(
      0,
      Math.min(this.map.height - this.viewH, this.player.y - this.viewH * 0.5)
    );
    const lerp = Math.min(1, dt * 7.5);
    this.cameraX += (targetX - this.cameraX) * lerp;
    this.cameraY += (targetY - this.cameraY) * lerp;
  }

  private updateEnemies(dt: number): void {
    const p = this.player;
    const pRegion = getRegionAt(p.x, p.y, this.zoneId);
    const remotes = this.network.getRemotePlayers();

    for (const e of this.enemies) {
      if (!e.alive) {
        e.respawnTimer -= dt;
        if (e.respawnTimer <= 0) {
          e.alive = true;
          e.hp = e.maxHp;
          e.x = e.homeX;
          e.y = e.homeY;
          e.stunTimer = 0;
          e.windupTimer = 0;
          e.lungeTimer = 0;
          e.lungeHitApplied = false;
          e.combatPhase = 'idle';
          e.bossSkillCycle = 0;
          e.bossEnragedTriggered = false;
          e.bossRoarTimer = 0;
          e.damagedRevealTimer = 0;
          e.kbVx = 0;
          e.kbVy = 0;
          e.hitShakeTimer = 0;
          if (e.isBoss) {
            this.bossDamageByPlayer = 0;
            this.showBanner(
              'BOSS THẾ GIỚI XUẤT HIỆN!',
              `${this.zoneConfig.bossName} đã hồi sinh tại ${this.zoneConfig.name}!`,
              'crimson',
              3.5
            );
            this.network.announceSystem(
              'boss',
              `${this.zoneConfig.bossName} đã hồi sinh! Chư vị đạo hữu mau hợp lực tiêu diệt!`
            );
          }
        }
        continue;
      }

      e.hitFlashTimer = Math.max(0, e.hitFlashTimer - dt);
      e.hitShakeTimer = Math.max(0, e.hitShakeTimer - dt);
      e.attackCooldown = Math.max(0, e.attackCooldown - dt);
      e.damagedRevealTimer = Math.max(0, e.damagedRevealTimer - dt);
      e.bossRoarTimer = Math.max(0, e.bossRoarTimer - dt);

      // Apply smooth knockback decay on normal monsters (Bosses resist knockback!)
      if (!e.isBoss && (Math.abs(e.kbVx) > 2 || Math.abs(e.kbVy) > 2)) {
        this.moveWithWorldCollision(e, e.kbVx * dt, e.kbVy * dt, e.radius * 0.8);
        const damp = Math.exp(-13 * dt);
        e.kbVx *= damp;
        e.kbVy *= damp;
        if (Math.hypot(e.kbVx, e.kbVy) < 8) {
          e.kbVx = 0;
          e.kbVy = 0;
        }
      }

      if (e.stunTimer > 0) {
        e.stunTimer -= dt;
        e.combatPhase = 'idle';
        e.windupTimer = 0;
        e.lungeTimer = 0;
        continue;
      }

      // Active melee pounce/lunge phase
      if (e.combatPhase === 'lunge' && e.lungeTimer > 0) {
        e.lungeTimer -= dt;
        const lungeSpeed = e.kind === 'wolf_fiend' || e.kind === 'ice_wolf' ? 310 : 255;
        this.moveWithWorldCollision(
          e,
          Math.cos(e.attackAngle) * lungeSpeed * dt,
          Math.sin(e.attackAngle) * lungeSpeed * dt,
          e.radius * 0.78
        );

        if (!e.lungeHitApplied) {
          // Check local player hit
          if (!pRegion.isSafeZone && p.animState !== 'dead') {
            const dp = Math.hypot(p.x - e.x, p.y - e.y);
            if (dp <= e.radius + 26) {
              this.damageLocalPlayer(e.damage);
              e.lungeHitApplied = true;
            }
          }
          // Check nearby remote cultivator hit
          if (!e.lungeHitApplied) {
            for (const r of remotes) {
              if (r.respawnTimer > 0 || getRegionAt(r.x, r.y, this.zoneId).isSafeZone) continue;
              if (Math.hypot(r.x - e.x, r.y - e.y) <= e.radius + 24) {
                this.network.applyPvpDamage(r.id, e.damage * 0.45);
                e.lungeHitApplied = true;
                break;
              }
            }
          }
        }

        if (e.lungeTimer <= 0) {
          e.combatPhase = 'idle';
          e.lungeHitApplied = false;
        }
        continue;
      }

      // Active melee windup (crouch/growl) OR ranged energy charge
      if (e.windupTimer > 0) {
        e.windupTimer -= dt;
        if (e.windupTimer <= 0) {
          this.executeMobAttack(e);
        }
        continue;
      }

      // Pick nearest valid combatant (player if outside safe zone, or nearby remote bot)
      let targetX = p.x;
      let targetY = p.y;
      let targetDist =
        pRegion.isSafeZone || p.animState === 'dead' ? 9999 : Math.hypot(p.x - e.x, p.y - e.y);

      for (const r of remotes) {
        if (r.respawnTimer > 0) continue;
        if (getRegionAt(r.x, r.y, this.zoneId).isSafeZone) continue;
        const d = Math.hypot(r.x - e.x, r.y - e.y);
        if (d < targetDist) {
          targetDist = d;
          targetX = r.x;
          targetY = r.y;
        }
      }

      const distFromHome = Math.hypot(e.x - e.homeX, e.y - e.homeY);
      if (targetDist < e.aggroRange && distFromHome < (e.isBoss ? 320 : 360)) {
        const dx = targetX - e.x;
        const dy = targetY - e.y;
        e.facing = vectorToDirection4(dx, dy, e.facing);

        // --- WORLD BOSS AI (3 RHYTHMIC TELEGRAPHED SKILLS) ---
        if (e.isBoss) {
          // One-time <50% HP immediate Enrage Nova Roar!
          if (e.hp <= e.maxHp * 0.5 && !e.bossEnragedTriggered) {
            e.bossEnragedTriggered = true;
            e.attackCooldown = 2.9;
            e.combatPhase = 'idle';
            e.bossRoarTimer = 1.25;
            this.spawnBossSkillTelegraphs(e, 'enrage_nova', targetX, targetY, remotes);
            continue;
          }

          if (targetDist > 118) {
            const n = normalizeVector(dx, dy);
            this.moveWithWorldCollision(e, n.x * e.speed * dt, n.y * e.speed * dt, e.radius * 0.8);
            e.combatPhase = 'move';
          } else {
            e.combatPhase = 'idle';
          }

          if (e.attackCooldown <= 0 && targetDist <= e.aggroRange * 0.96) {
            const enraged = e.hp <= e.maxHp * 0.5;
            const cycleOrder: BossSkillKind[] = enraged
              ? ['multi_circle', 'breath_sweep', 'enrage_nova']
              : ['multi_circle', 'breath_sweep'];
            const skill = cycleOrder[e.bossSkillCycle % cycleOrder.length];
            e.bossSkillCycle += 1;
            e.attackCooldown = enraged ? 2.55 : 2.95;
            this.spawnBossSkillTelegraphs(e, skill, targetX, targetY, remotes);
          }
          continue;
        }

        // --- RANGED MONSTER AI (KITING + CHARGE + STRAIGHT PROJECTILE) ---
        if (e.archetype === 'ranged') {
          const tooClose = Math.max(96, e.preferredRange * 0.58);
          const tooFar = e.attackRange * 0.92;
          if (targetDist < tooClose) {
            // Backpedal away to keep safe casting distance
            const n = normalizeVector(-dx, -dy);
            this.moveWithWorldCollision(e, n.x * e.speed * 0.92 * dt, n.y * e.speed * 0.92 * dt, e.radius * 0.8);
            e.combatPhase = 'move';
          } else if (targetDist > tooFar) {
            const n = normalizeVector(dx, dy);
            this.moveWithWorldCollision(e, n.x * e.speed * dt, n.y * e.speed * dt, e.radius * 0.8);
            e.combatPhase = 'move';
          } else if (e.attackCooldown <= 0) {
            e.combatPhase = 'charge';
            e.windupTimer = e.windupDuration;
            e.attackAngle = Math.atan2(dy, dx);
            e.attackCooldown = 2.25;
          } else {
            // Light strafe while waiting for cast cooldown
            const perpX = -dy / Math.max(1, targetDist);
            const perpY = dx / Math.max(1, targetDist);
            const strafeSign = Math.round(e.homeX) % 2 === 0 ? 1 : -1;
            this.moveWithWorldCollision(
              e,
              perpX * strafeSign * e.speed * 0.35 * dt,
              perpY * strafeSign * e.speed * 0.35 * dt,
              e.radius * 0.8
            );
            e.combatPhase = 'move';
          }
          continue;
        }

        // --- MELEE MONSTER AI (CHASE + CROUCH WINDUP + LUNGE CLAW) ---
        if (targetDist > e.attackRange * 0.92) {
          const n = normalizeVector(dx, dy);
          this.moveWithWorldCollision(e, n.x * e.speed * dt, n.y * e.speed * dt, e.radius * 0.8);
          e.combatPhase = 'move';
        } else if (e.attackCooldown <= 0) {
          e.combatPhase = 'windup';
          e.windupTimer = e.windupDuration;
          e.attackAngle = Math.atan2(dy, dx);
          e.attackCooldown = 1.65;
        } else {
          e.combatPhase = 'idle';
        }
      } else {
        // Peaceful patrol around home territory
        e.patrolWait -= dt;
        const distPt = Math.hypot(e.patrolTargetX - e.x, e.patrolTargetY - e.y);
        if (distPt < 16 || e.patrolWait <= 0) {
          e.patrolWait = 2.4 + Math.random() * 2.4;
          const ang = Math.random() * Math.PI * 2;
          const rad = Math.random() * e.patrolRadius;
          e.patrolTargetX = e.homeX + Math.cos(ang) * rad;
          e.patrolTargetY = e.homeY + Math.sin(ang) * rad;
          e.combatPhase = 'idle';
        } else {
          const n = normalizeVector(e.patrolTargetX - e.x, e.patrolTargetY - e.y);
          e.facing = vectorToDirection4(n.x, n.y, e.facing);
          this.moveWithWorldCollision(e, n.x * e.speed * 0.48 * dt, n.y * e.speed * 0.48 * dt, e.radius * 0.8);
          e.combatPhase = 'move';
        }
      }
    }
  }

  private executeMobAttack(e: WorldEnemy): void {
    if (e.archetype === 'melee') {
      // Transition from crouch windup into forward pounce/lunge with claw slash VFX!
      e.combatPhase = 'lunge';
      e.lungeTimer = 0.22;
      e.lungeHitApplied = false;
      const isIce = e.kind === 'ice_wolf' || e.kind === 'ice_golem';
      this.vfx.addSlash(
        e.x + Math.cos(e.attackAngle) * 16,
        e.y + Math.sin(e.attackAngle) * 16,
        e.attackAngle,
        e.radius + 26,
        isIce ? '#7dd3fc' : '#fb923c',
        '#ffffff',
        Math.round(e.homeX) % 2 === 0 ? 'left' : 'right'
      );
      return;
    }

    if (e.archetype === 'ranged') {
      e.combatPhase = 'idle';
      const ang = e.attackAngle;
      const isIce = e.kind === 'snow_sprite';
      const isBamboo = e.kind === 'bamboo_mage';
      const projKind = isIce ? 'ice_shard' : isBamboo ? 'bamboo_orb' : 'enemy_orb';
      const projSpeed = isIce ? 250 : isBamboo ? 220 : 210;
      const projColor = isIce ? '#67e8f9' : isBamboo ? '#34d399' : '#e879f9';

      this.projectiles.push({
        id: this.nextId++,
        fromPlayer: false,
        fromRemote: false,
        kind: projKind,
        x: e.x + Math.cos(ang) * 12,
        y: e.y - 8 + Math.sin(ang) * 8,
        vx: Math.cos(ang) * projSpeed,
        vy: Math.sin(ang) * projSpeed,
        speed: projSpeed,
        damage: e.damage,
        radius: isIce ? 9 : 10,
        color: projColor,
        life: 1.9,
        targetEnemyId: null,
        homing: false,
      });
      this.vfx.burst(
        e.x + Math.cos(ang) * 12,
        e.y - 8,
        6,
        [projColor, '#ffffff'],
        28,
        85,
        2.5,
        true
      );
    }
  }

  private spawnBossSkillTelegraphs(
    boss: WorldEnemy,
    skill: BossSkillKind,
    targetX: number,
    targetY: number,
    remotes: RemotePlayerState[]
  ): void {
    const bossKind: 'world_boss' | 'ice_phoenix_boss' =
      boss.kind === 'ice_phoenix_boss' ? 'ice_phoenix_boss' : 'world_boss';
    const isFrost = bossKind === 'ice_phoenix_boss';
    const p = this.player;
    const pSafe = getRegionAt(p.x, p.y, this.zoneId).isSafeZone;

    if (skill === 'multi_circle') {
      // Skill 1: 3–5 glowing red warning circles beneath player, nearby bots, and surrounding spread
      const candidates: Array<{ x: number; y: number }> = [];
      if (!pSafe && p.animState !== 'dead' && Math.hypot(p.x - boss.x, p.y - boss.y) < boss.aggroRange + 110) {
        candidates.push({ x: p.x, y: p.y });
      }
      for (const r of remotes) {
        if (r.respawnTimer > 0) continue;
        if (Math.hypot(r.x - boss.x, r.y - boss.y) < boss.aggroRange + 80) {
          candidates.push({ x: r.x, y: r.y });
        }
        if (candidates.length >= 3) break;
      }
      const desiredCount = boss.hp <= boss.maxHp * 0.5 ? 5 : 4;
      while (candidates.length < desiredCount) {
        const ang = (candidates.length / desiredCount) * Math.PI * 2 + this.worldTime * 0.7;
        const rad = 76 + (candidates.length % 2) * 58;
        candidates.push({
          x: Math.max(80, Math.min(this.map.width - 80, targetX + Math.cos(ang) * rad)),
          y: Math.max(80, Math.min(this.map.height - 80, targetY + Math.sin(ang) * rad)),
        });
      }

      for (const pt of candidates.slice(0, 5)) {
        this.bossTelegraphs.push({
          id: this.nextId++,
          bossId: boss.id,
          bossKind,
          skillKind: 'multi_circle',
          shape: 'circle',
          x: pt.x,
          y: pt.y,
          radius: 58,
          angle: 0,
          length: 0,
          width: 0,
          timer: 1.05,
          maxTimer: 1.05,
          damage: boss.damage,
        });
      }
      this.vfx.addText(
        boss.x,
        boss.y - 68,
        isFrost ? 'BĂNG PHƯỢNG · MƯA BĂNG TRỤ!' : 'HUYẾT MA LONG · HUYẾT LÔI GIÁNG!',
        '#fda4af',
        12
      );
      return;
    }

    if (skill === 'breath_sweep') {
      // Skill 2: Glowing red Cone or Line aimed at target
      const aim = Math.atan2(targetY - boss.y, targetX - boss.x);
      const useLine = boss.bossSkillCycle % 2 === 0;
      this.bossTelegraphs.push({
        id: this.nextId++,
        bossId: boss.id,
        bossKind,
        skillKind: 'breath_sweep',
        shape: useLine ? 'line' : 'cone',
        x: boss.x,
        y: boss.y,
        radius: 0,
        angle: aim,
        length: useLine ? 285 : 255,
        width: useLine ? 76 : 0.48,
        timer: 1.12,
        maxTimer: 1.12,
        damage: Math.round(boss.damage * 1.15),
      });
      this.vfx.addText(
        boss.x,
        boss.y - 68,
        isFrost ? 'HÀN BĂNG THỔ TỨC!' : 'HUYẾT DIỄM QUÉT NGANG!',
        '#fda4af',
        12
      );
      return;
    }

    // Skill 3 (<50% HP): Boss roar + outward push gust + massive expanding red Nova circle!
    boss.bossRoarTimer = 1.2;
    this.shakeTrauma = Math.min(1, this.shakeTrauma + 0.35);
    this.audio.playDomainExpansion();
    this.vfx.addRing(boss.x, boss.y, 130, isFrost ? '#7dd3fc' : '#f43f5e', 0.45, 0.16);
    this.vfx.addText(
      boss.x,
      boss.y - 72,
      isFrost ? 'CUỒNG NỘ · TUYỆT BĂNG BẠO TẠC!' : 'CUỒNG NỘ · HUYẾT SÁT NỘ HỐNG!',
      '#fef08a',
      13
    );

    // Gentle outward gust if player is standing right on top of the Boss
    if (!pSafe && p.animState !== 'dead') {
      const dx = p.x - boss.x;
      const dy = p.y - boss.y;
      const d = Math.hypot(dx, dy);
      if (d < 120) {
        const n = d > 1 ? { x: dx / d, y: dy / d } : { x: 0, y: 1 };
        this.moveWithWorldCollision(p, n.x * 46, n.y * 46, 13);
      }
    }

    this.bossTelegraphs.push({
      id: this.nextId++,
      bossId: boss.id,
      bossKind,
      skillKind: 'enrage_nova',
      shape: 'nova',
      x: boss.x,
      y: boss.y,
      radius: 195,
      angle: 0,
      length: 0,
      width: 0,
      timer: 1.2,
      maxTimer: 1.2,
      damage: Math.round(boss.damage * 1.35),
    });
  }

  private updateBossTelegraphs(dt: number): void {
    for (let i = this.bossTelegraphs.length - 1; i >= 0; i--) {
      const h = this.bossTelegraphs[i];
      h.timer -= dt;
      if (h.timer <= 0) {
        this.detonateBossTelegraph(h);
        this.bossTelegraphs.splice(i, 1);
      }
    }
  }

  private detonateBossTelegraph(h: BossTelegraph): void {
    const p = this.player;
    const pSafe = getRegionAt(p.x, p.y, this.zoneId).isSafeZone;
    const remotes = this.network.getRemotePlayers();
    const isFrost = h.bossKind === 'ice_phoenix_boss';

    if (h.skillKind === 'multi_circle') {
      if (isFrost) {
        this.vfx.addIcePillar(h.x, h.y);
        this.vfx.addRing(h.x, h.y, h.radius, '#67e8f9', 0.42, 0.2);
        this.vfx.burst(h.x, h.y, 16, ['#38bdf8', '#e0f2fe', '#ffffff'], 55, 165, 3.5, true);
      } else {
        this.vfx.addLightning(h.x, h.y - 240, h.x, h.y, '#fb7185', false, 0.42);
        this.vfx.addLightning(h.x + 6, h.y - 240, h.x, h.y, '#fde047', false, 0.34);
        this.vfx.addRing(h.x, h.y, h.radius, '#ef4444', 0.42, 0.24);
        this.vfx.burst(h.x, h.y, 18, ['#ef4444', '#facc15', '#ffffff'], 60, 175, 3.5, true);
      }
      this.shakeTrauma = Math.min(1, this.shakeTrauma + 0.26);
      this.audio.playThunder();
    } else if (h.skillKind === 'breath_sweep') {
      this.vfx.addBreathWave(
        h.x,
        h.y,
        h.angle,
        h.length,
        h.width,
        h.shape === 'line' ? 'line' : 'cone',
        isFrost
      );
      const midX = h.x + Math.cos(h.angle) * (h.length * 0.55);
      const midY = h.y + Math.sin(h.angle) * (h.length * 0.55);
      this.vfx.burst(
        midX,
        midY,
        24,
        isFrost ? ['#38bdf8', '#a5f3fc', '#ffffff'] : ['#ef4444', '#fb923c', '#fde047'],
        65,
        210,
        4,
        true
      );
      this.shakeTrauma = Math.min(1, this.shakeTrauma + 0.36);
      this.audio.playHit(true);
    } else {
      // enrage_nova
      this.vfx.addRing(h.x, h.y, h.radius, isFrost ? '#38bdf8' : '#ef4444', 0.58, 0.28);
      this.vfx.addRing(h.x, h.y, h.radius * 0.65, '#facc15', 0.44, 0.16);
      this.vfx.burst(
        h.x,
        h.y,
        34,
        isFrost ? ['#38bdf8', '#e0f2fe', '#ffffff'] : ['#ef4444', '#facc15', '#ffffff'],
        75,
        250,
        4.5,
        true
      );
      this.shakeTrauma = Math.min(1, this.shakeTrauma + 0.58);
      this.audio.playDomainExpansion();

      // Radial storm orbs from Nova center
      for (let k = 0; k < 10; k++) {
        const ang = (k / 10) * Math.PI * 2 + this.worldTime;
        this.projectiles.push({
          id: this.nextId++,
          fromPlayer: false,
          fromRemote: false,
          kind: isFrost ? 'ice_shard' : 'enemy_orb',
          x: h.x,
          y: h.y,
          vx: Math.cos(ang) * 205,
          vy: Math.sin(ang) * 205,
          speed: 205,
          damage: Math.round(h.damage * 0.55),
          radius: 10,
          color: isFrost ? '#67e8f9' : '#fb7185',
          life: 1.75,
          targetEnemyId: null,
          homing: false,
        });
      }
    }

    // Apply damage to local player if caught inside telegraph
    if (!pSafe && p.animState !== 'dead' && isPointInTelegraph(p.x, p.y, h, 8)) {
      this.damageLocalPlayer(h.damage);
    }

    // Apply damage to any remote cultivator who failed to Thuấn Bộ out
    for (const r of remotes) {
      if (r.respawnTimer > 0) continue;
      if (isPointInTelegraph(r.x, r.y, h, 4)) {
        this.network.applyPvpDamage(r.id, Math.round(h.damage * 0.45));
      }
    }
  }

  private updateNetworkAndBotCombat(dt: number): void {
    const boss = this.enemies.find((e) => e.isBoss);
    const activeMonsters = this.enemies
      .filter((e) => e.alive && !e.isBoss)
      .map((e) => ({ id: e.id, x: e.x, y: e.y }));

    this.network.update(dt, {
      bossAlive: Boolean(boss?.alive),
      bossPosition: boss ? { x: boss.x, y: boss.y } : this.zoneConfig.bossAltarCenter,
      activeMonsters,
      bossTelegraphs: this.bossTelegraphs,
    });
    this.syncRemoteSecondaryMotion(dt, true);

    // Render/apply remote cultivator skills visibly in the shared world matching their sect!
    for (const bot of this.network.getRemotePlayers()) {
      const seenSeq = this.botLastSkillSeqSeen.get(bot.id) ?? 0;
      if (bot.lastSkillSeq > seenSeq && bot.lastSkillTarget && bot.lastSkillId) {
        this.botLastSkillSeqSeen.set(bot.id, bot.lastSkillSeq);
        const realm = getRealmConfig(bot.realmLevel);
        const ang = Math.atan2(bot.lastSkillTarget.y - bot.y, bot.lastSkillTarget.x - bot.x);

        if (bot.sectId === 'thunder') {
          if (bot.lastSkillId === 'sword_rain') {
            this.vfx.addLightning(
              bot.lastSkillTarget.x,
              bot.lastSkillTarget.y - 230,
              bot.lastSkillTarget.x,
              bot.lastSkillTarget.y,
              '#c084fc',
              false,
              0.38
            );
            this.vfx.addRing(bot.lastSkillTarget.x, bot.lastSkillTarget.y, 68, '#c084fc', 0.34, 0.16);
            for (const e of this.enemies) {
              if (e.alive && Math.hypot(e.x - bot.lastSkillTarget.x, e.y - bot.lastSkillTarget.y) <= 78 + e.radius) {
                this.damageEnemy(e, 22 + bot.realmLevel * 7, false, false);
              }
            }
          } else {
            this.projectiles.push({
              id: this.nextId++,
              fromPlayer: false,
              fromRemote: true,
              kind: 'thunder_orb',
              x: bot.x,
              y: bot.y,
              vx: Math.cos(ang) * 260,
              vy: Math.sin(ang) * 260,
              speed: 260,
              damage: 18 + bot.realmLevel * 5,
              radius: 13,
              color: '#a855f7',
              life: 1.5,
              targetEnemyId: null,
              homing: false,
              aoeRadius: 62,
            });
          }
        } else if (bot.sectId === 'blade') {
          this.vfx.addSlash(bot.x + Math.cos(ang) * 18, bot.y + Math.sin(ang) * 18, ang, 62, '#ef4444', '#fde047');
          this.projectiles.push({
            id: this.nextId++,
            fromPlayer: false,
            fromRemote: true,
            kind: 'blade_wave',
            x: bot.x + Math.cos(ang) * 16,
            y: bot.y + Math.sin(ang) * 16,
            vx: Math.cos(ang) * 320,
            vy: Math.sin(ang) * 320,
            speed: 320,
            damage: 20 + bot.realmLevel * 6,
            radius: 26,
            color: '#f97316',
            life: 0.9,
            targetEnemyId: null,
            homing: false,
            piercing: true,
            hitIds: new Set<string>(),
          });
        } else if (bot.lastSkillId === 'sword_rain') {
          this.vfx.addSwordRainZone(
            bot.lastSkillTarget.x,
            bot.lastSkillTarget.y,
            72,
            18 + bot.realmLevel * 6,
            false,
            realm.auraPrimary
          );
        } else {
          this.projectiles.push({
            id: this.nextId++,
            fromPlayer: false,
            fromRemote: true,
            kind: 'flying_sword',
            x: bot.x,
            y: bot.y,
            vx: Math.cos(ang) * 340,
            vy: Math.sin(ang) * 340,
            speed: 360,
            damage: 16 + bot.realmLevel * 5,
            radius: 12,
            color: realm.auraPrimary,
            life: 1.2,
            targetEnemyId: null,
            homing: false,
          });
        }
      }
    }
  }

  private updateSwordRainZones(dt: number): void {
    for (let i = this.vfx.swordZones.length - 1; i >= 0; i--) {
      const z = this.vfx.swordZones[i];
      z.duration -= dt;
      z.spawnTick -= dt;
      if (z.spawnTick <= 0 && z.duration > 0.25) {
        z.spawnTick = 0.22;
        const ang = Math.random() * Math.PI * 2;
        const dist = Math.random() * z.radius * 0.85;
        this.vfx.spawnFallingSword(
          z.x + Math.cos(ang) * dist,
          z.y + Math.sin(ang) * dist,
          z.damagePerSword,
          z.fromPlayer,
          z.color
        );
      }
      if (z.duration <= 0) this.vfx.swordZones.splice(i, 1);
    }
  }

  private updateFallingSwords(dt: number): void {
    for (let i = this.vfx.fallingSwords.length - 1; i >= 0; i--) {
      const fs = this.vfx.fallingSwords[i];
      if (!fs.impacted) {
        fs.z += fs.vz * dt;
        if (fs.z <= 0) {
          fs.z = 0;
          fs.impacted = true;
          this.vfx.addRing(fs.x, fs.y, 48, fs.color, 0.3, 0.16);
          this.vfx.burst(fs.x, fs.y, 10, [fs.color, '#ffffff', '#fde047'], 45, 140, 3, true);
          if (fs.fromPlayer) {
            this.audio.playHit(false);
            this.shakeTrauma = Math.min(1, this.shakeTrauma + 0.12);
          }
          for (const e of this.enemies) {
            if (!e.alive) continue;
            const dx = e.x - fs.x;
            const dy = e.y - fs.y;
            const dist = Math.hypot(dx, dy);
            if (dist <= 56 + e.radius) {
              const dir = dist > 1 ? { x: dx / dist, y: dy / dist } : { x: 0, y: 1 };
              this.damageEnemy(
                e,
                fs.damage,
                fs.fromPlayer && Math.random() < 0.25,
                fs.fromPlayer,
                dir,
                220
              );
            }
          }
        }
      } else {
        fs.life -= dt;
        if (fs.life <= 0) this.vfx.fallingSwords.splice(i, 1);
      }
    }
  }

  private updateProjectiles(dt: number): void {
    const p = this.player;
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const proj = this.projectiles[i];
      proj.life -= dt;
      if (proj.life <= 0) {
        this.projectiles.splice(i, 1);
        continue;
      }

      // Curving homing logic for Ngự Kiếm Truy Hồn!
      if (proj.homing && proj.fromPlayer) {
        let target = this.enemies.find((e) => e.id === proj.targetEnemyId && e.alive);
        if (!target) {
          target = this.findNearestHostileEnemy(320) ?? undefined;
          proj.targetEnemyId = target?.id ?? null;
        }
        if (target) {
          const desired = normalizeVector(target.x - proj.x, target.y - proj.y);
          proj.vx += (desired.x * proj.speed - proj.vx) * Math.min(1, dt * 8.5);
          proj.vy += (desired.y * proj.speed - proj.vy) * Math.min(1, dt * 8.5);
        }
      }

      proj.x += proj.vx * dt;
      proj.y += proj.vy * dt;

      if (
        (proj.kind === 'flying_sword' || proj.kind === 'thunder_orb' || proj.kind === 'blade_wave') &&
        Math.random() < 0.6
      ) {
        this.vfx.spawnParticle(proj.x, proj.y, 0, 0, proj.kind === 'blade_wave' ? 3 : 2, proj.color, 0.2, true, 10, 0);
      }

      if (proj.fromPlayer || proj.fromRemote) {
        let shouldRemove = false;
        for (const e of this.enemies) {
          if (!e.alive) continue;
          if (proj.hitIds && proj.hitIds.has(e.id)) continue;
          if (Math.hypot(e.x - proj.x, e.y - proj.y) <= proj.radius + e.radius) {
            const pSpd = Math.hypot(proj.vx, proj.vy) || 1;
            const crit = proj.fromPlayer && Math.random() < 0.22;

            if (proj.aoeRadius && proj.aoeRadius > 0) {
              // Exploding Thunder Orb AoE detonation!
              this.vfx.addRing(proj.x, proj.y, proj.aoeRadius, '#c084fc', 0.34, 0.18);
              this.vfx.burst(proj.x, proj.y, 14, ['#c084fc', '#fde047', '#ffffff'], 45, 165, 3, true);
              if (proj.fromPlayer) this.audio.playThunder();
              for (const near of this.enemies) {
                if (!near.alive) continue;
                const ad = Math.hypot(near.x - proj.x, near.y - proj.y);
                if (ad <= proj.aoeRadius + near.radius) {
                  const dir = ad > 1 ? { x: (near.x - proj.x) / ad, y: (near.y - proj.y) / ad } : { x: 1, y: 0 };
                  this.damageEnemy(
                    near,
                    crit ? Math.round(proj.damage * 1.38) : proj.damage,
                    crit,
                    proj.fromPlayer,
                    dir,
                    195
                  );
                }
              }
              shouldRemove = true;
              break;
            }

            this.damageEnemy(
              e,
              crit ? Math.round(proj.damage * 1.4) : proj.damage,
              crit,
              proj.fromPlayer,
              { x: proj.vx / pSpd, y: proj.vy / pSpd },
              proj.kind === 'blade_wave' ? 270 : 190
            );

            if (proj.piercing) {
              proj.hitIds?.add(e.id);
            } else {
              shouldRemove = true;
              break;
            }
          }
        }
        if (shouldRemove) this.projectiles.splice(i, 1);
      } else {
        // Hostile enemy orb hitting local player
        if (Math.hypot(p.x - proj.x, p.y - proj.y) <= proj.radius + 14) {
          this.damageLocalPlayer(proj.damage);
          this.projectiles.splice(i, 1);
        }
      }
    }
  }

  private updateDrops(dt: number): void {
    const p = this.player;
    for (let i = this.drops.length - 1; i >= 0; i--) {
      const d = this.drops[i];
      d.life -= dt;
      if (d.life <= 0) {
        this.drops.splice(i, 1);
        continue;
      }
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.vx *= 0.88;
      d.vy *= 0.88;

      const dx = p.x - d.x;
      const dy = p.y - d.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 135) {
        const pull = 360 * dt;
        d.x += (dx / Math.max(1, dist)) * pull;
        d.y += (dy / Math.max(1, dist)) * pull;
      }
      if (dist < 22) {
        if (d.kind === 'tuvi') {
          this.tuVi += d.value;
          this.vfx.addText(p.x, p.y - 30, `+${d.value} Tu Vi`, '#5eead4', 11);
          this.audio.playPickup(false);
        } else {
          this.spiritStones += d.value;
          this.vfx.addText(p.x, p.y - 38, `+${d.value} Linh Thạch`, '#fde047', 11);
          this.audio.playPickup(true);
        }
        this.drops.splice(i, 1);
        this.persist();
      }
    }
  }

  private damageEnemy(
    e: WorldEnemy,
    amount: number,
    crit: boolean,
    fromLocalPlayer: boolean,
    knockbackDir?: { x: number; y: number },
    knockbackForce = 160
  ): void {
    if (!e.alive) return;
    e.hp = Math.max(0, e.hp - amount);
    // Crisp ~75ms pure white hit flash on monsters and Bosses
    e.hitFlashTimer = 0.075;
    e.damagedRevealTimer = 5.0;

    // Knockback for normal monsters; Bosses resist knockback and visibly shudder in place!
    if (e.isBoss) {
      e.hitShakeTimer = 0.14;
    } else if (knockbackDir && knockbackForce > 0) {
      e.kbVx = knockbackDir.x * knockbackForce;
      e.kbVy = knockbackDir.y * knockbackForce;
    }

    if (fromLocalPlayer) {
      this.audio.playHit(crit);
      this.vfx.addDamageNumber(e.x, e.y - (e.isBoss ? 54 : 30), amount, crit);
      this.vfx.burst(
        e.x,
        e.y,
        crit ? 12 : 6,
        [crit ? '#fbbf24' : '#5eead4', crit ? '#fb923c' : '#ffffff'],
        45,
        155,
        crit ? 3.5 : 3,
        true
      );
      this.player.daoIntent = Math.min(100, this.player.daoIntent + (crit ? 6 : 3));

      if (crit) {
        this.hitstopTimer = Math.max(this.hitstopTimer, 0.034);
        this.shakeTrauma = Math.min(1, this.shakeTrauma + 0.16);
      }

      if (e.isBoss) {
        this.bossDamageByPlayer += amount;
        this.advanceQuest('damage_boss', amount);
      }
    }

    if (e.hp <= 0) {
      e.alive = false;
      e.kbVx = 0;
      e.kbVy = 0;
      e.windupTimer = 0;
      e.lungeTimer = 0;
      e.combatPhase = 'idle';
      if (e.isBoss) {
        this.bossTelegraphs = this.bossTelegraphs.filter((h) => h.bossId !== e.id);
      }
      e.respawnTimer = e.isBoss ? WORLD_BOSS_RESPAWN_SECONDS : 12;
      this.vfx.burst(e.x, e.y, e.isBoss ? 36 : 16, ['#facc15', '#5eead4', '#fb7185', '#ffffff'], 55, 200, 4, true);

      if (fromLocalPlayer || (e.isBoss && this.bossDamageByPlayer > 0)) {
        this.monstersSlain += 1;
        if (!e.isBoss) this.advanceQuest('kill_monsters', 1);
        this.spawnLoot(e.x, e.y, e.tuViDrop, e.stoneDrop, e.isBoss);
        if (e.isBoss) {
          this.showBanner(
            `TRẢM ${this.zoneConfig.bossName.split('·')[0].trim().toUpperCase()} THÀNH CÔNG!`,
            `Nhận thưởng Tu Vi & Linh Thạch · Hồi sinh sau ${WORLD_BOSS_RESPAWN_SECONDS}s`,
            'gold',
            3.5
          );
          this.network.announceSystem(
            'boss',
            `Chư vị tu sĩ đã hợp lực tiêu diệt ${this.zoneConfig.bossName}! Boss sẽ hồi sinh sau ${WORLD_BOSS_RESPAWN_SECONDS} giây.`
          );
          this.audio.playBreakthrough();
        }
        this.persist();
      }
    }
  }

  private tryPvpMelee(aimAngle: number, reach: number, damage: number): void {
    const pSafe = getRegionAt(this.player.x, this.player.y, this.zoneId).isSafeZone;
    for (const r of this.network.getRemotePlayers()) {
      if (r.respawnTimer > 0) continue;
      const rSafe = getRegionAt(r.x, r.y, this.zoneId).isSafeZone;
      if (!canAttackRemotePlayer(this.combatMode, pSafe, rSafe)) continue;
      const dx = r.x - this.player.x;
      const dy = r.y - this.player.y;
      const dist = Math.hypot(dx, dy);
      if (dist <= reach + 16 && Math.abs(this.angleDiff(Math.atan2(dy, dx), aimAngle)) <= 1.25) {
        this.network.applyPvpDamage(r.id, damage);
        this.vfx.addText(r.x, r.y - 34, `-${damage} PvP`, '#fb7185', 13);
        this.vfx.burst(r.x, r.y, 8, ['#fb7185', '#fde047'], 50, 140, 3, true);
      }
    }
  }

  private damageLocalPlayer(amount: number): void {
    const p = this.player;
    if (p.invulnTimer > 0 || p.animState === 'dead' || p.animState === 'tribulation') return;
    if (getRegionAt(p.x, p.y, this.zoneId).isSafeZone) return;

    let remaining = amount;
    if (p.shieldHp > 0) {
      const absorbed = Math.min(p.shieldHp, remaining);
      p.shieldHp -= absorbed;
      remaining -= absorbed;
      if (p.shieldHp <= 0) {
        p.maxShieldHp = 0;
        p.shieldTimer = 0;
      }
      if (remaining <= 0) {
        p.invulnTimer = 0.28;
        this.vfx.addText(p.x, p.y - 34, `Chặn -${absorbed}`, '#fdba74', 12);
        this.vfx.burst(p.x, p.y - 10, 8, ['#fb923c', '#fde047'], 35, 110, 2.5, true);
        return;
      }
    }

    p.hp = Math.max(0, p.hp - remaining);
    p.hitFlashTimer = 0.16;
    p.invulnTimer = 0.45;
    const wasMed = p.animState === 'meditate';
    if (wasMed) {
      p.animState = 'idle';
      this.emitHud(true);
    }
    this.shakeTrauma = Math.min(1, this.shakeTrauma + 0.32);
    this.vfx.addText(p.x, p.y - 32, `-${remaining}`, '#fb7185', 13);
    this.audio.playHit(false);

    if (p.hp <= 0) {
      p.animState = 'dead';
      this.joyX = 0;
      this.joyY = 0;
      this.phase = 'gameover';
      this.syncBodyState();
      this.emitHud(true);
    }
  }

  private spawnLoot(x: number, y: number, tuVi: number, stones: number, isBoss: boolean): void {
    const orbCount = isBoss ? 6 : 2;
    const stoneCount = isBoss ? 5 : 2;
    for (let i = 0; i < orbCount; i++) {
      const a = Math.random() * Math.PI * 2;
      this.drops.push({
        id: this.nextId++,
        kind: 'tuvi',
        x,
        y,
        vx: Math.cos(a) * (45 + Math.random() * 65),
        vy: Math.sin(a) * (45 + Math.random() * 65),
        value: Math.max(4, Math.round(tuVi / orbCount)),
        life: 18,
      });
    }
    for (let i = 0; i < stoneCount; i++) {
      const a = Math.random() * Math.PI * 2;
      this.drops.push({
        id: this.nextId++,
        kind: 'stone',
        x,
        y,
        vx: Math.cos(a) * (50 + Math.random() * 70),
        vy: Math.sin(a) * (50 + Math.random() * 70),
        value: Math.max(2, Math.round(stones / stoneCount)),
        life: 18,
      });
    }
  }

  private advanceQuest(
    type: QuestProgress['targetType'],
    amount: number,
    absolute = false
  ): void {
    for (const q of this.quests) {
      if (q.targetType !== type || q.claimed) continue;
      q.current = absolute ? Math.max(q.current, amount) : q.current + amount;
      if (q.current >= q.target) {
        q.current = q.target;
        if (!q.completed) {
          q.completed = true;
          this.showBanner('HOÀN THÀNH NHIỆM VỤ!', `${q.title} · Gặp Trưởng Lão nhận thưởng`, 'jade', 2.4);
        }
      }
    }
  }

  private findNearestHostileEnemy(maxRange: number): WorldEnemy | null {
    return findAutoAimTarget(this.player.x, this.player.y, this.enemies, maxRange);
  }

  private getAutoAimAngle(maxRange: number): number {
    const nearest = this.findNearestHostileEnemy(maxRange);
    if (nearest) {
      return Math.atan2(nearest.y - this.player.y, nearest.x - this.player.x);
    }
    if (Math.hypot(this.joyX, this.joyY) > 0.15) {
      return Math.atan2(this.joyY, this.joyX);
    }
    const v = this.facingToVector(this.player.facing);
    return Math.atan2(v.y, v.x);
  }

  private findNearbyNpc(): WorldNpc | null {
    for (const npc of this.zoneConfig.npcs) {
      if (Math.hypot(npc.x - this.player.x, npc.y - this.player.y) <= 84) {
        return npc;
      }
    }
    return null;
  }

  private facingToVector(dir: Direction4): { x: number; y: number } {
    if (dir === 'left') return { x: -1, y: 0 };
    if (dir === 'right') return { x: 1, y: 0 };
    if (dir === 'up') return { x: 0, y: -1 };
    return { x: 0, y: 1 };
  }

  private angleDiff(a: number, b: number): number {
    let d = a - b;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    return d;
  }

  private showBanner(
    title: string,
    subtitle: string,
    tone: 'jade' | 'gold' | 'crimson' | 'violet',
    duration = 2.4
  ): void {
    this.bannerTitle = title;
    this.bannerSubtitle = subtitle;
    this.bannerTone = tone;
    this.bannerTimer = duration;
  }

  // ---------------------------------------------------------------------------
  // TOP-DOWN 2.5D RENDERING PIPELINE (TILEMAP + GROUND EFFECTS + Y-SORTED WORLD!)
  // ---------------------------------------------------------------------------
  private render(): void {
    const ctx = this.ctx;
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = this.zoneConfig.bgColor;
    ctx.fillRect(0, 0, this.viewW, this.viewH);

    const shakeMag = this.shakeTrauma * this.shakeTrauma * 9;
    const camX = Math.round(this.cameraX + (Math.random() * 2 - 1) * shakeMag);
    const camY = Math.round(this.cameraY + (Math.random() * 2 - 1) * shakeMag);

    ctx.save();
    ctx.translate(-camX, -camY);

    // 1. Visible Tilemap Ground Pass + Micro-Decals (strictly culled!)
    this.renderVisibleTiles(ctx, camX, camY);

    // 2. Permanent Sacred Altar Formation on Zone Boss Arena ground
    this.renderBossAltarFormation(ctx);

    // 3. Player Ultimate Ground Domain (Kiếm Vực / Lôi Trì / Huyết Ma)
    if (this.player.domainTimer > 0) {
      const alpha = Math.min(1, this.player.domainTimer / 0.6);
      if (this.sectId === 'thunder') {
        drawThunderDomain(ctx, this.player.x, this.player.y, 190, this.worldTime, alpha);
      } else if (this.sectId === 'blade') {
        drawBloodBladeDomain(ctx, this.player.x, this.player.y, 185, this.worldTime, alpha);
      } else {
        drawTaijiGroundDomain(ctx, this.player.x, this.player.y, 175, this.worldTime, alpha);
      }
    }

    // 4. Auto-Aim Target Lock-On Ring + Boss AoE Telegraph Circles on Ground
    this.renderGroundIndicators(ctx);

    // 5. Ground VFX (Sword Rain formations, shockwave rings, Qi dash afterimages)
    this.vfx.renderGroundEffects(ctx, this.worldTime, this.charRenderer);

    // 6. Dropped Loot Orbs & Spirit Stones
    this.renderDrops(ctx);

    // 7. STRICT Y-SORTING PASS (Architecture + Swaying Flora + Wildlife + NPCs + Monsters + Boss + Bots + Player!)
    const drawables: DrawableItem[] = [];
    const nameplates: Array<{
      id: string;
      x: number;
      y: number;
      width: number;
      height: number;
      priority: number;
      text: string;
      color: string;
      subText?: string;
      subColor?: string;
      chatBubble?: string | null;
    }> = [];
    const pad = 210;

    // Props & Architecture (with gentle wind-sway on trees & animated ripples on lotus_pond!)
    for (let i = 0; i < this.map.props.length; i++) {
      const prop = this.map.props[i];
      if (
        prop.x < camX - pad ||
        prop.x > camX + this.viewW + pad ||
        prop.y < camY - pad ||
        prop.y > camY + this.viewH + pad
      ) {
        continue;
      }
      const img = this.sprites.props[prop.kind];
      const bobY = prop.kind === 'spirit_ship' ? Math.sin(this.worldTime * 2.3) * 3.5 : 0;
      const isSwayTree =
        prop.kind === 'peach_tree' ||
        prop.kind === 'spirit_pine' ||
        prop.kind === 'bamboo_cluster' ||
        prop.kind === 'snow_pine';

      drawables.push({
        sortY: prop.y + (prop.sortYOffset ?? 0),
        draw: (c) => {
          if (prop.glowColor && prop.glowRadius) {
            c.save();
            c.globalCompositeOperation = 'lighter';
            const grad = c.createRadialGradient(
              prop.x,
              prop.y - 20 + bobY,
              4,
              prop.x,
              prop.y - 20 + bobY,
              prop.glowRadius
            );
            grad.addColorStop(0, prop.glowColor);
            grad.addColorStop(1, 'rgba(0,0,0,0)');
            c.fillStyle = grad;
            c.beginPath();
            c.arc(prop.x, prop.y - 20 + bobY, prop.glowRadius, 0, Math.PI * 2);
            c.fill();
            c.restore();
          }
          if (isSwayTree) {
            const sway = Math.sin(this.worldTime * 1.8 + prop.x * 0.017 + prop.y * 0.011) * 0.042;
            c.save();
            c.translate(Math.round(prop.x), Math.round(prop.y));
            c.transform(1, 0, sway, 1, 0, 0);
            c.drawImage(img, Math.round(-img.width / 2), Math.round(-img.height + 8));
            c.restore();
          } else {
            c.drawImage(
              img,
              Math.round(prop.x - img.width / 2),
              Math.round(prop.y - img.height + 8 + bobY)
            );
            // Animated water ripples + Koi fish right on top of Hồ Sen!
            if (prop.kind === 'lotus_pond') {
              c.save();
              const r1 = ((this.worldTime * 12) % 24) + 6;
              const a1 = Math.max(0, 1 - r1 / 30) * 0.36;
              c.strokeStyle = `rgba(186, 230, 253, ${a1.toFixed(2)})`;
              c.lineWidth = 1;
              c.beginPath();
              c.ellipse(prop.x - 10, prop.y - 22, r1, r1 * 0.55, 0, 0, Math.PI * 2);
              c.stroke();

              const r2 = (((this.worldTime * 12) + 12) % 24) + 6;
              const a2 = Math.max(0, 1 - r2 / 30) * 0.34;
              c.strokeStyle = `rgba(186, 230, 253, ${a2.toFixed(2)})`;
              c.beginPath();
              c.ellipse(prop.x + 14, prop.y - 16, r2, r2 * 0.52, 0, 0, Math.PI * 2);
              c.stroke();
              c.restore();
              this.wildlife.drawWaterCritters(c, this.worldTime, 'pond');
            }
          }
        },
      });
    }

    // Stream Koi rendered on ground water layer
    drawables.push({
      sortY: 0,
      draw: (c) => {
        this.wildlife.drawWaterCritters(c, this.worldTime, 'stream');
      },
    });

    // Grounded Ambient Wildlife (Tiên Hạc perched, Linh Lộc, Tuyết Hồ, Cú Tuyết)
    for (const cr of this.wildlife.critters) {
      if (cr.kind === 'koi' || cr.kind === 'butterfly') continue;
      if (cr.kind === 'crane' && cr.state === 'fly') continue;
      if (
        cr.x < camX - pad ||
        cr.x > camX + this.viewW + pad ||
        cr.y < camY - pad ||
        cr.y > camY + this.viewH + pad
      ) {
        continue;
      }
      drawables.push({
        sortY: cr.y,
        draw: (c) => this.wildlife.drawGroundCritter(c, cr, this.worldTime),
      });
    }

    // NPCs
    for (const npc of this.zoneConfig.npcs) {
      if (
        npc.x < camX - pad ||
        npc.x > camX + this.viewW + pad ||
        npc.y < camY - pad ||
        npc.y > camY + this.viewH + pad
      ) {
        continue;
      }
      drawables.push({
        sortY: npc.y,
        draw: (c) => this.drawNpc(c, npc),
      });
      const hasClaimable = npc.role === 'elder' && this.quests.some((q) => q.completed && !q.claimed);
      const badgeColor =
        npc.role === 'boatman'
          ? '#38bdf8'
          : npc.role === 'sect_master'
            ? '#facc15'
            : hasClaimable
              ? '#facc15'
              : '#5eead4';
      const badgeText =
        npc.role === 'boatman'
          ? '✦ Bến Linh Chu'
          : npc.role === 'sect_master'
            ? '✦ Đổi Môn Phái'
            : npc.role === 'elder'
              ? hasClaimable
                ? '★ Nhận Thưởng'
                : '✦ Nhiệm Vụ'
              : '✦ Đan Dược';
      nameplates.push({
        id: `npc_${npc.id}`,
        x: npc.x,
        y: npc.y - 36,
        width: Math.max(npc.name.length, badgeText.length) * 5.2 + 12,
        height: 24,
        priority: 3,
        text: npc.name,
        color: '#ffffff',
        subText: badgeText,
        subColor: badgeColor,
      });
    }

    // Monsters & World Boss
    for (const e of this.enemies) {
      if (!e.alive) continue;
      if (
        e.x < camX - pad ||
        e.x > camX + this.viewW + pad ||
        e.y < camY - pad ||
        e.y > camY + this.viewH + pad
      ) {
        continue;
      }
      drawables.push({
        sortY: e.y,
        draw: (c) => this.drawEnemy(c, e),
      });
      const showHpBar = e.isBoss || e.hp < e.maxHp || e.damagedRevealTimer > 0;
      const by = Math.round(e.y - (e.isBoss ? 68 : 37));
      const nameColor = e.isBoss ? '#fca5a5' : e.archetype === 'ranged' ? '#a7f3d0' : '#e2e8f0';
      nameplates.push({
        id: `enemy_${e.id}`,
        x: e.x,
        y: showHpBar ? by - 6 : by,
        width: e.name.length * 5.1 + 12,
        height: 15,
        priority: e.isBoss ? 4 : 1,
        text: e.name,
        color: nameColor,
      });
    }

    // 7 Online Cultivators from NetworkManager
    for (const r of this.network.getRemotePlayers()) {
      if (r.respawnTimer > 0) continue;
      if (
        r.x < camX - pad ||
        r.x > camX + this.viewW + pad ||
        r.y < camY - pad ||
        r.y > camY + this.viewH + pad
      ) {
        continue;
      }
      drawables.push({
        sortY: r.y,
        draw: (c) => this.drawRemotePlayer(c, r),
      });
      const rRealm = getRealmConfig(r.realmLevel);
      const rHoverY = r.animState === 'meditate' ? -9 + Math.sin(this.worldTime * 3.4) * 2.4 : 0;
      const label = `[${rRealm.shortName}] ${r.name}`;
      nameplates.push({
        id: `bot_${r.id}`,
        x: r.x,
        y: r.y - 46 + rHoverY,
        width: label.length * 5.1 + 12,
        height: 15,
        priority: 2,
        text: label,
        color: r.pvpMode === 'pk' ? '#fda4af' : '#7dd3fc',
        chatBubble: r.chatBubble,
      });
    }

    // Local Player Cultivator
    drawables.push({
      sortY: this.player.y,
      draw: (c) => this.drawLocalPlayer(c),
    });
    const pRealm = getRealmConfig(this.realmLevel);
    const pHoverY =
      this.player.animState === 'meditate' || this.player.animState === 'tribulation'
        ? -9 + Math.sin(this.worldTime * 3.4) * 2.4
        : 0;
    const pLabel = `[${pRealm.shortName}] ${this.player.name}`;
    nameplates.push({
      id: 'local_player',
      x: this.player.x,
      y: this.player.y - 46 + pHoverY,
      width: pLabel.length * 5.2 + 12,
      height: 15,
      priority: 5,
      text: pLabel,
      color: '#fef08a',
      chatBubble: this.player.chatBubble,
    });

    drawables.sort((a, b) => a.sortY - b.sortY);
    for (let i = 0; i < drawables.length; i++) {
      drawables[i].draw(ctx);
    }

    // 7b. Sky Ambient Wildlife (Soaring Tiên Hạc with ground shadow + glowing Bướm linh khí!)
    this.wildlife.drawSkyCritters(ctx, this.worldTime);

    // 8. Flying Swords, Thunder Orbs & Blazing Blade Waves
    this.renderProjectiles(ctx);

    // 9. Foreground Additive VFX (Crescent Slashes, Giant Falling Swords, Lightning, Damage Pops)
    this.vfx.renderForegroundEffects(ctx, this.sprites.giantSword);

    // 9b. De-overlapped Clean Dark-Backdrop Nameplates & Chat Bubbles!
    const resolvedY = resolveNameplateOffsets(nameplates);
    for (const np of nameplates) {
      const ny = resolvedY.get(np.id) ?? np.y;
      if (np.subText && np.subColor) {
        this.drawNameTag(ctx, np.x, ny - 11, np.subText, np.subColor);
      }
      this.drawNameTag(ctx, np.x, ny, np.text, np.color);
      if (np.chatBubble) {
        this.drawChatBubble(ctx, np.x, ny - 14, np.chatBubble);
      }
    }

    ctx.restore();

    // 10. Screen-Space Zone Ambient Particles (petals / bamboo leaves / embers / falling snow!)
    const activeTheme =
      this.phase === 'title' || this.phase === 'sect_select'
        ? this.zoneConfig.defaultAmbient
        : getRegionAt(this.player.x, this.player.y, this.zoneId).ambient;
    this.renderAmbientParticles(ctx, activeTheme);
  }

  private renderAmbientParticles(ctx: CanvasRenderingContext2D, theme: AmbientParticleTheme): void {
    ctx.save();
    for (let i = 0; i < this.ambientParticles.length; i++) {
      const pt = this.ambientParticles[i];
      if (theme === 'petals') {
        const isFirefly = i % 3 === 0;
        ctx.globalAlpha = isFirefly ? 0.45 + Math.sin(pt.phase * 2) * 0.35 : pt.alpha * 0.72;
        ctx.fillStyle = isFirefly ? '#fef08a' : i % 2 === 0 ? '#fbcfe8' : '#f9a8d4';
        ctx.fillRect(Math.round(pt.x), Math.round(pt.y), Math.ceil(pt.size), Math.ceil(pt.size * 0.8));
      } else if (theme === 'bamboo') {
        ctx.globalAlpha = pt.alpha * 0.75;
        ctx.fillStyle = i % 2 === 0 ? '#4ade80' : '#86efac';
        ctx.save();
        ctx.translate(Math.round(pt.x), Math.round(pt.y));
        ctx.rotate(-0.65 + Math.sin(pt.phase) * 0.25);
        ctx.fillRect(-3, -1, 6, 2);
        ctx.restore();
      } else if (theme === 'embers') {
        ctx.globalAlpha = pt.alpha * 0.8;
        ctx.fillStyle = i % 2 === 0 ? '#fb7185' : '#facc15';
        ctx.fillRect(Math.round(pt.x), Math.round(pt.y), 2, 2);
      } else {
        // snow
        ctx.globalAlpha = pt.alpha * 0.88;
        ctx.fillStyle = i % 3 === 0 ? '#bae6fd' : '#ffffff';
        const s = Math.ceil(pt.size);
        ctx.fillRect(Math.round(pt.x), Math.round(pt.y), s, s);
      }
    }
    ctx.restore();
  }

  private renderVisibleTiles(ctx: CanvasRenderingContext2D, camX: number, camY: number): void {
    const startC = Math.max(0, Math.floor(camX / TILE_SIZE));
    const endC = Math.min(this.map.cols - 1, Math.ceil((camX + this.viewW) / TILE_SIZE));
    const startR = Math.max(0, Math.floor(camY / TILE_SIZE));
    const endR = Math.min(this.map.rows - 1, Math.ceil((camY + this.viewH) / TILE_SIZE));
    const waterFrame = Math.floor(this.worldTime * 3) % 2 === 1;
    const cloudFrame = Math.floor(this.worldTime * 2) % 2 === 1;

    for (let r = startR; r <= endR; r++) {
      const rowOff = r * this.map.cols;
      const py = r * TILE_SIZE;
      for (let c = startC; c <= endC; c++) {
        const idx = rowOff + c;
        const tileId = this.map.tiles[idx];
        const img =
          tileId === TILE_WATER && waterFrame
            ? this.sprites.waterAlt
            : tileId === TILE_CLOUD_WATER && cloudFrame
              ? this.sprites.cloudWaterAlt
              : this.sprites.tiles[tileId] ?? this.sprites.tiles[0];
        const px = c * TILE_SIZE;
        ctx.drawImage(img, px, py);

        const decalId = this.map.decals[idx];
        if (decalId > 0) {
          const dImg = this.sprites.decals[decalId];
          if (dImg) ctx.drawImage(dImg, px, py);
        }
      }
    }
  }

  private renderBossAltarFormation(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    ctx.translate(this.zoneConfig.bossAltarCenter.x, this.zoneConfig.bossAltarCenter.y);
    ctx.scale(1, 0.72);
    ctx.globalAlpha = 0.42 + Math.sin(this.worldTime * 2.5) * 0.12;
    ctx.strokeStyle = this.zoneConfig.bossAltarColor;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 148, 0, Math.PI * 2);
    ctx.stroke();

    ctx.rotate(this.worldTime * 0.35);
    ctx.strokeStyle = this.zoneConfig.bossAltarAccent;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const px = Math.cos(a) * 130;
      const py = Math.sin(a) * 130;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
  }

  private renderGroundIndicators(ctx: CanvasRenderingContext2D): void {
    // Auto-Aim Lock-On Reticle under nearest hostile target
    if (this.phase === 'playing') {
      const locked = this.findNearestHostileEnemy(350);
      if (locked) {
        ctx.save();
        ctx.translate(Math.round(locked.x), Math.round(locked.y));
        ctx.scale(1, 0.65);
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.arc(0, 0, locked.radius + 9 + Math.sin(this.worldTime * 8) * 2, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }

    // Short directional lunge warning indicator for Melee mobs winding up
    for (const e of this.enemies) {
      if (!e.alive || e.isBoss || e.combatPhase !== 'windup' || e.windupTimer <= 0) continue;
      const prog = Math.max(0, Math.min(1, 1 - e.windupTimer / Math.max(0.1, e.windupDuration)));
      ctx.save();
      ctx.translate(Math.round(e.x), Math.round(e.y));
      ctx.rotate(e.attackAngle);
      ctx.fillStyle = `rgba(251, 146, 60, ${0.18 + prog * 0.28})`;
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.lineTo(54 * (0.45 + prog * 0.55), -16);
      ctx.lineTo(54 * (0.45 + prog * 0.55), 16);
      ctx.lineTo(0, 10);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(253, 186, 116, 0.78)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    }

    // Glowing Red Boss Ground Telegraphs (Circle, Nova, Line, Cone — 1.0s to 1.2s warning!)
    for (const h of this.bossTelegraphs) {
      const progress = Math.max(0, Math.min(1, 1 - h.timer / Math.max(0.1, h.maxTimer)));
      const pulse = 0.72 + Math.sin(this.worldTime * 22) * 0.28;
      ctx.save();

      if (h.shape === 'circle' || h.shape === 'nova') {
        ctx.translate(Math.round(h.x), Math.round(h.y));
        ctx.scale(1, 0.72);
        // Outer red danger zone
        ctx.fillStyle = h.shape === 'nova' ? 'rgba(220, 38, 38, 0.22)' : 'rgba(239, 68, 68, 0.24)';
        ctx.beginPath();
        ctx.arc(0, 0, h.radius, 0, Math.PI * 2);
        ctx.fill();

        // Inner expanding red charge fill (0% -> 100%)
        ctx.fillStyle = `rgba(239, 68, 68, ${0.26 + progress * 0.34})`;
        ctx.beginPath();
        ctx.arc(0, 0, h.radius * progress, 0, Math.PI * 2);
        ctx.fill();

        // Bright outer warning rim + inner expanding pulse ring
        ctx.strokeStyle = `rgba(251, 113, 133, ${pulse})`;
        ctx.lineWidth = h.shape === 'nova' ? 3 : 2.2;
        ctx.beginPath();
        ctx.arc(0, 0, h.radius, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(0, 0, Math.max(4, h.radius * progress), 0, Math.PI * 2);
        ctx.stroke();
      } else if (h.shape === 'line') {
        ctx.translate(Math.round(h.x), Math.round(h.y));
        ctx.rotate(h.angle);
        const halfW = h.width * 0.5;
        // Full danger corridor
        ctx.fillStyle = 'rgba(239, 68, 68, 0.24)';
        ctx.fillRect(0, -halfW, h.length, h.width);
        // Inner sweeping red progress bar
        ctx.fillStyle = `rgba(239, 68, 68, ${0.28 + progress * 0.36})`;
        ctx.fillRect(0, -halfW, h.length * progress, h.width);
        // Glowing red border
        ctx.strokeStyle = `rgba(251, 113, 133, ${pulse})`;
        ctx.lineWidth = 2.2;
        ctx.strokeRect(0, -halfW, h.length, h.width);
        // Leading gold charge bar
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(Math.max(0, h.length * progress - 3), -halfW, 3, h.width);
      } else if (h.shape === 'cone') {
        ctx.translate(Math.round(h.x), Math.round(h.y));
        // Full red cone sector
        ctx.fillStyle = 'rgba(239, 68, 68, 0.24)';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, h.length, h.angle - h.width, h.angle + h.width);
        ctx.closePath();
        ctx.fill();

        // Inner expanding red sector
        ctx.fillStyle = `rgba(239, 68, 68, ${0.28 + progress * 0.36})`;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, h.length * progress, h.angle - h.width, h.angle + h.width);
        ctx.closePath();
        ctx.fill();

        // Glowing crimson rim
        ctx.strokeStyle = `rgba(251, 113, 133, ${pulse})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, h.length, h.angle - h.width, h.angle + h.width);
        ctx.closePath();
        ctx.stroke();
      }

      ctx.restore();
    }
  }

  private renderDrops(ctx: CanvasRenderingContext2D): void {
    for (const d of this.drops) {
      const bob = Math.sin(this.worldTime * 6 + d.id) * 2.5;
      const x = Math.round(d.x);
      const y = Math.round(d.y + bob);
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.beginPath();
      ctx.ellipse(x, d.y + 3, 5, 2.5, 0, 0, Math.PI * 2);
      ctx.fill();
      if (d.kind === 'tuvi') {
        ctx.fillStyle = '#2dd4bf';
        ctx.fillRect(x - 4, y - 4, 8, 8);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(x - 2, y - 2, 4, 4);
      } else {
        ctx.translate(x, y);
        ctx.rotate(Math.PI / 4);
        ctx.fillStyle = '#f59e0b';
        ctx.fillRect(-4, -4, 8, 8);
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(-2, -2, 4, 4);
      }
      ctx.restore();
    }
  }

  private drawLocalPlayer(ctx: CanvasRenderingContext2D): void {
    const p = this.player;
    const appearance = getAppearanceForSect(this.sectId, this.realmLevel);
    const actionProgress =
      p.animDuration > 0 && p.animTimer > 0
        ? Math.max(0, Math.min(1, 1 - p.animTimer / p.animDuration))
        : 0;

    this.charRenderer.drawCultivator(ctx, {
      x: p.x,
      y: p.y,
      facing: p.facing,
      animState: p.animState,
      vx: p.vx,
      vy: p.vy,
      time: this.worldTime,
      comboStep: p.comboStep,
      actionProgress,
      aimAngle: p.aimAngle,
      hitFlash: p.hitFlashTimer > 0,
      appearance,
      motion: this.localMotion,
      flyingSwordSprite: this.sprites.flyingSword,
    });

    if (p.shieldHp > 0 && p.maxShieldHp > 0) {
      drawQiShield(ctx, p.x, p.y, this.worldTime, p.shieldHp / p.maxShieldHp);
    }
  }

  private drawRemotePlayer(ctx: CanvasRenderingContext2D, r: RemotePlayerState): void {
    const appearance = getAppearanceForCultivator(r.robeTheme, r.realmLevel, 3, r.sectId);
    const motion = this.getOrCreateRemoteMotion(r);
    const aimAngle = r.lastSkillTarget
      ? Math.atan2(r.lastSkillTarget.y - r.y, r.lastSkillTarget.x - r.x)
      : Math.hypot(r.vx, r.vy) > 5
        ? Math.atan2(r.vy, r.vx)
        : Math.PI * 0.5;

    this.charRenderer.drawCultivator(ctx, {
      x: r.x,
      y: r.y,
      facing: r.facing,
      animState: r.animState,
      vx: r.vx,
      vy: r.vy,
      time: this.worldTime + r.x * 0.005,
      comboStep: ((r.lastSkillSeq % 3) as 0 | 1 | 2),
      actionProgress: (this.worldTime * 3.2) % 1,
      aimAngle,
      hitFlash: false,
      appearance,
      motion,
      flyingSwordSprite: this.sprites.flyingSword,
    });
  }

  private drawNpc(ctx: CanvasRenderingContext2D, npc: WorldNpc): void {
    const frames = this.sprites.npcs[npc.role];
    const sprite = frames[Math.floor(this.worldTime * 2) % 2];

    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.beginPath();
    ctx.ellipse(npc.x, npc.y + 1, 13, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.drawImage(sprite.normal, Math.round(npc.x - sprite.w / 2), Math.round(npc.y - sprite.h + 5));
  }

  private drawEnemy(ctx: CanvasRenderingContext2D, e: WorldEnemy): void {
    const frames = this.sprites.enemies[e.kind];
    const animRate = e.isBoss ? 3.5 : e.combatPhase === 'move' ? 6.5 : 3.2;
    const sprite = frames[Math.floor(this.worldTime * animRate + e.homeX) % 2];
    const img = e.hitFlashTimer > 0 ? sprite.flash : sprite.normal;

    // Boss resists knockback and shudders sharply in place when struck!
    const shudderX = e.isBoss && e.hitShakeTimer > 0 ? Math.sin(this.worldTime * 95) * 3.2 : 0;

    // Dynamic mob movement & pre-attack posture animations
    let scaleX = 1;
    let scaleY = 1;
    let hopY = 0;
    if (!e.isBoss) {
      if (e.combatPhase === 'move') {
        hopY = -Math.abs(Math.sin(this.worldTime * 11 + e.homeX)) * 3.2;
      } else if (e.combatPhase === 'windup') {
        // Melee crouch & coil back before pounce!
        scaleX = 1.15;
        scaleY = 0.84;
        hopY = 2;
      } else if (e.combatPhase === 'lunge') {
        // Forward pounce stretch!
        scaleX = 1.2;
        scaleY = 0.88;
        hopY = -4;
      } else if (e.combatPhase === 'charge') {
        // Ranged caster levitation & pulse while charging orb!
        hopY = -3 + Math.sin(this.worldTime * 18) * 1.4;
      }
    } else if (e.bossRoarTimer > 0) {
      const roarPulse = 1 + Math.sin(this.worldTime * 28) * 0.06;
      scaleX = roarPulse;
      scaleY = roarPulse;
    }

    // Ground shadow
    ctx.fillStyle = 'rgba(0,0,0,0.38)';
    ctx.beginPath();
    ctx.ellipse(e.x, e.y + 2, e.radius * 0.9, e.radius * 0.42, 0, 0, Math.PI * 2);
    ctx.fill();

    if (e.isBoss) {
      ctx.save();
      ctx.translate(Math.round(e.x), Math.round(e.y));
      ctx.scale(1, 0.65);
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = e.bossRoarTimer > 0 ? '#facc15' : this.zoneConfig.bossAltarColor;
      ctx.lineWidth = e.bossRoarTimer > 0 ? 3.5 : 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, 42 + Math.sin(this.worldTime * 5) * 4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    ctx.save();
    ctx.translate(Math.round(e.x + shudderX), Math.round(e.y + hopY));
    ctx.scale((e.facing === 'left' ? -1 : 1) * scaleX, scaleY);
    ctx.drawImage(img, -img.width / 2, -img.height + 6);
    ctx.restore();

    // Glowing charging energy orb for Ranged mobs during cast windup!
    if (!e.isBoss && e.combatPhase === 'charge' && e.windupTimer > 0) {
      const prog = Math.max(0, Math.min(1, 1 - e.windupTimer / Math.max(0.1, e.windupDuration)));
      const orbX = e.x + Math.cos(e.attackAngle) * 14;
      const orbY = e.y - 12 + Math.sin(e.attackAngle) * 6;
      const orbColor =
        e.kind === 'snow_sprite' ? '#67e8f9' : e.kind === 'bamboo_mage' ? '#34d399' : '#e879f9';
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = orbColor;
      ctx.beginPath();
      ctx.arc(orbX, orbY, 3 + prog * 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(orbX, orbY, 1.5 + prog * 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Melee growl/glint flash above head during crouch windup
    if (!e.isBoss && e.combatPhase === 'windup' && e.windupTimer > 0) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = '#fb923c';
      ctx.fillRect(Math.round(e.x - 1), Math.round(e.y - 30), 2, 7);
      ctx.fillRect(Math.round(e.x - 4), Math.round(e.y - 27), 8, 2);
      ctx.restore();
    }

    if (e.stunTimer > 0) {
      drawSealingChains(ctx, e.x, e.y, e.radius, this.worldTime);
    }

    // Compact Monster HP bar (shown when Boss, damaged, or recently hit)
    const showHpBar = e.isBoss || e.hp < e.maxHp || e.damagedRevealTimer > 0;
    const bw = e.isBoss ? 72 : 36;
    const by = Math.round(e.y - (e.isBoss ? 68 : 37));
    if (showHpBar) {
      ctx.fillStyle = 'rgba(5, 8, 16, 0.85)';
      ctx.fillRect(Math.round(e.x - bw / 2 - 1), by - 1, bw + 2, 6);
      ctx.fillStyle = e.isBoss ? '#dc2626' : '#f43f5e';
      ctx.fillRect(Math.round(e.x - bw / 2), by, Math.round((e.hp / e.maxHp) * bw), 4);
    }
  }

  private renderProjectiles(ctx: CanvasRenderingContext2D): void {
    const sword = this.sprites.flyingSword;
    for (const proj of this.projectiles) {
      const ang = Math.atan2(proj.vy, proj.vx);
      ctx.save();
      ctx.translate(Math.round(proj.x), Math.round(proj.y - 10));
      if (proj.kind === 'flying_sword') {
        ctx.rotate(ang + Math.PI * 0.5);
        ctx.drawImage(sword, -6, -12);
      } else if (proj.kind === 'thunder_bolt') {
        // Sharp purple-gold ranged lightning dart
        ctx.rotate(ang);
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = '#c084fc';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(-14, 0);
        ctx.lineTo(-4, -3);
        ctx.lineTo(3, 3);
        ctx.lineTo(13, 0);
        ctx.stroke();
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-11, 0);
        ctx.lineTo(-3, -2);
        ctx.lineTo(3, 2);
        ctx.lineTo(12, 0);
        ctx.stroke();
      } else if (proj.kind === 'thunder_orb') {
        // Crackling homing purple-gold Thunder Orb
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = 'rgba(168, 85, 247, 0.42)';
        ctx.beginPath();
        ctx.arc(0, 0, proj.radius * 1.15, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#c084fc';
        ctx.beginPath();
        ctx.arc(0, 0, proj.radius * 0.65, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(0, 0, proj.radius * 0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        for (let k = 0; k < 4; k++) {
          const sa = this.worldTime * 14 + k * (Math.PI * 0.5);
          ctx.moveTo(Math.cos(sa) * 5, Math.sin(sa) * 5);
          ctx.lineTo(Math.cos(sa + 0.35) * (proj.radius + 3), Math.sin(sa + 0.35) * (proj.radius + 3));
        }
        ctx.stroke();
      } else if (proj.kind === 'blade_wave') {
        // Giant piercing blazing crescent blade wave!
        ctx.rotate(ang);
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = '#dc2626';
        ctx.lineWidth = 10;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(-8, 0, proj.radius * 0.92, -1.05, 1.05);
        ctx.stroke();
        ctx.strokeStyle = '#fb923c';
        ctx.lineWidth = 5.5;
        ctx.beginPath();
        ctx.arc(-6, 0, proj.radius * 0.9, -0.95, 0.95);
        ctx.stroke();
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(-4, 0, proj.radius * 0.88, -0.82, 0.82);
        ctx.stroke();
      } else if (proj.kind === 'ice_shard') {
        ctx.rotate(ang);
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.moveTo(11, 0);
        ctx.lineTo(-2, -4.5);
        ctx.lineTo(-9, 0);
        ctx.lineTo(-2, 4.5);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(7, 0);
        ctx.lineTo(-1, -2);
        ctx.lineTo(-5, 0);
        ctx.lineTo(-1, 2);
        ctx.closePath();
        ctx.fill();
      } else if (proj.kind === 'bamboo_orb') {
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = 'rgba(16, 185, 129, 0.45)';
        ctx.beginPath();
        ctx.arc(0, 0, proj.radius * 0.95, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#34d399';
        ctx.beginPath();
        ctx.arc(0, 0, proj.radius * 0.65, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ecfdf5';
        ctx.beginPath();
        ctx.arc(0, 0, proj.radius * 0.3, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = proj.color;
        ctx.beginPath();
        ctx.arc(0, 0, proj.radius * 0.75, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, 0, proj.radius * 0.35, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  private drawNameTag(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    text: string,
    color: string
  ): void {
    ctx.save();
    ctx.font = '700 8.5px "Be Vietnam Pro", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const textW = ctx.measureText(text).width;
    const padX = 5;
    const boxW = Math.ceil(textW + padX * 2);
    const boxH = 12;
    const rx = Math.round(x - boxW / 2);
    const ry = Math.round(y - boxH / 2 - 2);
    const r = 4;

    // Clean rounded dark semi-transparent pill backdrop
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.beginPath();
    ctx.moveTo(rx + r, ry);
    ctx.lineTo(rx + boxW - r, ry);
    ctx.quadraticCurveTo(rx + boxW, ry, rx + boxW, ry + r);
    ctx.lineTo(rx + boxW, ry + boxH - r);
    ctx.quadraticCurveTo(rx + boxW, ry + boxH, rx + boxW - r, ry + boxH);
    ctx.lineTo(rx + r, ry + boxH);
    ctx.quadraticCurveTo(rx, ry + boxH, rx, ry + boxH - r);
    ctx.lineTo(rx, ry + r);
    ctx.quadraticCurveTo(rx, ry, rx + r, ry);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = color;
    ctx.fillText(text, Math.round(x), Math.round(ry + boxH / 2 + 0.5));
    ctx.restore();
  }

  private drawChatBubble(ctx: CanvasRenderingContext2D, x: number, y: number, text: string): void {
    ctx.save();
    ctx.font = '600 8.5px "Be Vietnam Pro", sans-serif';
    const w = Math.min(176, ctx.measureText(text).width + 14);
    const rx = Math.round(x - w / 2);
    const ry = Math.round(y - 16);
    ctx.fillStyle = 'rgba(8, 14, 28, 0.88)';
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.65)';
    ctx.lineWidth = 1;
    ctx.fillRect(rx, ry, w, 15);
    ctx.strokeRect(rx, ry, w, 15);
    ctx.fillStyle = '#fef9c3';
    ctx.textAlign = 'center';
    ctx.fillText(text.slice(0, 34), Math.round(x), ry + 10.5);
    ctx.restore();
  }

  // ---------------------------------------------------------------------------
  // DEDUPLICATED HUD & MINIMAP SNAPSHOT EMISSION
  // ---------------------------------------------------------------------------
  private emitHud(force: boolean): void {
    const p = this.player;
    const sect = getSectConfig(this.sectId);
    const realm = getRealmConfig(this.realmLevel);
    const nextRealm = getNextRealmConfig(this.realmLevel);
    const derived = getDerivedPlayerStats(this.realmLevel, this.upgrades, this.sectId);
    const region = getRegionAt(p.x, p.y, this.zoneId);
    const remotes = this.network.getRemotePlayers();
    const boss = this.enemies.find((e) => e.isBoss);
    const lockedTarget = this.findNearestHostileEnemy(350);
    const nearDock =
      Math.hypot(p.x - this.zoneConfig.dockPosition.x, p.y - this.zoneConfig.dockPosition.y) <= 185;

    const mSwords = getSectSkillMeta(this.sectId, 'swords');
    const mRain = getSectSkillMeta(this.sectId, 'sword_rain');
    const mChain = getSectSkillMeta(this.sectId, 'thunder_chain');
    const mUlt = getSectSkillMeta(this.sectId, 'taiji_domain');

    const skills: SkillSlotSnapshot[] = [
      {
        id: 'swords',
        name: mSwords.name,
        shortName: mSwords.shortName,
        cooldown: Number(p.cdSwords.toFixed(1)),
        maxCooldown: SKILL_COOLDOWNS.swords,
        mpCost: SKILL_MP_COSTS.swords,
        ready: p.cdSwords <= 0 && p.mp >= SKILL_MP_COSTS.swords,
        unlocked: isSkillUnlocked('swords', this.realmLevel),
        unlockRealm: 'Luyện Khí',
      },
      {
        id: 'sword_rain',
        name: mRain.name,
        shortName: mRain.shortName,
        cooldown: Number(p.cdSwordRain.toFixed(1)),
        maxCooldown: SKILL_COOLDOWNS.sword_rain,
        mpCost: SKILL_MP_COSTS.sword_rain,
        ready: isSkillUnlocked('sword_rain', this.realmLevel) && p.cdSwordRain <= 0 && p.mp >= SKILL_MP_COSTS.sword_rain,
        unlocked: isSkillUnlocked('sword_rain', this.realmLevel),
        unlockRealm: 'Trúc Cơ',
      },
      {
        id: 'thunder_chain',
        name: mChain.name,
        shortName: mChain.shortName,
        cooldown: Number(p.cdThunder.toFixed(1)),
        maxCooldown: SKILL_COOLDOWNS.thunder_chain,
        mpCost: SKILL_MP_COSTS.thunder_chain,
        ready: p.cdThunder <= 0 && p.mp >= SKILL_MP_COSTS.thunder_chain,
        unlocked: isSkillUnlocked('thunder_chain', this.realmLevel),
        unlockRealm: 'Luyện Khí',
      },
      {
        id: 'taiji_domain',
        name: mUlt.name,
        shortName: mUlt.shortName,
        cooldown: 0,
        maxCooldown: 1,
        mpCost: 0,
        ready: isSkillUnlocked('taiji_domain', this.realmLevel) && p.daoIntent >= 100,
        unlocked: isSkillUnlocked('taiji_domain', this.realmLevel),
        unlockRealm: 'Kim Đan',
        isUltimate: true,
      },
    ];

    const minimapDots: MinimapDot[] = [
      { x: Math.round(p.x / 16) * 16, y: Math.round(p.y / 16) * 16, kind: 'player' },
      { x: this.zoneConfig.dockPosition.x, y: this.zoneConfig.dockPosition.y, kind: 'dock' },
      ...this.zoneConfig.npcs.map((n) => ({ x: n.x, y: n.y, kind: 'npc' as const })),
      ...remotes
        .filter((r) => r.respawnTimer <= 0)
        .map((r) => ({ x: Math.round(r.x / 20) * 20, y: Math.round(r.y / 20) * 20, kind: 'remote' as const })),
      ...this.enemies
        .filter((e) => e.alive)
        .map((e) => ({
          x: Math.round(e.x / 20) * 20,
          y: Math.round(e.y / 20) * 20,
          kind: e.isBoss ? ('boss' as const) : ('enemy' as const),
        })),
    ];

    const snapshot: HudSnapshot = {
      phase: this.phase,
      hasSavedProgress: this.hasSavedProgress,
      playerName: p.name,
      sectId: this.sectId,
      sectName: sect.name,
      sectShortName: sect.shortName,
      basicAttackLabel: sect.basicAttackShort,
      hp: Math.round(p.hp),
      maxHp: Math.round(p.maxHp),
      shieldHp: Math.round(p.shieldHp),
      maxShieldHp: Math.round(p.maxShieldHp),
      mp: Math.round(p.mp),
      maxMp: Math.round(p.maxMp),
      daoIntent: Math.round(p.daoIntent),
      realmLevel: this.realmLevel,
      realmName: realm.name,
      nextRealmName: nextRealm?.name ?? null,
      tuVi: Math.round(this.tuVi),
      tuViRequired: realm.tuViRequired,
      canBreakthrough: canBreakthrough(this.realmLevel, this.tuVi),
      isMeditating: p.animState === 'meditate',
      isTribulation: p.animState === 'tribulation',
      spiritStones: Math.round(this.spiritStones),
      hpPills: this.hpPills,
      mpPills: this.mpPills,
      combatMode: this.combatMode,
      zoneId: this.zoneId,
      zoneName: this.zoneConfig.name,
      regionId: region.id,
      regionName: region.name,
      isSafeZone: region.isSafeZone,
      nearDock,
      playerX: Math.round(p.x / 16) * 16,
      playerY: Math.round(p.y / 16) * 16,
      worldWidth: this.map.width,
      worldHeight: this.map.height,
      onlineCount: remotes.length + 1,
      dashCooldown: Number(p.cdDash.toFixed(1)),
      dashMaxCooldown: SKILL_COOLDOWNS.dash,
      skills,
      domainActive: p.domainTimer > 0,
      domainTimer: Number(p.domainTimer.toFixed(1)),
      targetName: lockedTarget?.name ?? null,
      nearbyNpc: this.findNearbyNpc(),
      activeNpcRole: this.activeNpcRole,
      quests: this.quests.map((q) => ({ ...q })),
      upgrades: getShopUpgrades(this.upgrades, this.spiritStones),
      hpPillCost: HP_PILL_COST,
      mpPillCost: MP_PILL_COST,
      boss: {
        name: boss?.name ?? this.zoneConfig.bossName.split('·')[0].trim(),
        title: this.zoneConfig.bossTitle,
        hp: Math.round(boss?.hp ?? 0),
        maxHp: Math.round(boss?.maxHp ?? 2600),
        alive: Boolean(boss?.alive),
        respawnIn: Math.ceil(boss?.respawnTimer ?? 0),
        playerDamageContribution: Math.round(this.bossDamageByPlayer),
        engaged: Boolean(boss?.alive && Math.hypot(boss.x - p.x, boss.y - p.y) < 420),
      },
      minimapDots,
      chatMessages: this.network.getChatMessages().slice(-8),
      muted: this.audio.isMuted(),
      bannerTitle: this.bannerTitle,
      bannerSubtitle: this.bannerSubtitle,
      bannerTone: this.bannerTone,
      monstersSlain: this.monstersSlain,
      damageBonusPct: Math.round((derived.attackMult - 1) * 100),
    };

    const hash = JSON.stringify(snapshot);
    if (!force && hash === this.lastHudHash) return;
    this.lastHudHash = hash;
    this.onHudUpdate(snapshot);
  }
}

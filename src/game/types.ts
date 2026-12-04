export type GamePhase =
  | 'title'
  | 'sect_select'
  | 'playing'
  | 'paused'
  | 'npc'
  | 'world_map'
  | 'gameover';

export type SectId = 'sword' | 'thunder' | 'blade';

export type ZoneId =
  | 'thanh_van_chau'
  | 'huyen_bang_coc'
  | 'xich_hoa_hoang_mac'
  | 'van_doc_dam_lay'
  | 'loi_minh_son_mach'
  | 'u_minh_co_thanh'
  | 'dang_tien_dai';

export type PlayableZoneId = 'thanh_van_chau' | 'huyen_bang_coc';

export type RegionId =
  | 'ben_linh_chu'
  | 'thanh_van_tran'
  | 'rung_truc'
  | 'co_kiem_dan'
  | 'tuyet_cang'
  | 'bang_lam'
  | 'han_bang_dan';

export type Direction4 = 'down' | 'up' | 'left' | 'right';

export type CombatMode = 'peace' | 'pk';

export type AnimState =
  | 'idle'
  | 'run'
  | 'dash'
  | 'attack'
  | 'skill'
  | 'meditate'
  | 'tribulation'
  | 'dead';

export type EnemyKind =
  | 'fox_spirit'
  | 'wolf_fiend'
  | 'blossom_demon'
  | 'bamboo_mage'
  | 'sword_golem'
  | 'world_boss'
  | 'ice_wolf'
  | 'snow_sprite'
  | 'ice_golem'
  | 'ice_phoenix_boss';

export type EnemyArchetype = 'melee' | 'ranged' | 'boss';

export type BossTelegraphShape = 'circle' | 'line' | 'cone' | 'nova';

export type BossSkillKind = 'multi_circle' | 'breath_sweep' | 'enrage_nova';

export interface BossTelegraph {
  id: number;
  bossId: string;
  bossKind: 'world_boss' | 'ice_phoenix_boss';
  skillKind: BossSkillKind;
  shape: BossTelegraphShape;
  x: number;
  y: number;
  /** Used by circle & nova */
  radius: number;
  /** Used by line & cone */
  angle: number;
  length: number;
  width: number; // full width for line, or half-angle in radians for cone
  timer: number;
  maxTimer: number;
  damage: number;
}

export type NpcRole = 'elder' | 'merchant' | 'boatman' | 'sect_master';

export type SkillId = 'swords' | 'sword_rain' | 'thunder_chain' | 'taiji_domain';

export type UpgradeId = 'flying_sword' | 'qi_meridian' | 'jade_body';

export type AmbientParticleTheme = 'petals' | 'bamboo' | 'embers' | 'snow';

export interface Vec2 {
  x: number;
  y: number;
}

export interface RealmConfig {
  level: number; // 0..4
  name: string;
  shortName: string;
  tuViRequired: number;
  maxHpBonus: number;
  maxMpBonus: number;
  attackBonusMult: number;
  auraPrimary: string;
  auraSecondary: string;
  orbitingSwords: number;
  unlockSummary: string;
}

export type PropKind =
  | 'bamboo_cluster'
  | 'spirit_pine'
  | 'peach_tree'
  | 'spirit_herb'
  | 'wildflower_bush'
  | 'stone_lantern'
  | 'ancient_pillar'
  | 'broken_sword'
  | 'qi_fountain'
  | 'rock_cluster'
  | 'mountain_gate'
  | 'grand_hall'
  | 'pavilion_alchemy'
  | 'pavilion_library'
  | 'cottage_a'
  | 'cottage_b'
  | 'lakeside_pavilion'
  | 'plaza_wall_h'
  | 'plaza_wall_v'
  | 'lotus_pond'
  | 'sword_statue'
  | 'spirit_ship'
  | 'ice_palace'
  | 'snow_tent'
  | 'frozen_gate'
  | 'snow_lotus'
  | 'ice_crystal_large'
  | 'ice_crystal_small'
  | 'snow_pine'
  | 'ice_pillar'
  | 'frost_lantern';

export interface WorldProp {
  id: string;
  kind: PropKind;
  x: number;
  y: number; // ground baseline (used for Y-sorting & foot collider)
  radius: number; // circular footprint collider radius (0 if box or non-solid)
  /** Optional rectangular foundation collider centered on (x, y + colliderOffsetY) */
  colliderW?: number;
  colliderH?: number;
  colliderOffsetY?: number;
  /** Optional archway pillar colliders on left/right edges so players walk through center */
  archHalfGap?: number;
  archPillarRadius?: number;
  /** Optional custom sortY override (e.g. ground-level lotus pond sorts behind characters) */
  sortYOffset?: number;
  /** Warm/icy light halo drawn around lanterns or crystals */
  glowColor?: string;
  glowRadius?: number;
}

export interface WorldNpc {
  id: string;
  name: string;
  title: string;
  role: NpcRole;
  x: number;
  y: number;
  greeting: string;
}

export interface QuestProgress {
  id: string;
  title: string;
  description: string;
  targetType: 'kill_monsters' | 'meditate_seconds' | 'reach_realm' | 'damage_boss';
  current: number;
  target: number;
  rewardTuVi: number;
  rewardStones: number;
  completed: boolean;
  claimed: boolean;
}

export interface UpgradeLevels {
  flying_sword: number;
  qi_meridian: number;
  jade_body: number;
}

export interface ShopUpgradeView {
  id: UpgradeId;
  name: string;
  description: string;
  level: number;
  maxLevel: number;
  cost: number;
  canAfford: boolean;
}

export interface SkillSlotSnapshot {
  id: SkillId;
  name: string;
  shortName: string;
  cooldown: number;
  maxCooldown: number;
  mpCost: number;
  ready: boolean;
  unlocked: boolean;
  unlockRealm: string;
  isUltimate?: boolean;
}

export interface ChatMessage {
  id: string;
  sender: string;
  senderRealm: string;
  channel: 'world' | 'system' | 'boss';
  text: string;
  color: string;
  timestamp: number;
}

export interface RemotePlayerState {
  id: string;
  name: string;
  sectId: SectId;
  realmLevel: number;
  robeTheme: 'jade' | 'crimson' | 'azure' | 'violet' | 'emerald' | 'amber';
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: Direction4;
  animState: AnimState;
  hp: number;
  maxHp: number;
  pvpMode: CombatMode;
  chatBubble: string | null;
  chatBubbleTimer: number;
  lastSkillId: SkillId | null;
  lastSkillTarget: Vec2 | null;
  lastSkillSeq: number;
  respawnTimer: number;
}

export interface LocalPlayerSyncPayload {
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: Direction4;
  animState: AnimState;
  sectId: SectId;
  realmLevel: number;
  hp: number;
  maxHp: number;
  pvpMode: CombatMode;
}

export interface MinimapDot {
  x: number;
  y: number;
  kind: 'player' | 'remote' | 'enemy' | 'boss' | 'npc' | 'dock';
}

export interface BossHudSnapshot {
  name: string;
  title: string;
  hp: number;
  maxHp: number;
  alive: boolean;
  respawnIn: number;
  playerDamageContribution: number;
  engaged: boolean;
}

export interface HudSnapshot {
  phase: GamePhase;
  hasSavedProgress: boolean;
  // Local cultivator vitals
  playerName: string;
  sectId: SectId;
  sectName: string;
  sectShortName: string;
  basicAttackLabel: string;
  hp: number;
  maxHp: number;
  shieldHp: number;
  maxShieldHp: number;
  mp: number;
  maxMp: number;
  daoIntent: number; // 0..100 for Ultimate (Domain)
  realmLevel: number;
  realmName: string;
  nextRealmName: string | null;
  tuVi: number;
  tuViRequired: number;
  canBreakthrough: boolean;
  isMeditating: boolean;
  isTribulation: boolean;
  spiritStones: number;
  hpPills: number;
  mpPills: number;
  combatMode: CombatMode;
  // World Zone & Region
  zoneId: PlayableZoneId;
  zoneName: string;
  regionId: RegionId;
  regionName: string;
  isSafeZone: boolean;
  nearDock: boolean;
  playerX: number;
  playerY: number;
  worldWidth: number;
  worldHeight: number;
  onlineCount: number;
  // Combat & Skills
  dashCooldown: number;
  dashMaxCooldown: number;
  skills: SkillSlotSnapshot[];
  domainActive: boolean;
  domainTimer: number;
  targetName: string | null;
  // Interactions
  nearbyNpc: WorldNpc | null;
  activeNpcRole: NpcRole | null;
  quests: QuestProgress[];
  upgrades: ShopUpgradeView[];
  hpPillCost: number;
  mpPillCost: number;
  // Boss & Minimap & Chat
  boss: BossHudSnapshot;
  minimapDots: MinimapDot[];
  chatMessages: ChatMessage[];
  // Feedback & Stats
  muted: boolean;
  bannerTitle: string | null;
  bannerSubtitle: string | null;
  bannerTone: 'jade' | 'gold' | 'crimson' | 'violet';
  monstersSlain: number;
  damageBonusPct: number;
}

export interface SavedMmorpgData {
  sectId?: SectId;
  realmLevel: number;
  tuVi: number;
  spiritStones: number;
  hpPills: number;
  mpPills: number;
  upgrades: UpgradeLevels;
  monstersSlain: number;
  claimedQuestIds: string[];
  zoneId?: PlayableZoneId;
}

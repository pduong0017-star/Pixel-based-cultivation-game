export type GamePhase = 'title' | 'playing' | 'paused' | 'npc' | 'gameover';

export type RegionId = 'thanh_van_tran' | 'rung_truc' | 'co_kiem_dan';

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
  | 'sword_golem'
  | 'world_boss';

export type NpcRole = 'elder' | 'merchant';

export type SkillId = 'swords' | 'sword_rain' | 'thunder_chain' | 'taiji_domain';

export type UpgradeId = 'flying_sword' | 'qi_meridian' | 'jade_body';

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

export interface WorldProp {
  id: string;
  kind:
    | 'bamboo_cluster'
    | 'spirit_pine'
    | 'stone_lantern'
    | 'ancient_pillar'
    | 'broken_sword'
    | 'qi_fountain'
    | 'rock_cluster';
  x: number;
  y: number; // ground baseline (used for Y-sorting & foot collider)
  radius: number; // solid collision radius at feet (0 if non-solid)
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
  realmLevel: number;
  hp: number;
  maxHp: number;
  pvpMode: CombatMode;
}

export interface MinimapDot {
  x: number;
  y: number;
  kind: 'player' | 'remote' | 'enemy' | 'boss' | 'npc';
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
  hp: number;
  maxHp: number;
  mp: number;
  maxMp: number;
  daoIntent: number; // 0..100 for Ultimate (Thái Cực Trận)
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
  // World & Region
  regionId: RegionId;
  regionName: string;
  isSafeZone: boolean;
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
  realmLevel: number;
  tuVi: number;
  spiritStones: number;
  hpPills: number;
  mpPills: number;
  upgrades: UpgradeLevels;
  monstersSlain: number;
  claimedQuestIds: string[];
}

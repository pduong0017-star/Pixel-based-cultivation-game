import type {
  BossTelegraph,
  CombatMode,
  Direction4,
  EnemyArchetype,
  EnemyKind,
  QuestProgress,
  RealmConfig,
  SavedMmorpgData,
  ShopUpgradeView,
  SkillId,
  UpgradeId,
  UpgradeLevels,
  Vec2,
} from './types';

export const BASE_MAX_HP = 180;
export const BASE_MAX_MP = 120;
export const BASE_MP_REGEN = 10;
export const BASE_MOVE_SPEED = 185;
export const MEDITATE_HP_PER_SEC = 20;
export const MEDITATE_MP_PER_SEC = 28;
export const BASE_MEDITATE_TUVI_PER_SEC = 10;
export const TAIJI_DOMAIN_DURATION = 6.0;
export const HP_PILL_COST = 15;
export const MP_PILL_COST = 12;
export const MAX_UPGRADE_LEVEL = 6;
export const WORLD_BOSS_RESPAWN_SECONDS = 35;

export const SKILL_COOLDOWNS: Record<SkillId | 'dash', number> = {
  dash: 1.2,
  swords: 3.0,
  sword_rain: 5.5,
  thunder_chain: 6.2,
  taiji_domain: 1.0, // gated by 100 Dao Intent
};

export const SKILL_MP_COSTS: Record<SkillId, number> = {
  swords: 18,
  sword_rain: 28,
  thunder_chain: 24,
  taiji_domain: 0, // consumes 100 Dao Intent
};

export const REALMS: RealmConfig[] = [
  {
    level: 0,
    name: 'Luyện Khí Kỳ',
    shortName: 'Luyện Khí',
    tuViRequired: 80,
    maxHpBonus: 0,
    maxMpBonus: 0,
    attackBonusMult: 0,
    auraPrimary: '#5eead4',
    auraSecondary: '#fef08a',
    orbitingSwords: 1,
    unlockSummary: 'Khởi đầu kiếm đạo · Ngự Kiếm Truy Hồn & Lôi Độn',
  },
  {
    level: 1,
    name: 'Trúc Cơ Kỳ',
    shortName: 'Trúc Cơ',
    tuViRequired: 180,
    maxHpBonus: 70,
    maxMpBonus: 30,
    attackBonusMult: 0.28,
    auraPrimary: '#38bdf8',
    auraSecondary: '#e0f2fe',
    orbitingSwords: 2,
    unlockSummary: 'Mở khóa Vạn Kiếm Quy Tông & +1 Phi Kiếm hộ thể!',
  },
  {
    level: 2,
    name: 'Kim Đan Kỳ',
    shortName: 'Kim Đan',
    tuViRequired: 320,
    maxHpBonus: 160,
    maxMpBonus: 65,
    attackBonusMult: 0.65,
    auraPrimary: '#facc15',
    auraSecondary: '#fef9c3',
    orbitingSwords: 3,
    unlockSummary: 'Mở khóa Tuyệt Kỹ Thái Cực Kiếm Vực & +1 Phi Kiếm!',
  },
  {
    level: 3,
    name: 'Nguyên Anh Kỳ',
    shortName: 'Nguyên Anh',
    tuViRequired: 500,
    maxHpBonus: 280,
    maxMpBonus: 110,
    attackBonusMult: 1.12,
    auraPrimary: '#c084fc',
    auraSecondary: '#fde047',
    orbitingSwords: 4,
    unlockSummary: 'Nguyên Anh xuất khiếu · Hào quang Tử Kim & 4 Phi Kiếm!',
  },
  {
    level: 4,
    name: 'Hóa Thần Kỳ',
    shortName: 'Hóa Thần',
    tuViRequired: 0,
    maxHpBonus: 440,
    maxMpBonus: 165,
    attackBonusMult: 1.75,
    auraPrimary: '#fb7185',
    auraSecondary: '#fef08a',
    orbitingSwords: 5,
    unlockSummary: 'Đỉnh phong Kiếm Đạo · Ngũ Kiếm Hộ Thể!',
  },
];

export function getRealmConfig(level: number): RealmConfig {
  const idx = Math.max(0, Math.min(REALMS.length - 1, level));
  return REALMS[idx];
}

export function getNextRealmConfig(level: number): RealmConfig | null {
  if (level < 0 || level >= REALMS.length - 1) return null;
  return REALMS[level + 1];
}

export function canBreakthrough(realmLevel: number, tuVi: number): boolean {
  const cfg = getRealmConfig(realmLevel);
  return cfg.tuViRequired > 0 && tuVi >= cfg.tuViRequired;
}

export function isSkillUnlocked(skillId: SkillId, realmLevel: number): boolean {
  if (skillId === 'swords' || skillId === 'thunder_chain') return true;
  if (skillId === 'sword_rain') return realmLevel >= 1; // Trúc Cơ
  if (skillId === 'taiji_domain') return realmLevel >= 2; // Kim Đan
  return true;
}

export function getUpgradeCost(id: UpgradeId, currentLevel: number): number {
  const base = id === 'flying_sword' ? 20 : id === 'qi_meridian' ? 18 : 16;
  return Math.round(base * Math.pow(1.55, currentLevel));
}

export function getDerivedPlayerStats(realmLevel: number, upgrades: UpgradeLevels) {
  const realm = getRealmConfig(realmLevel);
  const maxHp = BASE_MAX_HP + realm.maxHpBonus + upgrades.jade_body * 35;
  const maxMp = BASE_MAX_MP + realm.maxMpBonus + upgrades.qi_meridian * 15;
  const attackMult = 1 + realm.attackBonusMult + upgrades.flying_sword * 0.16;
  const mpRegenPerSec = BASE_MP_REGEN * (1 + upgrades.qi_meridian * 0.18);
  const meditateTuViPerSec = BASE_MEDITATE_TUVI_PER_SEC * (1 + upgrades.qi_meridian * 0.22);
  const critChance = Math.min(0.45, 0.12 + upgrades.flying_sword * 0.04 + realmLevel * 0.03);
  return {
    maxHp,
    maxMp,
    attackMult,
    mpRegenPerSec,
    meditateTuViPerSec,
    critChance,
    orbitingSwords: realm.orbitingSwords,
  };
}

export function getShopUpgrades(upgrades: UpgradeLevels, stones: number): ShopUpgradeView[] {
  const defs: Array<{ id: UpgradeId; name: string; description: string }> = [
    {
      id: 'flying_sword',
      name: 'Luyện Kiếm Đài',
      description: '+16% sát thương Phi Kiếm & +4% bạo kích mỗi tầng',
    },
    {
      id: 'qi_meridian',
      name: 'Khai Thông Kinh Mạch',
      description: '+18% hồi Linh Lực & +22% tốc độ Tọa Thiền Tu Vi',
    },
    {
      id: 'jade_body',
      name: 'Kim Thân Luyện Thể',
      description: '+35 Sinh Lực tối đa & tăng sức bền khi đánh Boss',
    },
  ];
  return defs.map((d) => {
    const level = upgrades[d.id];
    const cost = getUpgradeCost(d.id, level);
    return {
      id: d.id,
      name: d.name,
      description: d.description,
      level,
      maxLevel: MAX_UPGRADE_LEVEL,
      cost,
      canAfford: level < MAX_UPGRADE_LEVEL && stones >= cost,
    };
  });
}

export function getEnemyArchetype(kind: EnemyKind): EnemyArchetype {
  if (kind === 'world_boss' || kind === 'ice_phoenix_boss') return 'boss';
  if (kind === 'bamboo_mage' || kind === 'snow_sprite' || kind === 'blossom_demon') return 'ranged';
  return 'melee';
}

export function getEnemyStats(kind: EnemyKind): {
  hp: number;
  speed: number;
  damage: number;
  attackRange: number;
  aggroRange: number;
  tuViDrop: number;
  stoneDrop: number;
  radius: number;
  archetype: EnemyArchetype;
  preferredRange: number;
  windupDuration: number;
} {
  switch (kind) {
    case 'fox_spirit':
      return {
        hp: 95,
        speed: 102,
        damage: 11,
        attackRange: 54,
        aggroRange: 230,
        tuViDrop: 18,
        stoneDrop: 8,
        radius: 15,
        archetype: 'melee',
        preferredRange: 44,
        windupDuration: 0.34,
      };
    case 'wolf_fiend':
      return {
        hp: 145,
        speed: 122,
        damage: 16,
        attackRange: 64,
        aggroRange: 260,
        tuViDrop: 25,
        stoneDrop: 12,
        radius: 17,
        archetype: 'melee',
        preferredRange: 52,
        windupDuration: 0.36,
      };
    case 'blossom_demon':
      return {
        hp: 115,
        speed: 78,
        damage: 14,
        attackRange: 215,
        aggroRange: 280,
        tuViDrop: 24,
        stoneDrop: 11,
        radius: 16,
        archetype: 'ranged',
        preferredRange: 165,
        windupDuration: 0.52,
      };
    case 'bamboo_mage':
      return {
        hp: 120,
        speed: 84,
        damage: 16,
        attackRange: 230,
        aggroRange: 290,
        tuViDrop: 28,
        stoneDrop: 14,
        radius: 16,
        archetype: 'ranged',
        preferredRange: 175,
        windupDuration: 0.55,
      };
    case 'sword_golem':
      return {
        hp: 210,
        speed: 88,
        damage: 22,
        attackRange: 68,
        aggroRange: 245,
        tuViDrop: 36,
        stoneDrop: 18,
        radius: 19,
        archetype: 'melee',
        preferredRange: 56,
        windupDuration: 0.4,
      };
    case 'world_boss':
      return {
        hp: 2600,
        speed: 92,
        damage: 34,
        attackRange: 220,
        aggroRange: 410,
        tuViDrop: 160,
        stoneDrop: 95,
        radius: 32,
        archetype: 'boss',
        preferredRange: 140,
        windupDuration: 1.05,
      };
    case 'ice_wolf':
      return {
        hp: 190,
        speed: 132,
        damage: 21,
        attackRange: 66,
        aggroRange: 275,
        tuViDrop: 34,
        stoneDrop: 18,
        radius: 17,
        archetype: 'melee',
        preferredRange: 54,
        windupDuration: 0.35,
      };
    case 'snow_sprite':
      return {
        hp: 155,
        speed: 92,
        damage: 22,
        attackRange: 245,
        aggroRange: 300,
        tuViDrop: 38,
        stoneDrop: 20,
        radius: 16,
        archetype: 'ranged',
        preferredRange: 185,
        windupDuration: 0.52,
      };
    case 'ice_golem':
      return {
        hp: 290,
        speed: 84,
        damage: 28,
        attackRange: 70,
        aggroRange: 255,
        tuViDrop: 48,
        stoneDrop: 26,
        radius: 20,
        archetype: 'melee',
        preferredRange: 58,
        windupDuration: 0.42,
      };
    case 'ice_phoenix_boss':
      return {
        hp: 3400,
        speed: 106,
        damage: 42,
        attackRange: 245,
        aggroRange: 440,
        tuViDrop: 240,
        stoneDrop: 145,
        radius: 34,
        archetype: 'boss',
        preferredRange: 150,
        windupDuration: 1.05,
      };
  }
}

/**
 * Pure geometric hit-test for all Boss red telegraph shapes (Circle, Line Beam, Cone Fan, Enrage Nova).
 */
export function isPointInTelegraph(
  x: number,
  y: number,
  h: BossTelegraph,
  padding = 0
): boolean {
  const dx = x - h.x;
  const dy = y - h.y;
  if (h.shape === 'circle' || h.shape === 'nova') {
    const r = h.radius + padding;
    return dx * dx + dy * dy <= r * r;
  }

  const cos = Math.cos(h.angle);
  const sin = Math.sin(h.angle);
  const along = dx * cos + dy * sin;
  const perp = -dx * sin + dy * cos;

  if (h.shape === 'line') {
    return (
      along >= -padding &&
      along <= h.length + padding &&
      Math.abs(perp) <= h.width * 0.5 + padding
    );
  }

  // Cone / Fan shape (h.width stores half-angle in radians)
  const dist = Math.hypot(dx, dy);
  if (dist > h.length + padding) return false;
  if (dist < 14 + padding) return true;
  let diff = Math.atan2(dy, dx) - h.angle;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return Math.abs(diff) <= h.width + 0.06;
}

/**
 * Computes a normalized escape vector for an online cultivator bot standing inside one or more Boss red telegraphs.
 * Returns null if the position is already safe!
 */
export function computeHazardEvadeVector(
  x: number,
  y: number,
  hazards: BossTelegraph[]
): Vec2 | null {
  let sumX = 0;
  let sumY = 0;
  let insideAny = false;

  for (let i = 0; i < hazards.length; i++) {
    const h = hazards[i];
    if (!isPointInTelegraph(x, y, h, 14)) continue;
    insideAny = true;

    if (h.shape === 'circle' || h.shape === 'nova') {
      const dx = x - h.x;
      const dy = y - h.y;
      const d = Math.hypot(dx, dy);
      if (d > 1) {
        sumX += dx / d;
        sumY += dy / d;
      } else {
        sumX += 1;
      }
    } else {
      // For Line or Cone, dash perpendicularly sideways out of the beam/fan!
      const cos = Math.cos(h.angle);
      const sin = Math.sin(h.angle);
      const perp = -(x - h.x) * sin + (y - h.y) * cos;
      const side = perp >= 0 ? 1 : -1;
      // Normal perpendicular vector (-sin, cos) * side
      sumX += -sin * side;
      sumY += cos * side;
    }
  }

  if (!insideAny) return null;
  const len = Math.hypot(sumX, sumY);
  if (len < 0.01) return { x: 1, y: 0 };
  return { x: sumX / len, y: sumY / len };
}

export function createInitialQuests(claimedIds: string[] = []): QuestProgress[] {
  const base: QuestProgress[] = [
    {
      id: 'q_slay_bamboo',
      title: 'Trừ Yêu Rừng Trúc',
      description: 'Tiêu diệt 5 Yêu Thú tại Rừng Trúc phía Đông',
      targetType: 'kill_monsters',
      current: 0,
      target: 5,
      rewardTuVi: 55,
      rewardStones: 30,
      completed: false,
      claimed: claimedIds.includes('q_slay_bamboo'),
    },
    {
      id: 'q_meditate',
      title: 'Tĩnh Tâm Tọa Thiền',
      description: 'Tọa Thiền hấp thụ linh khí trong 6 giây',
      targetType: 'meditate_seconds',
      current: 0,
      target: 6,
      rewardTuVi: 45,
      rewardStones: 20,
      completed: false,
      claimed: claimedIds.includes('q_meditate'),
    },
    {
      id: 'q_breakthrough',
      title: 'Độ Kiếp Trúc Cơ',
      description: 'Đột phá thành công lên cảnh giới Trúc Cơ Kỳ',
      targetType: 'reach_realm',
      current: 0,
      target: 1,
      rewardTuVi: 80,
      rewardStones: 45,
      completed: false,
      claimed: claimedIds.includes('q_breakthrough'),
    },
    {
      id: 'q_world_boss',
      title: 'Hiệp Lực Trảm Yêu Vương',
      description: 'Gây 400 sát thương lên Boss Thế Giới Huyết Ma Long',
      targetType: 'damage_boss',
      current: 0,
      target: 400,
      rewardTuVi: 150,
      rewardStones: 80,
      completed: false,
      claimed: claimedIds.includes('q_world_boss'),
    },
  ];
  return base.map((q) => (q.claimed ? { ...q, current: q.target, completed: true } : q));
}

export function normalizeVector(x: number, y: number): Vec2 {
  const len = Math.hypot(x, y);
  if (len <= 0.0001) return { x: 0, y: 0 };
  return { x: x / len, y: y / len };
}

export function vectorToDirection4(vx: number, vy: number, fallback: Direction4): Direction4 {
  if (Math.hypot(vx, vy) < 0.05) return fallback;
  if (Math.abs(vx) >= Math.abs(vy)) {
    return vx >= 0 ? 'right' : 'left';
  }
  return vy >= 0 ? 'down' : 'up';
}

export function findAutoAimTarget<T extends { x: number; y: number; alive: boolean }>(
  originX: number,
  originY: number,
  targets: T[],
  maxRange: number
): T | null {
  let best: T | null = null;
  let bestDistSq = maxRange * maxRange;
  for (let i = 0; i < targets.length; i++) {
    const t = targets[i];
    if (!t.alive) continue;
    const dx = t.x - originX;
    const dy = t.y - originY;
    const dSq = dx * dx + dy * dy;
    if (dSq < bestDistSq) {
      bestDistSq = dSq;
      best = t;
    }
  }
  return best;
}

export function canAttackRemotePlayer(
  attackerMode: CombatMode,
  isAttackerInSafeZone: boolean,
  isTargetInSafeZone: boolean
): boolean {
  if (isAttackerInSafeZone || isTargetInSafeZone) return false;
  return attackerMode === 'pk';
}

export function sortByDepthY<T extends { sortY: number }>(items: T[]): T[] {
  return [...items].sort((a, b) => a.sortY - b.sortY);
}

export function clampDt(rawDt: number): number {
  if (!Number.isFinite(rawDt) || rawDt < 0) return 0;
  return Math.min(rawDt, 0.05);
}

/**
 * Determines whether the game stage should apply a 90-degree clockwise CSS landscape rotation.
 * Automatically disables itself once the physical viewport is already landscape (width >= height).
 */
export function shouldApplyLandscapeRotation(
  viewportWidth: number,
  viewportHeight: number,
  forceLandscape: boolean
): boolean {
  if (!forceLandscape) return false;
  return viewportHeight > viewportWidth;
}

/**
 * Converts a screen-space pointer delta (clientX - centerX, clientY - centerY)
 * into the local coordinate space of a stage rotated +90 degrees clockwise.
 */
export function mapPointerDeltaToLocal(
  dx: number,
  dy: number,
  rotatedClockwise90: boolean
): Vec2 {
  if (!rotatedClockwise90) return { x: dx, y: dy };
  return { x: dy, y: dx === 0 ? 0 : -dx };
}

const SAVE_KEY = 'kiem_dao_mmorpg_topdown_v1';

export function createDefaultSave(): SavedMmorpgData {
  return {
    realmLevel: 0,
    tuVi: 0,
    spiritStones: 30,
    hpPills: 3,
    mpPills: 2,
    upgrades: { flying_sword: 0, qi_meridian: 0, jade_body: 0 },
    monstersSlain: 0,
    claimedQuestIds: [],
    zoneId: 'thanh_van_chau',
  };
}

export function loadSavedProgress(): SavedMmorpgData | null {
  if (typeof window === 'undefined' || !window.localStorage) return null;
  try {
    const raw = window.localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedMmorpgData>;
    const def = createDefaultSave();
    return {
      realmLevel: typeof parsed.realmLevel === 'number' ? Math.max(0, Math.min(4, parsed.realmLevel)) : def.realmLevel,
      tuVi: typeof parsed.tuVi === 'number' ? Math.max(0, parsed.tuVi) : def.tuVi,
      spiritStones: typeof parsed.spiritStones === 'number' ? Math.max(0, parsed.spiritStones) : def.spiritStones,
      hpPills: typeof parsed.hpPills === 'number' ? Math.max(0, parsed.hpPills) : def.hpPills,
      mpPills: typeof parsed.mpPills === 'number' ? Math.max(0, parsed.mpPills) : def.mpPills,
      upgrades: {
        flying_sword: Math.min(MAX_UPGRADE_LEVEL, Math.max(0, parsed.upgrades?.flying_sword ?? 0)),
        qi_meridian: Math.min(MAX_UPGRADE_LEVEL, Math.max(0, parsed.upgrades?.qi_meridian ?? 0)),
        jade_body: Math.min(MAX_UPGRADE_LEVEL, Math.max(0, parsed.upgrades?.jade_body ?? 0)),
      },
      monstersSlain: typeof parsed.monstersSlain === 'number' ? Math.max(0, parsed.monstersSlain) : 0,
      claimedQuestIds: Array.isArray(parsed.claimedQuestIds) ? parsed.claimedQuestIds : [],
      zoneId: parsed.zoneId === 'huyen_bang_coc' ? 'huyen_bang_coc' : 'thanh_van_chau',
    };
  } catch {
    return null;
  }
}

export function saveProgress(data: SavedMmorpgData): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  } catch {
    // ignore quota errors
  }
}

export function clearSavedProgress(): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.removeItem(SAVE_KEY);
  } catch {
    // ignore
  }
}

import type { RegionId, Vec2, WorldNpc, WorldProp } from './types';

export const TILE_SIZE = 32;
export const MAP_COLS = 100; // 3200 px wide
export const MAP_ROWS = 75; // 2400 px tall
export const WORLD_WIDTH = MAP_COLS * TILE_SIZE; // 3200
export const WORLD_HEIGHT = MAP_ROWS * TILE_SIZE; // 2400

// Tile IDs for the top-down pixel art tilemap
export const TILE_GRASS = 0;
export const TILE_GRASS_FLOWERS = 1;
export const TILE_PLAZA_STONE = 2;
export const TILE_ROAD_STONE = 3;
export const TILE_BAMBOO_SOIL = 4;
export const TILE_WATER = 5;
export const TILE_BRIDGE = 6;
export const TILE_ALTAR_DARK = 7;
export const TILE_ALTAR_CRACKED = 8;
export const TILE_ALTAR_RUNE = 9;

export const PLAZA_CENTER: Vec2 = { x: 1440, y: 1408 };
export const BOSS_ALTAR_CENTER: Vec2 = { x: 1472, y: 464 };
export const BAMBOO_FARM_CENTER: Vec2 = { x: 2520, y: 1440 };

export const WORLD_NPCS: WorldNpc[] = [
  {
    id: 'npc_elder',
    name: 'Trưởng Lão Thanh Vân',
    title: 'Chưởng Môn Ngoại Viện',
    role: 'elder',
    x: 1280,
    y: 1296,
    greeting:
      'Đạo hữu hữu duyên! Rừng Trúc phía Đông yêu khí cuồn cuộn, Cổ Kiếm Đàn phía Bắc sắp có Yêu Vương hiện thế.',
  },
  {
    id: 'npc_merchant',
    name: 'Linh Dược Tiên Cô',
    title: 'Thương Hội Đan Dược',
    role: 'merchant',
    x: 1600,
    y: 1296,
    greeting:
      'Đan dược thượng phẩm và lò luyện phi kiếm đều sẵn sàng. Dùng Linh Thạch cường hóa bản thân trước khi săn Boss nhé!',
  },
];

export interface MonsterSpawnPoint {
  id: string;
  kind: 'fox_spirit' | 'wolf_fiend' | 'blossom_demon' | 'sword_golem';
  name: string;
  x: number;
  y: number;
  patrolRadius: number;
}

export const MONSTER_SPAWNS: MonsterSpawnPoint[] = [
  // Western edge of Rừng Trúc (closer to Thanh Vân Trấn, lower level)
  { id: 'm1', kind: 'fox_spirit', name: 'Trúc Lâm Hồ Yêu', x: 2040, y: 1220, patrolRadius: 110 },
  { id: 'm2', kind: 'fox_spirit', name: 'Trúc Lâm Hồ Yêu', x: 2080, y: 1560, patrolRadius: 120 },
  { id: 'm3', kind: 'blossom_demon', name: 'Độc Vụ Yêu Hoa', x: 2240, y: 1080, patrolRadius: 95 },
  { id: 'm4', kind: 'wolf_fiend', name: 'Hắc Giáp Lang Yêu', x: 2280, y: 1690, patrolRadius: 130 },
  // Across the stream in deep Rừng Trúc
  { id: 'm5', kind: 'wolf_fiend', name: 'Hắc Giáp Lang Yêu', x: 2660, y: 1180, patrolRadius: 130 },
  { id: 'm6', kind: 'blossom_demon', name: 'Độc Vụ Yêu Hoa', x: 2740, y: 1460, patrolRadius: 105 },
  { id: 'm7', kind: 'fox_spirit', name: 'Trúc Lâm Hồ Yêu', x: 2620, y: 1840, patrolRadius: 130 },
  { id: 'm8', kind: 'sword_golem', name: 'Kiếm Khôi Cổ Mộ', x: 2880, y: 1340, patrolRadius: 110 },
  { id: 'm9', kind: 'sword_golem', name: 'Kiếm Khôi Cổ Mộ', x: 2840, y: 1720, patrolRadius: 120 },
  // Guarding the northern approach to Cổ Kiếm Đàn
  { id: 'm10', kind: 'sword_golem', name: 'Kiếm Khôi Cổ Mộ', x: 1120, y: 820, patrolRadius: 95 },
  { id: 'm11', kind: 'sword_golem', name: 'Kiếm Khôi Cổ Mộ', x: 1820, y: 820, patrolRadius: 95 },
];

export interface WorldMapData {
  tiles: Uint8Array;
  props: WorldProp[];
}

export function getRegionAt(x: number, y: number): {
  id: RegionId;
  name: string;
  isSafeZone: boolean;
} {
  if (y < 930 && x >= 800 && x <= 2160) {
    return { id: 'co_kiem_dan', name: 'Cổ Kiếm Đàn · PvP & Boss', isSafeZone: false };
  }
  if (x >= 960 && x <= 1920 && y >= 1024 && y <= 1824) {
    return { id: 'thanh_van_tran', name: 'Thanh Vân Trấn · An Toàn', isSafeZone: true };
  }
  return { id: 'rung_truc', name: 'Rừng Trúc Yêu Thú', isSafeZone: false };
}

function deterministicHash(x: number, y: number): number {
  const n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return n - Math.floor(n);
}

let cachedWorld: WorldMapData | null = null;

export function getWorldMap(): WorldMapData {
  if (cachedWorld) return cachedWorld;

  const tiles = new Uint8Array(MAP_COLS * MAP_ROWS);
  const setTile = (c: number, r: number, t: number) => {
    if (c >= 0 && c < MAP_COLS && r >= 0 && r < MAP_ROWS) {
      tiles[r * MAP_COLS + c] = t;
    }
  };
  const getTile = (c: number, r: number): number => {
    if (c < 0 || c >= MAP_COLS || r < 0 || r >= MAP_ROWS) return TILE_GRASS;
    return tiles[r * MAP_COLS + c];
  };

  // 1. Base verdant grass & subtle wildflowers
  for (let r = 0; r < MAP_ROWS; r++) {
    for (let c = 0; c < MAP_COLS; c++) {
      const h = deterministicHash(c, r);
      if (c > 58) {
        tiles[r * MAP_COLS + c] = h > 0.72 ? TILE_BAMBOO_SOIL : h > 0.9 ? TILE_GRASS_FLOWERS : TILE_GRASS;
      } else {
        tiles[r * MAP_COLS + c] = h > 0.88 ? TILE_GRASS_FLOWERS : TILE_GRASS;
      }
    }
  }

  // 2. Winding mountain stream running north-to-south through Rừng Trúc (col ~75..78)
  for (let r = 6; r < MAP_ROWS - 4; r++) {
    const streamCenter = Math.round(76 + Math.sin(r * 0.14) * 2.5);
    for (let dc = -1; dc <= 1; dc++) {
      setTile(streamCenter + dc, r, TILE_WATER);
    }
  }

  // 3. Central Safe Town: Thanh Vân Trấn (cols 32..58, rows 34..54)
  for (let r = 34; r <= 54; r++) {
    for (let c = 32; c <= 58; c++) {
      const dx = c - 45;
      const dy = r - 44;
      if (dx * dx * 0.65 + dy * dy <= 135) {
        setTile(c, r, TILE_PLAZA_STONE);
      }
    }
  }

  // 4. Northern Boss Arena: Cổ Kiếm Đàn (cols 30..62, rows 5..26)
  for (let r = 5; r <= 26; r++) {
    for (let c = 30; c <= 62; c++) {
      const dx = c - 46;
      const dy = r - 15;
      const distSq = dx * dx * 0.68 + dy * dy;
      if (distSq <= 125) {
        const h = deterministicHash(c * 3, r * 3);
        if (distSq <= 24 && (Math.abs(dx) <= 1 || Math.abs(dy) <= 1 || Math.abs(distSq - 18) < 3)) {
          setTile(c, r, TILE_ALTAR_RUNE);
        } else {
          setTile(c, r, h > 0.62 ? TILE_ALTAR_CRACKED : TILE_ALTAR_DARK);
        }
      }
    }
  }

  // 5. Stone Roads connecting Thanh Vân Trấn <-> Cổ Kiếm Đàn (North) & Rừng Trúc (East)
  // North Road (cols 44..47, rows 24..37)
  for (let r = 24; r <= 37; r++) {
    for (let c = 44; c <= 47; c++) {
      setTile(c, r, TILE_ROAD_STONE);
    }
  }
  // East Road from Plaza into Rừng Trúc (rows 43..45, cols 55..87)
  for (let c = 55; c <= 87; c++) {
    const roadY = 44 + Math.round(Math.sin((c - 55) * 0.12) * 1.2);
    for (let dr = -1; dr <= 1; dr++) {
      const cur = getTile(c, roadY + dr);
      setTile(c, roadY + dr, cur === TILE_WATER ? TILE_BRIDGE : TILE_ROAD_STONE);
    }
  }
  // Second upper wooden bridge across the bamboo stream (row 35..37)
  for (let c = 72; c <= 82; c++) {
    for (let r = 35; r <= 37; r++) {
      if (getTile(c, r) === TILE_WATER) {
        setTile(c, r, TILE_BRIDGE);
      }
    }
  }
  // Third southern wooden bridge across the bamboo stream (row 54..56)
  for (let c = 72; c <= 82; c++) {
    for (let r = 54; r <= 56; r++) {
      if (getTile(c, r) === TILE_WATER) {
        setTile(c, r, TILE_BRIDGE);
      }
    }
  }

  // 6. Y-Sorted World Props (with footprint colliders — characters walk behind tops!)
  const props: WorldProp[] = [];
  let propSeq = 1;
  const addProp = (kind: WorldProp['kind'], x: number, y: number, radius: number) => {
    props.push({ id: `prop_${propSeq++}`, kind, x, y, radius });
  };

  // Central Spirit Qi Fountain in Thanh Vân Trấn
  addProp('qi_fountain', PLAZA_CENTER.x, PLAZA_CENTER.y, 34);

  // Decorative Stone Lanterns around Plaza corners & North Road
  const lanternCoords: Array<[number, number]> = [
    [1220, 1210],
    [1660, 1210],
    [1220, 1600],
    [1660, 1600],
    [1385, 1020],
    [1540, 1020],
    [1385, 860],
    [1540, 860],
    [1860, 1340],
    [1860, 1490],
  ];
  for (const [lx, ly] of lanternCoords) {
    addProp('stone_lantern', lx, ly, 12);
  }

  // Ancient Pillars & Broken Giant Swords framing Cổ Kiếm Đàn
  const altarRingCount = 8;
  for (let i = 0; i < altarRingCount; i++) {
    const ang = (i / altarRingCount) * Math.PI * 2 + 0.35;
    // Leave southern entrance open
    if (ang > Math.PI * 0.32 && ang < Math.PI * 0.68) continue;
    const px = BOSS_ALTAR_CENTER.x + Math.cos(ang) * 330;
    const py = BOSS_ALTAR_CENTER.y + Math.sin(ang) * 235;
    addProp(i % 2 === 0 ? 'ancient_pillar' : 'broken_sword', Math.round(px), Math.round(py), 18);
  }

  // Lush Bamboo Clusters in Rừng Trúc Yêu Thú (carefully avoiding roads, bridges, and spawn spots)
  for (let r = 8; r < MAP_ROWS - 6; r += 4) {
    for (let c = 60; c < MAP_COLS - 3; c += 5) {
      const h = deterministicHash(c * 7, r * 11);
      if (h < 0.42) continue;
      const bx = c * TILE_SIZE + Math.round((h - 0.5) * 48);
      const by = r * TILE_SIZE + Math.round((deterministicHash(r, c) - 0.5) * 44);
      const tc = Math.floor(bx / TILE_SIZE);
      const tr = Math.floor(by / TILE_SIZE);
      const tile = getTile(tc, tr);
      if (tile === TILE_WATER || tile === TILE_BRIDGE || tile === TILE_ROAD_STONE) continue;
      // Keep clear of monster spawns
      const tooCloseToSpawn = MONSTER_SPAWNS.some(
        (m) => Math.hypot(m.x - bx, m.y - by) < 88
      );
      if (tooCloseToSpawn) continue;
      addProp(h > 0.84 ? 'rock_cluster' : 'bamboo_cluster', bx, by, h > 0.84 ? 18 : 16);
    }
  }

  // Spirit Pines framing western & southern hills around Thanh Vân Trấn
  for (let r = 10; r < MAP_ROWS - 6; r += 5) {
    for (let c = 6; c < 58; c += 6) {
      const x = c * TILE_SIZE + Math.round(deterministicHash(c, r) * 56);
      const y = r * TILE_SIZE + Math.round(deterministicHash(r, c) * 52);
      const tile = getTile(Math.floor(x / TILE_SIZE), Math.floor(y / TILE_SIZE));
      if (tile !== TILE_GRASS && tile !== TILE_GRASS_FLOWERS) continue;
      if (Math.hypot(x - PLAZA_CENTER.x, y - PLAZA_CENTER.y) < 420) continue;
      if (Math.hypot(x - BOSS_ALTAR_CENTER.x, y - BOSS_ALTAR_CENTER.y) < 420) continue;
      if (Math.abs(x - 1460) < 120 && y < 1200) continue; // north road clear
      const h = deterministicHash(c * 13, r * 5);
      if (h < 0.48) continue;
      addProp(h > 0.85 ? 'rock_cluster' : 'spirit_pine', x, y, 18);
    }
  }

  cachedWorld = { tiles, props };
  return cachedWorld;
}

export function isPointBlockedByTerrain(x: number, y: number, map: WorldMapData): boolean {
  if (x < 64 || x > WORLD_WIDTH - 64 || y < 64 || y > WORLD_HEIGHT - 64) return true;
  const c = Math.floor(x / TILE_SIZE);
  const r = Math.floor(y / TILE_SIZE);
  const tile = map.tiles[r * MAP_COLS + c];
  if (tile === TILE_WATER) return true;
  return false;
}

export function resolvePropCollisions(
  x: number,
  y: number,
  entityRadius: number,
  props: WorldProp[]
): Vec2 {
  let rx = x;
  let ry = y;
  for (let i = 0; i < props.length; i++) {
    const p = props[i];
    if (p.radius <= 0) continue;
    const dx = rx - p.x;
    const dy = ry - p.y;
    const minDist = entityRadius + p.radius;
    const distSq = dx * dx + dy * dy;
    if (distSq < minDist * minDist && distSq > 0.0001) {
      const dist = Math.sqrt(distSq);
      const push = minDist - dist;
      rx += (dx / dist) * push;
      ry += (dy / dist) * push;
    }
  }
  return { x: rx, y: ry };
}

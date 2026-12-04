import type { PlayableZoneId, Vec2, WorldProp } from './types';
import {
  getZoneConfig,
  HUYEN_BANG_CONFIG,
  THANH_VAN_CONFIG,
  type PlayableZoneConfig,
} from './zoneConfig';

export const TILE_SIZE = 32;

// Backward-compatible exports pointing to Zone 1 defaults
export const MAP_COLS = THANH_VAN_CONFIG.cols; // 150 -> 4800px
export const MAP_ROWS = THANH_VAN_CONFIG.rows; // 113 -> 3616px
export const WORLD_WIDTH = THANH_VAN_CONFIG.width;
export const WORLD_HEIGHT = THANH_VAN_CONFIG.height;
export const PLAZA_CENTER = THANH_VAN_CONFIG.safeCenter;
export const BOSS_ALTAR_CENTER = THANH_VAN_CONFIG.bossAltarCenter;
export const BAMBOO_FARM_CENTER = THANH_VAN_CONFIG.farmCenter;
export const WORLD_NPCS = THANH_VAN_CONFIG.npcs;
export const MONSTER_SPAWNS = THANH_VAN_CONFIG.monsterSpawns;

// Tile IDs for multi-zone top-down pixel art tilemaps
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
export const TILE_CLOUD_WATER = 10;
export const TILE_DOCK_STONE = 11;
export const TILE_SNOW = 12;
export const TILE_SNOW_PATH = 13;
export const TILE_ICE_ALTAR = 14;
export const TILE_ICE_RUNE = 15;

// Micro ground decal IDs (breaks tile repetition cleanly!)
export const DECAL_NONE = 0;
export const DECAL_PEBBLES = 1;
export const DECAL_GRASS_TUFT = 2;
export const DECAL_TINY_FLOWER = 3;
export const DECAL_STONE_CRACK = 4;
export const DECAL_MOSS_PATCH = 5;
export const DECAL_SNOW_DRIFT = 6;

export interface WorldMapData {
  zoneId: PlayableZoneId;
  cols: number;
  rows: number;
  width: number;
  height: number;
  tiles: Uint8Array;
  decals: Uint8Array;
  props: WorldProp[];
}

export function getRegionAt(x: number, y: number, zoneId: PlayableZoneId = 'thanh_van_chau') {
  return getZoneConfig(zoneId).getRegionAt(x, y);
}

function deterministicHash(x: number, y: number): number {
  const n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return n - Math.floor(n);
}

const mapCache = new Map<PlayableZoneId, WorldMapData>();

function generateThanhVanChau(cfg: PlayableZoneConfig): WorldMapData {
  const { cols, rows, width, height } = cfg;
  const tiles = new Uint8Array(cols * rows);
  const decals = new Uint8Array(cols * rows);

  const setTile = (c: number, r: number, t: number) => {
    if (c >= 0 && c < cols && r >= 0 && r < rows) {
      tiles[r * cols + c] = t;
    }
  };
  const getTile = (c: number, r: number): number => {
    if (c < 0 || c >= cols || r < 0 || r >= rows) return TILE_GRASS;
    return tiles[r * cols + c];
  };

  // 1. Base verdant terrain & bamboo grove soil
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const h = deterministicHash(c, r);
      if (c > 85) {
        tiles[r * cols + c] = h > 0.68 ? TILE_BAMBOO_SOIL : h > 0.91 ? TILE_GRASS_FLOWERS : TILE_GRASS;
      } else {
        tiles[r * cols + c] = h > 0.87 ? TILE_GRASS_FLOWERS : TILE_GRASS;
      }
    }
  }

  // 2. Western Cloud-Sea / Spirit Lake along cols 0..14 (organic curved shoreline)
  for (let r = 0; r < rows; r++) {
    const shoreCol = Math.round(13 + Math.sin(r * 0.09) * 2.2 + Math.cos(r * 0.21) * 1.1);
    for (let c = 0; c <= shoreCol; c++) {
      setTile(c, r, TILE_CLOUD_WATER);
    }
  }

  // 3. Winding mountain stream running north-to-south through Rừng Trúc (col ~114)
  for (let r = 5; r < rows - 4; r++) {
    const streamCenter = Math.round(114 + Math.sin(r * 0.11) * 3.2);
    for (let dc = -1; dc <= 1; dc++) {
      setTile(streamCenter + dc, r, TILE_WATER);
    }
  }

  // 4. Bến Linh Chu (Western carved stone pier jutting out over cloud-sea at row 61..67)
  for (let r = 61; r <= 67; r++) {
    for (let c = 13; c <= 22; c++) {
      setTile(c, r, TILE_DOCK_STONE);
    }
  }
  // Narrower mooring tip where Linh Chu docks
  for (let r = 62; r <= 66; r++) {
    for (let c = 11; c <= 13; c++) {
      setTile(c, r, TILE_DOCK_STONE);
    }
  }

  // 5. Grand Safe Town Plaza: Thanh Vân Trấn (cols 50..85, rows 51..77)
  for (let r = 51; r <= 77; r++) {
    for (let c = 50; c <= 85; c++) {
      const dx = (c - 67.5) / 18;
      const dy = (r - 64) / 13.5;
      if (dx * dx + dy * dy <= 1.08) {
        setTile(c, r, TILE_PLAZA_STONE);
      }
    }
  }

  // 6. Northern Boss Arena: Cổ Kiếm Đàn (center col 67.5, row 21)
  for (let r = 7; r <= 35; r++) {
    for (let c = 49; c <= 86; c++) {
      const dx = c - 67.5;
      const dy = r - 21;
      const distSq = dx * dx * 0.65 + dy * dy;
      if (distSq <= 180) {
        const h = deterministicHash(c * 3, r * 3);
        if (distSq <= 32 && (Math.abs(dx) <= 1.2 || Math.abs(dy) <= 1.2 || Math.abs(distSq - 25) < 3.5)) {
          setTile(c, r, TILE_ALTAR_RUNE);
        } else {
          setTile(c, r, h > 0.6 ? TILE_ALTAR_CRACKED : TILE_ALTAR_DARK);
        }
      }
    }
  }

  // 7. Flagstone Roads connecting all 4 landmarks seamlessly
  // West Road: Bến Linh Chu <-> Thanh Vân Trấn (cols 22..52, rows 63..65)
  for (let c = 22; c <= 52; c++) {
    const roadR = 64 + Math.round(Math.sin((c - 22) * 0.14) * 0.8);
    for (let dr = -1; dr <= 1; dr++) {
      setTile(c, roadR + dr, TILE_ROAD_STONE);
    }
  }
  // North Road: Thanh Vân Trấn <-> Cổ Kiếm Đàn (cols 66..69, rows 33..53)
  for (let r = 33; r <= 53; r++) {
    for (let c = 66; c <= 69; c++) {
      setTile(c, r, TILE_ROAD_STONE);
    }
  }
  // East Road: Thanh Vân Trấn <-> Deep Rừng Trúc (cols 83..136, rows 63..65)
  for (let c = 83; c <= 136; c++) {
    const roadR = 64 + Math.round(Math.sin((c - 83) * 0.09) * 1.4);
    for (let dr = -1; dr <= 1; dr++) {
      const cur = getTile(c, roadR + dr);
      setTile(c, roadR + dr, cur === TILE_WATER ? TILE_BRIDGE : TILE_ROAD_STONE);
    }
  }
  // Upper & Lower Wooden Bridges over the bamboo stream
  for (let c = 109; c <= 120; c++) {
    for (let r = 46; r <= 48; r++) {
      if (getTile(c, r) === TILE_WATER) setTile(c, r, TILE_BRIDGE);
    }
    for (let r = 80; r <= 82; r++) {
      if (getTile(c, r) === TILE_WATER) setTile(c, r, TILE_BRIDGE);
    }
  }

  // 8. Procedural Micro-Decals (breaks tile repetition across grass, stone & altar!)
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const t = tiles[r * cols + c];
      const h = deterministicHash(c * 17.3 + 5, r * 29.1 + 11);
      if (t === TILE_GRASS || t === TILE_BAMBOO_SOIL) {
        if (h > 0.86) decals[r * cols + c] = DECAL_GRASS_TUFT;
        else if (h > 0.78) decals[r * cols + c] = DECAL_PEBBLES;
        else if (h < 0.06) decals[r * cols + c] = DECAL_TINY_FLOWER;
      } else if (t === TILE_PLAZA_STONE || t === TILE_ROAD_STONE || t === TILE_DOCK_STONE) {
        if (h > 0.935) decals[r * cols + c] = DECAL_STONE_CRACK;
        else if (h > 0.875) decals[r * cols + c] = DECAL_MOSS_PATCH;
        else if (h < 0.035) decals[r * cols + c] = DECAL_PEBBLES;
      } else if (t === TILE_ALTAR_DARK) {
        if (h > 0.88) decals[r * cols + c] = DECAL_STONE_CRACK;
      }
    }
  }

  // 9. Rich Y-Sorted Architecture & World Props (with foundation & archway colliders!)
  const props: WorldProp[] = [];
  let propSeq = 1;
  const addProp = (prop: Omit<WorldProp, 'id'>) => {
    props.push({ id: `tv_prop_${propSeq++}`, ...prop });
  };

  // Docked Floating Linh Chu (Spirit Airship) at Western Bến Linh Chu!
  addProp({
    kind: 'spirit_ship',
    x: cfg.dockShipPosition.x,
    y: cfg.dockShipPosition.y,
    radius: 0,
    glowColor: 'rgba(94, 234, 212, 0.28)',
    glowRadius: 96,
  });
  // Dock Lanterns guiding the way to Linh Chu
  addProp({ kind: 'stone_lantern', x: 520, y: 1966, radius: 11, glowColor: 'rgba(255, 200, 100, 0.30)', glowRadius: 56 });
  addProp({ kind: 'stone_lantern', x: 520, y: 2128, radius: 11, glowColor: 'rgba(255, 200, 100, 0.30)', glowRadius: 56 });
  addProp({ kind: 'stone_lantern', x: 740, y: 1996, radius: 11, glowColor: 'rgba(255, 200, 100, 0.28)', glowRadius: 52 });
  addProp({ kind: 'stone_lantern', x: 740, y: 2100, radius: 11, glowColor: 'rgba(255, 200, 100, 0.28)', glowRadius: 52 });

  // Central Spirit Qi Fountain in Thanh Vân Trấn
  addProp({
    kind: 'qi_fountain',
    x: cfg.safeCenter.x,
    y: cfg.safeCenter.y,
    radius: 34,
    glowColor: 'rgba(94, 234, 212, 0.26)',
    glowRadius: 92,
  });

  // Grand 2-Tier Sect Main Hall (Đại Điện Tông Môn) crowning the North Plaza!
  addProp({
    kind: 'grand_hall',
    x: 2160,
    y: 1848,
    radius: 0,
    colliderW: 152,
    colliderH: 40,
    colliderOffsetY: -14,
    glowColor: 'rgba(255, 192, 96, 0.34)',
    glowRadius: 118,
  });

  // Two Traditional Curved-Roof Pavilions (Tàng Kinh Các & Linh Dược Tiên Các)
  // Rectangular foundation colliders at their bases -> walking behind curved roofs occludes player!
  addProp({
    kind: 'pavilion_library',
    x: 1955,
    y: 2002,
    radius: 0,
    colliderW: 116,
    colliderH: 36,
    colliderOffsetY: -12,
    glowColor: 'rgba(255, 176, 84, 0.34)',
    glowRadius: 96,
  });
  addProp({
    kind: 'pavilion_alchemy',
    x: 2365,
    y: 2002,
    radius: 0,
    colliderW: 116,
    colliderH: 36,
    colliderOffsetY: -12,
    glowColor: 'rgba(255, 176, 84, 0.36)',
    glowRadius: 96,
  });

  // 3 White-Walled Ancient Cottages / Tiểu Viện framing Thanh Vân Trấn
  addProp({
    kind: 'cottage_a',
    x: 1748,
    y: 1898,
    radius: 0,
    colliderW: 84,
    colliderH: 28,
    colliderOffsetY: -10,
    glowColor: 'rgba(255, 186, 98, 0.24)',
    glowRadius: 68,
  });
  addProp({
    kind: 'cottage_b',
    x: 2572,
    y: 1898,
    radius: 0,
    colliderW: 84,
    colliderH: 28,
    colliderOffsetY: -10,
    glowColor: 'rgba(255, 186, 98, 0.24)',
    glowRadius: 68,
  });
  addProp({
    kind: 'cottage_a',
    x: 2566,
    y: 2334,
    radius: 0,
    colliderW: 84,
    colliderH: 28,
    colliderOffsetY: -10,
    glowColor: 'rgba(255, 186, 98, 0.24)',
    glowRadius: 68,
  });

  // Grand Cổng Tam Quan (3-bay Mountain Gates) at North, East & West entrances with walkable center archway!
  addProp({
    kind: 'mountain_gate',
    x: 2160,
    y: 1612,
    radius: 0,
    archHalfGap: 52,
    archPillarRadius: 15,
    glowColor: 'rgba(255, 200, 96, 0.28)',
    glowRadius: 92,
  });
  addProp({
    kind: 'mountain_gate',
    x: 2714,
    y: 2048,
    radius: 0,
    archHalfGap: 52,
    archPillarRadius: 15,
    glowColor: 'rgba(255, 200, 96, 0.28)',
    glowRadius: 92,
  });
  addProp({
    kind: 'mountain_gate',
    x: 1606,
    y: 2048,
    radius: 0,
    archHalfGap: 52,
    archPillarRadius: 15,
    glowColor: 'rgba(255, 200, 96, 0.28)',
    glowRadius: 92,
  });

  // Stone Plaza Perimeter Walls framing Thanh Vân Trấn with wide openings on N/S/E/W
  const hWalls: Array<[number, number]> = [
    [1760, 1654],
    [1920, 1654],
    [2400, 1654],
    [2560, 1654],
    [1760, 2436],
    [1920, 2436],
    [2400, 2436],
    [2560, 2436],
  ];
  for (const [wx, wy] of hWalls) {
    addProp({ kind: 'plaza_wall_h', x: wx, y: wy, radius: 0, colliderW: 92, colliderH: 18, colliderOffsetY: -6 });
  }
  const vWalls: Array<[number, number]> = [
    [1624, 1810],
    [1624, 2280],
    [2696, 1810],
    [2696, 2280],
  ];
  for (const [wx, wy] of vWalls) {
    addProp({ kind: 'plaza_wall_v', x: wx, y: wy, radius: 0, colliderW: 20, colliderH: 88, colliderOffsetY: -22 });
  }

  // Ornamental Lotus Pond, Đình Hóng Mát (Lương Đình) right beside it & Ancient Sword Statue
  addProp({
    kind: 'lotus_pond',
    x: 1882,
    y: 2292,
    radius: 30,
    sortYOffset: -36, // stays under characters standing near south edge
    glowColor: 'rgba(94, 234, 212, 0.18)',
    glowRadius: 72,
  });
  addProp({
    kind: 'lakeside_pavilion',
    x: 1742,
    y: 2258,
    radius: 0,
    colliderW: 64,
    colliderH: 22,
    colliderOffsetY: -8,
    glowColor: 'rgba(255, 198, 108, 0.28)',
    glowRadius: 72,
  });
  addProp({
    kind: 'sword_statue',
    x: 2432,
    y: 2254,
    radius: 20,
    glowColor: 'rgba(250, 204, 21, 0.24)',
    glowRadius: 64,
  });

  // Blooming Ancient Đào Tiên (Peach Trees) inside & around Thanh Vân Trấn
  const peachTrees: Array<[number, number]> = [
    [1834, 1762],
    [2486, 1762],
    [1982, 2234],
    [1688, 2368],
    [2346, 2364],
    [2616, 2178],
    [1440, 1940],
    [1440, 2160],
    [1180, 1950],
    [2826, 1946],
    [2826, 2158],
    [2020, 1528],
    [2300, 1528],
  ];
  for (const [px, py] of peachTrees) {
    addProp({ kind: 'peach_tree', x: px, y: py, radius: 17 });
  }

  // Glowing Linh Thảo (Spirit Herbs) & Wildflower Bushes along roadsides & courtyard edges
  const spiritHerbs: Array<[number, number]> = [
    [1948, 2348],
    [1796, 2348],
    [2314, 2168],
    [2008, 2168],
    [1492, 1986],
    [1250, 2112],
    [940, 1988],
    [2872, 2004],
    [2940, 2116],
    [2072, 1380],
    [2248, 1380],
    [3540, 2012],
  ];
  for (const [hx, hy] of spiritHerbs) {
    addProp({
      kind: 'spirit_herb',
      x: hx,
      y: hy,
      radius: 0,
      glowColor: 'rgba(94, 234, 212, 0.30)',
      glowRadius: 34,
    });
  }

  const wildflowers: Array<[number, number]> = [
    [1812, 2046],
    [2510, 2046],
    [2064, 1812],
    [2256, 1812],
    [1870, 2184],
    [2482, 2176],
    [1310, 1978],
    [1100, 2114],
    [2788, 1998],
    [2788, 2104],
  ];
  for (const [fx, fy] of wildflowers) {
    addProp({ kind: 'wildflower_bush', x: fx, y: fy, radius: 0 });
  }

  // Stone Lanterns along Plaza corners & Roads
  const lanterns: Array<[number, number]> = [
    [1740, 1986],
    [1740, 2110],
    [2050, 1690],
    [2270, 1690],
    [2050, 2380],
    [2270, 2380],
    [2084, 1460],
    [2236, 1460],
    [2084, 1220],
    [2236, 1220],
    [1360, 1994],
    [1360, 2102],
  ];
  for (const [lx, ly] of lanterns) {
    addProp({ kind: 'stone_lantern', x: lx, y: ly, radius: 11, glowColor: 'rgba(255, 196, 92, 0.28)', glowRadius: 54 });
  }

  // Ancient Pillars & Broken Giant Swords ringing Cổ Kiếm Đàn
  const altarRingCount = 10;
  for (let i = 0; i < altarRingCount; i++) {
    const ang = (i / altarRingCount) * Math.PI * 2 + 0.28;
    if (ang > Math.PI * 0.34 && ang < Math.PI * 0.66) continue; // open southern entry
    const px = cfg.bossAltarCenter.x + Math.cos(ang) * 410;
    const py = cfg.bossAltarCenter.y + Math.sin(ang) * 300;
    addProp({
      kind: i % 2 === 0 ? 'ancient_pillar' : 'broken_sword',
      x: Math.round(px),
      y: Math.round(py),
      radius: 18,
    });
  }

  // Lush Bamboo Clusters across expanded Rừng Trúc Yêu Thú
  for (let r = 8; r < rows - 6; r += 4) {
    for (let c = 88; c < cols - 4; c += 5) {
      const h = deterministicHash(c * 7, r * 11);
      if (h < 0.42) continue;
      const bx = c * TILE_SIZE + Math.round((h - 0.5) * 48);
      const by = r * TILE_SIZE + Math.round((deterministicHash(r, c) - 0.5) * 44);
      const tc = Math.floor(bx / TILE_SIZE);
      const tr = Math.floor(by / TILE_SIZE);
      const tile = getTile(tc, tr);
      if (tile === TILE_WATER || tile === TILE_BRIDGE || tile === TILE_ROAD_STONE) continue;
      const tooCloseToSpawn = cfg.monsterSpawns.some((m) => Math.hypot(m.x - bx, m.y - by) < 92);
      if (tooCloseToSpawn) continue;
      if (h > 0.92) {
        addProp({
          kind: 'spirit_herb',
          x: bx,
          y: by,
          radius: 0,
          glowColor: 'rgba(94, 234, 212, 0.26)',
          glowRadius: 30,
        });
      } else {
        addProp({
          kind: h > 0.84 ? 'rock_cluster' : 'bamboo_cluster',
          x: bx,
          y: by,
          radius: h > 0.84 ? 18 : 16,
        });
      }
    }
  }

  // Spirit Pines & Peach Trees framing western, southern & northern hills outside town/roads/dock
  for (let r = 8; r < rows - 6; r += 5) {
    for (let c = 18; c < 86; c += 6) {
      const x = c * TILE_SIZE + Math.round(deterministicHash(c, r) * 56);
      const y = r * TILE_SIZE + Math.round(deterministicHash(r, c) * 52);
      const tile = getTile(Math.floor(x / TILE_SIZE), Math.floor(y / TILE_SIZE));
      if (tile !== TILE_GRASS && tile !== TILE_GRASS_FLOWERS) continue;
      if (Math.hypot(x - cfg.safeCenter.x, y - cfg.safeCenter.y) < 690) continue;
      if (Math.hypot(x - cfg.bossAltarCenter.x, y - cfg.bossAltarCenter.y) < 520) continue;
      if (Math.abs(y - 2048) < 130 && x < 1700) continue; // keep West Dock Road clear
      if (Math.abs(x - 2160) < 140 && y < 1700) continue; // keep North Road clear
      const h = deterministicHash(c * 13, r * 5);
      if (h < 0.44) continue;
      addProp({
        kind: h > 0.88 ? 'rock_cluster' : h > 0.74 ? 'peach_tree' : 'spirit_pine',
        x,
        y,
        radius: 18,
      });
    }
  }

  return { zoneId: cfg.id, cols, rows, width, height, tiles, decals, props };
}

function generateHuyenBangCoc(cfg: PlayableZoneConfig): WorldMapData {
  const { cols, rows, width, height } = cfg;
  const tiles = new Uint8Array(cols * rows);
  const decals = new Uint8Array(cols * rows);

  const setTile = (c: number, r: number, t: number) => {
    if (c >= 0 && c < cols && r >= 0 && r < rows) {
      tiles[r * cols + c] = t;
    }
  };
  const getTile = (c: number, r: number): number => {
    if (c < 0 || c >= cols || r < 0 || r >= rows) return TILE_SNOW;
    return tiles[r * cols + c];
  };

  // 1. Crisp pale blue-white snowfield base
  tiles.fill(TILE_SNOW);

  // 2. Western Frosted Cloud-Sea (cols 0..12)
  for (let r = 0; r < rows; r++) {
    const shoreCol = Math.round(12 + Math.sin(r * 0.1) * 2.0);
    for (let c = 0; c <= shoreCol; c++) {
      setTile(c, r, TILE_CLOUD_WATER);
    }
  }

  // 3. Frozen glacial stream slicing through East Snowfield (col ~78)
  for (let r = 4; r < rows - 4; r++) {
    const streamCenter = Math.round(78 + Math.sin(r * 0.12) * 2.8);
    for (let dc = -1; dc <= 1; dc++) {
      setTile(streamCenter + dc, r, TILE_WATER);
    }
  }

  // 4. Bến Linh Chu Tuyết Cảng (cols 10..22, rows 45..51)
  for (let r = 45; r <= 51; r++) {
    for (let c = 12; c <= 22; c++) {
      setTile(c, r, TILE_DOCK_STONE);
    }
  }
  for (let r = 46; r <= 50; r++) {
    for (let c = 10; c <= 12; c++) {
      setTile(c, r, TILE_DOCK_STONE);
    }
  }

  // 5. Safe Outpost Plaza in Tuyết Cảng (cols 29..43, rows 42..54)
  for (let r = 42; r <= 54; r++) {
    for (let c = 29; c <= 43; c++) {
      const dx = (c - 36) / 7.2;
      const dy = (r - 48) / 6.2;
      if (dx * dx + dy * dy <= 1.08) {
        setTile(c, r, TILE_DOCK_STONE);
      }
    }
  }

  // 6. Northern Glacial Boss Arena: Hàn Băng Tế Đàn (center col 64, row 18.5)
  for (let r = 6; r <= 31; r++) {
    for (let c = 47; c <= 81; c++) {
      const dx = c - 64;
      const dy = r - 18.5;
      const distSq = dx * dx * 0.65 + dy * dy;
      if (distSq <= 155) {
        if (distSq <= 28 && (Math.abs(dx) <= 1.2 || Math.abs(dy) <= 1.2 || Math.abs(distSq - 22) < 3)) {
          setTile(c, r, TILE_ICE_RUNE);
        } else {
          setTile(c, r, TILE_ICE_ALTAR);
        }
      }
    }
  }

  // 7. Frosted Slate Roads & Bridges
  // West Dock -> Safe Outpost -> East Snowfield
  for (let c = 21; c <= 104; c++) {
    const roadR = 48 + Math.round(Math.sin((c - 21) * 0.1) * 1.3);
    for (let dr = -1; dr <= 1; dr++) {
      const cur = getTile(c, roadR + dr);
      setTile(c, roadR + dr, cur === TILE_WATER ? TILE_BRIDGE : TILE_SNOW_PATH);
    }
  }
  // North Road from Snowfield to Hàn Băng Tế Đàn (cols 62..65, rows 29..49)
  for (let r = 29; r <= 49; r++) {
    for (let c = 62; c <= 65; c++) {
      setTile(c, r, TILE_SNOW_PATH);
    }
  }
  // Upper & lower bridges across glacial river
  for (let c = 74; c <= 83; c++) {
    for (let r = 34; r <= 36; r++) {
      if (getTile(c, r) === TILE_WATER) setTile(c, r, TILE_BRIDGE);
    }
    for (let r = 62; r <= 64; r++) {
      if (getTile(c, r) === TILE_WATER) setTile(c, r, TILE_BRIDGE);
    }
  }

  // 8. Snow Micro-Decals (snow drifts, frost cracks & pebbles to prevent tile repetition!)
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const t = tiles[r * cols + c];
      const h = deterministicHash(c * 19.7 + 3, r * 31.3 + 9);
      if (t === TILE_SNOW) {
        if (h > 0.76) decals[r * cols + c] = DECAL_SNOW_DRIFT;
        else if (h < 0.08) decals[r * cols + c] = DECAL_PEBBLES;
      } else if (t === TILE_SNOW_PATH || t === TILE_DOCK_STONE || t === TILE_ICE_ALTAR) {
        if (h > 0.83) decals[r * cols + c] = DECAL_STONE_CRACK;
        else if (h < 0.08) decals[r * cols + c] = DECAL_SNOW_DRIFT;
      }
    }
  }

  // 9. Hàn Băng Điện, Snow Tents, Frozen Stone Gates, Tuyết Liên, Ice Crystals & Snow Pines
  const props: WorldProp[] = [];
  let propSeq = 1;
  const addProp = (prop: Omit<WorldProp, 'id'>) => {
    props.push({ id: `hb_prop_${propSeq++}`, ...prop });
  };

  // Floating Linh Chu at Tuyết Cảng Dock
  addProp({
    kind: 'spirit_ship',
    x: cfg.dockShipPosition.x,
    y: cfg.dockShipPosition.y,
    radius: 0,
    glowColor: 'rgba(125, 211, 252, 0.34)',
    glowRadius: 96,
  });

  // Hàn Băng Điện (Snow-draped blue curved roof palace) crowning Tuyết Cảng Outpost!
  addProp({
    kind: 'ice_palace',
    x: 1150,
    y: 1384,
    radius: 0,
    colliderW: 126,
    colliderH: 36,
    colliderOffsetY: -12,
    glowColor: 'rgba(56, 189, 248, 0.36)',
    glowRadius: 108,
  });

  // 2 Frosted Expedition Snow Tents / Trạm Nghỉ Băng Tuyết flanking Tuyết Cảng
  addProp({
    kind: 'snow_tent',
    x: 964,
    y: 1476,
    radius: 0,
    colliderW: 54,
    colliderH: 22,
    colliderOffsetY: -8,
    glowColor: 'rgba(125, 211, 252, 0.25)',
    glowRadius: 56,
  });
  addProp({
    kind: 'snow_tent',
    x: 1318,
    y: 1626,
    radius: 0,
    colliderW: 54,
    colliderH: 22,
    colliderOffsetY: -8,
    glowColor: 'rgba(125, 211, 252, 0.25)',
    glowRadius: 56,
  });

  // Frozen Stone Archway Gates (Cổng Đá Đóng Băng) at Tuyết Cảng exit & Boss Altar approach!
  addProp({
    kind: 'frozen_gate',
    x: 1398,
    y: 1536,
    radius: 0,
    archHalfGap: 48,
    archPillarRadius: 15,
    glowColor: 'rgba(125, 211, 252, 0.32)',
    glowRadius: 88,
  });
  addProp({
    kind: 'frozen_gate',
    x: 2048,
    y: 1010,
    radius: 0,
    archHalfGap: 48,
    archPillarRadius: 15,
    glowColor: 'rgba(125, 211, 252, 0.34)',
    glowRadius: 92,
  });

  // Frost Lanterns lighting dock, outpost & ice bridge approaches
  const frostLanterns: Array<[number, number]> = [
    [490, 1460],
    [490, 1612],
    [680, 1480],
    [680, 1592],
    [1040, 1460],
    [1240, 1460],
    [1040, 1612],
    [1240, 1612],
    [1970, 1080],
    [2126, 1080],
    [2410, 1492],
    [2410, 1596],
  ];
  for (const [lx, ly] of frostLanterns) {
    addProp({ kind: 'frost_lantern', x: lx, y: ly, radius: 11, glowColor: 'rgba(125, 211, 252, 0.36)', glowRadius: 58 });
  }

  // Luminous Central Ice Spire in Tuyết Cảng Safe Outpost
  addProp({
    kind: 'ice_crystal_large',
    x: 1150,
    y: 1546,
    radius: 22,
    glowColor: 'rgba(56, 189, 248, 0.36)',
    glowRadius: 90,
  });

  // Glowing Snow Lotus (Tuyết Liên) clusters around outpost & glacier roads
  const snowLotuses: Array<[number, number]> = [
    [1018, 1650],
    [1260, 1408],
    [1520, 1474],
    [1640, 1606],
    [1960, 1210],
    [2140, 1210],
    [2320, 1458],
    [2740, 1502],
  ];
  for (const [slx, sly] of snowLotuses) {
    addProp({
      kind: 'snow_lotus',
      x: slx,
      y: sly,
      radius: 0,
      glowColor: 'rgba(125, 211, 252, 0.34)',
      glowRadius: 36,
    });
  }

  // Ice Pillars & Large Glowing Ice Crystals around Hàn Băng Tế Đàn
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2 + 0.35;
    if (ang > Math.PI * 0.34 && ang < Math.PI * 0.66) continue;
    const px = cfg.bossAltarCenter.x + Math.cos(ang) * 350;
    const py = cfg.bossAltarCenter.y + Math.sin(ang) * 260;
    addProp({
      kind: i % 2 === 0 ? 'ice_pillar' : 'ice_crystal_large',
      x: Math.round(px),
      y: Math.round(py),
      radius: 20,
      glowColor: 'rgba(125, 211, 252, 0.32)',
      glowRadius: 72,
    });
  }

  // Scattered Snow Pines, Glowing Ice Crystals & Tuyết Liên throughout Băng Lâm Tuyết Nguyên
  for (let r = 8; r < rows - 6; r += 4) {
    for (let c = 18; c < cols - 4; c += 5) {
      const h = deterministicHash(c * 11, r * 17);
      if (h < 0.45) continue;
      const x = c * TILE_SIZE + Math.round((h - 0.5) * 48);
      const y = r * TILE_SIZE + Math.round((deterministicHash(r, c) - 0.5) * 44);
      const tile = getTile(Math.floor(x / TILE_SIZE), Math.floor(y / TILE_SIZE));
      if (tile !== TILE_SNOW) continue;
      if (Math.hypot(x - cfg.safeCenter.x, y - cfg.safeCenter.y) < 300) continue;
      if (Math.hypot(x - cfg.bossAltarCenter.x, y - cfg.bossAltarCenter.y) < 420) continue;
      const tooCloseToSpawn = cfg.monsterSpawns.some((m) => Math.hypot(m.x - x, m.y - y) < 92);
      if (tooCloseToSpawn) continue;

      if (h > 0.91) {
        addProp({
          kind: 'snow_lotus',
          x,
          y,
          radius: 0,
          glowColor: 'rgba(125, 211, 252, 0.30)',
          glowRadius: 34,
        });
      } else if (h > 0.82) {
        addProp({
          kind: 'ice_crystal_large',
          x,
          y,
          radius: 18,
          glowColor: 'rgba(56, 189, 248, 0.28)',
          glowRadius: 68,
        });
      } else if (h > 0.70) {
        addProp({
          kind: 'ice_crystal_small',
          x,
          y,
          radius: 13,
          glowColor: 'rgba(125, 211, 252, 0.24)',
          glowRadius: 48,
        });
      } else {
        addProp({ kind: 'snow_pine', x, y, radius: 17 });
      }
    }
  }

  return { zoneId: cfg.id, cols, rows, width, height, tiles, decals, props };
}

export function getWorldMap(zoneId: PlayableZoneId = 'thanh_van_chau'): WorldMapData {
  const cached = mapCache.get(zoneId);
  if (cached) return cached;

  const cfg = getZoneConfig(zoneId);
  const generated =
    zoneId === 'huyen_bang_coc'
      ? generateHuyenBangCoc(HUYEN_BANG_CONFIG)
      : generateThanhVanChau(cfg);
  mapCache.set(zoneId, generated);
  return generated;
}

export function isPointBlockedByTerrain(x: number, y: number, map: WorldMapData): boolean {
  if (x < 64 || x > map.width - 64 || y < 64 || y > map.height - 64) return true;
  const c = Math.floor(x / TILE_SIZE);
  const r = Math.floor(y / TILE_SIZE);
  const tile = map.tiles[r * map.cols + c];
  if (tile === TILE_WATER || tile === TILE_CLOUD_WATER) return true;
  return false;
}

function pushCircleOutOfCircle(
  rx: number,
  ry: number,
  entityRadius: number,
  cx: number,
  cy: number,
  cr: number
): Vec2 {
  const dx = rx - cx;
  const dy = ry - cy;
  const minDist = entityRadius + cr;
  const distSq = dx * dx + dy * dy;
  if (distSq < minDist * minDist && distSq > 0.0001) {
    const dist = Math.sqrt(distSq);
    const push = minDist - dist;
    return { x: rx + (dx / dist) * push, y: ry + (dy / dist) * push };
  }
  return { x: rx, y: ry };
}

function pushCircleOutOfBox(
  rx: number,
  ry: number,
  entityRadius: number,
  bx: number,
  by: number,
  halfW: number,
  halfH: number
): Vec2 {
  const closestX = Math.max(bx - halfW, Math.min(rx, bx + halfW));
  const closestY = Math.max(by - halfH, Math.min(ry, by + halfH));
  const dx = rx - closestX;
  const dy = ry - closestY;
  const distSq = dx * dx + dy * dy;
  if (distSq < entityRadius * entityRadius) {
    if (distSq > 0.0001) {
      const dist = Math.sqrt(distSq);
      const push = entityRadius - dist;
      return { x: rx + (dx / dist) * push, y: ry + (dy / dist) * push };
    }
    // Center is inside box -> push along shallowest axis
    const overlapX = halfW + entityRadius - Math.abs(rx - bx);
    const overlapY = halfH + entityRadius - Math.abs(ry - by);
    if (overlapX < overlapY) {
      return { x: rx + (rx >= bx ? overlapX : -overlapX), y: ry };
    }
    return { x: rx, y: ry + (ry >= by ? overlapY : -overlapY) };
  }
  return { x: rx, y: ry };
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
    if (p.archHalfGap && p.archPillarRadius) {
      // Two side pillars of a Mountain Gate — center archway remains 100% walkable!
      const left = pushCircleOutOfCircle(rx, ry, entityRadius, p.x - p.archHalfGap, p.y, p.archPillarRadius);
      rx = left.x;
      ry = left.y;
      const right = pushCircleOutOfCircle(rx, ry, entityRadius, p.x + p.archHalfGap, p.y, p.archPillarRadius);
      rx = right.x;
      ry = right.y;
    } else if (p.colliderW && p.colliderH) {
      const pushed = pushCircleOutOfBox(
        rx,
        ry,
        entityRadius,
        p.x,
        p.y + (p.colliderOffsetY ?? 0),
        p.colliderW * 0.5,
        p.colliderH * 0.5
      );
      rx = pushed.x;
      ry = pushed.y;
    } else if (p.radius > 0) {
      const pushed = pushCircleOutOfCircle(rx, ry, entityRadius, p.x, p.y, p.radius);
      rx = pushed.x;
      ry = pushed.y;
    }
  }
  return { x: rx, y: ry };
}

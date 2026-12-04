import type {
  AmbientParticleTheme,
  EnemyKind,
  PlayableZoneId,
  RegionId,
  Vec2,
  WorldNpc,
  ZoneId,
} from './types';

export interface MonsterSpawnPoint {
  id: string;
  kind: Exclude<EnemyKind, 'world_boss' | 'ice_phoenix_boss'>;
  name: string;
  x: number;
  y: number;
  patrolRadius: number;
}

export interface WorldMapZoneNode {
  id: ZoneId;
  order: number;
  name: string;
  realmTier: string;
  requirementText: string;
  description: string;
  bossName: string;
  unlocked: boolean;
  playable: boolean;
  /** Normalized 0..100 coordinates on the Hạ Giới continent canvas */
  mapX: number;
  mapY: number;
  accentColor: string;
  connections: ZoneId[];
}

export interface ImmortalIslandNode {
  id: string;
  name: string;
  subtitle: string;
  mapX: number;
  mapY: number;
  size: 'sm' | 'md' | 'lg';
  accentColor: string;
}

export interface PlayableZoneConfig {
  id: PlayableZoneId;
  name: string;
  shortName: string;
  subtitle: string;
  realmTier: string;
  cols: number;
  rows: number;
  width: number;
  height: number;
  bgColor: string;
  minimapBg: string;
  dockPosition: Vec2;
  dockShipPosition: Vec2;
  playerSpawnAtTown: Vec2;
  playerSpawnAtDock: Vec2;
  safeCenter: Vec2;
  farmCenter: Vec2;
  bossAltarCenter: Vec2;
  bossKind: 'world_boss' | 'ice_phoenix_boss';
  bossName: string;
  bossTitle: string;
  bossAltarColor: string;
  bossAltarAccent: string;
  npcs: WorldNpc[];
  monsterSpawns: MonsterSpawnPoint[];
  defaultAmbient: AmbientParticleTheme;
  getRegionAt: (x: number, y: number) => {
    id: RegionId;
    name: string;
    isSafeZone: boolean;
    ambient: AmbientParticleTheme;
  };
}

export const LOWER_REALM_ZONES: WorldMapZoneNode[] = [
  {
    id: 'thanh_van_chau',
    order: 1,
    name: 'Thanh Vân Châu',
    realmTier: 'Luyện Khí – Trúc Cơ',
    requirementText: 'Đã mở · Khu khởi đầu',
    description:
      'Trung tâm tu đạo phồn hoa với Thanh Vân Trấn, Tàng Kinh Các, Linh Dược Tiên Các, Rừng Trúc Yêu Thú và Cổ Kiếm Đàn.',
    bossName: 'Huyết Ma Long · Yêu Vương',
    unlocked: true,
    playable: true,
    mapX: 16,
    mapY: 62,
    accentColor: '#34d399',
    connections: ['huyen_bang_coc', 'xich_hoa_hoang_mac'],
  },
  {
    id: 'huyen_bang_coc',
    order: 2,
    name: 'Huyền Băng Cốc',
    realmTier: 'Trúc Cơ – Kim Đan',
    requirementText: 'Đã mở · Bay Linh Chu ngay',
    description:
      'Thung lũng tuyết trắng vĩnh cửu ngập tràn tinh thể linh băng, nơi đàn Băng Lang tuần tra và Thần Điểu Băng Phượng ngự trị.',
    bossName: 'Băng Phượng · Tuyết Vực Thần Điểu',
    unlocked: true,
    playable: true,
    mapX: 30,
    mapY: 31,
    accentColor: '#38bdf8',
    connections: ['thanh_van_chau', 'xich_hoa_hoang_mac', 'loi_minh_son_mach'],
  },
  {
    id: 'xich_hoa_hoang_mac',
    order: 3,
    name: 'Xích Hỏa Hoang Mạc',
    realmTier: 'Kim Đan',
    requirementText: 'Khóa · Yêu cầu Kim Đan',
    description:
      'Biển cát dung nham rực lửa ẩn giấu cổ địa hỏa mạch và Diễm Ma Thượng Cổ.',
    bossName: 'Phần Thiên Viêm Long',
    unlocked: false,
    playable: false,
    mapX: 45,
    mapY: 68,
    accentColor: '#f97316',
    connections: ['thanh_van_chau', 'huyen_bang_coc', 'van_doc_dam_lay'],
  },
  {
    id: 'van_doc_dam_lay',
    order: 4,
    name: 'Vạn Độc Đầm Lầy',
    realmTier: 'Nguyên Anh',
    requirementText: 'Khóa · Yêu cầu Nguyên Anh',
    description:
      'Đầm lầy chướng khí tím mịt mùng, nơi độc thảo ngàn năm và Cửu Đầu Độc Giao ẩn mình.',
    bossName: 'Cửu U Độc Giao',
    unlocked: false,
    playable: false,
    mapX: 59,
    mapY: 43,
    accentColor: '#a855f7',
    connections: ['xich_hoa_hoang_mac', 'loi_minh_son_mach', 'u_minh_co_thanh'],
  },
  {
    id: 'loi_minh_son_mach',
    order: 5,
    name: 'Lôi Minh Sơn Mạch',
    realmTier: 'Hóa Thần',
    requirementText: 'Khóa · Yêu cầu Hóa Thần',
    description:
      'Dãy núi ngàn năm sấm sét không ngớt, thánh địa tôi luyện Kiếm Lôi và Độ Kiếp.',
    bossName: 'Cửu Tiêu Lôi Hoàng',
    unlocked: false,
    playable: false,
    mapX: 69,
    mapY: 22,
    accentColor: '#eab308',
    connections: ['huyen_bang_coc', 'van_doc_dam_lay', 'u_minh_co_thanh'],
  },
  {
    id: 'u_minh_co_thanh',
    order: 6,
    name: 'U Minh Cổ Thành',
    realmTier: 'Luyện Hư',
    requirementText: 'Khóa · Yêu cầu Luyện Hư',
    description:
      'Di tích thành cổ giữa khe nứt hư không, chứa đựng kiếm ý thượng cổ và Minh Vương.',
    bossName: 'U Minh Kiếm Đế',
    unlocked: false,
    playable: false,
    mapX: 78,
    mapY: 59,
    accentColor: '#f43f5e',
    connections: ['van_doc_dam_lay', 'loi_minh_son_mach', 'dang_tien_dai'],
  },
  {
    id: 'dang_tien_dai',
    order: 7,
    name: 'Đăng Tiên Đài',
    realmTier: 'Đại Thừa · Phi Thăng',
    requirementText: 'Khóa · Yêu cầu Đại Thừa',
    description:
      'Đỉnh cao nhất của Hạ Giới, nơi tiếp dẫn Thiên Kiếp để phá vỡ hư không Phi Thăng Tiên Giới.',
    bossName: 'Thiên Kiếp Kiếm Linh',
    unlocked: false,
    playable: false,
    mapX: 89,
    mapY: 32,
    accentColor: '#fef08a',
    connections: ['u_minh_co_thanh'],
  },
];

export const IMMORTAL_ISLANDS: ImmortalIslandNode[] = [
  {
    id: 'dao_tri',
    name: 'Dao Trì Tiên Đảo',
    subtitle: 'Bàn Đào Linh Tuyền',
    mapX: 20,
    mapY: 58,
    size: 'md',
    accentColor: '#5eead4',
  },
  {
    id: 'bong_lai',
    name: 'Bồng Lai Vân Cung',
    subtitle: 'Tiên Vụ Vạn Trượng',
    mapX: 38,
    mapY: 28,
    size: 'md',
    accentColor: '#93c5fd',
  },
  {
    id: 'cuu_tieu',
    name: 'Cửu Tiêu Kiếm Tông',
    subtitle: 'Tiên Kiếm Thánh Địa',
    mapX: 54,
    mapY: 60,
    size: 'lg',
    accentColor: '#fde047',
  },
  {
    id: 'thai_hu',
    name: 'Thái Hư Tinh Hải',
    subtitle: 'Tinh Hà Vô Lượng',
    mapX: 73,
    mapY: 30,
    size: 'md',
    accentColor: '#c084fc',
  },
  {
    id: 'lang_tieu',
    name: 'Lăng Tiêu Thiên Đỉnh',
    subtitle: 'Tiên Đế Chi Đỉnh',
    mapX: 84,
    mapY: 58,
    size: 'lg',
    accentColor: '#fca5a5',
  },
];

// ---------------------------------------------------------------------------
// ZONE 1: THANH VÂN CHÂU (Expanded 4800 x 3616 px — 150 x 113 tiles!)
// ---------------------------------------------------------------------------
export const THANH_VAN_CONFIG: PlayableZoneConfig = {
  id: 'thanh_van_chau',
  name: 'Thanh Vân Châu',
  shortName: 'Thanh Vân Châu',
  subtitle: 'Thanh Vân Trấn · Bến Linh Chu · Rừng Trúc · Cổ Kiếm Đàn',
  realmTier: 'Luyện Khí – Trúc Cơ',
  cols: 150,
  rows: 113,
  width: 150 * 32, // 4800
  height: 113 * 32, // 3616
  bgColor: '#1b3528',
  minimapBg: '#1e4632',
  dockPosition: { x: 560, y: 2048 },
  dockShipPosition: { x: 384, y: 2048 },
  playerSpawnAtTown: { x: 2160, y: 2108 },
  playerSpawnAtDock: { x: 608, y: 2048 },
  safeCenter: { x: 2160, y: 2048 },
  farmCenter: { x: 3740, y: 2080 },
  bossAltarCenter: { x: 2160, y: 672 },
  bossKind: 'world_boss',
  bossName: 'Huyết Ma Long · Yêu Vương',
  bossTitle: 'Thái Cổ Yêu Vương · Cổ Kiếm Đàn',
  bossAltarColor: '#ef4444',
  bossAltarAccent: '#facc15',
  npcs: [
    {
      id: 'npc_sect_master',
      name: 'Chưởng Môn Truyền Công',
      title: 'Đại Điện Tông Môn · Đổi Phái',
      role: 'sect_master',
      x: 2160,
      y: 1924,
      greeting:
        'Tam Đại Tông Môn đồng nguyên nhất khí! Đạo hữu có thể tự do chuyển đổi giữa Kiếm Tu, Lôi Tu và Đao Tu miễn phí bất cứ lúc nào để lĩnh ngộ tuyệt học!',
    },
    {
      id: 'npc_elder',
      name: 'Trưởng Lão Thanh Vân',
      title: 'Tàng Kinh Các · Nhiệm Vụ',
      role: 'elder',
      x: 1955,
      y: 2046,
      greeting:
        'Đạo hữu hữu duyên! Rừng Trúc phía Đông yêu khí cuồn cuộn, Cổ Kiếm Đàn phía Bắc có Yêu Vương. Muốn sang Huyền Băng Cốc hãy tới Bến Linh Chu phía Tây!',
    },
    {
      id: 'npc_merchant',
      name: 'Linh Dược Tiên Cô',
      title: 'Linh Dược Tiên Các · Đan Dược',
      role: 'merchant',
      x: 2365,
      y: 2046,
      greeting:
        'Linh Dược Tiên Các cung cấp thượng phẩm đan dược và lò luyện pháp bảo. Hãy trang bị đủ trước khi lên Linh Chu du hành!',
    },
    {
      id: 'npc_boatman_tv',
      name: 'Thuyền Phu Vân Hải',
      title: 'Chưởng Quản Bến Linh Chu',
      role: 'boatman',
      x: 560,
      y: 1986,
      greeting:
        'Linh Chu đã nạp đầy linh thạch! Đạo hữu muốn khởi hành sang Huyền Băng Cốc hay quan sát Bản Đồ Thế Giới?',
    },
  ],
  monsterSpawns: [
    // Western & Central Rừng Trúc (Balanced Melee Yêu Lang + Ranged Trúc Yêu Pháp Sư!)
    { id: 'tv_m1', kind: 'wolf_fiend', name: 'Yêu Lang Rừng Trúc', x: 2980, y: 1840, patrolRadius: 120 },
    { id: 'tv_m2', kind: 'bamboo_mage', name: 'Trúc Yêu Pháp Sư', x: 3060, y: 2220, patrolRadius: 110 },
    { id: 'tv_m3', kind: 'bamboo_mage', name: 'Trúc Yêu Pháp Sư', x: 3260, y: 1520, patrolRadius: 110 },
    { id: 'tv_m4', kind: 'wolf_fiend', name: 'Yêu Lang Rừng Trúc', x: 3320, y: 2480, patrolRadius: 135 },
    { id: 'tv_m5', kind: 'fox_spirit', name: 'Trúc Lâm Hồ Yêu', x: 3280, y: 1980, patrolRadius: 120 },
    // Deep Rừng Trúc across the stream
    { id: 'tv_m6', kind: 'wolf_fiend', name: 'Yêu Lang Rừng Trúc', x: 3860, y: 1580, patrolRadius: 140 },
    { id: 'tv_m7', kind: 'bamboo_mage', name: 'Trúc Yêu Pháp Sư', x: 3960, y: 2040, patrolRadius: 120 },
    { id: 'tv_m8', kind: 'fox_spirit', name: 'Trúc Lâm Hồ Yêu', x: 3880, y: 2660, patrolRadius: 140 },
    { id: 'tv_m9', kind: 'sword_golem', name: 'Kiếm Khôi Cổ Mộ', x: 4260, y: 1840, patrolRadius: 125 },
    { id: 'tv_m10', kind: 'sword_golem', name: 'Kiếm Khôi Cổ Mộ', x: 4220, y: 2420, patrolRadius: 125 },
    { id: 'tv_m11', kind: 'wolf_fiend', name: 'Yêu Lang Rừng Trúc', x: 4320, y: 1320, patrolRadius: 130 },
    { id: 'tv_m12', kind: 'blossom_demon', name: 'Độc Vụ Yêu Hoa', x: 4260, y: 2940, patrolRadius: 130 },
    // Northern Guardians approaching Cổ Kiếm Đàn
    { id: 'tv_m13', kind: 'sword_golem', name: 'Kiếm Khôi Cổ Mộ', x: 1680, y: 1180, patrolRadius: 110 },
    { id: 'tv_m14', kind: 'bamboo_mage', name: 'Trúc Yêu Pháp Sư', x: 2640, y: 1180, patrolRadius: 110 },
  ],
  defaultAmbient: 'petals',
  getRegionAt(x, y) {
    if (x < 960 && y >= 1650 && y <= 2450) {
      return {
        id: 'ben_linh_chu',
        name: 'Bến Linh Chu · An Toàn',
        isSafeZone: true,
        ambient: 'petals',
      };
    }
    if (y < 1320 && x >= 1360 && x <= 2960) {
      return {
        id: 'co_kiem_dan',
        name: 'Cổ Kiếm Đàn · PvP & Boss',
        isSafeZone: false,
        ambient: 'embers',
      };
    }
    if (x >= 1480 && x <= 2840 && y >= 1520 && y <= 2580) {
      return {
        id: 'thanh_van_tran',
        name: 'Thanh Vân Trấn · An Toàn',
        isSafeZone: true,
        ambient: 'petals',
      };
    }
    return {
      id: 'rung_truc',
      name: 'Rừng Trúc Yêu Thú',
      isSafeZone: false,
      ambient: 'bamboo',
    };
  },
};

// ---------------------------------------------------------------------------
// ZONE 2: HUYỀN BĂNG CỐC (3840 x 2880 px — 120 x 90 tiles!)
// ---------------------------------------------------------------------------
export const HUYEN_BANG_CONFIG: PlayableZoneConfig = {
  id: 'huyen_bang_coc',
  name: 'Huyền Băng Cốc',
  shortName: 'Huyền Băng Cốc',
  subtitle: 'Bến Tuyết Cảng · Băng Lâm Tuyết Nguyên · Hàn Băng Tế Đàn',
  realmTier: 'Trúc Cơ – Kim Đan',
  cols: 120,
  rows: 90,
  width: 120 * 32, // 3840
  height: 90 * 32, // 2880
  bgColor: '#1e3448',
  minimapBg: '#2b4f6e',
  dockPosition: { x: 528, y: 1536 },
  dockShipPosition: { x: 352, y: 1536 },
  playerSpawnAtTown: { x: 1280, y: 1536 },
  playerSpawnAtDock: { x: 576, y: 1536 },
  safeCenter: { x: 1120, y: 1536 },
  farmCenter: { x: 2680, y: 1620 },
  bossAltarCenter: { x: 2048, y: 592 },
  bossKind: 'ice_phoenix_boss',
  bossName: 'Băng Phượng · Tuyết Vực Thần Điểu',
  bossTitle: 'Thượng Cổ Thần Điểu · Hàn Băng Tế Đàn',
  bossAltarColor: '#38bdf8',
  bossAltarAccent: '#e0f2fe',
  npcs: [
    {
      id: 'npc_boatman_hb',
      name: 'Thuyền Phu Băng Hà',
      title: 'Bến Linh Chu Tuyết Cảng',
      role: 'boatman',
      x: 528,
      y: 1474,
      greeting:
        'Hàn khí nơi đây thấu xương! Đạo hữu muốn lên Linh Chu trở về Thanh Vân Châu bất cứ lúc nào hãy gọi ta.',
    },
    {
      id: 'npc_ice_merchant',
      name: 'Hàn Tuyết Tiên Cô',
      title: 'Dịch Trạm Băng Cốc',
      role: 'merchant',
      x: 1150,
      y: 1430,
      greeting:
        'Băng Phượng tại Hàn Băng Tế Đàn phía Bắc cực kỳ hung mãnh. Hãy bổ sung Hồi Xuân Đan trước khi khiêu chiến!',
    },
  ],
  monsterSpawns: [
    // Balanced Melee Băng Lang + Ranged Tuyết Tinh Linh + Hàn Băng Tinh Khôi!
    { id: 'hb_m1', kind: 'ice_wolf', name: 'Băng Lang', x: 1840, y: 1360, patrolRadius: 120 },
    { id: 'hb_m2', kind: 'snow_sprite', name: 'Tuyết Tinh Linh', x: 1920, y: 1740, patrolRadius: 120 },
    { id: 'hb_m3', kind: 'ice_wolf', name: 'Băng Lang', x: 2260, y: 1540, patrolRadius: 125 },
    { id: 'hb_m4', kind: 'ice_golem', name: 'Hàn Băng Tinh Khôi', x: 2340, y: 1140, patrolRadius: 110 },
    { id: 'hb_m5', kind: 'snow_sprite', name: 'Tuyết Tinh Linh', x: 2480, y: 1980, patrolRadius: 125 },
    { id: 'hb_m6', kind: 'ice_wolf', name: 'Băng Lang', x: 2880, y: 1340, patrolRadius: 130 },
    { id: 'hb_m7', kind: 'ice_golem', name: 'Hàn Băng Tinh Khôi', x: 3040, y: 1680, patrolRadius: 120 },
    { id: 'hb_m8', kind: 'snow_sprite', name: 'Tuyết Tinh Linh', x: 2980, y: 2140, patrolRadius: 125 },
    { id: 'hb_m9', kind: 'ice_golem', name: 'Hàn Băng Tinh Khôi', x: 3320, y: 1480, patrolRadius: 120 },
    { id: 'hb_m10', kind: 'ice_wolf', name: 'Băng Lang', x: 1640, y: 980, patrolRadius: 110 },
    { id: 'hb_m11', kind: 'snow_sprite', name: 'Tuyết Tinh Linh', x: 2420, y: 960, patrolRadius: 110 },
  ],
  defaultAmbient: 'snow',
  getRegionAt(x, y) {
    if (x < 1380 && y >= 1180 && y <= 1900) {
      return {
        id: 'tuyet_cang',
        name: 'Tuyết Cảng · Bến Linh Chu',
        isSafeZone: true,
        ambient: 'snow',
      };
    }
    if (y < 1040 && x >= 1420 && x <= 2680) {
      return {
        id: 'han_bang_dan',
        name: 'Hàn Băng Tế Đàn · Boss',
        isSafeZone: false,
        ambient: 'snow',
      };
    }
    return {
      id: 'bang_lam',
      name: 'Băng Lâm Tuyết Nguyên',
      isSafeZone: false,
      ambient: 'snow',
    };
  },
};

export const PLAYABLE_ZONES: Record<PlayableZoneId, PlayableZoneConfig> = {
  thanh_van_chau: THANH_VAN_CONFIG,
  huyen_bang_coc: HUYEN_BANG_CONFIG,
};

export function getZoneConfig(zoneId: PlayableZoneId): PlayableZoneConfig {
  return PLAYABLE_ZONES[zoneId] ?? THANH_VAN_CONFIG;
}

export function isZonePlayable(zoneId: ZoneId): zoneId is PlayableZoneId {
  return zoneId === 'thanh_van_chau' || zoneId === 'huyen_bang_coc';
}

import type { Direction4, EnemyKind, NpcRole, RemotePlayerState, WorldProp } from './types';

export interface BakedSprite {
  normal: HTMLCanvasElement;
  flash: HTMLCanvasElement;
  w: number;
  h: number;
}

export interface CharacterSpriteSet {
  down: { idle: [BakedSprite, BakedSprite]; run: [BakedSprite, BakedSprite]; attack: BakedSprite };
  up: { idle: [BakedSprite, BakedSprite]; run: [BakedSprite, BakedSprite]; attack: BakedSprite };
  side: { idle: [BakedSprite, BakedSprite]; run: [BakedSprite, BakedSprite]; attack: BakedSprite };
  meditate: BakedSprite;
}

export type RobeTheme = RemotePlayerState['robeTheme'];

export interface TopDownSpriteBank {
  tiles: Record<number, HTMLCanvasElement>;
  waterAlt: HTMLCanvasElement;
  cloudWaterAlt: HTMLCanvasElement;
  decals: Record<number, HTMLCanvasElement>;
  props: Record<WorldProp['kind'], HTMLCanvasElement>;
  cultivators: Record<RobeTheme, CharacterSpriteSet>;
  npcs: Record<NpcRole, [BakedSprite, BakedSprite]>;
  enemies: Record<EnemyKind, [BakedSprite, BakedSprite]>;
  flyingSword: HTMLCanvasElement;
  giantSword: HTMLCanvasElement;
}

function makeCanvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function bakeGrid(
  grid: string[],
  palette: Record<string, string>,
  scale = 2
): BakedSprite {
  const rows = grid.length;
  const cols = grid[0].length;
  const w = cols * scale;
  const h = rows * scale;
  const normal = makeCanvas(w, h);
  const flash = makeCanvas(w, h);
  const nCtx = normal.getContext('2d')!;
  const fCtx = flash.getContext('2d')!;

  for (let r = 0; r < rows; r++) {
    const line = grid[r];
    for (let c = 0; c < cols; c++) {
      const ch = line[c];
      if (ch === '.' || ch === ' ') continue;
      const color = palette[ch];
      if (!color) continue;
      nCtx.fillStyle = color;
      nCtx.fillRect(c * scale, r * scale, scale, scale);
      fCtx.fillStyle = '#ffffff';
      fCtx.fillRect(c * scale, r * scale, scale, scale);
    }
  }
  return { normal, flash, w, h };
}

const ROBE_PALETTES: Record<
  RobeTheme,
  { main: string; shade: string; trim: string; sash: string; hair: string }
> = {
  jade: { main: '#e6f7f2', shade: '#8ec7bd', trim: '#facc15', sash: '#0d9488', hair: '#171c2b' },
  crimson: { main: '#fee2e2', shade: '#dc2626', trim: '#fde047', sash: '#7f1d1d', hair: '#1c1218' },
  azure: { main: '#dbeafe', shade: '#3b82f6', trim: '#93c5fd', sash: '#1e3a8a', hair: '#141c2f' },
  violet: { main: '#f3e8ff', shade: '#9333ea', trim: '#fde047', sash: '#4c1d95', hair: '#1d142b' },
  emerald: { main: '#d1fae5', shade: '#059669', trim: '#fef08a', sash: '#064e3b', hair: '#12201b' },
  amber: { main: '#fef3c7', shade: '#d97706', trim: '#fef9c3', sash: '#78350f', hair: '#23170d' },
};

function buildCultivatorPalette(theme: RobeTheme): Record<string, string> {
  const t = ROBE_PALETTES[theme];
  return {
    K: '#0b0f1a', // crisp dark pixel outline
    H: t.hair,
    C: '#facc15', // topknot crown
    S: '#fde1c6', // warm skin
    E: '#111827', // eyes
    R: t.main, // primary robe
    D: t.shade, // shaded robe fold
    G: t.trim, // gold trim
    B: t.sash, // Daoist waist sash / ribbon
    W: '#ffffff', // highlight
    P: '#2b3042', // boots
    J: '#5eead4', // jade sword blade
  };
}

// 18x18 Top-Down Chibi-Wuxia Cultivator Grids (36x36 at 2x scale!)
const CULTIVATOR_DOWN_IDLE_0 = [
  '.......KCCK.......',
  '......KHHHHK......',
  '.....KHHHHHHK.....',
  '.....KHSSSSHKK....',
  '.....KSEssESHK....'.replace(/s/g, 'S'),
  '.....KSSSSSSK.....',
  '....KKRRRRRRKK....',
  '...KDRRGRRGDRRK...',
  '...KDRBBBBBBDRK...',
  '...KSRBGGGGBRSK...',
  '....KRRRRRRRRK....',
  '....KDRRRRRRDK....',
  '....KDRRGRRRDK....',
  '....KDRRRRRRDK....',
  '.....KDRRRRDK.....',
  '.....KKPKKPKK.....',
  '......KKKKKK......',
  '..................',
];

const CULTIVATOR_DOWN_IDLE_1 = [
  '..................',
  '.......KCCK.......',
  '......KHHHHK......',
  '.....KHHHHHHK.....',
  '....KKHSSSSHK.....',
  '.....KSESSSSK.....',
  '....KKRRRRRRKK....',
  '...KDRRGRRGDRRK...',
  '...KDRBBBBBBDRK...',
  '...KSRBGGGGBRSK...',
  '...KKRRRRRRRRKK...',
  '....KDRRRRRRDK....',
  '....KDRRGRRRDK....',
  '....KDRRRRRRDK....',
  '.....KDRRRRDK.....',
  '.....KKPKKPKK.....',
  '......KKKKKK......',
  '..................',
];

const CULTIVATOR_DOWN_RUN_0 = [
  '.......KCCK.......',
  '......KHHHHK......',
  '.....KHHHHHHK.....',
  '.....KHSSSSHK.....',
  '.....KSESSSSK.....',
  '....KKRRRRRRKK....',
  '...KDRRGRRGDRRK...',
  '..KSRDBBBBBBDK....',
  '....KRRBGGGGRSK...',
  '....KRRRRRRRRK....',
  '...KDRRRRRRRDK....',
  '...KDRRGRRRRDK....',
  '....KDRRRRRDK.....',
  '....KKPPKKRRK.....',
  '.....KKKK.KPPK....',
  '...........KK.....',
  '..................',
  '..................',
];

const CULTIVATOR_DOWN_RUN_1 = [
  '.......KCCK.......',
  '......KHHHHK......',
  '.....KHHHHHHK.....',
  '.....KHSSSSHK.....',
  '.....KSESSSSK.....',
  '....KKRRRRRRKK....',
  '...KDRRGRRGDRRK...',
  '....KDBBBBBBDKSK..',
  '...KSRGGGGBRRK....',
  '....KRRRRRRRRK....',
  '....KDRRRRRRRDK...',
  '....KDRRRRGRRDK...',
  '.....KDRRRRRDK....',
  '....KRRKKPPKK.....',
  '...KPPK.KKKK......',
  '....KK............',
  '..................',
  '..................',
];

const CULTIVATOR_DOWN_ATTACK = [
  '.......KCCK.......',
  '......KHHHHK......',
  '.....KHHHHHHK.....',
  '.....KHSSSSHK.....',
  '.....KSESSSSK.....',
  '....KKRRRRRRKK....',
  '...KDRRGRRGDRRKK..',
  '...KDRBBBBBBDRSK..',
  '....KRRBGGGGRRGJJK',
  '....KRRRRRRRRKJWJK',
  '...KDRRRRRRRDKJJK.',
  '...KDRRGRRRRDK.K..',
  '....KDRRRRRDK.....',
  '....KKPP.KPPK.....',
  '.....KK...KK......',
  '..................',
  '..................',
  '..................',
];

const CULTIVATOR_UP_IDLE_0 = [
  '.......KCCK.......',
  '......KHHHHK......',
  '.....KHHHHHHK.....',
  '.....KHHHHHHK.....',
  '.....KHHBBHHK.....',
  '.....KHHHHHHK.....',
  '....KKRRRRRRKK....',
  '...KDRRRRRRRDRK...',
  '...KDRBBBBBBDRK...',
  '...KDRBGGGGBDRK...',
  '....KRRRRRRRRK....',
  '....KDRRBBBRDK....',
  '....KDRRBBBRDK....',
  '....KDRRRRRRDK....',
  '.....KDRRRRDK.....',
  '.....KKPKKPKK.....',
  '......KKKKKK......',
  '..................',
];

const CULTIVATOR_UP_IDLE_1 = [
  '..................',
  '.......KCCK.......',
  '......KHHHHK......',
  '.....KHHHHHHK.....',
  '.....KHHHHHHK.....',
  '....KKHHBBHHKK....',
  '....KKRRRRRRKK....',
  '...KDRRRRRRRDRK...',
  '...KDRBBBBBBDRK...',
  '...KDRBGGGGBDRK...',
  '...KKRRRRRRRRKK...',
  '....KDRRBBBRDK....',
  '....KDRRBBBRDK....',
  '....KDRRRRRRDK....',
  '.....KDRRRRDK.....',
  '.....KKPKKPKK.....',
  '......KKKKKK......',
  '..................',
];

const CULTIVATOR_UP_RUN_0 = [
  '.......KCCK.......',
  '......KHHHHK......',
  '.....KHHHHHHK.....',
  '.....KHHHHHHK.....',
  '.....KHHBBHHK.....',
  '....KKRRRRRRKK....',
  '...KDRRRRRRRDRK...',
  '...KDRBBBBBBDRK...',
  '....KRRBGGGGRK....',
  '....KRRRRRRRRK....',
  '...KDRRBBBRRDK....',
  '...KDRRRRRRRDK....',
  '....KDRRRRRDK.....',
  '....KKPPKKRRK.....',
  '.....KKKK.KPPK....',
  '...........KK.....',
  '..................',
  '..................',
];

const CULTIVATOR_UP_RUN_1 = [
  '.......KCCK.......',
  '......KHHHHK......',
  '.....KHHHHHHK.....',
  '.....KHHHHHHK.....',
  '.....KHHBBHHK.....',
  '....KKRRRRRRKK....',
  '...KDRRRRRRRDRK...',
  '...KDRBBBBBBDRK...',
  '....KRRBGGGGRK....',
  '....KRRRRRRRRK....',
  '....KDRRBBBRRDK...',
  '....KDRRRRRRRDK...',
  '.....KDRRRRRDK....',
  '....KRRKKPPKK.....',
  '...KPPK.KKKK......',
  '....KK............',
  '..................',
  '..................',
];

const CULTIVATOR_SIDE_IDLE_0 = [
  '.......KCCK.......',
  '......KHHHHK......',
  '.....KHHHHHHK.....',
  '....KHHHSSSSK.....',
  '....KHHHSSESK.....',
  '.....KHHSSSSK.....',
  '.....KRRRRRKK.....',
  '....KDRRRGRRK.....',
  '....KDRBBBBBK.....',
  '....KDRBGGGSK.....',
  '....KRRRRRRRK.....',
  '....KDRRRRRDK.....',
  '....KDRRGRRDK.....',
  '.....KDRRRDK......',
  '.....KDRRRDK......',
  '.....KKPKKPK......',
  '......KKKKKK......',
  '..................',
];

const CULTIVATOR_SIDE_IDLE_1 = [
  '..................',
  '.......KCCK.......',
  '......KHHHHK......',
  '....KKHHHHHHK.....',
  '...KHHHHSSSSK.....',
  '....KHHHSSESK.....',
  '.....KRRRRRKK.....',
  '....KDRRRGRRK.....',
  '....KDRBBBBBK.....',
  '....KDRBGGGSK.....',
  '...KKRRRRRRRK.....',
  '....KDRRRRRDK.....',
  '....KDRRGRRDK.....',
  '.....KDRRRDK......',
  '.....KDRRRDK......',
  '.....KKPKKPK......',
  '......KKKKKK......',
  '..................',
];

const CULTIVATOR_SIDE_RUN_0 = [
  '........KCCK......',
  '.......KHHHHK.....',
  '.....KKHHHHHHK....',
  '....KHHHHSSSSK....',
  '.....KHHHSSESK....',
  '......KRRRRRKK....',
  '.....KDRRRGRRK....',
  '....KDRBBBBBSK....',
  '....KDRBGGGRK.....',
  '...KDRRRRRRRK.....',
  '...KDRRRGRRDK.....',
  '....KDRRRRRK......',
  '...KKPPKKRRK......',
  '..KPPKK..KPPK.....',
  '...KK.....KK......',
  '..................',
  '..................',
  '..................',
];

const CULTIVATOR_SIDE_RUN_1 = [
  '........KCCK......',
  '.......KHHHHK.....',
  '.....KKHHHHHHK....',
  '....KHHHHSSSSK....',
  '.....KHHHSSESK....',
  '......KRRRRRKK....',
  '.....KDRRRGRRK....',
  '....KDRBBBBBK.....',
  '....KDRBGGGRSK....',
  '....KDRRRRRRK.....',
  '....KDRRGRRDK.....',
  '.....KDRRRRK......',
  '.....KKPPPKK......',
  '......KPPPK.......',
  '.......KKK........',
  '..................',
  '..................',
  '..................',
];

const CULTIVATOR_SIDE_ATTACK = [
  '........KCCK......',
  '.......KHHHHK.....',
  '.....KKHHHHHHK....',
  '....KHHHHSSSSK....',
  '.....KHHHSSESK....',
  '......KRRRRRKK....',
  '.....KDRRRGRRKK...',
  '....KDRBBBBBRSGJJK',
  '....KDRBGGGGRKJWJK',
  '...KDRRRRRRRK.KJJK',
  '...KDRRRGRRDK.....',
  '....KDRRRRRK......',
  '...KKPP..KPPK.....',
  '...KK.....KK......',
  '..................',
  '..................',
  '..................',
  '..................',
];

const CULTIVATOR_MEDITATE = [
  '..................',
  '.......KCCK.......',
  '......KHHHHK......',
  '.....KHHHHHHK.....',
  '.....KHSSSSHK.....',
  '.....KSSSSSSK.....',
  '....KKRRRRRRKK....',
  '...KDRRGRRGDRRK...',
  '...KDRBBSSBBDRK...',
  '...KDRBGWWGBDRK...',
  '...KRRRRRRRRRRK...',
  '..KDRRRRRRRRRRDK..',
  '..KDRRGRRRRGRRDK..',
  '..KKDDDDDDDDDDKK..',
  '...KKKKKKKKKKKK...',
  '..................',
  '..................',
  '..................',
];

function buildCharacterSet(theme: RobeTheme): CharacterSpriteSet {
  const pal = buildCultivatorPalette(theme);
  return {
    down: {
      idle: [bakeGrid(CULTIVATOR_DOWN_IDLE_0, pal), bakeGrid(CULTIVATOR_DOWN_IDLE_1, pal)],
      run: [bakeGrid(CULTIVATOR_DOWN_RUN_0, pal), bakeGrid(CULTIVATOR_DOWN_RUN_1, pal)],
      attack: bakeGrid(CULTIVATOR_DOWN_ATTACK, pal),
    },
    up: {
      idle: [bakeGrid(CULTIVATOR_UP_IDLE_0, pal), bakeGrid(CULTIVATOR_UP_IDLE_1, pal)],
      run: [bakeGrid(CULTIVATOR_UP_RUN_0, pal), bakeGrid(CULTIVATOR_UP_RUN_1, pal)],
      attack: bakeGrid(CULTIVATOR_UP_RUN_0, pal),
    },
    side: {
      idle: [bakeGrid(CULTIVATOR_SIDE_IDLE_0, pal), bakeGrid(CULTIVATOR_SIDE_IDLE_1, pal)],
      run: [bakeGrid(CULTIVATOR_SIDE_RUN_0, pal), bakeGrid(CULTIVATOR_SIDE_RUN_1, pal)],
      attack: bakeGrid(CULTIVATOR_SIDE_ATTACK, pal),
    },
    meditate: bakeGrid(CULTIVATOR_MEDITATE, pal),
  };
}

// NPC Sprites (Grand Elder & Elixir Merchant)
const ELDER_GRID_0 = [
  '.......KGGK.......',
  '......KWWWWK......',
  '.....KWWWWWWK.....',
  '.....KWSSSSWK.....',
  '.....KSEssESK.....'.replace(/s/g, 'S'),
  '.....KSWWWWWK.....',
  '....KKWWWWWWRK....',
  '...KDRRWWWWDRRK...',
  '...KDRBWWWWBDRK...',
  '...KSRBGGGGBRSK...',
  '....KRRRRRRRRK....',
  '....KDRRGRRRDK....',
  '....KDRRRRRRDK....',
  '....KDRRRRRRDK....',
  '.....KDRRRRDK.....',
  '.....KKPKKPKK.....',
  '......KKKKKK......',
  '..................',
];

const ELDER_GRID_1 = [
  '..................',
  '.......KGGK.......',
  '......KWWWWK......',
  '.....KWWWWWWK.....',
  '.....KWSSSSWK.....',
  '.....KSESSSSK.....',
  '.....KSWWWWWK.....',
  '....KKWWWWWWRK....',
  '...KDRRWWWWDRRK...',
  '...KDRBWWWWBDRK...',
  '...KSRBGGGGBRSK...',
  '....KRRRRRRRRK....',
  '....KDRRGRRRDK....',
  '....KDRRRRRRDK....',
  '.....KDRRRRDK.....',
  '.....KKPKKPKK.....',
  '......KKKKKK......',
  '..................',
];

// Monsters (18x18 at 2x = 36x36)
const FOX_SPIRIT_0 = [
  '....KK......KK....',
  '...KFFK....KFFK...',
  '...KFPK....KFPK...',
  '...KFFKKKKKKFFK...',
  '...KFFFFFFFFFFK...',
  '...KFFWFFFFWFFK...',
  '...KFFKFFFFKFFK...',
  '....KFFWWWWFFK....',
  '....KKFFFFFFKK....',
  '...KFFFWWWWFFFK...',
  '..KFFFFWWWWFFFFK..',
  '..KWWFFFFFFFFFKK..',
  '.KWWWWKFFFFFK.....',
  '..KWWK.KFK.KFK....',
  '........K...K.....',
  '..................',
  '..................',
  '..................',
];

const FOX_SPIRIT_1 = [
  '..................',
  '....KK......KK....',
  '...KFFK....KFFK...',
  '...KFPK....KFPK...',
  '...KFFKKKKKKFFK...',
  '...KFFFFFFFFFFK...',
  '...KFFWFFFFWFFK...',
  '...KFFKFFFFKFFK...',
  '....KFFWWWWFFK....',
  '...KKFFFFFFFFKK...',
  '..KFFFFWWWWFFFFK..',
  '.KWWFFFFFFFFFFKK..',
  '.KWWWWKFFFFFK.....',
  '..KWWK.KFK.KFK....',
  '........K...K.....',
  '..................',
  '..................',
  '..................',
];

const WOLF_FIEND_0 = [
  '...KK........KK...',
  '..KDDK......KDDK..',
  '..KDDKKKKKKKKDDK..',
  '..KDDDDDDDDDDDDK..',
  '..KDDKDDDDDDKDDK..',
  '..KDRKDDDDDDKRDK..',
  '...KDDDDWWDDDDK...',
  '...KDDWWWWWWDDK...',
  '..KKDDKDDDDKDDKK..',
  '.KDDDDDGGGGDDDDDK.',
  '.KDDKDDDDDDDDKDDK.',
  '.KDDKDDDDDDDDKDDK.',
  '..KK.KDDDDDDK.KK..',
  '.....KDDKKDDK.....',
  '.....KWWKKWWK.....',
  '......KKKKKK......',
  '..................',
  '..................',
];

const WOLF_FIEND_1 = [
  '..................',
  '...KK........KK...',
  '..KDDK......KDDK..',
  '..KDDKKKKKKKKDDK..',
  '..KDDDDDDDDDDDDK..',
  '..KDRKDDDDDDKRDK..',
  '...KDDDDWWDDDDK...',
  '...KDDWWWWWWDDK...',
  '..KKDDKDDDDKDDKK..',
  '.KDDDDDGGGGDDDDDK.',
  '.KDDKDDDDDDDDKDDK.',
  '..KK.KDDDDDDK.KK..',
  '....KDDK..KDDK....',
  '....KWWK..KWWK....',
  '.....KK....KK.....',
  '..................',
  '..................',
  '..................',
];

const BLOSSOM_DEMON_0 = [
  '......KKKKKK......',
  '....KKPPPPPPKK....',
  '...KPPWPPPPWPPK...',
  '..KPPPPPPPPPPPPK..',
  '..KPPKYYYYYYKPPK..',
  '..KPPKYKYYKYKPPK..',
  '...KPPYYYYYYPPK...',
  '....KKPPPPPPKK....',
  '.....KKGGGGKK.....',
  '...KKGGGGGGGGKK...',
  '..KGGKGGGGGGKGGK..',
  '...KK.KGGGGK.KK...',
  '......KGGGGK......',
  '.....KGGKKGGK.....',
  '.....KK....KK.....',
  '..................',
  '..................',
  '..................',
];

const BLOSSOM_DEMON_1 = [
  '..................',
  '......KKKKKK......',
  '....KKPPPPPPKK....',
  '...KPPWPPPPWPPK...',
  '..KPPPPPPPPPPPPK..',
  '..KPPKYYYYYYKPPK..',
  '..KPPKYKYYKYKPPK..',
  '...KPPYYYYYYPPK...',
  '....KKPPPPPPKK....',
  '....KKGGGGGGKK....',
  '..KGGKGGGGGGKGGK..',
  '...KK.KGGGGK.KK...',
  '......KGGGGK......',
  '....KGGK..KGGK....',
  '....KK......KK....',
  '..................',
  '..................',
  '..................',
];

// Ranged Mob Zone 1: Trúc Yêu Pháp Sư (Bamboo Spirit Mage with glowing emerald orb & staff!)
const BAMBOO_MAGE_0 = [
  '......KKKKKK......',
  '....KKGGGGGGKK....',
  '...KGGDDDDDDGGK...',
  '..KGGDKKKKKKDGGK..',
  '..KGDKKEKKEKKDGK..',
  '...KDKWKKKKWKDK...',
  '....KKGYYYYGKK.KCK',
  '...KGGGGGGGGGGKWCW',
  '..KGGDGGGGGGDGGKCK',
  '..KGDKGGGGGGKDGKDK',
  '...KK.KGGGGK.KK.KD',
  '.....KGGYYGGK...KD',
  '.....KGGDDGGK...KD',
  '....KGGDDDDGGK..KK',
  '....KKDDDDDDKK....',
  '......KKKKKK......',
  '..................',
  '..................',
];

const BAMBOO_MAGE_1 = [
  '..................',
  '......KKKKKK......',
  '....KKGGGGGGKK....',
  '...KGGDDDDDDGGK...',
  '..KGGDKKKKKKDGGK..',
  '..KGDKKEKKEKKDGK..',
  '...KDKWKKKKWKDKCK.',
  '....KKGYYYYGKKWCW.',
  '...KGGGGGGGGGGKCK.',
  '..KGGDGGGGGGDGGKDK',
  '..KGDKGGGGGGKDGKD.',
  '...KK.KGGGGK.KKKD.',
  '.....KGGYYGGK..KD.',
  '....KGGDDDDGGK.KK.',
  '....KKDDDDDDKK....',
  '......KKKKKK......',
  '..................',
  '..................',
];

// Ranged Mob Zone 2: Tuyết Tinh Linh (Floating Ice Crystal Sprite with frost halo & crystal wings!)
const SNOW_SPRITE_0 = [
  '.......KKKK.......',
  '......KWWWWK......',
  '....KKWCCCCWKK....',
  '...KCCWWWWWWCCK...',
  '..KCCWKWWWWKWCCK..',
  '.KBBKWKBBBBKWKBBK.',
  'KBBWKCCWWWWCCKWBBK',
  'KBBWKKCCCCCCKKWBBK',
  '.KKBBKCCWWCCKBBKK.',
  '...KK.KCCCCK.KK...',
  '.....KCCWWCCK.....',
  '....KBBCCCCBBK....',
  '.....KBBCCBBK.....',
  '......KBBBBK......',
  '.......KCCK.......',
  '........KK........',
  '..................',
  '..................',
];

const SNOW_SPRITE_1 = [
  '..................',
  '.......KKKK.......',
  '......KWWWWK......',
  '....KKWCCCCWKK....',
  '...KCCWWWWWWCCK...',
  '..KCCWKWWWWKWCCK..',
  '.KBBKWKBBBBKWKBBK.',
  '.KBBKCCWWWWCCKBBK.',
  'KBBWKKCCCCCCKKWBBK',
  '.KKBBKCCWWCCKBBKK.',
  '....KKKCCCCKKK....',
  '.....KCCWWCCK.....',
  '....KBBCCCCBBK....',
  '.....KBBCCBBK.....',
  '......KBBBBK......',
  '.......KCCK.......',
  '........KK........',
  '..................',
];

const SWORD_GOLEM_0 = [
  '......KKKKKK......',
  '.....KAAAAAAK.....',
  '....KAAKAAKAAK....',
  '....KACAAAAKAK....',
  '....KAAAAAAAAK....',
  '...KKAAAGGAAAKK...',
  '..KAAAAGGGGAAAAK..',
  '..KAAKAAAAAAKAAK..',
  '..KAAKAGGGGAKAAK..',
  '..KCCKAAAAAAKCCK..',
  '...KK.KAAAAK.KK...',
  '......KAAAAK......',
  '.....KAAKKAAK.....',
  '.....KAAKKAAK.....',
  '.....KKK..KKK.....',
  '..................',
  '..................',
  '..................',
];

const SWORD_GOLEM_1 = [
  '..................',
  '......KKKKKK......',
  '.....KAAAAAAK.....',
  '....KAAKAAKAAK....',
  '....KACAAAAKAK....',
  '....KAAAAAAAAK....',
  '...KKAAAGGAAAKK...',
  '..KAAAAGGGGAAAAK..',
  '..KAAKAAAAAAKAAK..',
  '..KAAKAGGGGAKAAK..',
  '..KCCKAAAAAAKCCK..',
  '...KK.KAAAAK.KK...',
  '.....KAAKKAAK.....',
  '....KAAK..KAAK....',
  '....KKK....KKK....',
  '..................',
  '..................',
  '..................',
];

// World Boss: Huyết Ma Long · Yêu Vương (24x24 at 2.6x -> ~62x62!)
const WORLD_BOSS_0 = [
  '..KK................KK..',
  '.KGGK..............KGGK.',
  '..KGGK....KKKK....KGGK..',
  '...KGGKKKRRRRRRKKKGGK...',
  '....KRRRRRRRRRRRRRRK....',
  '....KRRKGGGGGGGGKRRK....',
  '....KRRKRRGKKGRRKRRK....',
  '.....KRRRRRRRRRRRRK.....',
  '...KKKRRDDWWWWDDDRKKK...',
  '..KDRRRRRRGGGGGRRRRRDK..',
  '.KDRRKRRRRRRRRRRRRKRRDK.',
  '.KDRRKRRDGGGGGGDRRKRRDK.',
  'KDRRKKRRDDDDDDDDRRKKRRDK',
  'KGGK..KRRRRRRRRRRK..KGGK',
  '.KK...KDRRRRRRRRDK...KK.',
  '.....KDRRRGGGGRRRDK.....',
  '.....KDRRRRRRRRRRDK.....',
  '....KDRRRKRRRRKRRRDK....',
  '....KDRRK.KRRK.KRRDK....',
  '....KGGK..KDDK..KGGK....',
  '.....KK....KK....KK.....',
  '........................',
  '........................',
  '........................',
];

const WORLD_BOSS_1 = [
  '........................',
  '..KK................KK..',
  '.KGGK..............KGGK.',
  '..KGGK....KKKK....KGGK..',
  '...KGGKKKRRRRRRKKKGGK...',
  '....KRRRRRRRRRRRRRRK....',
  '....KRRKGGGGGGGGKRRK....',
  '....KRRKRRWKKWRRKRRK....',
  '.....KRRRRRRRRRRRRK.....',
  '..KKKKRRDDWWWWDDDRKKKK..',
  '.KDRRRRRRRGGGGGRRRRRRDK.',
  'KDRRRKRRRRRRRRRRRRKRRRDK',
  'KGGKKKRRDGGGGGGDRRKKKGGK',
  '.KK...KRRRRRRRRRRK...KK.',
  '.....KDRRRRRRRRRRDK.....',
  '.....KDRRRGGGGRRRDK.....',
  '....KDRRRRRRRRRRRRDK....',
  '....KDRRK.KRRK.KRRDK....',
  '....KGGK..KDDK..KGGK....',
  '.....KK....KK....KK.....',
  '........................',
  '........................',
  '........................',
  '........................',
];

// Boatman NPC (Thuyền Phu with conical bamboo hat & cloak)
const BOATMAN_GRID_0 = [
  '......KKKKKK......',
  '....KKYYYYYYKK....',
  '..KKYYDDDDDYYKK...',
  '.KYYYYYYYYYYYYYK..',
  '..KKKSSSSSSSKKK...',
  '....KSESSSESK.....',
  '....KKBBBBBBKK....',
  '...KDBBGGGGBBDK...',
  '...KDBBBBBBBBDK...',
  '...KSBGGGGGGSBK...',
  '....KBBBBBBBBK....',
  '....KDBBBBBBDK....',
  '....KDBBGBBBDK....',
  '.....KDBBBBDK.....',
  '.....KKPKKPKK.....',
  '......KKKKKK......',
  '..................',
  '..................',
];

const BOATMAN_GRID_1 = [
  '..................',
  '......KKKKKK......',
  '....KKYYYYYYKK....',
  '..KKYYDDDDDYYKK...',
  '.KYYYYYYYYYYYYYK..',
  '..KKKSSSSSSSKKK...',
  '....KSESSSESK.....',
  '....KKBBBBBBKK....',
  '...KDBBGGGGBBDK...',
  '...KDBBBBBBBBDK...',
  '...KSBGGGGGGSBK...',
  '....KBBBBBBBBK....',
  '....KDBBBBBBDK....',
  '.....KDBBBBDK.....',
  '.....KKPKKPKK.....',
  '......KKKKKK......',
  '..................',
  '..................',
];

// Boss Băng Phượng · Tuyết Vực Thần Điểu (26x24 at 3x = 78x72)
const ICE_PHOENIX_0 = [
  '...........KKKK...........',
  '.........KKCCCCKK.........',
  '........KCCWWWWCCK........',
  '..KK....KCWWKKWWCK....KK..',
  '.KBBKK...KCWWWWCK...KKBBK.',
  'KBBCCKK..KCCGGCCK..KKCCBBK',
  'KBBWWCCKKKCCCCCCKKKCCWWBBK',
  'KBBWWWCCCCCCCCCCCCCCWWWBBK',
  '.KBBWWCCCWWWWWWWWCCCWWBBK.',
  '..KBBCCCCWWBBBBWWCCCCBBK..',
  '...KKBCCCWBBBBBBWCCCBKK...',
  '.....KCCCWWWWWWWWCCCK.....',
  '......KCCBBBBBBBBCCK......',
  '.......KCCWWWWWWCCK.......',
  '......KBBCCCCCCCCBBK......',
  '.....KBBCCWWCCWWCCBBK.....',
  '....KBBK.KCCWWCCK.KBBK....',
  '...KCCK..KBBCCBBK..KCCK...',
  '...KWWK..KCCWWCCK..KWWK...',
  '....KK....KCCCK.....KK....',
  '..........KWWWK...........',
  '...........KKK............',
  '..........................',
  '..........................',
];

const ICE_PHOENIX_1 = [
  '..........................',
  '...........KKKK...........',
  '.........KKCCCCKK.........',
  '........KCCWWWWCCK........',
  '...KK...KCWWKKWWCK...KK...',
  '..KBBKK..KCWWWWCK..KKBBK..',
  '.KBBCCKK.KCCGGCCK.KKCCBBK.',
  'KBBWWCCKKKCCCCCCKKKCCWWBBK',
  'KBBWWWCCCCCCCCCCCCCCWWWBBK',
  'KBBWWCCCCWWWWWWWWCCCCWWBBK',
  '.KBBCCCCCWWBBBBWWCCCCCBBK.',
  '..KKBCCCCWBBBBBBWCCCCBKK..',
  '....KKCCCWWWWWWWWCCCKK....',
  '......KCCBBBBBBBBCCK......',
  '.....KBBCCWWWWWWCCBBK.....',
  '....KBBK.KCCCCCCK.KBBK....',
  '...KCCK..KBBWWBBK..KCCK...',
  '..KWWK...KCCWWCCK...KWWK..',
  '...KK.....KCCCK......KK...',
  '..........KWWWK...........',
  '...........KKK............',
  '..........................',
  '..........................',
  '..........................',
];

function createPixelTiles(): {
  tiles: Record<number, HTMLCanvasElement>;
  waterAlt: HTMLCanvasElement;
  cloudWaterAlt: HTMLCanvasElement;
  decals: Record<number, HTMLCanvasElement>;
} {
  const S = 32;
  const tiles: Record<number, HTMLCanvasElement> = {};

  // 0: Verdant Bamboo-Mountain Grass (warm emerald-jade Xianxia palette!)
  {
    const c = makeCanvas(S, S);
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#2d5a43';
    ctx.fillRect(0, 0, S, S);
    ctx.fillStyle = '#34684d';
    ctx.fillRect(2, 4, 4, 2);
    ctx.fillRect(16, 12, 6, 2);
    ctx.fillRect(22, 26, 4, 2);
    ctx.fillRect(6, 22, 4, 2);
    ctx.fillStyle = '#254c38';
    ctx.fillRect(10, 8, 2, 4);
    ctx.fillRect(26, 16, 2, 4);
    ctx.fillRect(14, 24, 2, 4);
    ctx.fillStyle = '#488862';
    ctx.fillRect(10, 6, 2, 2);
    ctx.fillRect(26, 14, 2, 2);
    tiles[0] = c;
  }

  // 1: Grass with Wild Spirit Flowers
  {
    const c = makeCanvas(S, S);
    const ctx = c.getContext('2d')!;
    ctx.drawImage(tiles[0], 0, 0);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(8, 10, 4, 4);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(9, 11, 2, 2);
    ctx.fillStyle = '#fda4af';
    ctx.fillRect(20, 20, 4, 4);
    ctx.fillStyle = '#fef9c3';
    ctx.fillRect(21, 21, 2, 2);
    tiles[1] = c;
  }

  // 2: Thanh Vân Trấn Ancient Carved Plaza Stone
  {
    const c = makeCanvas(S, S);
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#64748b';
    ctx.fillRect(0, 0, S, S);
    ctx.fillStyle = '#7c8ea6';
    ctx.fillRect(1, 1, 14, 14);
    ctx.fillRect(17, 1, 14, 14);
    ctx.fillRect(1, 17, 14, 14);
    ctx.fillRect(17, 17, 14, 14);
    ctx.fillStyle = '#94a6bd';
    ctx.fillRect(2, 2, 12, 2);
    ctx.fillRect(18, 2, 12, 2);
    ctx.fillRect(2, 18, 12, 2);
    ctx.fillRect(18, 18, 12, 2);
    // Subtle jade moss flecks in grout
    ctx.fillStyle = '#475569';
    ctx.fillRect(0, 15, S, 2);
    ctx.fillRect(15, 0, 2, S);
    ctx.fillStyle = '#2dd4bf';
    ctx.globalAlpha = 0.22;
    ctx.fillRect(14, 14, 4, 4);
    ctx.globalAlpha = 1;
    tiles[2] = c;
  }

  // 3: Paved Flagstone Road connecting regions
  {
    const c = makeCanvas(S, S);
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#5c5548';
    ctx.fillRect(0, 0, S, S);
    ctx.fillStyle = '#8b8170';
    ctx.fillRect(2, 2, 12, 12);
    ctx.fillRect(16, 2, 14, 12);
    ctx.fillRect(2, 16, 16, 14);
    ctx.fillRect(20, 16, 10, 14);
    ctx.fillStyle = '#a39987';
    ctx.fillRect(3, 3, 10, 2);
    ctx.fillRect(17, 3, 12, 2);
    ctx.fillRect(3, 17, 14, 2);
    tiles[3] = c;
  }

  // 4: Bamboo Grove Mossy Soil
  {
    const c = makeCanvas(S, S);
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#254a36';
    ctx.fillRect(0, 0, S, S);
    ctx.fillStyle = '#335c43';
    ctx.fillRect(4, 4, 6, 4);
    ctx.fillRect(18, 16, 8, 4);
    ctx.fillStyle = '#4d7c58';
    ctx.fillRect(8, 22, 4, 2);
    ctx.fillRect(22, 8, 4, 2);
    tiles[4] = c;
  }

  // 5: Sparkling Mountain Stream Water (2 frames!)
  const makeWater = (shift: number) => {
    const c = makeCanvas(S, S);
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#1e5b78';
    ctx.fillRect(0, 0, S, S);
    ctx.fillStyle = '#2b7a9e';
    ctx.fillRect(0, (4 + shift) % S, S, 4);
    ctx.fillRect(0, (20 + shift) % S, S, 4);
    ctx.fillStyle = '#7dd3fc';
    ctx.fillRect((4 + shift) % 24, (6 + shift) % S, 8, 2);
    ctx.fillRect((16 - shift + 24) % 24, (22 + shift) % S, 6, 2);
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect((8 + shift) % 26, (6 + shift) % S, 3, 2);
    return c;
  };
  tiles[5] = makeWater(0);
  const waterAlt = makeWater(8);

  // 6: Wooden Bridge Planks over Stream
  {
    const c = makeCanvas(S, S);
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#5c3a21';
    ctx.fillRect(0, 0, S, S);
    for (let x = 1; x < S; x += 8) {
      ctx.fillStyle = '#8b5a2b';
      ctx.fillRect(x, 2, 6, S - 4);
      ctx.fillStyle = '#a6723e';
      ctx.fillRect(x + 1, 3, 4, 2);
    }
    ctx.fillStyle = '#3f2412';
    ctx.fillRect(0, 0, S, 2);
    ctx.fillRect(0, S - 2, S, 2);
    tiles[6] = c;
  }

  // 7: Cổ Kiếm Đàn Dark Ancient Obsidian Stone
  {
    const c = makeCanvas(S, S);
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#1e1b29';
    ctx.fillRect(0, 0, S, S);
    ctx.fillStyle = '#2b273b';
    ctx.fillRect(1, 1, 14, 14);
    ctx.fillRect(17, 1, 14, 14);
    ctx.fillRect(1, 17, 14, 14);
    ctx.fillRect(17, 17, 14, 14);
    ctx.fillStyle = '#38334d';
    ctx.fillRect(2, 2, 12, 2);
    ctx.fillRect(18, 18, 12, 2);
    tiles[7] = c;
  }

  // 8: Cổ Kiếm Đàn Cracked Altar Stone
  {
    const c = makeCanvas(S, S);
    const ctx = c.getContext('2d')!;
    ctx.drawImage(tiles[7], 0, 0);
    ctx.fillStyle = '#0f0c18';
    ctx.fillRect(6, 4, 2, 10);
    ctx.fillRect(8, 12, 6, 2);
    ctx.fillRect(14, 14, 2, 8);
    ctx.fillStyle = '#7f1d1d';
    ctx.fillRect(8, 13, 4, 1);
    tiles[8] = c;
  }

  // 9: Cổ Kiếm Đàn Glowing Blood-Gold Rune Tile
  {
    const c = makeCanvas(S, S);
    const ctx = c.getContext('2d')!;
    ctx.drawImage(tiles[7], 0, 0);
    ctx.fillStyle = '#b91c1c';
    ctx.fillRect(4, 14, 24, 4);
    ctx.fillRect(14, 4, 4, 24);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(12, 12, 8, 8);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(14, 14, 4, 4);
    tiles[9] = c;
  }

  // 10: Western Luminous Cloud-Sea / Mist Lake (2 animated frames!)
  const makeCloudWater = (shift: number) => {
    const c = makeCanvas(S, S);
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#265c7e';
    ctx.fillRect(0, 0, S, S);
    ctx.fillStyle = '#387ea8';
    ctx.fillRect(0, (2 + shift) % S, S, 6);
    ctx.fillRect(0, (18 + shift) % S, S, 6);
    // Drifting pearl-white cloud wisps
    ctx.fillStyle = '#bae6fd';
    ctx.fillRect((2 + shift) % 24, (4 + shift) % S, 12, 4);
    ctx.fillRect((14 + shift) % 22, (20 + shift) % S, 14, 4);
    ctx.fillStyle = '#f0f9ff';
    ctx.fillRect((5 + shift) % 24, (5 + shift) % S, 6, 2);
    ctx.fillRect((18 + shift) % 24, (21 + shift) % S, 7, 2);
    return c;
  };
  tiles[10] = makeCloudWater(0);
  const cloudWaterAlt = makeCloudWater(6);

  // 11: Bến Linh Chu White-Jade Dock Stonework
  {
    const c = makeCanvas(S, S);
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#64748b';
    ctx.fillRect(0, 0, S, S);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(1, 1, 14, 14);
    ctx.fillRect(17, 1, 14, 14);
    ctx.fillRect(1, 17, 14, 14);
    ctx.fillRect(17, 17, 14, 14);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(2, 2, 12, 3);
    ctx.fillRect(18, 2, 12, 3);
    ctx.fillRect(2, 18, 12, 3);
    ctx.fillRect(18, 18, 12, 3);
    ctx.fillStyle = '#5eead4';
    ctx.globalAlpha = 0.28;
    ctx.fillRect(14, 14, 4, 4);
    ctx.globalAlpha = 1;
    tiles[11] = c;
  }

  // 12: Huyền Băng Cốc Crisp Blue-White Snowfield
  {
    const c = makeCanvas(S, S);
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#dbeafe';
    ctx.fillRect(0, 0, S, S);
    ctx.fillStyle = '#eff6ff';
    ctx.fillRect(2, 3, 12, 6);
    ctx.fillRect(16, 17, 14, 6);
    ctx.fillStyle = '#bfdbfe';
    ctx.fillRect(4, 14, 8, 3);
    ctx.fillRect(20, 6, 8, 3);
    ctx.fillRect(10, 26, 10, 3);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(6, 5, 4, 2);
    ctx.fillRect(22, 19, 4, 2);
    tiles[12] = c;
  }

  // 13: Huyền Băng Cốc Frosted Slate Path
  {
    const c = makeCanvas(S, S);
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#64748b';
    ctx.fillRect(0, 0, S, S);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(2, 2, 12, 12);
    ctx.fillRect(16, 2, 14, 12);
    ctx.fillRect(2, 16, 15, 14);
    ctx.fillRect(19, 16, 11, 14);
    // Snow dusted on top edge of path flagstones
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(3, 2, 10, 3);
    ctx.fillRect(18, 2, 10, 3);
    ctx.fillRect(3, 16, 12, 3);
    tiles[13] = c;
  }

  // 14: Hàn Băng Tế Đàn Sapphire Glacial Altar Stone
  {
    const c = makeCanvas(S, S);
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#1e3a5f';
    ctx.fillRect(0, 0, S, S);
    ctx.fillStyle = '#254e7a';
    ctx.fillRect(1, 1, 14, 14);
    ctx.fillRect(17, 1, 14, 14);
    ctx.fillRect(1, 17, 14, 14);
    ctx.fillRect(17, 17, 14, 14);
    ctx.fillStyle = '#3b82b6';
    ctx.fillRect(2, 2, 12, 2);
    ctx.fillRect(18, 18, 12, 2);
    ctx.fillStyle = '#bae6fd';
    ctx.globalAlpha = 0.35;
    ctx.fillRect(6, 8, 2, 6);
    ctx.fillRect(22, 20, 4, 2);
    ctx.globalAlpha = 1;
    tiles[14] = c;
  }

  // 15: Hàn Băng Tế Đàn Glowing Frost Rune Tile
  {
    const c = makeCanvas(S, S);
    const ctx = c.getContext('2d')!;
    ctx.drawImage(tiles[14], 0, 0);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(4, 14, 24, 4);
    ctx.fillRect(14, 4, 4, 24);
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(12, 12, 8, 8);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(14, 14, 4, 4);
    tiles[15] = c;
  }

  // Micro-decals (1..6) drawn sparsely on top of tiles to break grid repetition!
  const decals: Record<number, HTMLCanvasElement> = {};
  // 1: Pebbles
  {
    const c = makeCanvas(S, S);
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
    ctx.fillRect(6, 12, 5, 3);
    ctx.fillRect(20, 22, 4, 3);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(6, 11, 4, 2);
    ctx.fillRect(20, 21, 3, 2);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(7, 11, 2, 1);
    decals[1] = c;
  }
  // 2: Grass tuft
  {
    const c = makeCanvas(S, S);
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#1b4332';
    ctx.fillRect(10, 14, 2, 6);
    ctx.fillRect(14, 12, 2, 8);
    ctx.fillRect(18, 15, 2, 5);
    ctx.fillStyle = '#52b788';
    ctx.fillRect(10, 12, 2, 3);
    ctx.fillRect(14, 10, 2, 3);
    ctx.fillRect(18, 13, 2, 3);
    decals[2] = c;
  }
  // 3: Tiny spirit blossom
  {
    const c = makeCanvas(S, S);
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#f472b6';
    ctx.fillRect(12, 8, 4, 4);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(13, 9, 2, 2);
    ctx.fillStyle = '#67e8f9';
    ctx.fillRect(22, 20, 3, 3);
    decals[3] = c;
  }
  // 4: Stone crack
  {
    const c = makeCanvas(S, S);
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.55)';
    ctx.fillRect(8, 6, 2, 7);
    ctx.fillRect(10, 12, 6, 2);
    ctx.fillRect(16, 14, 2, 7);
    ctx.fillRect(18, 20, 5, 2);
    decals[4] = c;
  }
  // 5: Moss patch on carved stone
  {
    const c = makeCanvas(S, S);
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = 'rgba(34, 197, 94, 0.45)';
    ctx.fillRect(3, 22, 8, 4);
    ctx.fillRect(5, 20, 5, 2);
    ctx.fillStyle = 'rgba(74, 222, 128, 0.55)';
    ctx.fillRect(4, 22, 4, 2);
    decals[5] = c;
  }
  // 6: Snow wind-drift & ice sparkle
  {
    const c = makeCanvas(S, S);
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = 'rgba(147, 197, 253, 0.48)';
    ctx.fillRect(4, 10, 14, 2);
    ctx.fillRect(8, 12, 16, 2);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(22, 6, 3, 3);
    ctx.fillRect(23, 5, 1, 5);
    ctx.fillRect(21, 7, 5, 1);
    decals[6] = c;
  }

  return { tiles, waterAlt, cloudWaterAlt, decals };
}

function createWorldProps(): Record<WorldProp['kind'], HTMLCanvasElement> {
  // 1. Bamboo Cluster (44x68 — lush tall emerald stalks for Y-sorting!)
  const bamboo = makeCanvas(44, 68);
  {
    const ctx = bamboo.getContext('2d')!;
    // Ground shadow
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(22, 62, 16, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    // 3 Bamboo stalks
    const stalks = [
      { x: 12, top: 14, w: 5 },
      { x: 21, top: 6, w: 6 },
      { x: 30, top: 18, w: 5 },
    ];
    for (const s of stalks) {
      ctx.fillStyle = '#155e3b';
      ctx.fillRect(s.x, s.top, s.w, 60 - s.top);
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(s.x + 1, s.top, s.w - 2, 60 - s.top);
      ctx.fillStyle = '#86efac';
      ctx.fillRect(s.x + 1, s.top, 1, 60 - s.top);
      // Bamboo segment joints
      ctx.fillStyle = '#0f3d26';
      for (let y = s.top + 8; y < 58; y += 10) {
        ctx.fillRect(s.x - 1, y, s.w + 2, 2);
      }
    }
    // Leaf clusters at top
    ctx.fillStyle = '#16a34a';
    ctx.fillRect(4, 12, 14, 6);
    ctx.fillRect(14, 4, 18, 8);
    ctx.fillRect(24, 14, 16, 6);
    ctx.fillStyle = '#4ade80';
    ctx.fillRect(8, 10, 10, 4);
    ctx.fillRect(18, 2, 12, 4);
    ctx.fillRect(28, 12, 10, 4);
  }

  // 2. Spirit Pine Tree (48x68)
  const pine = makeCanvas(48, 68);
  {
    const ctx = pine.getContext('2d')!;
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.ellipse(24, 62, 18, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    // Trunk
    ctx.fillStyle = '#452716';
    ctx.fillRect(20, 42, 8, 20);
    ctx.fillStyle = '#6b3e24';
    ctx.fillRect(22, 42, 3, 20);
    // Layered pine canopy
    const layers = [
      { y: 30, w: 40, h: 16, c: '#114232', hi: '#1e6b52' },
      { y: 18, w: 32, h: 15, c: '#15543e', hi: '#278263' },
      { y: 7, w: 22, h: 14, c: '#1b6b4f', hi: '#34a37d' },
    ];
    for (const l of layers) {
      ctx.fillStyle = l.c;
      ctx.fillRect(24 - l.w / 2, l.y, l.w, l.h);
      ctx.fillStyle = l.hi;
      ctx.fillRect(24 - l.w / 2 + 4, l.y + 2, l.w - 8, 5);
    }
  }

  // 3. Stone Daoist Lantern (24x44)
  const lantern = makeCanvas(24, 44);
  {
    const ctx = lantern.getContext('2d')!;
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(12, 40, 9, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#475569';
    ctx.fillRect(6, 34, 12, 6);
    ctx.fillRect(9, 20, 6, 15);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(4, 8, 16, 4);
    ctx.fillRect(7, 5, 10, 3);
    // Warm glowing lantern core
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(7, 12, 10, 8);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(9, 14, 6, 4);
  }

  // 4. Ancient Dragon Pillar (32x68 — Cổ Kiếm Đàn)
  const pillar = makeCanvas(32, 68);
  {
    const ctx = pillar.getContext('2d')!;
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.beginPath();
    ctx.ellipse(16, 62, 14, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2d293e';
    ctx.fillRect(4, 52, 24, 10);
    ctx.fillRect(7, 10, 18, 44);
    ctx.fillStyle = '#46405e';
    ctx.fillRect(9, 12, 6, 40);
    // Cracked crimson rune glow on pillar
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(14, 18, 4, 24);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(15, 24, 2, 12);
    ctx.fillStyle = '#5c5478';
    ctx.fillRect(5, 6, 22, 6);
  }

  // 5. Giant Ancient Broken Sword planted in ground (32x64)
  const brokenSword = makeCanvas(32, 64);
  {
    const ctx = brokenSword.getContext('2d')!;
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.beginPath();
    ctx.ellipse(16, 58, 13, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    // Blade plunged into stone
    ctx.fillStyle = '#64748b';
    ctx.fillRect(12, 22, 8, 36);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(14, 22, 3, 34);
    // Crossguard
    ctx.fillStyle = '#b45309';
    ctx.fillRect(5, 18, 22, 5);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(13, 18, 6, 5);
    // Hilt
    ctx.fillStyle = '#7f1d1d';
    ctx.fillRect(14, 6, 4, 12);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(13, 4, 6, 3);
  }

  // 6. Spirit Qi Fountain (76x64 — center of Thanh Vân Trấn!)
  const fountain = makeCanvas(76, 64);
  {
    const ctx = fountain.getContext('2d')!;
    ctx.fillStyle = 'rgba(0,0,0,0.32)';
    ctx.beginPath();
    ctx.ellipse(38, 52, 34, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    // Outer stone basin
    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.ellipse(38, 46, 32, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#94a3b8';
    ctx.beginPath();
    ctx.ellipse(38, 42, 30, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    // Glowing Spirit Water pool
    ctx.fillStyle = '#0d9488';
    ctx.beginPath();
    ctx.ellipse(38, 42, 24, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5eead4';
    ctx.beginPath();
    ctx.ellipse(38, 41, 18, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    // Central Jade Lotus Spire
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(33, 16, 10, 26);
    ctx.fillStyle = '#2dd4bf';
    ctx.fillRect(35, 10, 6, 8);
    ctx.fillStyle = '#fef9c3';
    ctx.fillRect(36, 6, 4, 6);
  }

  // 7. Mossy Rock Cluster (36x28)
  const rock = makeCanvas(36, 28);
  {
    const ctx = rock.getContext('2d')!;
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(18, 22, 15, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#475569';
    ctx.fillRect(6, 10, 22, 12);
    ctx.fillRect(10, 6, 14, 8);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(10, 7, 10, 5);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(8, 10, 6, 3);
  }

  // 8. Grand Cổng Sơn Môn (Mountain Gate, 156x112 — wide walkable archway!)
  const mountainGate = makeCanvas(156, 112);
  {
    const ctx = mountainGate.getContext('2d')!;
    // Shadows under the two side pillars
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.beginPath();
    ctx.ellipse(26, 104, 18, 6, 0, 0, Math.PI * 2);
    ctx.ellipse(130, 104, 18, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Stone pillar bases
    const pillars = [16, 120];
    for (const px of pillars) {
      ctx.fillStyle = '#475569';
      ctx.fillRect(px - 2, 92, 24, 12);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(px, 90, 20, 5);
      // Tall vermilion lacquer pillars
      ctx.fillStyle = '#7f1d1d';
      ctx.fillRect(px + 2, 38, 16, 54);
      ctx.fillStyle = '#b91c1c';
      ctx.fillRect(px + 4, 38, 10, 52);
      ctx.fillStyle = '#f87171';
      ctx.fillRect(px + 5, 40, 3, 48);
      // Gold pillar rings
      ctx.fillStyle = '#facc15';
      ctx.fillRect(px + 1, 44, 18, 3);
      ctx.fillRect(px + 1, 84, 18, 3);
    }

    // Horizontal crossbeam lintel
    ctx.fillStyle = '#451a03';
    ctx.fillRect(14, 32, 128, 14);
    ctx.fillStyle = '#991b1b';
    ctx.fillRect(18, 34, 120, 10);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(18, 34, 120, 2);
    ctx.fillRect(18, 43, 120, 2);

    // Lower curved jade-teal eaves
    ctx.fillStyle = '#0f3d3e';
    ctx.fillRect(6, 22, 144, 12);
    ctx.fillStyle = '#115e59';
    ctx.fillRect(10, 20, 136, 10);
    ctx.fillStyle = '#2dd4bf';
    for (let x = 14; x < 140; x += 8) {
      ctx.fillRect(x, 22, 4, 6);
    }
    // Upturned roof corner tips
    ctx.fillStyle = '#facc15';
    ctx.fillRect(2, 18, 8, 5);
    ctx.fillRect(146, 18, 8, 5);

    // Upper pagoda roof tier
    ctx.fillStyle = '#0f3d3e';
    ctx.fillRect(28, 8, 100, 14);
    ctx.fillStyle = '#14b8a6';
    ctx.fillRect(34, 10, 88, 8);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(24, 6, 8, 4);
    ctx.fillRect(124, 6, 8, 4);
    ctx.fillRect(34, 6, 88, 3);
    ctx.fillRect(74, 2, 8, 6);

    // Golden Name Plaque centered on lintel
    ctx.fillStyle = '#1c1917';
    ctx.fillRect(52, 27, 52, 16);
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2;
    ctx.strokeRect(53, 28, 50, 14);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(59, 34, 8, 3);
    ctx.fillRect(71, 34, 14, 3);
    ctx.fillRect(89, 34, 8, 3);

    // Hanging Warm Red Lanterns under both eaves
    for (const lx of [38, 110]) {
      ctx.fillStyle = '#facc15';
      ctx.fillRect(lx + 3, 45, 2, 5);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(lx, 50, 8, 10);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(lx + 2, 52, 4, 6);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(lx + 1, 49, 6, 2);
      ctx.fillRect(lx + 1, 60, 6, 2);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(lx + 3, 62, 2, 4);
    }
  }

  // 9 & 10. Traditional Curved-Roof Pavilions (Linh Dược Tiên Các & Tàng Kinh Các, 144x124)
  const makePavilion = (roofDark: string, roofMid: string, roofHi: string, accentGold: string) => {
    const c = makeCanvas(144, 124);
    const ctx = c.getContext('2d')!;
    // Ground drop shadow
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.fillRect(10, 110, 124, 12);

    // Carved Stone Foundation Terrace & Central Steps
    ctx.fillStyle = '#475569';
    ctx.fillRect(12, 98, 120, 16);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(14, 96, 116, 6);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(54, 102, 36, 12);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(54, 106, 36, 2);
    ctx.fillRect(54, 110, 36, 2);

    // Warm Timber Walls + Vermilion Pillars
    ctx.fillStyle = '#f1e5cd';
    ctx.fillRect(20, 56, 104, 42);
    ctx.fillStyle = '#d6c5a3';
    ctx.fillRect(20, 88, 104, 10);
    // Lattice Windows
    for (const wx of [28, 94]) {
      ctx.fillStyle = '#451a03';
      ctx.fillRect(wx, 66, 22, 18);
      ctx.fillStyle = '#fde68a';
      ctx.fillRect(wx + 2, 68, 18, 14);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(wx + 10, 68, 2, 14);
      ctx.fillRect(wx + 2, 74, 18, 2);
    }
    // Open Wooden Entryway with warm inner glow
    ctx.fillStyle = '#451a03';
    ctx.fillRect(56, 62, 32, 36);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(60, 66, 24, 32);
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(64, 70, 16, 28);
    // Four Vermilion Columns
    for (const px of [18, 52, 86, 120]) {
      ctx.fillStyle = '#991b1b';
      ctx.fillRect(px, 54, 6, 44);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(px + 1, 56, 2, 40);
    }

    // Lower Curved Eaves Roof
    ctx.fillStyle = roofDark;
    ctx.fillRect(6, 40, 132, 16);
    ctx.fillStyle = roofMid;
    ctx.fillRect(10, 38, 124, 12);
    ctx.fillStyle = roofHi;
    for (let x = 14; x < 128; x += 8) {
      ctx.fillRect(x, 40, 4, 8);
    }
    ctx.fillStyle = accentGold;
    ctx.fillRect(2, 36, 10, 5);
    ctx.fillRect(132, 36, 10, 5);

    // Second-Floor Mini Gallery & Plaque
    ctx.fillStyle = '#7f1d1d';
    ctx.fillRect(32, 26, 80, 14);
    ctx.fillStyle = '#1c1917';
    ctx.fillRect(52, 45, 40, 12);
    ctx.strokeStyle = accentGold;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(53, 46, 38, 10);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(58, 50, 28, 3);

    // Upper Curved Pagoda Roof
    ctx.fillStyle = roofDark;
    ctx.fillRect(20, 12, 104, 16);
    ctx.fillStyle = roofMid;
    ctx.fillRect(26, 10, 92, 12);
    ctx.fillStyle = roofHi;
    for (let x = 30; x < 112; x += 8) {
      ctx.fillRect(x, 12, 4, 8);
    }
    ctx.fillStyle = accentGold;
    ctx.fillRect(16, 10, 8, 4);
    ctx.fillRect(120, 10, 8, 4);
    ctx.fillRect(28, 8, 88, 3);
    ctx.fillRect(68, 2, 8, 7);

    // Hanging Red Palace Lanterns on front eaves (left & right of doorway)
    for (const lx of [38, 98]) {
      ctx.fillStyle = accentGold;
      ctx.fillRect(lx + 3, 55, 2, 5);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(lx, 60, 8, 10);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(lx + 2, 62, 4, 6);
      ctx.fillStyle = accentGold;
      ctx.fillRect(lx + 1, 59, 6, 2);
      ctx.fillRect(lx + 1, 70, 6, 2);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(lx + 3, 72, 2, 4);
    }
    return c;
  };
  const pavilionAlchemy = makePavilion('#064e3b', '#0f766e', '#2dd4bf', '#facc15');
  const pavilionLibrary = makePavilion('#1e293b', '#1d4ed8', '#60a5fa', '#facc15');

  // 11. Plaza Stone Walls (Horizontal 96x34 & Vertical 28x92)
  const plazaWallH = makeCanvas(96, 34);
  {
    const ctx = plazaWallH.getContext('2d')!;
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.fillRect(2, 28, 92, 5);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(2, 12, 92, 18);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(4, 14, 88, 12);
    ctx.fillStyle = '#475569';
    for (let x = 16; x < 90; x += 16) ctx.fillRect(x, 14, 2, 14);
    // Dark tiled cap on wall
    ctx.fillStyle = '#1e3a3a';
    ctx.fillRect(0, 6, 96, 7);
    ctx.fillStyle = '#2dd4bf';
    ctx.globalAlpha = 0.5;
    ctx.fillRect(2, 7, 92, 2);
    ctx.globalAlpha = 1;
  }

  const plazaWallV = makeCanvas(28, 92);
  {
    const ctx = plazaWallV.getContext('2d')!;
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.fillRect(4, 84, 20, 6);
    ctx.fillStyle = '#475569';
    ctx.fillRect(4, 4, 20, 82);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(6, 8, 16, 74);
    ctx.fillStyle = '#1e3a3a';
    ctx.fillRect(2, 2, 24, 10);
    ctx.fillStyle = '#2dd4bf';
    ctx.globalAlpha = 0.5;
    ctx.fillRect(4, 4, 20, 2);
    ctx.globalAlpha = 1;
  }

  // 12. Ornamental Lotus Pond (88x62)
  const lotusPond = makeCanvas(88, 62);
  {
    const ctx = lotusPond.getContext('2d')!;
    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.ellipse(44, 34, 42, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#94a3b8';
    ctx.beginPath();
    ctx.ellipse(44, 31, 40, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f766e';
    ctx.beginPath();
    ctx.ellipse(44, 32, 34, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#14b8a6';
    ctx.beginPath();
    ctx.ellipse(42, 30, 26, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    // Lily pads
    for (const [lx, ly] of [
      [26, 30],
      [58, 36],
      [44, 22],
      [34, 40],
    ]) {
      ctx.fillStyle = '#16a34a';
      ctx.fillRect(lx - 5, ly - 3, 10, 6);
      ctx.fillStyle = '#4ade80';
      ctx.fillRect(lx - 3, ly - 2, 6, 3);
    }
    // Blooming Pink Lotuses
    for (const [fx, fy] of [
      [28, 28],
      [57, 34],
      [45, 21],
    ]) {
      ctx.fillStyle = '#f472b6';
      ctx.fillRect(fx - 3, fy - 3, 6, 5);
      ctx.fillStyle = '#fbcfe8';
      ctx.fillRect(fx - 2, fy - 2, 4, 3);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(fx - 1, fy - 1, 2, 2);
    }
  }

  // 13. Ancient Sword Statue Monument (56x88)
  const swordStatue = makeCanvas(56, 88);
  {
    const ctx = swordStatue.getContext('2d')!;
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.beginPath();
    ctx.ellipse(28, 80, 24, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    // Stepped stone pedestal
    ctx.fillStyle = '#475569';
    ctx.fillRect(6, 66, 44, 14);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(10, 58, 36, 10);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(14, 54, 28, 6);
    // Towering Ancient Spirit Sword Blade
    ctx.fillStyle = '#334155';
    ctx.fillRect(21, 8, 14, 48);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(23, 10, 10, 44);
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(26, 12, 4, 40);
    // Golden Dragon Guard & Glow Gem
    ctx.fillStyle = '#b45309';
    ctx.fillRect(13, 46, 30, 6);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(15, 47, 26, 4);
    ctx.fillStyle = '#5eead4';
    ctx.fillRect(25, 47, 6, 4);
  }

  // 14. Linh Chu (Spirit Airship, 136x84 — docked & floating!)
  const spiritShip = makeCanvas(136, 84);
  {
    const ctx = spiritShip.getContext('2d')!;
    // Levitation Qi Ring shadow beneath hull
    ctx.fillStyle = 'rgba(45, 212, 191, 0.25)';
    ctx.beginPath();
    ctx.ellipse(68, 74, 56, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#5eead4';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(68, 74, 46, 6, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Carved Wooden Boat Hull (upturned prow & stern)
    ctx.fillStyle = '#451a03';
    ctx.fillRect(16, 48, 104, 18);
    ctx.fillRect(10, 42, 16, 14);
    ctx.fillRect(110, 42, 16, 14);
    ctx.fillRect(4, 36, 10, 10);
    ctx.fillRect(122, 36, 10, 10);
    // Hull wood planks & gold trim
    ctx.fillStyle = '#78350f';
    ctx.fillRect(20, 50, 96, 12);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(22, 50, 92, 4);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(12, 46, 112, 3);
    ctx.fillRect(26, 62, 84, 2);
    // Glowing Spirit Runes along hull flank
    ctx.fillStyle = '#5eead4';
    for (let x = 28; x <= 100; x += 14) {
      ctx.fillRect(x, 54, 6, 4);
    }

    // Wooden Deck Cabin with curved jade roof
    ctx.fillStyle = '#7f1d1d';
    ctx.fillRect(36, 30, 34, 18);
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(42, 34, 8, 8);
    ctx.fillRect(56, 34, 8, 8);
    ctx.fillStyle = '#0f766e';
    ctx.fillRect(30, 22, 46, 9);
    ctx.fillStyle = '#2dd4bf';
    ctx.fillRect(34, 24, 38, 4);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(28, 20, 50, 2);

    // Tall Mast & Billowing Luminous Spirit Sail
    ctx.fillStyle = '#451a03';
    ctx.fillRect(82, 6, 4, 42);
    ctx.fillStyle = '#0d9488';
    ctx.fillRect(86, 10, 24, 30);
    ctx.fillStyle = '#5eead4';
    ctx.fillRect(88, 12, 20, 26);
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(92, 14, 10, 22);
    // Golden cloud emblem on sail
    ctx.fillStyle = '#facc15';
    ctx.fillRect(94, 22, 8, 4);
    ctx.fillRect(96, 20, 4, 8);

    // Glowing Jade Lantern at prow
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(4, 44, 6, 6);
    ctx.fillStyle = '#5eead4';
    ctx.fillRect(126, 44, 6, 6);
  }

  // 15 & 16. Glowing Ice Crystals (Large 52x76 & Small 36x44)
  const makeIceCrystal = (w: number, h: number) => {
    const c = makeCanvas(w, h);
    const ctx = c.getContext('2d')!;
    const cx = Math.floor(w / 2);
    ctx.fillStyle = 'rgba(14, 116, 144, 0.30)';
    ctx.beginPath();
    ctx.ellipse(cx, h - 8, w * 0.36, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Left shard
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(cx - Math.floor(w * 0.3), Math.floor(h * 0.38), Math.floor(w * 0.22), Math.floor(h * 0.52));
    ctx.fillStyle = '#7dd3fc';
    ctx.fillRect(cx - Math.floor(w * 0.27), Math.floor(h * 0.4), Math.floor(w * 0.1), Math.floor(h * 0.45));

    // Right shard
    ctx.fillStyle = '#0369a1';
    ctx.fillRect(cx + Math.floor(w * 0.08), Math.floor(h * 0.44), Math.floor(w * 0.22), Math.floor(h * 0.46));
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(cx + Math.floor(w * 0.11), Math.floor(h * 0.46), Math.floor(w * 0.1), Math.floor(h * 0.4));

    // Main tall center spire
    ctx.fillStyle = '#0ea5e9';
    ctx.fillRect(cx - Math.floor(w * 0.15), Math.floor(h * 0.16), Math.floor(w * 0.3), Math.floor(h * 0.74));
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(cx - Math.floor(w * 0.1), Math.floor(h * 0.08), Math.floor(w * 0.2), Math.floor(h * 0.8));
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(cx - Math.floor(w * 0.06), Math.floor(h * 0.1), Math.floor(w * 0.08), Math.floor(h * 0.72));
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(cx - 2, Math.floor(h * 0.06), 4, 8);
    return c;
  };
  const iceCrystalLarge = makeIceCrystal(52, 76);
  const iceCrystalSmall = makeIceCrystal(36, 44);

  // 17. Frosted Snow Pine (52x72)
  const snowPine = makeCanvas(52, 72);
  {
    const ctx = snowPine.getContext('2d')!;
    ctx.fillStyle = 'rgba(30, 58, 138, 0.24)';
    ctx.beginPath();
    ctx.ellipse(26, 66, 19, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3e2723';
    ctx.fillRect(22, 46, 8, 20);
    const layers = [
      { y: 34, w: 42, h: 16, c: '#1e3a5f', snow: '#e0f2fe' },
      { y: 20, w: 34, h: 16, c: '#1e4e6e', snow: '#f0f9ff' },
      { y: 8, w: 22, h: 15, c: '#256385', snow: '#ffffff' },
    ];
    for (const l of layers) {
      ctx.fillStyle = l.c;
      ctx.fillRect(26 - l.w / 2, l.y, l.w, l.h);
      ctx.fillStyle = l.snow;
      ctx.fillRect(26 - l.w / 2 + 2, l.y, l.w - 4, 6);
      ctx.fillRect(26 - l.w / 2 + 6, l.y + 6, l.w - 14, 3);
    }
  }

  // 18. Glacial Ice Pillar (36x72)
  const icePillar = makeCanvas(36, 72);
  {
    const ctx = icePillar.getContext('2d')!;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.30)';
    ctx.beginPath();
    ctx.ellipse(18, 66, 14, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1e3a5f';
    ctx.fillRect(5, 56, 26, 10);
    ctx.fillRect(8, 10, 20, 48);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(10, 12, 7, 44);
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(16, 18, 4, 28);
    ctx.fillStyle = '#bae6fd';
    ctx.fillRect(6, 6, 24, 6);
  }

  // 19. Frost Lantern (24x44)
  const frostLantern = makeCanvas(24, 44);
  {
    const ctx = frostLantern.getContext('2d')!;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.25)';
    ctx.beginPath();
    ctx.ellipse(12, 40, 9, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#334155';
    ctx.fillRect(6, 34, 12, 6);
    ctx.fillRect(9, 20, 6, 15);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(4, 8, 16, 4);
    ctx.fillRect(7, 5, 10, 3);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(7, 12, 10, 8);
    ctx.fillStyle = '#f0f9ff';
    ctx.fillRect(9, 14, 6, 4);
  }

  return {
    bamboo_cluster: bamboo,
    spirit_pine: pine,
    stone_lantern: lantern,
    ancient_pillar: pillar,
    broken_sword: brokenSword,
    qi_fountain: fountain,
    rock_cluster: rock,
    mountain_gate: mountainGate,
    pavilion_alchemy: pavilionAlchemy,
    pavilion_library: pavilionLibrary,
    plaza_wall_h: plazaWallH,
    plaza_wall_v: plazaWallV,
    lotus_pond: lotusPond,
    sword_statue: swordStatue,
    spirit_ship: spiritShip,
    ice_crystal_large: iceCrystalLarge,
    ice_crystal_small: iceCrystalSmall,
    snow_pine: snowPine,
    ice_pillar: icePillar,
    frost_lantern: frostLantern,
  };
}

function createSwordSprites(): { flyingSword: HTMLCanvasElement; giantSword: HTMLCanvasElement } {
  const flying = makeCanvas(12, 24);
  {
    const ctx = flying.getContext('2d')!;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(4, 0, 4, 16);
    ctx.fillStyle = '#5eead4';
    ctx.fillRect(5, 1, 2, 14);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(5, 2, 1, 11);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(2, 15, 8, 3);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(5, 18, 2, 5);
  }

  const giant = makeCanvas(24, 52);
  {
    const ctx = giant.getContext('2d')!;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(8, 0, 8, 38);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(9, 2, 6, 34);
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(11, 4, 2, 30);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(3, 35, 18, 5);
    ctx.fillStyle = '#92400e';
    ctx.fillRect(10, 40, 4, 10);
  }

  return { flyingSword: flying, giantSword: giant };
}

let cachedBank: TopDownSpriteBank | null = null;

export function getTopDownSpriteBank(): TopDownSpriteBank {
  if (cachedBank) return cachedBank;

  const { tiles, waterAlt, cloudWaterAlt, decals } = createPixelTiles();
  const props = createWorldProps();
  const { flyingSword, giantSword } = createSwordSprites();

  const cultivators: Record<RobeTheme, CharacterSpriteSet> = {
    jade: buildCharacterSet('jade'),
    crimson: buildCharacterSet('crimson'),
    azure: buildCharacterSet('azure'),
    violet: buildCharacterSet('violet'),
    emerald: buildCharacterSet('emerald'),
    amber: buildCharacterSet('amber'),
  };

  const elderPal: Record<string, string> = {
    K: '#0b0f1a',
    G: '#facc15',
    W: '#f8fafc',
    S: '#fde1c6',
    E: '#111827',
    R: '#e0f2fe',
    D: '#7dd3fc',
    B: '#0369a1',
    P: '#334155',
  };
  const merchantPal: Record<string, string> = {
    K: '#0b0f1a',
    G: '#fde047',
    W: '#1f1629',
    S: '#fde1c6',
    E: '#111827',
    R: '#d1fae5',
    D: '#10b981',
    B: '#f59e0b',
    P: '#475569',
  };
  const boatmanPal: Record<string, string> = {
    K: '#0b0f1a',
    Y: '#eab308',
    D: '#a16207',
    S: '#fde1c6',
    E: '#111827',
    B: '#1d4ed8',
    G: '#5eead4',
    P: '#1e293b',
  };

  const npcs: Record<NpcRole, [BakedSprite, BakedSprite]> = {
    elder: [bakeGrid(ELDER_GRID_0, elderPal), bakeGrid(ELDER_GRID_1, elderPal)],
    merchant: [bakeGrid(CULTIVATOR_DOWN_IDLE_0, merchantPal), bakeGrid(CULTIVATOR_DOWN_IDLE_1, merchantPal)],
    boatman: [bakeGrid(BOATMAN_GRID_0, boatmanPal), bakeGrid(BOATMAN_GRID_1, boatmanPal)],
  };

  const enemies: Record<EnemyKind, [BakedSprite, BakedSprite]> = {
    fox_spirit: [
      bakeGrid(FOX_SPIRIT_0, { K: '#18101c', F: '#fb923c', P: '#fda4af', W: '#fff7ed' }),
      bakeGrid(FOX_SPIRIT_1, { K: '#18101c', F: '#fb923c', P: '#fda4af', W: '#fff7ed' }),
    ],
    wolf_fiend: [
      bakeGrid(WOLF_FIEND_0, { K: '#090d16', D: '#334155', R: '#ef4444', W: '#f8fafc', G: '#94a3b8' }),
      bakeGrid(WOLF_FIEND_1, { K: '#090d16', D: '#334155', R: '#ef4444', W: '#f8fafc', G: '#94a3b8' }),
    ],
    blossom_demon: [
      bakeGrid(BLOSSOM_DEMON_0, { K: '#140c1c', P: '#e879f9', W: '#fdf4ff', Y: '#facc15', G: '#16a34a' }),
      bakeGrid(BLOSSOM_DEMON_1, { K: '#140c1c', P: '#e879f9', W: '#fdf4ff', Y: '#facc15', G: '#16a34a' }),
    ],
    bamboo_mage: [
      bakeGrid(BAMBOO_MAGE_0, {
        K: '#091512',
        G: '#10b981',
        D: '#065f46',
        Y: '#fde047',
        E: '#5eead4',
        W: '#ecfdf5',
        C: '#34d399',
      }),
      bakeGrid(BAMBOO_MAGE_1, {
        K: '#091512',
        G: '#10b981',
        D: '#065f46',
        Y: '#fde047',
        E: '#5eead4',
        W: '#ecfdf5',
        C: '#34d399',
      }),
    ],
    sword_golem: [
      bakeGrid(SWORD_GOLEM_0, { K: '#0b0f19', A: '#64748b', C: '#38bdf8', G: '#facc15' }),
      bakeGrid(SWORD_GOLEM_1, { K: '#0b0f19', A: '#64748b', C: '#38bdf8', G: '#facc15' }),
    ],
    world_boss: [
      bakeGrid(WORLD_BOSS_0, { K: '#09040a', R: '#dc2626', D: '#7f1d1d', G: '#facc15', W: '#fef9c3' }, 3),
      bakeGrid(WORLD_BOSS_1, { K: '#09040a', R: '#dc2626', D: '#7f1d1d', G: '#facc15', W: '#fef9c3' }, 3),
    ],
    ice_wolf: [
      bakeGrid(WOLF_FIEND_0, { K: '#0f172a', D: '#60a5fa', R: '#38bdf8', W: '#f0f9ff', G: '#bae6fd' }),
      bakeGrid(WOLF_FIEND_1, { K: '#0f172a', D: '#60a5fa', R: '#38bdf8', W: '#f0f9ff', G: '#bae6fd' }),
    ],
    snow_sprite: [
      bakeGrid(SNOW_SPRITE_0, { K: '#0b1e36', W: '#f8fafc', C: '#7dd3fc', B: '#0284c7' }),
      bakeGrid(SNOW_SPRITE_1, { K: '#0b1e36', W: '#f8fafc', C: '#7dd3fc', B: '#0284c7' }),
    ],
    ice_golem: [
      bakeGrid(SWORD_GOLEM_0, { K: '#0c1c30', A: '#38bdf8', C: '#e0f2fe', G: '#93c5fd' }),
      bakeGrid(SWORD_GOLEM_1, { K: '#0c1c30', A: '#38bdf8', C: '#e0f2fe', G: '#93c5fd' }),
    ],
    ice_phoenix_boss: [
      bakeGrid(ICE_PHOENIX_0, { K: '#0c1a2e', B: '#0284c7', C: '#7dd3fc', W: '#f0f9ff', G: '#fde047' }, 3),
      bakeGrid(ICE_PHOENIX_1, { K: '#0c1a2e', B: '#0284c7', C: '#7dd3fc', W: '#f0f9ff', G: '#fde047' }, 3),
    ],
  };

  cachedBank = {
    tiles,
    waterAlt,
    cloudWaterAlt,
    decals,
    props,
    cultivators,
    npcs,
    enemies,
    flyingSword,
    giantSword,
  };
  return cachedBank;
}

export function pickCharacterSprite(
  set: CharacterSpriteSet,
  facing: Direction4,
  animState: RemotePlayerState['animState'],
  animClock: number
): { sprite: BakedSprite; flipX: boolean } {
  if (animState === 'meditate' || animState === 'tribulation') {
    return { sprite: set.meditate, flipX: false };
  }
  const dirGroup = facing === 'up' ? set.up : facing === 'down' ? set.down : set.side;
  const flipX = facing === 'left';
  if (animState === 'attack' || animState === 'skill') {
    return { sprite: dirGroup.attack, flipX };
  }
  if (animState === 'run' || animState === 'dash') {
    const idx = Math.floor(animClock * 8) % 2;
    return { sprite: dirGroup.run[idx], flipX };
  }
  const idx = Math.floor(animClock * 2.4) % 2;
  return { sprite: dirGroup.idle[idx], flipX };
}

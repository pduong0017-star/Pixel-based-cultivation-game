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

function createPixelTiles(): { tiles: Record<number, HTMLCanvasElement>; waterAlt: HTMLCanvasElement } {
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

  return { tiles, waterAlt };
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

  return {
    bamboo_cluster: bamboo,
    spirit_pine: pine,
    stone_lantern: lantern,
    ancient_pillar: pillar,
    broken_sword: brokenSword,
    qi_fountain: fountain,
    rock_cluster: rock,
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

  const { tiles, waterAlt } = createPixelTiles();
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

  const npcs: Record<NpcRole, [BakedSprite, BakedSprite]> = {
    elder: [bakeGrid(ELDER_GRID_0, elderPal), bakeGrid(ELDER_GRID_1, elderPal)],
    merchant: [bakeGrid(CULTIVATOR_DOWN_IDLE_0, merchantPal), bakeGrid(CULTIVATOR_DOWN_IDLE_1, merchantPal)],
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
    sword_golem: [
      bakeGrid(SWORD_GOLEM_0, { K: '#0b0f19', A: '#64748b', C: '#38bdf8', G: '#facc15' }),
      bakeGrid(SWORD_GOLEM_1, { K: '#0b0f19', A: '#64748b', C: '#38bdf8', G: '#facc15' }),
    ],
    world_boss: [
      bakeGrid(WORLD_BOSS_0, { K: '#09040a', R: '#dc2626', D: '#7f1d1d', G: '#facc15', W: '#fef9c3' }, 3),
      bakeGrid(WORLD_BOSS_1, { K: '#09040a', R: '#dc2626', D: '#7f1d1d', G: '#facc15', W: '#fef9c3' }, 3),
    ],
  };

  cachedBank = {
    tiles,
    waterAlt,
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

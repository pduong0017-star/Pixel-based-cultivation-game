import assert from 'node:assert/strict';
import test from 'node:test';
import { NetworkManager } from './networkManager';
import {
  canAttackRemotePlayer,
  canBreakthrough,
  computeHazardEvadeVector,
  createDefaultSave,
  createInitialQuests,
  findAutoAimTarget,
  getDerivedPlayerStats,
  getEnemyArchetype,
  getEnemyStats,
  getSectConfig,
  getSectSkillMeta,
  getUpgradeCost,
  isPointInTelegraph,
  isSkillUnlocked,
  mapPointerDeltaToLocal,
  normalizeVector,
  resolveNameplateOffsets,
  SECT_LIST,
  shouldApplyLandscapeRotation,
  sortByDepthY,
  vectorToDirection4,
} from './rules';
import { AmbientWildlifeManager } from './wildlife';
import {
  BOSS_ALTAR_CENTER,
  getRegionAt,
  getWorldMap,
  PLAZA_CENTER,
  resolvePropCollisions,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from './worldMap';
import {
  HUYEN_BANG_CONFIG,
  IMMORTAL_ISLANDS,
  LOWER_REALM_ZONES,
  THANH_VAN_CONFIG,
} from './zoneConfig';

test('expanded 4800x3616 Thanh Vân Châu classifies Bến Linh Chu, Thanh Vân Trấn, Rừng Trúc, and Cổ Kiếm Đàn accurately', () => {
  const map = getWorldMap('thanh_van_chau');
  assert.equal(WORLD_WIDTH, 4800);
  assert.equal(WORLD_HEIGHT, 3616);
  assert.equal(map.width, 4800);
  assert.equal(map.height, 3616);
  assert.equal(map.decals.length, map.tiles.length);
  assert.ok(map.props.length > 60);

  const dock = getRegionAt(THANH_VAN_CONFIG.dockPosition.x, THANH_VAN_CONFIG.dockPosition.y, 'thanh_van_chau');
  assert.equal(dock.id, 'ben_linh_chu');
  assert.equal(dock.isSafeZone, true);

  const town = getRegionAt(PLAZA_CENTER.x, PLAZA_CENTER.y, 'thanh_van_chau');
  assert.equal(town.id, 'thanh_van_tran');
  assert.equal(town.isSafeZone, true);

  const bamboo = getRegionAt(3560, 2100, 'thanh_van_chau');
  assert.equal(bamboo.id, 'rung_truc');
  assert.equal(bamboo.isSafeZone, false);

  const altar = getRegionAt(BOSS_ALTAR_CENTER.x, BOSS_ALTAR_CENTER.y, 'thanh_van_chau');
  assert.equal(altar.id, 'co_kiem_dan');
  assert.equal(altar.isSafeZone, false);
});

test('Zone 2 Huyền Băng Cốc and World Map config expose 7 Lower Realm zones, Immortal Islands, and valid snow map regions', () => {
  assert.equal(LOWER_REALM_ZONES.length, 7);
  assert.equal(LOWER_REALM_ZONES.filter((z) => z.unlocked).length, 2);
  assert.equal(LOWER_REALM_ZONES[0].id, 'thanh_van_chau');
  assert.equal(LOWER_REALM_ZONES[1].id, 'huyen_bang_coc');
  assert.equal(LOWER_REALM_ZONES[6].id, 'dang_tien_dai');
  assert.ok(IMMORTAL_ISLANDS.length >= 5);

  const iceMap = getWorldMap('huyen_bang_coc');
  assert.equal(iceMap.width, 3840);
  assert.equal(iceMap.height, 2880);
  assert.ok(iceMap.props.some((p) => p.kind === 'spirit_ship'));
  assert.ok(iceMap.props.some((p) => p.kind === 'ice_crystal_large'));

  const dock = getRegionAt(HUYEN_BANG_CONFIG.dockPosition.x, HUYEN_BANG_CONFIG.dockPosition.y, 'huyen_bang_coc');
  assert.equal(dock.id, 'tuyet_cang');
  assert.equal(dock.isSafeZone, true);

  const snowfield = getRegionAt(2680, 1620, 'huyen_bang_coc');
  assert.equal(snowfield.id, 'bang_lam');
  assert.equal(snowfield.isSafeZone, false);

  const iceAltar = getRegionAt(HUYEN_BANG_CONFIG.bossAltarCenter.x, HUYEN_BANG_CONFIG.bossAltarCenter.y, 'huyen_bang_coc');
  assert.equal(iceAltar.id, 'han_bang_dan');
  assert.equal(iceAltar.isSafeZone, false);
});

test('architectural colliders let players walk through Cổng Sơn Môn archway while blocking pavilion foundations', () => {
  const map = getWorldMap('thanh_van_chau');
  const gate = map.props.find((p) => p.kind === 'mountain_gate');
  assert.ok(gate, 'expected mountain_gate prop');
  const thruCenter = resolvePropCollisions(gate.x, gate.y, 14, map.props);
  assert.equal(Math.round(thruCenter.x), Math.round(gate.x));
  assert.equal(Math.round(thruCenter.y), Math.round(gate.y));

  const pavilion = map.props.find((p) => p.kind === 'pavilion_alchemy');
  assert.ok(pavilion, 'expected pavilion_alchemy prop');
  const insidePavilion = resolvePropCollisions(pavilion.x, pavilion.y - 16, 14, map.props);
  const pushedOut =
    Math.abs(insidePavilion.x - pavilion.x) > 5 || Math.abs(insidePavilion.y - (pavilion.y - 16)) > 5;
  assert.equal(pushedOut, true, 'pavilion foundation box should push characters out');
});

test('8-direction movement normalization, direction mapping, auto-aim, and Y-sorting work cleanly', () => {
  const diag = normalizeVector(1, 1);
  assert.ok(Math.abs(Math.hypot(diag.x, diag.y) - 1) < 1e-6);
  assert.equal(vectorToDirection4(-0.9, 0.2, 'down'), 'left');
  assert.equal(vectorToDirection4(0.1, -0.8, 'down'), 'up');

  const nearest = findAutoAimTarget(
    100,
    100,
    [
      { id: 'far', x: 350, y: 100, alive: true },
      { id: 'dead', x: 110, y: 100, alive: false },
      { id: 'close', x: 160, y: 120, alive: true },
    ],
    300
  );
  assert.equal(nearest?.id, 'close');

  const sorted = sortByDepthY([
    { id: 'front', sortY: 220 },
    { id: 'back', sortY: 110 },
    { id: 'mid', sortY: 170 },
  ]);
  assert.deepEqual(
    sorted.map((s) => s.id),
    ['back', 'mid', 'front']
  );
});

test('cultivation breakthroughs, skill unlocks, upgrades, quests, and PvP safe-zone rules hold', () => {
  assert.equal(canBreakthrough(0, 79), false);
  assert.equal(canBreakthrough(0, 80), true);
  assert.equal(canBreakthrough(4, 9999), false);

  assert.equal(isSkillUnlocked('swords', 0), true);
  assert.equal(isSkillUnlocked('sword_rain', 0), false);
  assert.equal(isSkillUnlocked('sword_rain', 1), true);
  assert.equal(isSkillUnlocked('taiji_domain', 1), false);
  assert.equal(isSkillUnlocked('taiji_domain', 2), true);

  const lv0 = getDerivedPlayerStats(0, { flying_sword: 0, qi_meridian: 0, jade_body: 0 });
  const lv2 = getDerivedPlayerStats(2, { flying_sword: 2, qi_meridian: 1, jade_body: 2 });
  assert.ok(lv2.maxHp > lv0.maxHp);
  assert.ok(lv2.attackMult > lv0.attackMult);
  assert.equal(lv2.orbitingSwords, 3);
  assert.ok(getUpgradeCost('flying_sword', 2) > getUpgradeCost('flying_sword', 1));

  assert.equal(canAttackRemotePlayer('peace', false, false), false);
  assert.equal(canAttackRemotePlayer('pk', true, false), false);
  assert.equal(canAttackRemotePlayer('pk', false, true), false);
  assert.equal(canAttackRemotePlayer('pk', false, false), true);

  const quests = createInitialQuests(['q_meditate']);
  assert.equal(quests.find((q) => q.id === 'q_meditate')?.claimed, true);
});

test('NetworkManager simulates 7 multi-sect online players, reacts to World Boss, syncs World Chat, and switches zones cleanly', () => {
  const net = new NetworkManager();
  net.connect('local_player', 'Thanh Phong');
  const bots = net.getRemotePlayers();
  assert.equal(bots.length, 7);
  const sects = new Set(bots.map((b) => b.sectId));
  assert.equal(sects.has('sword'), true);
  assert.equal(sects.has('thunder'), true);
  assert.equal(sects.has('blade'), true);

  const beforeChats = net.getChatMessages().length;
  net.sendChat('Thanh Phong', 'Luyện Khí', 'Đi săn Boss thôi!');
  assert.equal(net.getChatMessages().length, beforeChats + 1);

  const hunterBefore = net.getRemotePlayers()[0];
  const startY = hunterBefore.y;
  for (let i = 0; i < 40; i++) {
    net.update(0.05, {
      bossAlive: true,
      bossPosition: BOSS_ALTAR_CENTER,
      activeMonsters: [],
    });
  }
  const hunterAfter = net.getRemotePlayers()[0];
  assert.ok(hunterAfter.y < startY, 'boss hunter bot should move north toward Cổ Kiếm Đàn');

  net.switchZone('huyen_bang_coc');
  const botsInIce = net.getRemotePlayers();
  assert.equal(botsInIce.length, 7);
  assert.ok(
    botsInIce.every((b) => b.x > 0 && b.x < HUYEN_BANG_CONFIG.width && b.y > 0 && b.y < HUYEN_BANG_CONFIG.height),
    'all bots should reposition inside Huyền Băng Cốc bounds'
  );
  net.disconnect();
});

test('landscape rotation gating and 90-degree rotated joystick pointer mapping are exact', () => {
  assert.equal(shouldApplyLandscapeRotation(390, 844, true), true);
  assert.equal(shouldApplyLandscapeRotation(390, 844, false), false);
  assert.equal(shouldApplyLandscapeRotation(844, 390, true), false);
  assert.equal(shouldApplyLandscapeRotation(1280, 720, true), false);

  assert.deepEqual(mapPointerDeltaToLocal(20, -10, false), { x: 20, y: -10 });
  assert.deepEqual(mapPointerDeltaToLocal(0, 30, true), { x: 30, y: 0 });
  assert.deepEqual(mapPointerDeltaToLocal(0, -30, true), { x: -30, y: 0 });
  assert.deepEqual(mapPointerDeltaToLocal(30, 0, true), { x: 0, y: -30 });
  assert.deepEqual(mapPointerDeltaToLocal(-30, 0, true), { x: 0, y: 30 });
});

test('modular CharacterRenderer rig solves all 6 animation states, AppearanceConfig presets, and trailing hair/ribbon physics', async () => {
  const {
    computeRigPose,
    createSecondaryMotionState,
    getAppearanceForCultivator,
    updateSecondaryMotion,
  } = await import('./characterRenderer');

  const jadeLv0 = getAppearanceForCultivator('jade', 0);
  const crimsonLv3 = getAppearanceForCultivator('crimson', 3);
  assert.notEqual(jadeLv0.robePrimary, crimsonLv3.robePrimary);
  assert.notEqual(jadeLv0.hairStyle, crimsonLv3.hairStyle);
  assert.ok(crimsonLv3.orbitingSwords > jadeLv0.orbitingSwords);

  // 1. Idle breathing
  const idleA = computeRigPose({
    animState: 'idle',
    facing: 'down',
    vx: 0,
    vy: 0,
    time: 0.5,
    stridePhase: 0,
    comboStep: 0,
    actionProgress: 0,
    aimAngle: 0,
  });
  assert.ok(Math.abs(idleA.bodyY) > 0.1);

  // 2. Run lean & stride
  const runPose = computeRigPose({
    animState: 'run',
    facing: 'right',
    vx: 200,
    vy: 0,
    time: 1,
    stridePhase: 1.2,
    comboStep: 0,
    actionProgress: 0,
    aimAngle: 0,
  });
  assert.ok(runPose.leanRad > 0.05);
  assert.notEqual(runPose.leftFootX, runPose.rightFootX);

  // 3. Dash stretch
  const dashPose = computeRigPose({
    animState: 'dash',
    facing: 'right',
    vx: 500,
    vy: 0,
    time: 1,
    stridePhase: 0,
    comboStep: 0,
    actionProgress: 0,
    aimAngle: 0,
  });
  assert.ok(dashPose.scaleX > 1.1 && dashPose.scaleY < 0.92);

  // 4. 3-hit Attack combo: distinct swing angles + stronger 3rd-hit lunge
  const hit1 = computeRigPose({
    animState: 'attack',
    facing: 'right',
    vx: 0,
    vy: 0,
    time: 1,
    stridePhase: 0,
    comboStep: 0,
    actionProgress: 0.2,
    aimAngle: 0,
  });
  const hit2 = computeRigPose({
    animState: 'attack',
    facing: 'right',
    vx: 0,
    vy: 0,
    time: 1,
    stridePhase: 0,
    comboStep: 1,
    actionProgress: 0.2,
    aimAngle: 0,
  });
  const hit3 = computeRigPose({
    animState: 'attack',
    facing: 'right',
    vx: 0,
    vy: 0,
    time: 1,
    stridePhase: 0,
    comboStep: 2,
    actionProgress: 0.5,
    aimAngle: 0,
  });
  assert.notEqual(hit1.swordAngle, hit2.swordAngle);
  assert.ok(hit3.lungeX > hit1.lungeX && hit3.swordsAiming === true);

  // 5. Cast skill seal
  const castPose = computeRigPose({
    animState: 'skill',
    facing: 'right',
    vx: 0,
    vy: 0,
    time: 1,
    stridePhase: 0,
    comboStep: 0,
    actionProgress: 0.5,
    aimAngle: 0.4,
  });
  assert.equal(castPose.castingSeal, true);
  assert.equal(castPose.swordsAiming, true);

  // 6. Meditate levitation & folded Daoist lap hands
  const medPose = computeRigPose({
    animState: 'meditate',
    facing: 'down',
    vx: 0,
    vy: 0,
    time: 1,
    stridePhase: 0,
    comboStep: 0,
    actionProgress: 0,
    aimAngle: 0,
  });
  assert.equal(medPose.isMeditating, true);
  assert.ok(medPose.bodyY < -5 && medPose.shadowScale < 0.85);
  assert.ok(Math.abs(medPose.leftHandX) <= 5 && Math.abs(medPose.rightHandX) <= 5);
  assert.ok(medPose.leftHandY < -6 && medPose.rightHandY < -6);

  // Dual arms & hands swing in run and track sword in attack
  assert.notEqual(runPose.leftHandX, runPose.rightHandX);
  assert.ok(Number.isFinite(hit1.leftHandX) && Number.isFinite(hit1.rightHandX));
  assert.ok(Number.isFinite(castPose.sealX) && Number.isFinite(castPose.sealY));

  // Secondary motion physics: moving right trails hair & ribbon to the left (-X)
  const motion = createSecondaryMotionState(100, 100);
  updateSecondaryMotion(motion, 100, 100, 0, 0, 'idle', 0, 0, 0.016);
  let cx = 100;
  for (let i = 0; i < 20; i++) {
    cx += 4;
    updateSecondaryMotion(motion, cx, 100, 240, 0, 'run', 0, i * 0.016, 0.016);
  }
  assert.ok(motion.hairNodes[2].x < -1, 'hair tail should trail behind rightward movement');
  assert.ok(motion.ribbonNodes[2].x < -1, 'silk ribbon should trail behind rightward movement');
  assert.ok(motion.stridePhase > 1, 'stridePhase should advance while running');
});

test('melee vs ranged enemy archetypes, preferred ranges, and Zone 1/2 rosters are distinct', () => {
  assert.equal(getEnemyArchetype('wolf_fiend'), 'melee');
  assert.equal(getEnemyArchetype('ice_wolf'), 'melee');
  assert.equal(getEnemyArchetype('bamboo_mage'), 'ranged');
  assert.equal(getEnemyArchetype('snow_sprite'), 'ranged');
  assert.equal(getEnemyArchetype('blossom_demon'), 'ranged');
  assert.equal(getEnemyArchetype('world_boss'), 'boss');
  assert.equal(getEnemyArchetype('ice_phoenix_boss'), 'boss');

  const wolf = getEnemyStats('wolf_fiend');
  const mage = getEnemyStats('bamboo_mage');
  const sprite = getEnemyStats('snow_sprite');
  assert.ok(mage.preferredRange > wolf.preferredRange * 2);
  assert.ok(sprite.windupDuration >= 0.5 && wolf.windupDuration >= 0.3);

  assert.ok(THANH_VAN_CONFIG.monsterSpawns.some((s) => s.kind === 'wolf_fiend'));
  assert.ok(THANH_VAN_CONFIG.monsterSpawns.some((s) => s.kind === 'bamboo_mage'));
  assert.ok(HUYEN_BANG_CONFIG.monsterSpawns.some((s) => s.kind === 'ice_wolf'));
  assert.ok(HUYEN_BANG_CONFIG.monsterSpawns.some((s) => s.kind === 'snow_sprite'));
});

test('Boss red-telegraph hit geometry (circle, nova, line, cone) and bot auto-dash evasion work', () => {
  const circleHazard = {
    id: 1,
    bossId: 'boss_thanh_van',
    bossKind: 'world_boss' as const,
    skillKind: 'multi_circle' as const,
    shape: 'circle' as const,
    x: 500,
    y: 500,
    radius: 60,
    angle: 0,
    length: 0,
    width: 0,
    timer: 0.85,
    maxTimer: 1.05,
    damage: 30,
  };
  assert.equal(isPointInTelegraph(520, 510, circleHazard), true);
  assert.equal(isPointInTelegraph(620, 500, circleHazard), false);

  const lineHazard = {
    ...circleHazard,
    id: 2,
    skillKind: 'breath_sweep' as const,
    shape: 'line' as const,
    angle: 0,
    length: 260,
    width: 72,
  };
  assert.equal(isPointInTelegraph(640, 510, lineHazard), true);
  assert.equal(isPointInTelegraph(640, 580, lineHazard), false);

  const coneHazard = {
    ...circleHazard,
    id: 3,
    skillKind: 'breath_sweep' as const,
    shape: 'cone' as const,
    angle: 0,
    length: 240,
    width: 0.45,
  };
  assert.equal(isPointInTelegraph(620, 515, coneHazard), true);
  assert.equal(isPointInTelegraph(400, 500, coneHazard), false);

  const evade = computeHazardEvadeVector(510, 500, [circleHazard]);
  assert.ok(evade !== null);
  assert.ok(evade.x > 0.5, 'evade vector should point away from circle center');

  // Verify online cultivator bot automatically triggers Thuấn Bộ ('dash') out of a Boss red zone!
  const net = new NetworkManager();
  net.connect('local_player', 'Thanh Phong');
  const bot = net.getRemotePlayers()[0];
  const dangerOnBot = { ...circleHazard, x: bot.x, y: bot.y, radius: 75 };

  let dashed = false;
  const startX = bot.x;
  const startY = bot.y;
  for (let i = 0; i < 12; i++) {
    net.update(0.04, {
      bossAlive: true,
      bossPosition: BOSS_ALTAR_CENTER,
      activeMonsters: [],
      bossTelegraphs: [dangerOnBot],
    });
    if (net.getRemotePlayers()[0].animState === 'dash') {
      dashed = true;
    }
  }
  const movedDist = Math.hypot(
    net.getRemotePlayers()[0].x - startX,
    net.getRemotePlayers()[0].y - startY
  );
  assert.equal(dashed, true, 'bot should trigger dash (Thuấn Bộ) to dodge Boss red zone');
  assert.ok(movedDist > 60, 'bot should dash rapidly away from the red hazard');
  net.disconnect();
});

test('3 cultivation sects (Kiếm Tu, Lôi Tu, Đao Tu) define distinct stats, skills, saves, and renderer appearances', async () => {
  const { getAppearanceForSect } = await import('./characterRenderer');

  assert.equal(SECT_LIST.length, 3);
  const sword = getSectConfig('sword');
  const thunder = getSectConfig('thunder');
  const blade = getSectConfig('blade');
  assert.equal(sword.shortName, 'Kiếm Tu');
  assert.equal(thunder.shortName, 'Lôi Tu');
  assert.equal(blade.shortName, 'Đao Tu');

  assert.notEqual(getSectSkillMeta('sword', 'taiji_domain').name, getSectSkillMeta('thunder', 'taiji_domain').name);
  assert.notEqual(getSectSkillMeta('thunder', 'swords').name, getSectSkillMeta('blade', 'swords').name);

  const emptyUp = { flying_sword: 0, qi_meridian: 0, jade_body: 0 };
  const stSword = getDerivedPlayerStats(1, emptyUp, 'sword');
  const stThunder = getDerivedPlayerStats(1, emptyUp, 'thunder');
  const stBlade = getDerivedPlayerStats(1, emptyUp, 'blade');
  assert.ok(stBlade.maxHp > stSword.maxHp, 'Đao Tu should have higher max HP');
  assert.ok(stBlade.attackMult > stSword.attackMult, 'Đao Tu should have higher base attack multiplier');
  assert.ok(stThunder.maxMp > stSword.maxMp, 'Lôi Tu should have higher max MP');

  assert.equal(createDefaultSave('thunder').sectId, 'thunder');
  assert.equal(createDefaultSave('blade').sectId, 'blade');

  const appSword = getAppearanceForSect('sword', 1);
  const appThunder = getAppearanceForSect('thunder', 1);
  const appBlade = getAppearanceForSect('blade', 1);
  assert.equal(appSword.weaponKind, 'jade_sword');
  assert.equal(appThunder.weaponKind, 'thunder_focus');
  assert.equal(appBlade.weaponKind, 'flame_greatsword');
});

test('living Xianxia world architecture, flora, Sect Master NPC, and ambient wildlife populate Zones 1 & 2', () => {
  const z1 = getWorldMap('thanh_van_chau');
  for (const kind of ['grand_hall', 'cottage_a', 'cottage_b', 'lakeside_pavilion', 'peach_tree', 'spirit_herb', 'wildflower_bush'] as const) {
    assert.ok(z1.props.some((p) => p.kind === kind), `Zone 1 should contain ${kind}`);
  }
  assert.ok(
    THANH_VAN_CONFIG.npcs.some((n) => n.role === 'sect_master'),
    'Thanh Vân Trấn should include Chưởng Môn Truyền Công NPC'
  );

  const z2 = getWorldMap('huyen_bang_coc');
  for (const kind of ['ice_palace', 'snow_tent', 'frozen_gate', 'snow_lotus'] as const) {
    assert.ok(z2.props.some((p) => p.kind === kind), `Zone 2 should contain ${kind}`);
  }
  const fGate = z2.props.find((p) => p.kind === 'frozen_gate')!;
  const thruGate = resolvePropCollisions(fGate.x, fGate.y, 14, z2.props);
  assert.equal(Math.round(thruGate.x), Math.round(fGate.x), 'frozen_gate center archway should be walkable');

  const wildlife = new AmbientWildlifeManager('thanh_van_chau');
  const z1Kinds = new Set(wildlife.critters.map((c) => c.kind));
  assert.equal(z1Kinds.has('crane'), true);
  assert.equal(z1Kinds.has('deer'), true);
  assert.equal(z1Kinds.has('koi'), true);
  assert.equal(z1Kinds.has('butterfly'), true);

  // Spirit deer gently flees when player steps near
  const deer = wildlife.critters.find((c) => c.kind === 'deer')!;
  const deerStartX = deer.x;
  const deerStartY = deer.y;
  for (let i = 0; i < 15; i++) {
    wildlife.update(0.05, deerStartX - 30, deerStartY, i * 0.05);
  }
  assert.ok(Math.hypot(deer.x - deerStartX, deer.y - deerStartY) > 10, 'spirit deer should gently flee when player approaches');

  wildlife.loadZone('huyen_bang_coc');
  const z2Kinds = new Set(wildlife.critters.map((c) => c.kind));
  assert.equal(z2Kinds.has('snow_fox'), true);
  assert.equal(z2Kinds.has('snow_owl'), true);
});

test('resolveNameplateOffsets separates overlapping nameplates without moving isolated labels', () => {
  const res = resolveNameplateOffsets([
    { id: 'player', x: 500, y: 404, width: 90, height: 15 },
    { id: 'botA', x: 510, y: 400, width: 90, height: 15 },
    { id: 'npcFar', x: 900, y: 400, width: 80, height: 15 },
  ]);
  const py = res.get('player')!;
  const by = res.get('botA')!;
  const ny = res.get('npcFar')!;
  assert.equal(py, 404, 'foreground lower-screen nameplate stays anchored');
  assert.ok(Math.abs(py - by) >= 15, 'overlapping nameplate should shift cleanly upward');
  assert.equal(ny, 400, 'non-overlapping distant nameplate should not move');
});



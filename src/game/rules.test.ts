import assert from 'node:assert/strict';
import test from 'node:test';
import { NetworkManager } from './networkManager';
import {
  canAttackRemotePlayer,
  canBreakthrough,
  createInitialQuests,
  findAutoAimTarget,
  getDerivedPlayerStats,
  getUpgradeCost,
  isSkillUnlocked,
  mapPointerDeltaToLocal,
  normalizeVector,
  shouldApplyLandscapeRotation,
  sortByDepthY,
  vectorToDirection4,
} from './rules';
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

test('NetworkManager simulates 6 online players, reacts to World Boss, syncs World Chat, and switches zones cleanly', () => {
  const net = new NetworkManager();
  net.connect('local_player', 'Thanh Phong');
  assert.equal(net.getRemotePlayers().length, 6);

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
  assert.equal(botsInIce.length, 6);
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

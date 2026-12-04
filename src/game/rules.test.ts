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
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from './worldMap';

test('seamless 3200x2400 world map classifies Thanh Vân Trấn, Rừng Trúc, and Cổ Kiếm Đàn accurately', () => {
  const map = getWorldMap();
  assert.equal(WORLD_WIDTH, 3200);
  assert.equal(WORLD_HEIGHT, 2400);
  assert.ok(map.props.length > 20);

  const town = getRegionAt(PLAZA_CENTER.x, PLAZA_CENTER.y);
  assert.equal(town.id, 'thanh_van_tran');
  assert.equal(town.isSafeZone, true);

  const bamboo = getRegionAt(2500, 1400);
  assert.equal(bamboo.id, 'rung_truc');
  assert.equal(bamboo.isSafeZone, false);

  const altar = getRegionAt(BOSS_ALTAR_CENTER.x, BOSS_ALTAR_CENTER.y);
  assert.equal(altar.id, 'co_kiem_dan');
  assert.equal(altar.isSafeZone, false);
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

test('NetworkManager simulates 6 online players, reacts to World Boss, and syncs World Chat', () => {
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
  net.disconnect();
});

test('landscape rotation gating and 90-degree rotated joystick pointer mapping are exact', () => {
  assert.equal(shouldApplyLandscapeRotation(390, 844, true), true);
  assert.equal(shouldApplyLandscapeRotation(390, 844, false), false);
  assert.equal(shouldApplyLandscapeRotation(844, 390, true), false);
  assert.equal(shouldApplyLandscapeRotation(1280, 720, true), false);

  // Unrotated identity
  assert.deepEqual(mapPointerDeltaToLocal(20, -10, false), { x: 20, y: -10 });

  // Rotated +90deg clockwise:
  // Moving finger down on portrait phone (+dy) moves East (+x) in rotated game space
  assert.deepEqual(mapPointerDeltaToLocal(0, 30, true), { x: 30, y: 0 });
  // Moving finger up (-dy) moves West (-x)
  assert.deepEqual(mapPointerDeltaToLocal(0, -30, true), { x: -30, y: 0 });
  // Moving finger right (+dx) moves North (-y)
  assert.deepEqual(mapPointerDeltaToLocal(30, 0, true), { x: 0, y: -30 });
  // Moving finger left (-dx) moves South (+y)
  assert.deepEqual(mapPointerDeltaToLocal(-30, 0, true), { x: 0, y: 30 });
});

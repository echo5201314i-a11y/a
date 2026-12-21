import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyNpcKnockdown,
  checkPlayerNpcHit,
  computePlayerRank,
  createNpcPack,
  stepNpcPack,
} from './npc';

test('NPC pack spawns staggered ahead with mixed fast/slow speeds and quick launch reactions', () => {
  const pack = createNpcPack();
  assert.equal(pack.length, 7);

  let minSpeed = Infinity;
  let maxSpeed = -Infinity;
  for (const npc of pack) {
    assert.ok(npc.distanceM > 0, 'NPC spawns ahead of start line');
    assert.ok(npc.launchReactionS <= 0.2, 'NPC reacts fast off the start');
    minSpeed = Math.min(minSpeed, npc.baseSpeed);
    maxSpeed = Math.max(maxSpeed, npc.baseSpeed);
  }
  assert.ok(maxSpeed - minSpeed >= 8, 'pack has noticeably fast and slow racers');
});

test('NPC racers burst rapidly ahead off the start line', () => {
  const pack = createNpcPack();
  const ace = pack[pack.length - 1];
  const startD = ace.distanceM;

  for (let i = 0; i < 30; i++) {
    stepNpcPack(pack, 0.05, (i + 1) * 0.05);
  }
  assert.ok(ace.currentSpeed > ace.baseSpeed, 'ace racer exceeds base speed during opening surge');
  assert.ok(ace.distanceM - startD > 35, 'ace covers substantial distance in first 1.5s');
});

test('direct contact knocks down NPC and bypassing laterally avoids collision', () => {
  const pack = createNpcPack();
  const target = pack[0];
  target.distanceM = 40;
  target.lateral = 1.0;

  // Steering around cleanly does not hit
  assert.equal(checkPlayerNpcHit(40, 3.0, 0, target), false);
  assert.equal(target.state, 'racing');

  // Direct contact triggers hit & knockdown
  assert.equal(checkPlayerNpcHit(40, 1.3, 0, target), true);
  applyNpcKnockdown(target, 1.3);
  assert.equal(target.state, 'knocked');
  assert.ok(target.knockVelX < 0, 'NPC knocked away from player side');

  // Already knocked NPC cannot be double-hit while down
  assert.equal(checkPlayerNpcHit(40, 1.3, 0, target), false);

  // Advances into recovering then back to racing after enough time
  for (let i = 0; i < 75; i++) {
    stepNpcPack([target], 0.05, 5 + i * 0.05);
  }
  assert.equal(target.state, 'racing');
});

test('race rank updates cleanly from 8th to 1st as player overtakes rivals', () => {
  const pack = createNpcPack();
  assert.equal(computePlayerRank(0, pack), 8);

  const midDist = pack[3].distanceM + 0.1;
  assert.equal(computePlayerRank(midDist, pack), 4);

  assert.equal(computePlayerRank(999, pack), 1);
});

test('NPC pack includes diverse sled dog breeds including husky, white, black, yellow, and corgi', () => {
  const pack = createNpcPack();
  const breeds = new Set(pack.map((n) => n.dogBreed));
  assert.ok(breeds.has('husky'));
  assert.ok(breeds.has('white_dog'));
  assert.ok(breeds.has('black_dog'));
  assert.ok(breeds.has('yellow_dog'));
  assert.ok(breeds.has('corgi'));

  const target = pack[0];
  target.distanceM = 50;
  target.lateral = 0;
  assert.equal(checkPlayerNpcHit(51.9, 0.2, 0, target, 'husky_sled'), true);
  assert.equal(checkPlayerNpcHit(50, 1.5, 0, target, 'husky_sled'), false);
});


import test from 'node:test';
import assert from 'node:assert/strict';
import {
  advanceCheckpoint,
  applyCoinPickup,
  applyFeedHusky,
  applyObstacleSlowdown,
  checkTimedOutcome,
  computeHuskyMood,
  computeTargetSpeed,
  createInitialSimState,
  doesHitObstacle,
  shouldEndRunOnObstacleHit,
  updateRecordsAfterRun,
} from './rules';
import { centerlineX, generateTrackChunk, terrainHeightAtOffset, trackBaseY } from './trackMath';
import { GAME_CONSTANTS } from './types';

test('track spawn area is straight, gently sloping, and obstacle-free in center lane', () => {
  assert.equal(centerlineX(0), 0);
  assert.equal(centerlineX(10), 0);
  assert.ok(trackBaseY(100) < trackBaseY(0), 'track descends downhill');
  assert.ok(terrainHeightAtOffset(14, 50) > terrainHeightAtOffset(0, 50), 'outer bank rises above track');

  const firstChunk = generateTrackChunk(0, 'timed', 42);
  assert.ok(firstChunk.coins.length >= 4, 'opening chunk has visible coins');
  for (const obs of firstChunk.obstacles) {
    assert.ok(Math.abs(obs.lateral) >= 3.0, 'center spawn lane stays clear on chunk 0');
  }
});

test('collision applies pure slowdown, breaks combo, grants invuln, and never ends timed mode', () => {
  const sim = createInitialSimState();
  sim.speed = 40;
  sim.combo = 7;
  sim.padBoostTimer = 1.5;

  const hitApplied = applyObstacleSlowdown(sim);
  assert.equal(hitApplied, true);
  assert.equal(sim.speed, GAME_CONSTANTS.COLLISION_SLOWDOWN_SPEED);
  assert.equal(sim.combo, 0);
  assert.equal(sim.padBoostTimer, 0);
  assert.ok(sim.invulnTimer > 0);
  assert.equal(sim.collisionCount, 1);

  // Invulnerability blocks repeat trigger immediately after
  assert.equal(applyObstacleSlowdown(sim), false);
  assert.equal(sim.collisionCount, 1);

  // Game remains playing in timed mode as long as time > 0
  assert.equal(shouldEndRunOnObstacleHit('timed'), false);
  assert.equal(checkTimedOutcome(sim, 'timed'), 'playing');
});

test('endless mode ends run on obstacle hit and refreshes best distance even at 1m', () => {
  assert.equal(shouldEndRunOnObstacleHit('endless'), true);

  const rec = updateRecordsAfterRun(
    { bestTimedSeconds: null, bestEndlessCoins: 0, bestEndlessDistance: 0 },
    'endless',
    'gameover',
    1.2,
    0,
    1.0,
  );
  assert.equal(rec.isNewRecord, true);
  assert.equal(rec.records.bestEndlessDistance, 1);
  assert.equal(rec.records.bestEndlessCoins, 0);

  // Shorter subsequent run does not overwrite existing 1m record
  const rec2 = updateRecordsAfterRun(rec.records, 'endless', 'gameover', 0.4, 0, 0.2);
  assert.equal(rec2.isNewRecord, false);
  assert.equal(rec2.records.bestEndlessDistance, 1);
});

test('jumping clears jumpable low obstacles but not tall rocks or snowmen', () => {
  assert.equal(doesHitObstacle(0, 0.0, 0, 1.5, 0.8, true), true);
  assert.equal(doesHitObstacle(0, 1.1, 0, 1.5, 0.8, true), false);
  assert.equal(doesHitObstacle(0, 1.5, 0, 1.2, 1.9, false), true);
  assert.equal(doesHitObstacle(3.5, 0.0, 0, 1.2, 1.9, false), false);
});

test('husky feed exchanges coins for stamina, boost burst, and happy/eating mood', () => {
  const sim = createInitialSimState();
  sim.huskyStamina = 18;
  assert.equal(computeHuskyMood(sim), 'tired');
  assert.ok(computeTargetSpeed(sim, 'husky_sled') < computeTargetSpeed(sim, 'snowboard'));

  // Insufficient coins fails cleanly
  sim.coins = 4;
  assert.equal(applyFeedHusky(sim, 'husky_sled'), false);
  assert.equal(sim.coins, 4);

  // Non-husky vehicle cannot trigger feed
  sim.coins = 10;
  assert.equal(applyFeedHusky(sim, 'skis'), false);

  // Valid feed deducts cost, restores stamina, triggers eating & boost
  assert.equal(applyFeedHusky(sim, 'husky_sled'), true);
  assert.equal(sim.coins, 5);
  assert.equal(sim.huskyStamina, 73);
  assert.equal(sim.feedCount, 1);
  assert.equal(computeHuskyMood(sim), 'eating');
  assert.ok(computeTargetSpeed(sim, 'husky_sled') >= GAME_CONSTANTS.HUSKY_FEED_BOOST_SPEED);
});

test('timed checkpoints extend clock and victory/gameover/records evaluate cleanly', () => {
  const sim = createInitialSimState();
  const initialTime = sim.timeLeftS;

  sim.distanceM = GAME_CONSTANTS.TIMED_CHECKPOINT_INTERVAL + 1;
  assert.equal(advanceCheckpoint(sim, 'timed'), true);
  assert.equal(sim.checkpointsCleared, 1);
  assert.equal(sim.timeLeftS, initialTime + GAME_CONSTANTS.TIMED_CHECKPOINT_BONUS_SECONDS);
  // Same checkpoint cannot fire twice
  assert.equal(advanceCheckpoint(sim, 'timed'), false);

  sim.distanceM = GAME_CONSTANTS.TIMED_TRACK_LENGTH;
  assert.equal(checkTimedOutcome(sim, 'timed'), 'victory');

  sim.distanceM = 400;
  sim.timeLeftS = 0;
  assert.equal(checkTimedOutcome(sim, 'timed'), 'gameover');

  applyCoinPickup(sim);
  applyCoinPickup(sim);
  assert.equal(sim.combo, 2);
  assert.equal(sim.maxCombo, 2);

  const rec1 = updateRecordsAfterRun(
    { bestTimedSeconds: 62.5, bestEndlessCoins: 10, bestEndlessDistance: 500 },
    'timed',
    'victory',
    54.2,
    20,
    1800,
  );
  assert.equal(rec1.isNewRecord, true);
  assert.equal(rec1.records.bestTimedSeconds, 54.2);

  const rec2 = updateRecordsAfterRun(rec1.records, 'endless', 'endless_finish', 40, 28, 1240);
  assert.equal(rec2.isNewRecord, true);
  assert.equal(rec2.records.bestEndlessCoins, 28);
  assert.equal(rec2.records.bestEndlessDistance, 1240);
});

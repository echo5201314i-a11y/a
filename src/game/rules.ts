import {
  GAME_CONSTANTS,
  type GameMode,
  type GameRecords,
  type HuskyMood,
  type VehicleType,
} from './types';

export interface SimState {
  distanceM: number;
  lateral: number;
  heightAboveGround: number;
  vy: number;
  speed: number;
  steerSmoothed: number;
  isGrounded: boolean;
  coyoteTimer: number;
  jumpBufferTimer: number;
  boostEnergy: number;
  isBoosting: boolean;
  padBoostTimer: number;
  feedBoostTimer: number;
  eatingAnimTimer: number;
  invulnTimer: number;
  hitstopTimer: number;
  coins: number;
  combo: number;
  maxCombo: number;
  comboTimer: number;
  timeLeftS: number;
  elapsedS: number;
  checkpointsCleared: number;
  huskyStamina: number;
  feedCount: number;
  collisionCount: number;
}

export function createInitialSimState(): SimState {
  return {
    distanceM: 0,
    lateral: 0,
    heightAboveGround: 0,
    vy: 0,
    speed: GAME_CONSTANTS.BASE_CRUISE_SPEED * 0.55,
    steerSmoothed: 0,
    isGrounded: true,
    coyoteTimer: GAME_CONSTANTS.COYOTE_TIME_S,
    jumpBufferTimer: 0,
    boostEnergy: 100,
    isBoosting: false,
    padBoostTimer: 0,
    feedBoostTimer: 0,
    eatingAnimTimer: 0,
    invulnTimer: 0,
    hitstopTimer: 0,
    coins: 0,
    combo: 0,
    maxCombo: 0,
    comboTimer: 0,
    timeLeftS: GAME_CONSTANTS.TIMED_INITIAL_SECONDS,
    elapsedS: 0,
    checkpointsCleared: 0,
    huskyStamina: 100,
    feedCount: 0,
    collisionCount: 0,
  };
}

export function computeTargetSpeed(sim: SimState, vehicle: VehicleType): number {
  let target: number = GAME_CONSTANTS.BASE_CRUISE_SPEED;

  if (sim.padBoostTimer > 0) {
    target = Math.max(target, GAME_CONSTANTS.PAD_BOOST_SPEED);
  } else if (sim.feedBoostTimer > 0) {
    target = Math.max(target, GAME_CONSTANTS.HUSKY_FEED_BOOST_SPEED);
  } else if (sim.isBoosting) {
    target = Math.max(target, GAME_CONSTANTS.MAX_MANUAL_BOOST_SPEED);
  }

  // Husky sled slows down noticeably when exhausted (still playable, prompts kibble feed)
  if (
    vehicle === 'husky_sled' &&
    sim.huskyStamina <= GAME_CONSTANTS.HUSKY_TIRED_THRESHOLD &&
    sim.padBoostTimer <= 0 &&
    sim.feedBoostTimer <= 0
  ) {
    const tireFactor =
      sim.huskyStamina <= 1
        ? GAME_CONSTANTS.HUSKY_TIRED_SPEED_MULT
        : 0.72 + (sim.huskyStamina / GAME_CONSTANTS.HUSKY_TIRED_THRESHOLD) * 0.24;
    target *= tireFactor;
  }

  return target;
}

export function computeHuskyMood(sim: SimState): HuskyMood {
  if (sim.eatingAnimTimer > 0) return 'eating';
  if (sim.huskyStamina <= GAME_CONSTANTS.HUSKY_TIRED_THRESHOLD) return 'tired';
  if (sim.padBoostTimer > 0 || sim.feedBoostTimer > 0 || sim.huskyStamina >= 72) return 'happy';
  return 'running';
}

export function canFeedHusky(sim: SimState, vehicle: VehicleType): boolean {
  if (vehicle !== 'husky_sled') return false;
  return sim.coins >= GAME_CONSTANTS.HUSKY_FEED_COST_COINS;
}

/**
 * Feeds the Husky using collected coins. Mutates `sim` and returns true on success.
 */
export function applyFeedHusky(sim: SimState, vehicle: VehicleType): boolean {
  if (!canFeedHusky(sim, vehicle)) return false;
  sim.coins -= GAME_CONSTANTS.HUSKY_FEED_COST_COINS;
  sim.huskyStamina = Math.min(100, sim.huskyStamina + GAME_CONSTANTS.HUSKY_FEED_RESTORE);
  sim.feedBoostTimer = GAME_CONSTANTS.HUSKY_FEED_BOOST_S;
  sim.eatingAnimTimer = 1.4;
  sim.feedCount += 1;
  sim.speed = Math.max(sim.speed, GAME_CONSTANTS.BASE_CRUISE_SPEED + 6);
  return true;
}

/**
 * Checks whether a player clears an obstacle cleanly by jumping over it.
 */
export function doesHitObstacle(
  playerLateral: number,
  playerHeight: number,
  obstacleLateral: number,
  obstacleRadius: number,
  obstacleHeight: number,
  jumpable: boolean,
): boolean {
  const playerRadius = 0.62;
  const dx = Math.abs(playerLateral - obstacleLateral);
  if (dx >= playerRadius + obstacleRadius * 0.72) {
    return false;
  }
  if (jumpable && playerHeight >= obstacleHeight * 0.85) {
    return false;
  }
  return true;
}

/**
 * Applies the confirmed pure-slowdown collision penalty (never instant game over).
 */
export function applyObstacleSlowdown(sim: SimState): boolean {
  if (sim.invulnTimer > 0) return false;
  sim.speed = Math.min(sim.speed, GAME_CONSTANTS.COLLISION_SLOWDOWN_SPEED);
  sim.padBoostTimer = 0;
  sim.feedBoostTimer = 0;
  sim.combo = 0;
  sim.comboTimer = 0;
  sim.invulnTimer = GAME_CONSTANTS.COLLISION_INVULN_S;
  sim.hitstopTimer = GAME_CONSTANTS.HITSTOP_S;
  sim.collisionCount += 1;
  return true;
}

export function applyCoinPickup(sim: SimState): number {
  sim.coins += 1;
  sim.combo += 1;
  sim.comboTimer = 3.2;
  if (sim.combo > sim.maxCombo) sim.maxCombo = sim.combo;
  return sim.combo;
}

export function shouldEndRunOnObstacleHit(mode: GameMode): boolean {
  return mode === 'endless';
}

export function checkTimedOutcome(
  sim: SimState,
  mode: GameMode,
): 'playing' | 'victory' | 'gameover' {
  if (mode !== 'timed') return 'playing';
  if (sim.distanceM >= GAME_CONSTANTS.TIMED_TRACK_LENGTH) return 'victory';
  if (sim.timeLeftS <= 0) return 'gameover';
  return 'playing';
}

export function advanceCheckpoint(sim: SimState, mode: GameMode): boolean {
  if (mode !== 'timed') return false;
  const nextCheckpointIndex = sim.checkpointsCleared + 1;
  const totalCheckpoints =
    Math.floor(GAME_CONSTANTS.TIMED_TRACK_LENGTH / GAME_CONSTANTS.TIMED_CHECKPOINT_INTERVAL) - 1;
  if (nextCheckpointIndex > totalCheckpoints) return false;
  const checkpointDist = nextCheckpointIndex * GAME_CONSTANTS.TIMED_CHECKPOINT_INTERVAL;
  if (sim.distanceM >= checkpointDist) {
    sim.checkpointsCleared = nextCheckpointIndex;
    sim.timeLeftS += GAME_CONSTANTS.TIMED_CHECKPOINT_BONUS_SECONDS;
    return true;
  }
  return false;
}

export function updateRecordsAfterRun(
  prev: GameRecords,
  mode: GameMode,
  outcome: 'victory' | 'gameover' | 'endless_finish',
  elapsedS: number,
  coins: number,
  distanceM: number,
): { records: GameRecords; isNewRecord: boolean } {
  const next: GameRecords = { ...prev };
  let isNewRecord = false;

  if (mode === 'timed' && outcome === 'victory') {
    if (next.bestTimedSeconds === null || elapsedS < next.bestTimedSeconds) {
      next.bestTimedSeconds = Number(elapsedS.toFixed(2));
      isNewRecord = true;
    }
  } else if (mode === 'endless') {
    const roundedDist = Math.round(distanceM);
    if (coins > next.bestEndlessCoins) {
      next.bestEndlessCoins = coins;
      isNewRecord = true;
    }
    if (roundedDist > next.bestEndlessDistance) {
      next.bestEndlessDistance = roundedDist;
      isNewRecord = true;
    }
  }

  return { records: next, isNewRecord };
}

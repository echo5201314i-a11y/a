import { GAME_CONSTANTS, type VehicleType } from './types';

export type NpcState = 'racing' | 'knocked' | 'recovering';
export type DogBreed =
  | 'corgi'
  | 'white_dog'
  | 'yellow_dog'
  | 'husky'
  | 'black_dog'
  | 'shiba'
  | 'brown_husky';

export interface NpcRacer {
  id: number;
  name: string;
  jacketColor: number;
  accentColor: number;
  helmetColor: number;
  dogBreed: DogBreed;
  distanceM: number;
  lateral: number;
  baseSpeed: number;
  currentSpeed: number;
  launchReactionS: number;
  launchBurstDurationS: number;
  launchBurstBonus: number;
  weaveAmp: number;
  weaveFreq: number;
  weavePhase: number;
  targetLateral: number;
  steerSmoothed: number;
  state: NpcState;
  stateTimer: number;
  knockDir: -1 | 1;
  knockVelX: number;
  knockHeight: number;
  knockVy: number;
  tumbleAngle: number;
  tumbleSpin: number;
  finished: boolean;
}

const NPC_PRESETS: Array<{
  name: string;
  jacketColor: number;
  accentColor: number;
  helmetColor: number;
  dogBreed: DogBreed;
  startD: number;
  startLat: number;
  baseSpeed: number;
  launchReactionS: number;
  launchBurstBonus: number;
  weaveAmp: number;
  weaveFreq: number;
}> = [
  // Slower cruisers right ahead so players taste satisfying early overtakes
  {
    name: '雪团',
    jacketColor: 0x0ea5e9,
    accentColor: 0xf8fafc,
    helmetColor: 0x0369a1,
    dogBreed: 'corgi',
    startD: 7.5,
    startLat: -2.4,
    baseSpeed: 23.2,
    launchReactionS: 0.14,
    launchBurstBonus: 11.5,
    weaveAmp: 2.2,
    weaveFreq: 0.55,
  },
  {
    name: '冰糕',
    jacketColor: 0xec4899,
    accentColor: 0xfce7f3,
    helmetColor: 0x9d174d,
    dogBreed: 'white_dog',
    startD: 9.2,
    startLat: 2.6,
    baseSpeed: 24.8,
    launchReactionS: 0.11,
    launchBurstBonus: 12.0,
    weaveAmp: 2.6,
    weaveFreq: 0.62,
  },
  // Mid-pack competitive racers
  {
    name: '松风',
    jacketColor: 0x10b981,
    accentColor: 0xd1fae5,
    helmetColor: 0x047857,
    dogBreed: 'yellow_dog',
    startD: 11.0,
    startLat: -0.4,
    baseSpeed: 27.6,
    launchReactionS: 0.08,
    launchBurstBonus: 13.5,
    weaveAmp: 3.1,
    weaveFreq: 0.48,
  },
  {
    name: '霜羽',
    jacketColor: 0xf59e0b,
    accentColor: 0x1e293b,
    helmetColor: 0xb45309,
    dogBreed: 'husky',
    startD: 12.4,
    startLat: -4.6,
    baseSpeed: 29.2,
    launchReactionS: 0.07,
    launchBurstBonus: 14.0,
    weaveAmp: 2.4,
    weaveFreq: 0.72,
  },
  {
    name: '极影',
    jacketColor: 0x8b5cf6,
    accentColor: 0xf8fafc,
    helmetColor: 0x5b21b6,
    dogBreed: 'black_dog',
    startD: 13.8,
    startLat: 4.5,
    baseSpeed: 30.8,
    launchReactionS: 0.06,
    launchBurstBonus: 14.8,
    weaveAmp: 2.9,
    weaveFreq: 0.58,
  },
  // Fast ace rivals that sprint hard off the start line and challenge the player
  {
    name: '雷刃',
    jacketColor: 0xef4444,
    accentColor: 0xfef08a,
    helmetColor: 0x1e293b,
    dogBreed: 'shiba',
    startD: 15.6,
    startLat: -2.1,
    baseSpeed: 33.0,
    launchReactionS: 0.04,
    launchBurstBonus: 16.2,
    weaveAmp: 3.4,
    weaveFreq: 0.66,
  },
  {
    name: '白鹰',
    jacketColor: 0x14b8a6,
    accentColor: 0xf97316,
    helmetColor: 0x0f172a,
    dogBreed: 'brown_husky',
    startD: 17.2,
    startLat: 2.0,
    baseSpeed: 34.8,
    launchReactionS: 0.03,
    launchBurstBonus: 17.0,
    weaveAmp: 3.2,
    weaveFreq: 0.52,
  },
];

export function createNpcPack(): NpcRacer[] {
  return NPC_PRESETS.map((p, i) => ({
    id: i + 1,
    name: p.name,
    jacketColor: p.jacketColor,
    accentColor: p.accentColor,
    helmetColor: p.helmetColor,
    dogBreed: p.dogBreed,
    distanceM: p.startD,
    lateral: p.startLat,
    baseSpeed: p.baseSpeed,
    currentSpeed: 10,
    launchReactionS: p.launchReactionS,
    launchBurstDurationS: 2.1 + (i % 3) * 0.35,
    launchBurstBonus: p.launchBurstBonus,
    weaveAmp: p.weaveAmp,
    weaveFreq: p.weaveFreq,
    weavePhase: i * 1.17,
    targetLateral: p.startLat,
    steerSmoothed: 0,
    state: 'racing',
    stateTimer: 0,
    knockDir: i % 2 === 0 ? -1 : 1,
    knockVelX: 0,
    knockHeight: 0,
    knockVy: 0,
    tumbleAngle: 0,
    tumbleSpin: 0,
    finished: false,
  }));
}

/**
 * Steps all NPC racers forward by `dt` seconds.
 * Off the start line, NPCs react fast and surge ahead briefly to spark pursuit!
 */
export function stepNpcPack(npcs: NpcRacer[], dt: number, elapsedS: number): void {
  const maxLat = GAME_CONSTANTS.PLAYER_MAX_LATERAL - 0.5;

  for (const npc of npcs) {
    if (npc.state === 'knocked') {
      npc.stateTimer += dt;
      // Slide & slow down dramatically while tumbling in snow
      npc.currentSpeed = Math.max(2.5, npc.currentSpeed - 18 * dt);
      npc.distanceM += npc.currentSpeed * dt;
      npc.lateral = Math.max(-maxLat, Math.min(maxLat, npc.lateral + npc.knockVelX * dt));
      npc.knockVelX *= Math.max(0, 1 - 3.6 * dt);

      // Little airborne hop on heavy bump
      npc.knockVy -= 24 * dt;
      npc.knockHeight += npc.knockVy * dt;
      if (npc.knockHeight < 0) {
        npc.knockHeight = 0;
        npc.knockVy = Math.abs(npc.knockVy) > 2.5 ? -npc.knockVy * 0.25 : 0;
      }

      npc.tumbleAngle = Math.min(Math.PI * 0.52, npc.tumbleAngle + npc.tumbleSpin * dt);
      if (npc.stateTimer >= 2.3) {
        npc.state = 'recovering';
        npc.stateTimer = 0;
      }
      continue;
    }

    if (npc.state === 'recovering') {
      npc.stateTimer += dt;
      const t = Math.min(1, npc.stateTimer / 0.85);
      npc.tumbleAngle = (1 - t) * Math.PI * 0.52;
      npc.knockHeight = 0;
      const targetSpd = npc.baseSpeed * 0.78;
      npc.currentSpeed += (targetSpd - npc.currentSpeed) * Math.min(1, dt * 3.5);
      npc.distanceM += npc.currentSpeed * dt;
      if (t >= 1) {
        npc.state = 'racing';
        npc.stateTimer = 0;
        npc.tumbleAngle = 0;
      }
      continue;
    }

    // Normal racing state with snappy start reaction & opening burst
    let targetSpeed = npc.baseSpeed;
    if (elapsedS < npc.launchReactionS) {
      targetSpeed = 6;
    } else if (elapsedS < npc.launchReactionS + npc.launchBurstDurationS) {
      const burstProgress =
        (elapsedS - npc.launchReactionS) / npc.launchBurstDurationS;
      // Peaks immediately off the line, fades smoothly into cruise speed
      const burstCurve = Math.sin(Math.min(1, burstProgress) * Math.PI * 0.85);
      targetSpeed = npc.baseSpeed + npc.launchBurstBonus * Math.max(0.25, 1 - burstProgress * 0.75) * Math.max(0.6, burstCurve);
    }

    const accel = elapsedS < 2.2 ? 9.5 : 3.2;
    npc.currentSpeed += (targetSpeed - npc.currentSpeed) * Math.min(1, dt * accel);
    npc.distanceM += npc.currentSpeed * dt;

    if (npc.distanceM >= GAME_CONSTANTS.TIMED_TRACK_LENGTH) {
      npc.finished = true;
    }

    // Smooth alpine slalom carving line
    const desiredLat = Math.max(
      -maxLat,
      Math.min(
        maxLat,
        npc.targetLateral + Math.sin(elapsedS * npc.weaveFreq + npc.weavePhase) * npc.weaveAmp,
      ),
    );
    const dx = desiredLat - npc.lateral;
    const desiredSteer = Math.max(-1, Math.min(1, dx * 0.6));
    npc.steerSmoothed += (desiredSteer - npc.steerSmoothed) * Math.min(1, dt * 6.0);
    npc.lateral = Math.max(-maxLat, Math.min(maxLat, npc.lateral + dx * Math.min(1, dt * 2.1)));
  }
}

/**
 * Checks whether the player collides with a standing NPC racer.
 * Bypassing laterally outside hit half-width cleanly avoids collision!
 */
export function checkPlayerNpcHit(
  playerDistanceM: number,
  playerLateral: number,
  playerHeightAboveGround: number,
  npc: NpcRacer,
  vehicleType: VehicleType = 'skis',
): boolean {
  if (npc.state !== 'racing') return false;
  const hitHalfLength = vehicleType === 'husky_sled' ? 2.15 : 1.55;
  const hitHalfWidth = vehicleType === 'husky_sled' ? 1.32 : 1.22;
  const dd = Math.abs(playerDistanceM - npc.distanceM);
  if (dd > hitHalfLength) return false;
  const dx = Math.abs(playerLateral - npc.lateral);
  if (dx >= hitHalfWidth) return false;
  // Jumping cleanly over a crouched racer clears them
  if (playerHeightAboveGround >= 1.65) return false;
  return true;
}

/**
 * Knocks down an NPC skier sideways with a comic tumble!
 */
export function applyNpcKnockdown(npc: NpcRacer, playerLateral: number): void {
  npc.state = 'knocked';
  npc.stateTimer = 0;
  npc.knockDir = npc.lateral >= playerLateral ? 1 : -1;
  npc.knockVelX = npc.knockDir * 7.8;
  npc.knockVy = 4.8;
  npc.knockHeight = 0.05;
  npc.tumbleSpin = 5.4;
  npc.tumbleAngle = 0.1;
  npc.currentSpeed = Math.min(npc.currentSpeed, 14);
}

/**
 * Computes 1-based race standing for the player against all NPCs.
 */
export function computePlayerRank(playerDistanceM: number, npcs: NpcRacer[]): number {
  let ahead = 0;
  for (const npc of npcs) {
    if (npc.distanceM > playerDistanceM) ahead++;
  }
  return ahead + 1;
}

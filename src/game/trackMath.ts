import { GAME_CONSTANTS, type GameMode, type ObstacleKind } from './types';

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Deterministic pseudo-random generator for reproducible chunk layouts.
 */
export function seededRandom(seed: number): () => number {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Winding centerline X position as a function of forward distance `d >= 0` (worldZ = -d).
 * Straight and welcoming near the spawn (0..45m), sweeping into alpine S-curves after.
 */
export function centerlineX(d: number): number {
  const rampIn = smoothstep(25, 110, Math.max(0, d));
  const wave1 = Math.sin(d * 0.0115) * 16.0;
  const wave2 = Math.sin(d * 0.024 + 1.1) * 7.5;
  const wave3 = Math.cos(d * 0.0052 + 0.4) * 12.0 * smoothstep(60, 220, Math.max(0, d));
  return rampIn * (wave1 + wave2 + wave3);
}

/**
 * First derivative dX/dD of the centerline for heading alignment.
 */
export function centerlineSlope(d: number): number {
  const eps = 0.5;
  return (centerlineX(d + eps) - centerlineX(d - eps)) / (2 * eps);
}

/**
 * Downhill track elevation Y as a function of forward distance `d >= 0`.
 */
export function trackBaseY(d: number): number {
  const baseDrop = -d * 0.145;
  const rampIn = smoothstep(10, 70, Math.max(0, d));
  const rollers = (Math.sin(d * 0.022) * 2.1 + Math.cos(d * 0.051) * 0.7) * rampIn;
  return baseDrop + rollers;
}

/**
 * First derivative dY/dD of the downhill grade.
 */
export function trackGradeSlope(d: number): number {
  const eps = 0.5;
  return (trackBaseY(d + eps) - trackBaseY(d - eps)) / (2 * eps);
}

/**
 * Full world height at `(lateralOffset, d)` including banked side snow berms
 * and outer alpine ridges so the terrain never looks like a floating ribbon.
 */
export function terrainHeightAtOffset(lateral: number, d: number): number {
  const base = trackBaseY(d);
  const absLat = Math.abs(lateral);
  const halfW = GAME_CONSTANTS.TRACK_HALF_WIDTH;

  if (absLat <= halfW) {
    // Subtle carved dish concavity toward edges for natural ski run feel
    const t = absLat / halfW;
    return base + t * t * 0.24;
  }

  const outside = absLat - halfW;
  const bank = Math.min(outside * 0.28, 7.5) + Math.pow(Math.max(0, outside - 3.5), 1.18) * 0.08;
  const ridgeNoise =
    Math.sin(d * 0.055 + Math.sign(lateral) * 1.4) * Math.min(outside * 0.1, 2.2) +
    Math.cos(d * 0.025 + outside * 0.15) * Math.min(outside * 0.14, 3.0);
  return base + 0.22 + bank + ridgeNoise;
}

export function worldHeightAt(worldX: number, worldZ: number): number {
  const d = -worldZ;
  const cx = centerlineX(d);
  return terrainHeightAtOffset(worldX - cx, d);
}

export interface TrackObstacleDef {
  id: number;
  kind: ObstacleKind;
  d: number;
  lateral: number;
  radius: number;
  height: number; // max jump clearance height
  jumpable: boolean;
  scale: number;
  rotationY: number;
}

export interface TrackCoinDef {
  id: number;
  d: number;
  lateral: number;
  heightAboveGround: number;
}

export interface TrackPadDef {
  id: number;
  kind: 'boost_pad' | 'ramp';
  d: number;
  lateral: number;
  halfWidth: number;
  halfLength: number;
}

export interface TrackChunkData {
  chunkIndex: number;
  startD: number;
  endD: number;
  obstacles: TrackObstacleDef[];
  coins: TrackCoinDef[];
  pads: TrackPadDef[];
}

export const CHUNK_LENGTH = 75;

/**
 * Generates deterministic gameplay elements (obstacles, coin lines, boost pads, jump ramps)
 * for one 75m slice of the ski track.
 */
export function generateTrackChunk(
  chunkIndex: number,
  mode: GameMode,
  runSeed: number,
): TrackChunkData {
  const startD = chunkIndex * CHUNK_LENGTH;
  const endD = startD + CHUNK_LENGTH;
  const rng = seededRandom(runSeed * 7919 + chunkIndex * 104729 + 13);

  const obstacles: TrackObstacleDef[] = [];
  const coins: TrackCoinDef[] = [];
  const pads: TrackPadDef[] = [];

  const isTimedFinishChunk =
    mode === 'timed' && startD >= GAME_CONSTANTS.TIMED_TRACK_LENGTH;

  if (isTimedFinishChunk) {
    // Victory celebration coin ribbon past finish
    for (let i = 0; i < 6; i++) {
      coins.push({
        id: chunkIndex * 1000 + i,
        d: startD + 8 + i * 5,
        lateral: 0,
        heightAboveGround: 1.0,
      });
    }
    return { chunkIndex, startD, endD, obstacles, coins, pads };
  }

  // Keep the opening 28m clear so the player spawns facing an inviting vista with coins immediately visible.
  const difficulty = Math.min(1, chunkIndex / 22);
  const idBase = chunkIndex * 1000;

  // 1) Coin trail curving down the slope (rewarding carving & jumping!)
  const coinStart = chunkIndex === 0 ? 18 : 8 + rng() * 12;
  const coinLateralStart = chunkIndex === 0 ? 0 : (rng() - 0.5) * 8.5;
  const coinLateralDrift = chunkIndex === 0 ? 0 : (rng() - 0.5) * 5.0;
  const coinCount = chunkIndex === 0 ? 6 : 5 + Math.floor(rng() * 4);

  // Place a jump ramp with an aerial coin arc in select chunks
  const hasRamp = chunkIndex >= 1 && rng() < 0.55;
  let rampD = -1;
  let rampLat = 0;
  if (hasRamp) {
    rampD = startD + 24 + rng() * 22;
    rampLat = (rng() - 0.5) * 6.5;
    // Keep clear of checkpoint arches in timed mode
    const distToCheckpoint =
      mode === 'timed'
        ? Math.min(
            rampD % GAME_CONSTANTS.TIMED_CHECKPOINT_INTERVAL,
            GAME_CONSTANTS.TIMED_CHECKPOINT_INTERVAL - (rampD % GAME_CONSTANTS.TIMED_CHECKPOINT_INTERVAL),
          )
        : 999;
    if (distToCheckpoint > 16) {
      pads.push({
        id: idBase + 800,
        kind: 'ramp',
        d: rampD,
        lateral: rampLat,
        halfWidth: 2.1,
        halfLength: 2.8,
      });
      // Aerial coin arc over ramp
      for (let i = 0; i < 5; i++) {
        const t = i / 4;
        const arcH = 1.2 + Math.sin(t * Math.PI) * 3.8;
        coins.push({
          id: idBase + 500 + i,
          d: rampD + 5 + i * 4.2,
          lateral: rampLat,
          heightAboveGround: arcH,
        });
      }
    }
  }

  // Place a boost pad every ~chunk for exhilarating FOV punches
  const hasBoostPad = chunkIndex === 0 || rng() < 0.68;
  if (hasBoostPad) {
    const padD = chunkIndex === 0 ? 52 : startD + 16 + rng() * 42;
    const padLat = chunkIndex === 0 ? 0 : (rng() - 0.5) * 9.0;
    const tooCloseToRamp = hasRamp && Math.abs(padD - rampD) < 12;
    if (!tooCloseToRamp) {
      pads.push({
        id: idBase + 900,
        kind: 'boost_pad',
        d: padD,
        lateral: padLat,
        halfWidth: 1.75,
        halfLength: 4.0,
      });
    }
  }

  // Ground coin ribbon
  for (let i = 0; i < coinCount; i++) {
    const d = startD + coinStart + i * 5.2;
    if (d > endD - 4) break;
    if (mode === 'timed' && d > GAME_CONSTANTS.TIMED_TRACK_LENGTH - 5) break;
    const lat = Math.max(
      -GAME_CONSTANTS.PLAYER_MAX_LATERAL + 1.0,
      Math.min(GAME_CONSTANTS.PLAYER_MAX_LATERAL - 1.0, coinLateralStart + (i / coinCount) * coinLateralDrift),
    );
    coins.push({
      id: idBase + 100 + i,
      d,
      lateral: lat,
      heightAboveGround: 0.95,
    });
  }

  // 2) Obstacles (rocks, fallen logs, alpine barriers, snowmen, slalom trees)
  const obstacleBudget = chunkIndex === 0 ? 2 : Math.min(7, 3 + Math.floor(difficulty * 3 + rng() * 2));
  let attempts = 0;
  let placed = 0;

  while (placed < obstacleBudget && attempts < 28) {
    attempts++;
    const localD = chunkIndex === 0 ? 36 + rng() * 32 : 8 + rng() * (CHUNK_LENGTH - 14);
    const d = startD + localD;
    if (mode === 'timed' && d > GAME_CONSTANTS.TIMED_TRACK_LENGTH - 22) continue;

    // Keep checkpoint arches clear
    if (mode === 'timed') {
      const modCp = d % GAME_CONSTANTS.TIMED_CHECKPOINT_INTERVAL;
      if (modCp < 14 || modCp > GAME_CONSTANTS.TIMED_CHECKPOINT_INTERVAL - 14) continue;
    }

    // Keep ramp takeoff & landing lane clean
    if (hasRamp && d > rampD - 6 && d < rampD + 16) continue;

    // Leave central lane unobstructed on very first chunk so idle player survives opening seconds
    let lateral = (rng() - 0.5) * (GAME_CONSTANTS.PLAYER_MAX_LATERAL * 1.85);
    if (chunkIndex === 0 && Math.abs(lateral) < 3.2) {
      lateral = lateral < 0 ? -4.5 : 4.5;
    }

    // Ensure minimum spacing from boost pads and existing obstacles
    let blocked = false;
    for (const pad of pads) {
      if (Math.abs(d - pad.d) < pad.halfLength + 6 && Math.abs(lateral - pad.lateral) < pad.halfWidth + 2.2) {
        blocked = true;
        break;
      }
    }
    if (blocked) continue;
    for (const obs of obstacles) {
      const dz = obs.d - d;
      const dx = obs.lateral - lateral;
      if (dz * dz + dx * dx < 7.5 * 7.5) {
        blocked = true;
        break;
      }
    }
    if (blocked) continue;

    const roll = rng();
    let kind: ObstacleKind;
    let radius: number;
    let height: number;
    let jumpable: boolean;
    let scale = 0.88 + rng() * 0.28;

    if (roll < 0.28) {
      kind = 'rock';
      radius = 1.25 * scale;
      height = 1.9 * scale;
      jumpable = false;
    } else if (roll < 0.50) {
      kind = 'log';
      radius = 1.65 * scale;
      height = 0.72 * scale;
      jumpable = true;
    } else if (roll < 0.70) {
      kind = 'barrier';
      radius = 1.55 * scale;
      height = 0.92 * scale;
      jumpable = true;
    } else if (roll < 0.86) {
      kind = 'snowman';
      radius = 0.95 * scale;
      height = 2.35 * scale;
      jumpable = false;
    } else {
      kind = 'tree';
      radius = 0.95 * scale;
      height = 4.6 * scale;
      jumpable = false;
      // Keep tall trees slightly more toward flanks for clean sightlines
      if (Math.abs(lateral) < 2.2) {
        lateral = lateral < 0 ? -3.4 - rng() * 3.0 : 3.4 + rng() * 3.0;
      }
    }

    obstacles.push({
      id: idBase + placed,
      kind,
      d,
      lateral,
      radius,
      height,
      jumpable,
      scale,
      rotationY: kind === 'log' || kind === 'barrier' ? (rng() - 0.5) * 0.28 : rng() * Math.PI * 2,
    });
    placed++;
  }

  return { chunkIndex, startD, endD, obstacles, coins, pads };
}

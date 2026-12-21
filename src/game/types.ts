export type SceneTheme = 'sunny' | 'aurora';
export type GameMode = 'timed' | 'endless';
export type VehicleType = 'husky_sled' | 'snowboard' | 'skis';
export type GamePhase = 'title' | 'playing' | 'paused' | 'victory' | 'gameover';
export type HuskyMood = 'happy' | 'running' | 'tired' | 'eating';

export type ObstacleKind = 'rock' | 'log' | 'barrier' | 'snowman' | 'tree';

export interface GameRecords {
  bestTimedSeconds: number | null;
  bestEndlessCoins: number;
  bestEndlessDistance: number;
}

export interface StoredPreferences {
  sceneTheme: SceneTheme;
  gameMode: GameMode;
  vehicleType: VehicleType;
  muted: boolean;
  records: GameRecords;
}

export interface HudSnapshot {
  phase: GamePhase;
  speedKmh: number;
  distanceM: number;
  trackLengthM: number;
  timeLeftS: number;
  elapsedS: number;
  checkpointsCleared: number;
  totalCheckpoints: number;
  coins: number;
  combo: number;
  maxCombo: number;
  boostEnergy: number; // 0..100
  padBoostActive: boolean;
  huskyStamina: number; // 0..100
  huskyStaminaGhost: number; // delayed drain ghost bar 0..100
  huskyMood: HuskyMood;
  feedCount: number;
  collisionCount: number;
  playerRank: number;
  totalRacers: number;
  knockdowns: number;
  newRecord: boolean;
  hitFlash: boolean;
  noticeText: string;
  noticeKind: 'info' | 'checkpoint' | 'feed' | 'boost' | 'hit';
  lastEventSeq: number;
}

export interface GameConfig {
  sceneTheme: SceneTheme;
  gameMode: GameMode;
  vehicleType: VehicleType;
  muted: boolean;
}

export const GAME_CONSTANTS = {
  TRACK_HALF_WIDTH: 9.2,
  PLAYER_MAX_LATERAL: 7.9,
  TIMED_TRACK_LENGTH: 1800,
  TIMED_CHECKPOINT_INTERVAL: 300,
  TIMED_INITIAL_SECONDS: 38,
  TIMED_CHECKPOINT_BONUS_SECONDS: 13,
  BASE_CRUISE_SPEED: 29, // m/s (~104 km/h scaled feel)
  MAX_MANUAL_BOOST_SPEED: 42,
  PAD_BOOST_SPEED: 50,
  HUSKY_FEED_BOOST_SPEED: 44,
  MIN_SPEED: 9,
  COLLISION_SLOWDOWN_SPEED: 10.5,
  COLLISION_INVULN_S: 0.95,
  HITSTOP_S: 0.045,
  GRAVITY: 26,
  JUMP_VELOCITY: 10.8,
  RAMP_LAUNCH_VELOCITY: 14.8,
  COYOTE_TIME_S: 0.12,
  JUMP_BUFFER_S: 0.13,
  BOOST_DRAIN_PER_S: 38,
  BOOST_REGEN_PER_S: 20,
  PAD_BOOST_DURATION_S: 2.2,
  HUSKY_FEED_COST_COINS: 5,
  HUSKY_FEED_RESTORE: 55,
  HUSKY_FEED_BOOST_S: 1.8,
  HUSKY_STAMINA_DRAIN_BASE: 3.1,
  HUSKY_STAMINA_DRAIN_BOOST: 6.4,
  HUSKY_TIRED_THRESHOLD: 26,
  HUSKY_TIRED_SPEED_MULT: 0.68,
  COIN_MAGNET_RADIUS: 1.85,
  SPEED_TO_KMH: 2.8,
  STORAGE_KEY: 'alpine_rush_3d_prefs_v1',
} as const;

export const DEFAULT_RECORDS: GameRecords = {
  bestTimedSeconds: null,
  bestEndlessCoins: 0,
  bestEndlessDistance: 0,
};

export const DEFAULT_PREFS: StoredPreferences = {
  sceneTheme: 'sunny',
  gameMode: 'timed',
  vehicleType: 'husky_sled',
  muted: false,
  records: { ...DEFAULT_RECORDS },
};

export function loadStoredPrefs(): StoredPreferences {
  try {
    const raw = window.localStorage.getItem(GAME_CONSTANTS.STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PREFS, records: { ...DEFAULT_RECORDS } };
    const parsed = JSON.parse(raw) as Partial<StoredPreferences>;
    const sceneTheme: SceneTheme = parsed.sceneTheme === 'aurora' ? 'aurora' : 'sunny';
    const gameMode: GameMode = parsed.gameMode === 'endless' ? 'endless' : 'timed';
    const vehicleType: VehicleType =
      parsed.vehicleType === 'snowboard' || parsed.vehicleType === 'skis'
        ? parsed.vehicleType
        : 'husky_sled';
    const muted = Boolean(parsed.muted);
    const r = parsed.records;
    const records: GameRecords = {
      bestTimedSeconds:
        r && typeof r.bestTimedSeconds === 'number' && Number.isFinite(r.bestTimedSeconds) && r.bestTimedSeconds > 0
          ? r.bestTimedSeconds
          : null,
      bestEndlessCoins:
        r && typeof r.bestEndlessCoins === 'number' && Number.isFinite(r.bestEndlessCoins)
          ? Math.max(0, Math.round(r.bestEndlessCoins))
          : 0,
      bestEndlessDistance:
        r && typeof r.bestEndlessDistance === 'number' && Number.isFinite(r.bestEndlessDistance)
          ? Math.max(0, Math.round(r.bestEndlessDistance))
          : 0,
    };
    return { sceneTheme, gameMode, vehicleType, muted, records };
  } catch {
    return { ...DEFAULT_PREFS, records: { ...DEFAULT_RECORDS } };
  }
}

export function saveStoredPrefs(prefs: StoredPreferences): void {
  try {
    window.localStorage.setItem(GAME_CONSTANTS.STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // ignore storage quota errors
  }
}

export const INITIAL_HUD: HudSnapshot = {
  phase: 'title',
  speedKmh: 0,
  distanceM: 0,
  trackLengthM: GAME_CONSTANTS.TIMED_TRACK_LENGTH,
  timeLeftS: GAME_CONSTANTS.TIMED_INITIAL_SECONDS,
  elapsedS: 0,
  checkpointsCleared: 0,
  totalCheckpoints: Math.floor(GAME_CONSTANTS.TIMED_TRACK_LENGTH / GAME_CONSTANTS.TIMED_CHECKPOINT_INTERVAL) - 1,
  coins: 0,
  combo: 0,
  maxCombo: 0,
  boostEnergy: 100,
  padBoostActive: false,
  huskyStamina: 100,
  huskyStaminaGhost: 100,
  huskyMood: 'happy',
  feedCount: 0,
  collisionCount: 0,
  playerRank: 8,
  totalRacers: 8,
  knockdowns: 0,
  newRecord: false,
  hitFlash: false,
  noticeText: '',
  noticeKind: 'info',
  lastEventSeq: 0,
};

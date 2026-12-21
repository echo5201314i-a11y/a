import { Flag, Pause, Volume2, VolumeX } from 'lucide-react';
import { BoostIcon, BoneIcon, CoinIcon, JumpIcon } from './GameIcons';
import { VirtualJoystick } from './VirtualJoystick';
import {
  GAME_CONSTANTS,
  type GameMode,
  type HudSnapshot,
  type SceneTheme,
  type VehicleType,
} from '../game/types';

interface PlayingHudProps {
  hud: HudSnapshot;
  sceneTheme: SceneTheme;
  gameMode: GameMode;
  vehicleType: VehicleType;
  muted: boolean;
  onSteerChange: (val: number) => void;
  onBoostChange: (active: boolean) => void;
  onJump: () => void;
  onFeed: () => void;
  onToggleMute: () => void;
  onPause: () => void;
  onFinishEndless: () => void;
}

const MOOD_LABEL: Record<HudSnapshot['huskyMood'], string> = {
  happy: '活力满满',
  running: '疾驰中',
  tired: '饿了求喂',
  eating: '开心吃粮',
};

export function PlayingHud({
  hud,
  sceneTheme,
  gameMode,
  vehicleType,
  muted,
  onSteerChange,
  onBoostChange,
  onJump,
  onFeed,
  onToggleMute,
  onPause,
  onFinishEndless,
}: PlayingHudProps) {
  const isAurora = sceneTheme === 'aurora';
  const accentHex = isAurora ? '#10B981' : '#F97316';
  const isHusky = vehicleType === 'husky_sled';
  const canAffordFeed = hud.coins >= GAME_CONSTANTS.HUSKY_FEED_COST_COINS;
  const progressPct =
    gameMode === 'timed'
      ? Math.min(100, Math.round((hud.distanceM / hud.trackLengthM) * 100))
      : 0;
  const boostCircumference = 2 * Math.PI * 30;
  const boostDashOffset = boostCircumference * (1 - hud.boostEnergy / 100);
  const lowTime = gameMode === 'timed' && hud.timeLeftS <= 8;
  const lowStamina = isHusky && hud.huskyStamina <= GAME_CONSTANTS.HUSKY_TIRED_THRESHOLD;

  return (
    <div
      className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between p-3 sm:p-5"
      data-testid="playing-hud"
      data-distance={hud.distanceM}
      data-coins={hud.coins}
      data-speed={hud.speedKmh}
      data-stamina={hud.huskyStamina}
    >
      {/* Brief red/white collision edge vignette */}
      {hud.hitFlash && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 border-[6px] border-red-400/75 bg-red-500/10"
        />
      )}

      {/* TOP PERIMETER CLUSTER */}
      <div className="flex items-start justify-between gap-1.5 sm:gap-2">
        {/* Top-Left: Speed & Distance */}
        <div className="flex shrink-0 flex-col rounded-xl bg-slate-950/75 px-2.5 py-1.5 sm:px-3 sm:py-2 shadow-md">
          <div className="flex items-baseline gap-0.5 sm:gap-1">
            <span className="font-num hud-text-shadow text-lg sm:text-3xl font-bold leading-none text-white">
              {hud.speedKmh}
            </span>
            <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-white/70">km/h</span>
          </div>
          <div className="mt-0.5 flex items-center gap-1 text-[10px] sm:text-xs font-medium text-white/80">
            <span className="font-num">{hud.distanceM}m</span>
            {gameMode === 'timed' && (
              <>
                <span aria-hidden="true">/</span>
                <span className="font-num text-white/60">{hud.trackLengthM}m</span>
              </>
            )}
          </div>
        </div>

        {/* Top-Center: Timed Countdown & Checkpoint Progress OR Endless Combo */}
        {gameMode === 'timed' ? (
          <div className="flex min-w-0 flex-1 max-w-[140px] sm:max-w-none sm:flex-none sm:min-w-[200px] flex-col items-center rounded-xl bg-slate-950/75 px-2.5 py-1.5 sm:px-3.5 sm:py-2 shadow-md">
            <div className="flex items-baseline gap-1">
              <span
                className={`font-num text-lg sm:text-3xl font-bold leading-none ${
                  lowTime ? 'text-rose-400' : 'text-white'
                }`}
              >
                {hud.timeLeftS.toFixed(1)}
              </span>
              <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-white/70">s</span>
            </div>
            <div className="mt-1 sm:mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/20">
              <div
                className="h-full rounded-full transition-transform duration-150"
                style={{
                  backgroundColor: accentHex,
                  width: '100%',
                  transform: `translateX(${progressPct - 100}%)`,
                }}
              />
            </div>
            <span className="mt-0.5 sm:mt-1 whitespace-nowrap text-[9px] sm:text-[10px] font-medium text-white/75">
              检查点 {hud.checkpointsCleared}/{hud.totalCheckpoints}
              <span aria-hidden="true" className="mx-1 text-white/40">·</span>
              <span className="font-bold text-amber-300">第 {hud.playerRank}/{hud.totalRacers} 名</span>
            </span>
          </div>
        ) : (
          <div className="flex flex-col items-center rounded-xl bg-slate-950/75 px-3 py-1.5 sm:px-4 sm:py-2 shadow-md">
            <span className="text-[9px] sm:text-[10px] font-bold tracking-wider text-white/65">自由滑行</span>
            <div className="mt-0.5 flex items-baseline gap-2">
              <span className="font-num text-lg sm:text-2xl font-bold leading-none text-white">
                {hud.combo > 1 ? `x${hud.combo}` : '畅滑中'}
              </span>
            </div>
          </div>
        )}

        {/* Top-Right: Coins + Utility Buttons */}
        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <div
            className="flex items-center gap-1 rounded-xl bg-slate-950/75 px-2 py-1.5 sm:px-3 sm:py-2 shadow-md"
            aria-label={`当前金币 ${hud.coins}`}
          >
            <CoinIcon className="h-4 w-4 sm:h-5 sm:w-5 shrink-0" />
            <span className="font-num text-base sm:text-xl font-bold leading-none text-amber-300">
              {hud.coins}
            </span>
          </div>

          {gameMode === 'endless' && (
            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onFinishEndless();
              }}
              aria-label="结束结算"
              className="pointer-events-auto flex h-9 sm:h-11 items-center gap-1 rounded-xl bg-slate-950/75 px-2 text-xs font-bold text-white shadow-md hover:bg-slate-900"
            >
              <Flag className="h-4 w-4 text-amber-300" />
              <span className="hidden sm:inline">结算</span>
            </button>
          )}

          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleMute();
            }}
            aria-label={muted ? '取消静音' : '静音'}
            className="pointer-events-auto flex h-9 w-9 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-xl bg-slate-950/75 text-white shadow-md hover:bg-slate-900"
          >
            {muted ? <VolumeX className="h-4 w-4 sm:h-5 sm:w-5" /> : <Volume2 className="h-4 w-4 sm:h-5 sm:w-5" />}
          </button>

          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onPause();
            }}
            aria-label="暂停游戏"
            className="pointer-events-auto flex h-9 w-9 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-xl bg-slate-950/75 text-white shadow-md hover:bg-slate-900"
          >
            <Pause className="h-4 w-4 sm:h-5 sm:w-5" />
          </button>
        </div>
      </div>

      {/* Transient Event Toast (high up, never obstructing center sightline) */}
      {hud.noticeText && (
        <div className="pointer-events-none fixed left-1/2 top-[92px] sm:top-[104px] -translate-x-1/2">
          <div
            className={`whitespace-nowrap rounded-lg px-3.5 py-1.5 text-sm font-extrabold shadow-lg ${
              hud.noticeKind === 'hit'
                ? 'bg-rose-600/95 text-white'
                : hud.noticeKind === 'checkpoint'
                  ? 'bg-emerald-600/95 text-white'
                  : hud.noticeKind === 'feed'
                    ? 'bg-amber-500/95 text-slate-950'
                    : 'bg-sky-500/95 text-white'
            }`}
          >
            {hud.noticeText}
          </div>
        </div>
      )}

      {/* BOTTOM PERIMETER CONTROLS */}
      <div className="flex items-end justify-between gap-3">
        {/* Bottom-Left: Touch & Mouse Virtual Joystick */}
        <VirtualJoystick onSteerChange={onSteerChange} accentColor={accentHex} />

        {/* Bottom-Right: Husky Stamina + Feed Kibble (only on Husky Sled) + Jump & Boost */}
        <div className="flex flex-col items-end gap-2.5">
          {isHusky && (
            <div className="flex items-center gap-2 rounded-xl bg-slate-950/78 px-2.5 py-1.5 sm:px-3 sm:py-2 shadow-lg">
              <div className="flex w-[126px] sm:w-[144px] flex-col gap-1">
                <div className="flex items-center justify-between gap-1 whitespace-nowrap text-[10px] sm:text-[11px] font-bold">
                  <span className={lowStamina ? 'text-rose-400' : 'text-white/90'}>
                    哈士奇 · {MOOD_LABEL[hud.huskyMood]}
                  </span>
                  <span className="font-num text-white">{hud.huskyStamina}%</span>
                </div>
                <div className="relative h-2 w-full overflow-hidden rounded-full bg-white/15">
                  {/* Delayed trailing drain ghost bar */}
                  <div
                    className="absolute inset-y-0 left-0 rounded-full bg-amber-300/60"
                    style={{ width: `${hud.huskyStaminaGhost}%` }}
                  />
                  {/* Live stamina fill */}
                  <div
                    className="relative h-full rounded-full transition-colors"
                    style={{
                      width: `${hud.huskyStamina}%`,
                      backgroundColor: lowStamina ? '#FB7185' : isAurora ? '#10B981' : '#F97316',
                    }}
                  />
                </div>
              </div>

              <button
                type="button"
                tabIndex={-1}
                disabled={!canAffordFeed}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onFeed();
                }}
                aria-label={`投喂狗粮，消耗 ${GAME_CONSTANTS.HUSKY_FEED_COST_COINS} 金币`}
                className={`pointer-events-auto flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-2 text-xs font-extrabold shadow transition-transform active:scale-95 ${
                  canAffordFeed
                    ? 'bg-amber-400 text-slate-950 hover:bg-amber-300'
                    : 'cursor-not-allowed bg-white/10 text-white/45'
                }`}
              >
                <BoneIcon className="h-4 w-4 shrink-0" />
                <div className="flex flex-col items-start leading-tight">
                  <span>喂狗粮 [F]</span>
                  <span className="font-num text-[10px] opacity-85">
                    {GAME_CONSTANTS.HUSKY_FEED_COST_COINS} 金币
                  </span>
                </div>
              </button>
            </div>
          )}

          {/* Jump & Boost Action Buttons */}
          <div className="flex items-end gap-3">
            {/* Boost button with SVG energy ring */}
            <button
              type="button"
              tabIndex={-1}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                onBoostChange(true);
              }}
              onPointerUp={() => onBoostChange(false)}
              onPointerCancel={() => onBoostChange(false)}
              onLostPointerCapture={() => onBoostChange(false)}
              aria-label="加速冲刺 Shift"
              className="pointer-events-auto relative flex h-[70px] w-[70px] sm:h-[78px] sm:w-[78px] flex-col items-center justify-center rounded-full bg-slate-950/78 text-white shadow-[0_8px_22px_rgba(2,6,23,0.48)] transition-transform active:scale-95"
            >
              <svg className="pointer-events-none absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 70 70">
                <circle cx="35" cy="35" r="30" fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="4.5" />
                <circle
                  cx="35"
                  cy="35"
                  r="30"
                  fill="none"
                  stroke={hud.padBoostActive ? '#38BDF8' : accentHex}
                  strokeWidth="4.5"
                  strokeLinecap="round"
                  strokeDasharray={boostCircumference}
                  strokeDashoffset={boostDashOffset}
                />
              </svg>
              <BoostIcon className="h-6 w-6" />
              <span className="text-[10px] font-bold">加速</span>
            </button>

            {/* Jump button */}
            <button
              type="button"
              tabIndex={-1}
              onPointerDown={(e) => {
                e.preventDefault();
                onJump();
              }}
              aria-label="跳跃 Space"
              className="pointer-events-auto flex h-[78px] w-[78px] sm:h-[86px] sm:w-[86px] flex-col items-center justify-center rounded-full border-2 border-white/40 text-white shadow-[0_10px_26px_rgba(2,6,23,0.5)] transition-transform active:scale-95"
              style={{ backgroundColor: accentHex }}
            >
              <JumpIcon className="h-7 w-7" />
              <span className="text-xs font-extrabold">跳跃</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

import { Moon, Play, Sun, Volume2, VolumeX } from 'lucide-react';
import { TitleLockupSvg } from './GameIcons';
import type { GameMode, GameRecords, SceneTheme, VehicleType } from '../game/types';

interface TitleOverlayProps {
  sceneTheme: SceneTheme;
  gameMode: GameMode;
  vehicleType: VehicleType;
  muted: boolean;
  records: GameRecords;
  onSelectTheme: (theme: SceneTheme) => void;
  onSelectMode: (mode: GameMode) => void;
  onSelectVehicle: (vehicle: VehicleType) => void;
  onToggleMute: () => void;
  onStart: () => void;
}

const VEHICLES: Array<{ id: VehicleType; label: string }> = [
  { id: 'snowboard', label: '单板' },
  { id: 'skis', label: '双板' },
  { id: 'husky_sled', label: '坐雪橇' },
];

export function TitleOverlay({
  sceneTheme,
  gameMode,
  vehicleType,
  muted,
  records,
  onSelectTheme,
  onSelectMode,
  onSelectVehicle,
  onToggleMute,
  onStart,
}: TitleOverlayProps) {
  const isAurora = sceneTheme === 'aurora';
  const accentBtn = isAurora
    ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
    : 'bg-orange-500 hover:bg-orange-400 text-white';
  const activeSeg = isAurora
    ? 'bg-emerald-500 text-slate-950 font-bold'
    : 'bg-orange-500 text-white font-bold';

  return (
    <div className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between p-4 sm:p-7">
      {/* Top Row: Bespoke SVG Title Lockup (upper calm negative space) + compact mute toggle */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-col items-start gap-1.5">
          <TitleLockupSvg isAurora={isAurora} />
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 rounded-lg bg-slate-950/72 px-3 py-1.5 text-xs sm:text-sm font-medium text-white/95 shadow-md">
            <span>
              {records.bestTimedSeconds !== null
                ? `竞速最佳 ${records.bestTimedSeconds.toFixed(1)}s`
                : '竞速最佳 --'}
            </span>
            <span aria-hidden="true" className="text-white/45">·</span>
            <span>自由最高 {records.bestEndlessCoins} 金币</span>
            <span aria-hidden="true" className="text-white/45">·</span>
            <span>最远 {records.bestEndlessDistance}m</span>
          </div>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.currentTarget.blur();
            onToggleMute();
          }}
          tabIndex={-1}
          aria-label={muted ? '取消静音' : '静音'}
          className="pointer-events-auto flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/25 bg-slate-950/75 text-white shadow-lg transition-colors hover:bg-slate-900/95"
        >
          {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
        </button>
      </div>

      {/* Bottom Dock: Compact single-row selector strip + primary Start button */}
      <div className="flex flex-col items-center gap-2">
        <div className="pointer-events-auto w-full max-w-[980px] rounded-2xl border border-white/20 bg-slate-950/82 p-2.5 sm:px-3.5 sm:py-2.5 shadow-[0_14px_36px_rgba(2,6,23,0.55)]">
          <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
            {/* Compact Controls Group */}
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:flex lg:flex-nowrap lg:items-center lg:gap-2">
              {/* Scene Theme Toggle */}
              <div className="flex items-center gap-1 rounded-xl bg-white/10 p-1 shrink-0" role="group" aria-label="雪场场景选择">
                <button
                  type="button"
                  onClick={() => onSelectTheme('sunny')}
                  aria-pressed={sceneTheme === 'sunny'}
                  className={`flex flex-1 items-center justify-center gap-1 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs sm:text-sm transition-colors ${
                    sceneTheme === 'sunny' ? activeSeg : 'text-white/80 hover:text-white'
                  }`}
                >
                  <Sun className="h-3.5 w-3.5" />
                  晴空阳光
                </button>
                <button
                  type="button"
                  onClick={() => onSelectTheme('aurora')}
                  aria-pressed={sceneTheme === 'aurora'}
                  className={`flex flex-1 items-center justify-center gap-1 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs sm:text-sm transition-colors ${
                    sceneTheme === 'aurora' ? activeSeg : 'text-white/80 hover:text-white'
                  }`}
                >
                  <Moon className="h-3.5 w-3.5" />
                  极光星夜
                </button>
              </div>

              {/* Game Mode Toggle */}
              <div className="flex items-center gap-1 rounded-xl bg-white/10 p-1 shrink-0" role="group" aria-label="游戏模式选择">
                <button
                  type="button"
                  onClick={() => onSelectMode('timed')}
                  aria-pressed={gameMode === 'timed'}
                  className={`flex-1 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs sm:text-sm transition-colors ${
                    gameMode === 'timed' ? activeSeg : 'text-white/80 hover:text-white'
                  }`}
                >
                  限时竞速
                </button>
                <button
                  type="button"
                  onClick={() => onSelectMode('endless')}
                  aria-pressed={gameMode === 'endless'}
                  className={`flex-1 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs sm:text-sm transition-colors ${
                    gameMode === 'endless' ? activeSeg : 'text-white/80 hover:text-white'
                  }`}
                >
                  自由滑雪
                </button>
              </div>

              {/* Vehicle Selector */}
              <div
                className="flex items-center gap-1 rounded-xl bg-white/10 p-1 sm:col-span-2 lg:shrink-0"
                role="group"
                aria-label="载具选择"
              >
                {VEHICLES.map((v) => {
                  const selected = vehicleType === v.id;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => onSelectVehicle(v.id)}
                      aria-pressed={selected}
                      className={`flex flex-1 items-center justify-center whitespace-nowrap rounded-lg px-3 py-1.5 text-xs sm:text-sm transition-colors ${
                        selected ? activeSeg : 'text-white/80 hover:text-white'
                      }`}
                    >
                      {v.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Primary Start Action */}
            <button
              type="button"
              data-start="true"
              onClick={(e) => {
                e.currentTarget.blur();
                onStart();
              }}
              className={`flex h-11 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-6 text-sm sm:text-base font-extrabold shadow-lg transition-transform active:scale-95 ${accentBtn}`}
            >
              <Play className="h-4 w-4 fill-current" />
              开始滑雪
            </button>
          </div>
        </div>

        {/* Single flat borderless control-hint line */}
        <p className="rounded-md bg-slate-950/60 px-3 py-0.5 text-center text-xs font-medium tracking-wide text-white/95">
          摇杆 / A·D 转向 · Space 跳跃 · Shift 加速 · F 投喂狗粮 · Esc 暂停
        </p>
      </div>
    </div>
  );
}

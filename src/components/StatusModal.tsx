import { Flag, Play, RotateCcw, Trophy } from 'lucide-react';
import type { GameMode, GameRecords, HudSnapshot, SceneTheme, VehicleType } from '../game/types';

interface StatusModalProps {
  hud: HudSnapshot;
  sceneTheme: SceneTheme;
  gameMode: GameMode;
  vehicleType: VehicleType;
  records: GameRecords;
  onResume: () => void;
  onRestart: () => void;
  onFinishEndless: () => void;
  onReturnTitle: () => void;
}

export function StatusModal({
  hud,
  sceneTheme,
  gameMode,
  vehicleType,
  records,
  onResume,
  onRestart,
  onFinishEndless,
  onReturnTitle,
}: StatusModalProps) {
  if (hud.phase === 'title' || hud.phase === 'playing') return null;

  const isAurora = sceneTheme === 'aurora';
  const accentBtn = isAurora
    ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
    : 'bg-orange-500 hover:bg-orange-400 text-white';

  const isPaused = hud.phase === 'paused';
  const isVictory = hud.phase === 'victory';

  return (
    <div
      className="fixed inset-0 z-20 flex items-center justify-center bg-slate-950/65 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={isPaused ? '游戏已暂停' : isVictory ? '冲线胜利' : '本局结束'}
    >
      <div className="w-full max-w-[420px] rounded-2xl border border-white/20 bg-slate-900/95 p-6 text-white shadow-[0_24px_60px_rgba(2,6,23,0.75)]">
        {/* Heading */}
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight">
              {isPaused
                ? '游戏已暂停'
                : isVictory
                  ? '顺利冲线！'
                  : gameMode === 'endless'
                    ? hud.collisionCount > 0
                      ? '撞上障碍，本局结束'
                      : '本局自由滑行结算'
                    : '时间已到'}
            </h2>
            {!isPaused && hud.newRecord && (
              <p className="mt-1 flex items-center gap-1 text-xs font-bold text-amber-300">
                <Trophy className="h-3.5 w-3.5" />
                刷新个人最佳纪录！
              </p>
            )}
          </div>
          {isVictory && <Flag className="h-8 w-8 text-amber-400" />}
        </div>

        {/* Stat Tiles */}
        <div className="mt-5 grid grid-cols-3 gap-2.5">
          {gameMode === 'timed' ? (
            <div className="rounded-xl bg-white/8 p-3 text-center">
              <div className="text-[11px] font-medium text-white/65">用时</div>
              <div className="font-num mt-1 text-lg font-bold">{hud.elapsedS.toFixed(1)}s</div>
            </div>
          ) : (
            <div className="rounded-xl bg-white/8 p-3 text-center">
              <div className="text-[11px] font-medium text-white/65">滑行距离</div>
              <div className="font-num mt-1 text-lg font-bold">{hud.distanceM}m</div>
            </div>
          )}

          <div className="rounded-xl bg-white/8 p-3 text-center">
            <div className="text-[11px] font-medium text-white/65">收集金币</div>
            <div className="font-num mt-1 text-lg font-bold text-amber-300">{hud.coins}</div>
          </div>

          <div className="rounded-xl bg-white/8 p-3 text-center">
            <div className="text-[11px] font-medium text-white/65">最高连击</div>
            <div className="font-num mt-1 text-lg font-bold">x{hud.maxCombo}</div>
          </div>
        </div>

        {/* Extra contextual summary line */}
        <div className="mt-3 flex flex-wrap items-center justify-center gap-x-2 text-xs text-white/70">
          {gameMode === 'timed' ? (
            <>
              <span className="font-bold text-amber-300">
                第 {hud.playerRank}/{hud.totalRacers} 名
              </span>
              <span aria-hidden="true">·</span>
              <span>
                最佳{' '}
                <span className="font-num text-white/90">
                  {records.bestTimedSeconds !== null ? `${records.bestTimedSeconds.toFixed(1)}s` : '--'}
                </span>
              </span>
              <span aria-hidden="true">·</span>
              <span>撞倒 {hud.knockdowns} 人</span>
            </>
          ) : (
            <span>
              纪录 <span className="font-num text-white/90">{records.bestEndlessCoins}</span> 金币 ·{' '}
              <span className="font-num text-white/90">{records.bestEndlessDistance}m</span>
            </span>
          )}
          <span aria-hidden="true">·</span>
          <span>碰撞 {hud.collisionCount} 次</span>
          {vehicleType === 'husky_sled' && (
            <>
              <span aria-hidden="true">·</span>
              <span>投喂 {hud.feedCount} 次</span>
            </>
          )}
        </div>

        {/* Action Buttons */}
        <div className="mt-6 flex flex-col gap-2.5">
          {isPaused ? (
            <>
              <button
                type="button"
                onClick={onResume}
                className={`flex h-12 items-center justify-center gap-2 rounded-xl text-base font-extrabold transition-transform active:scale-95 ${accentBtn}`}
              >
                <Play className="h-5 w-5 fill-current" />
                继续滑雪
              </button>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={onRestart}
                  className="flex h-11 items-center justify-center gap-1.5 rounded-xl bg-white/12 text-sm font-bold text-white hover:bg-white/20"
                >
                  <RotateCcw className="h-4 w-4" />
                  重新开始
                </button>
                {gameMode === 'endless' ? (
                  <button
                    type="button"
                    onClick={onFinishEndless}
                    className="flex h-11 items-center justify-center gap-1.5 rounded-xl bg-amber-400 text-sm font-bold text-slate-950 hover:bg-amber-300"
                  >
                    <Flag className="h-4 w-4" />
                    结束结算
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onReturnTitle}
                    className="flex h-11 items-center justify-center rounded-xl bg-white/12 text-sm font-bold text-white hover:bg-white/20"
                  >
                    返回更换装备
                  </button>
                )}
              </div>
              {gameMode === 'endless' && (
                <button
                  type="button"
                  onClick={onReturnTitle}
                  className="h-10 rounded-xl text-sm font-medium text-white/75 hover:bg-white/10 hover:text-white"
                >
                  返回更换装备
                </button>
              )}
            </>
          ) : (
            <>
              <button
                type="button"
                data-start="true"
                onClick={onRestart}
                className={`flex h-12 items-center justify-center gap-2 rounded-xl text-base font-extrabold transition-transform active:scale-95 ${accentBtn}`}
              >
                <RotateCcw className="h-5 w-5" />
                再来一局
              </button>
              <button
                type="button"
                onClick={onReturnTitle}
                className="flex h-11 items-center justify-center rounded-xl bg-white/12 text-sm font-bold text-white hover:bg-white/20"
              >
                返回更换装备
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

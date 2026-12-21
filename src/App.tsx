import { useEffect, useRef, useState } from 'react';
import { PlayingHud } from './components/PlayingHud';
import { StatusModal } from './components/StatusModal';
import { TitleOverlay } from './components/TitleOverlay';
import { SkiGameEngine } from './game/engine';
import {
  INITIAL_HUD,
  loadStoredPrefs,
  saveStoredPrefs,
  type GameMode,
  type GameRecords,
  type HudSnapshot,
  type SceneTheme,
  type VehicleType,
} from './game/types';

export default function App() {
  const initialPrefsRef = useRef(loadStoredPrefs());
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<SkiGameEngine | null>(null);

  const [sceneTheme, setSceneTheme] = useState<SceneTheme>(initialPrefsRef.current.sceneTheme);
  const [gameMode, setGameMode] = useState<GameMode>(initialPrefsRef.current.gameMode);
  const [vehicleType, setVehicleType] = useState<VehicleType>(initialPrefsRef.current.vehicleType);
  const [muted, setMuted] = useState<boolean>(initialPrefsRef.current.muted);
  const [records, setRecords] = useState<GameRecords>(initialPrefsRef.current.records);
  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);

  const latestPrefsRef = useRef({ sceneTheme, gameMode, vehicleType, muted, records });
  latestPrefsRef.current = { sceneTheme, gameMode, vehicleType, muted, records };

  // Mount isolated Three.js engine once so React UI updates never reset WebGL
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const init = initialPrefsRef.current;
    const engine = new SkiGameEngine(
      container,
      {
        sceneTheme: init.sceneTheme,
        gameMode: init.gameMode,
        vehicleType: init.vehicleType,
        muted: init.muted,
      },
      init.records,
      {
        onHudUpdate: (snapshot) => {
          setHud(snapshot);
        },
        onRecordsChange: (nextRecords) => {
          setRecords(nextRecords);
          const cur = latestPrefsRef.current;
          saveStoredPrefs({
            sceneTheme: cur.sceneTheme,
            gameMode: cur.gameMode,
            vehicleType: cur.vehicleType,
            muted: cur.muted,
            records: nextRecords,
          });
        },
      },
    );
    engineRef.current = engine;

    // Support ?autostart=1 for instant entry into playing state
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      engine.startRun();
    }

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  // Push config updates & persist preferences
  useEffect(() => {
    engineRef.current?.updateConfig({ sceneTheme, gameMode, vehicleType, muted });
    saveStoredPrefs({ sceneTheme, gameMode, vehicleType, muted, records });
  }, [sceneTheme, gameMode, vehicleType, muted, records]);

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-slate-950">
      {/* Isolated WebGL canvas container (never re-rendered by HUD state changes) */}
      <div ref={mountRef} className="fixed inset-0 z-0 h-full w-full" />

      {hud.phase === 'title' && (
        <TitleOverlay
          sceneTheme={sceneTheme}
          gameMode={gameMode}
          vehicleType={vehicleType}
          muted={muted}
          records={records}
          onSelectTheme={setSceneTheme}
          onSelectMode={setGameMode}
          onSelectVehicle={setVehicleType}
          onToggleMute={() => setMuted((m) => !m)}
          onStart={() => engineRef.current?.startRun()}
        />
      )}

      {hud.phase === 'playing' && (
        <PlayingHud
          hud={hud}
          sceneTheme={sceneTheme}
          gameMode={gameMode}
          vehicleType={vehicleType}
          muted={muted}
          onSteerChange={(val) => engineRef.current?.setVirtualSteer(val)}
          onBoostChange={(active) => engineRef.current?.setVirtualBoost(active)}
          onJump={() => engineRef.current?.triggerJump()}
          onFeed={() => engineRef.current?.triggerFeed()}
          onToggleMute={() => setMuted((m) => !m)}
          onPause={() => engineRef.current?.togglePause()}
          onFinishEndless={() => engineRef.current?.finishEndlessRun()}
        />
      )}

      <StatusModal
        hud={hud}
        sceneTheme={sceneTheme}
        gameMode={gameMode}
        vehicleType={vehicleType}
        records={records}
        onResume={() => engineRef.current?.resumeRun()}
        onRestart={() => engineRef.current?.startRun()}
        onFinishEndless={() => engineRef.current?.finishEndlessRun()}
        onReturnTitle={() => engineRef.current?.returnToTitle()}
      />
    </main>
  );
}

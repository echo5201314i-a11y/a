import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { SkiAudioEngine } from './audio';
import {
  buildArchMesh,
  buildAuroraCurtains,
  buildBoostPadMesh,
  buildCoinMesh,
  buildHuskySledRig,
  buildLampPost,
  buildNpcRacerMesh,
  buildObstacleMesh,
  buildPineTree,
  buildRampMesh,
  buildSkisRig,
  buildSnowboardRig,
  createMaterialBank,
  type HuskySledRigHandle,
  type MaterialBank,
  type NpcRacerHandle,
  type SkisRigHandle,
  type SnowboardRigHandle,
} from './models';
import {
  applyNpcKnockdown,
  checkPlayerNpcHit,
  computePlayerRank,
  createNpcPack,
  stepNpcPack,
  type NpcRacer,
} from './npc';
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
  type SimState,
} from './rules';
import { createProceduralTextures, type ProceduralTexturePack } from './textures';
import {
  centerlineSlope,
  centerlineX,
  CHUNK_LENGTH,
  generateTrackChunk,
  seededRandom,
  terrainHeightAtOffset,
  trackBaseY,
  trackGradeSlope,
  type TrackCoinDef,
  type TrackObstacleDef,
  type TrackPadDef,
} from './trackMath';
import {
  GAME_CONSTANTS,
  INITIAL_HUD,
  type GameConfig,
  type GamePhase,
  type GameRecords,
  type HudSnapshot,
  type VehicleType,
} from './types';

interface ActiveChunk {
  index: number;
  group: THREE.Group;
  obstacles: Array<{ def: TrackObstacleDef; hit: boolean; mesh: THREE.Object3D }>;
  coins: Array<{ def: TrackCoinDef; collected: boolean; mesh: THREE.Object3D; baseY: number }>;
  pads: Array<{ def: TrackPadDef; used: boolean; mesh: THREE.Object3D }>;
}

interface BurstParticle {
  active: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  scale: number;
  color: THREE.Color;
}

export interface EngineCallbacks {
  onHudUpdate: (snapshot: HudSnapshot) => void;
  onRecordsChange: (records: GameRecords) => void;
}

const BURST_POOL_SIZE = 72;
const SNOW_FLAKE_COUNT = 260;

// Module-scope reusable scratch objects (zero GC inside frame loop)
const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _mat4 = new THREE.Matrix4();
const _quat = new THREE.Quaternion();
const _scaleVec = new THREE.Vector3();
const _colorTmp = new THREE.Color();

export class SkiGameEngine {
  private container: HTMLElement;
  private callbacks: EngineCallbacks;
  private config: GameConfig;
  private records: GameRecords;
  private audio = new SkiAudioEngine();

  private renderer: THREE.WebGLRenderer;
  private isSoftwareGl: boolean;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private textures: ProceduralTexturePack;
  private mats: MaterialBank;

  private sunLight: THREE.DirectionalLight;
  private hemiLight: THREE.HemisphereLight;
  private envTexture: THREE.Texture;

  private terrainMatSunny: THREE.MeshStandardMaterial;
  private terrainMatAurora: THREE.MeshStandardMaterial;

  private worldGroup = new THREE.Group();
  private horizonGroup = new THREE.Group();
  private aurora: ReturnType<typeof buildAuroraCurtains>;
  private starPoints: THREE.Points;
  private sunDisc: THREE.Mesh;
  private moonDisc: THREE.Mesh;

  private vehicleAnchor = new THREE.Group();
  private huskyRig: HuskySledRigHandle;
  private snowboardRig: SnowboardRigHandle;
  private skisRig: SkisRigHandle;

  private snowPoints: THREE.Points;
  private snowPositions: Float32Array;
  private burstMesh: THREE.InstancedMesh;
  private burstPool: BurstParticle[] = [];

  private chunks = new Map<number, ActiveChunk>();
  private npcGroup = new THREE.Group();
  private npcs: NpcRacer[] = [];
  private npcHandles = new Map<number, NpcRacerHandle>();
  private builtNpcVehicle: VehicleType | null = null;
  private npcKnockdowns = 0;
  private runSeed = 101;
  private phase: GamePhase = 'title';
  private sim: SimState = createInitialSimState();

  private virtualSteer = 0;
  private virtualBoost = false;
  private heldKeys = new Set<string>();
  private gaitPhase = 0;
  private elapsed = 0;
  private titleCruiseD = 0;
  private cameraTrauma = 0;
  private cameraRoll = 0;
  private cameraPitch = -0.14;
  private cameraFov = 62;
  private hitFlashTimer = 0;
  private feedAnimProgress = 0;
  private huskyStaminaGhost = 100;
  private newRecordFlag = false;
  private noticeText = '';
  private noticeKind: HudSnapshot['noticeKind'] = 'info';
  private noticeTimer = 0;
  private eventSeq = 0;
  private lastHudEmitMs = 0;

  private frameId = 0;
  private isTimeoutFrame = false;
  private lastFrameTimeMs = 0;
  private disposed = false;
  private resizeObserver: ResizeObserver | null = null;
  private pointerIdSteer = 0;

  constructor(
    container: HTMLElement,
    initialConfig: GameConfig,
    initialRecords: GameRecords,
    callbacks: EngineCallbacks,
  ) {
    this.container = container;
    this.config = { ...initialConfig };
    this.records = { ...initialRecords };
    this.callbacks = callbacks;
    this.audio.setMuted(initialConfig.muted);

    // Software WebGL guard from GPU renderer string
    this.isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas');
        const gl = probe.getContext('webgl2') || probe.getContext('webgl');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    const width = Math.max(1, container.clientWidth || window.innerWidth);
    const height = Math.max(1, container.clientHeight || window.innerHeight);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setSize(width, height);
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.setAttribute('data-testid', 'ski-canvas');
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(62, width / height, 0.15, 520);
    this.scene.add(this.camera);

    // Mandatory studio environment map for crisp metallic/clearcoat reflections
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.envTexture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environment = this.envTexture;
    pmrem.dispose();

    // Procedural textures & PBR material bank
    this.textures = createProceduralTextures(this.renderer);
    this.mats = createMaterialBank(this.textures);

    this.terrainMatSunny = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: this.textures.snowAlbedoSunny,
      bumpMap: this.textures.snowBump,
      bumpScale: 0.055,
      roughness: 0.9,
      metalness: 0.0,
      envMapIntensity: 0.22,
    });
    this.terrainMatAurora = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: this.textures.snowAlbedoAurora,
      bumpMap: this.textures.snowBump,
      bumpScale: 0.065,
      roughness: 0.88,
      metalness: 0.01,
      envMapIntensity: 0.16,
    });

    // Warm/cool 3-point lighting contrast
    this.hemiLight = new THREE.HemisphereLight(0xa6d8ff, 0xdbeafe, 1.15);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfff2d6, 2.15);
    this.sunLight.position.set(28, 48, 18);
    this.sunLight.castShadow = !this.isSoftwareGl;
    this.sunLight.shadow.mapSize.set(1024, 1024);
    this.sunLight.shadow.camera.near = 5;
    this.sunLight.shadow.camera.far = 150;
    this.sunLight.shadow.camera.left = -28;
    this.sunLight.shadow.camera.right = 28;
    this.sunLight.shadow.camera.top = 34;
    this.sunLight.shadow.camera.bottom = -28;
    this.sunLight.shadow.bias = -0.0005;
    this.sunLight.shadow.normalBias = 0.02;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    // Horizon backdrop elements
    this.aurora = buildAuroraCurtains();
    this.starPoints = this.createStarfield();
    this.sunDisc = new THREE.Mesh(
      new THREE.CircleGeometry(20, 24),
      new THREE.MeshBasicMaterial({ color: 0xfff7d6, fog: false }),
    );
    this.sunDisc.position.set(95, 118, -320);

    this.moonDisc = new THREE.Mesh(
      new THREE.CircleGeometry(14, 24),
      new THREE.MeshBasicMaterial({ color: 0xe0f2fe, fog: false }),
    );
    this.moonDisc.position.set(-100, 102, -310);

    this.horizonGroup.add(this.aurora.mesh, this.starPoints, this.sunDisc, this.moonDisc);
    this.buildDistantMountains(this.horizonGroup);
    this.scene.add(this.horizonGroup);

    this.scene.add(this.worldGroup);
    this.scene.add(this.npcGroup);
    this.resetNpcs();

    // First-person vehicle rigs mounted to camera
    this.camera.add(this.vehicleAnchor);
    this.huskyRig = buildHuskySledRig(this.mats);
    this.snowboardRig = buildSnowboardRig(this.textures, this.mats);
    this.skisRig = buildSkisRig(this.mats);
    this.vehicleAnchor.add(this.huskyRig.group, this.snowboardRig.group, this.skisRig.group);

    // Falling snow particles
    this.snowPositions = new Float32Array(SNOW_FLAKE_COUNT * 3);
    for (let i = 0; i < SNOW_FLAKE_COUNT; i++) {
      this.snowPositions[i * 3] = (Math.random() - 0.5) * 44;
      this.snowPositions[i * 3 + 1] = Math.random() * 20;
      this.snowPositions[i * 3 + 2] = -Math.random() * 52;
    }
    const snowGeo = new THREE.BufferGeometry();
    snowGeo.setAttribute('position', new THREE.BufferAttribute(this.snowPositions, 3));
    const snowMat = new THREE.PointsMaterial({
      size: 0.36,
      map: this.textures.snowflake,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
      color: 0xffffff,
    });
    this.snowPoints = new THREE.Points(snowGeo, snowMat);
    this.snowPoints.frustumCulled = false;
    this.scene.add(this.snowPoints);

    // Pooled burst particles (InstancedMesh, zero GC)
    const burstGeo = new THREE.DodecahedronGeometry(0.14, 0);
    const burstMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    this.burstMesh = new THREE.InstancedMesh(burstGeo, burstMat, BURST_POOL_SIZE);
    this.burstMesh.frustumCulled = false;
    for (let i = 0; i < BURST_POOL_SIZE; i++) {
      this.burstPool.push({
        active: false,
        x: 0,
        y: -999,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        life: 0,
        maxLife: 0.5,
        scale: 1,
        color: new THREE.Color(0xffffff),
      });
      _mat4.makeTranslation(0, -999, 0);
      this.burstMesh.setMatrixAt(i, _mat4);
      this.burstMesh.setColorAt(i, _colorTmp.setHex(0xffffff));
    }
    this.burstMesh.instanceMatrix.needsUpdate = true;
    this.scene.add(this.burstMesh);

    this.applyThemeVisuals();
    this.applyVehicleVisibility();
    this.rebuildWorld(101);
    this.updateCameraTransform(0.016, 0, true);
    this.syncBodyState();
    this.emitHud(true);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.bindEvents();
    this.lastFrameTimeMs = performance.now();
    this.scheduleNextFrame();
  }

  private createStarfield(): THREE.Points {
    const count = 420;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const x = (Math.random() - 0.5) * 620;
      const y = 32 + Math.random() * 190;
      const z = -120 - Math.random() * 260;
      pos[i * 3] = x;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = z;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({
      size: 1.6,
      color: 0xe2f1ff,
      transparent: true,
      opacity: 0.9,
      fog: false,
      depthWrite: false,
    });
    return new THREE.Points(geo, mat);
  }

  private buildDistantMountains(parent: THREE.Group): void {
    const peakMat = new THREE.MeshStandardMaterial({
      color: 0x64748b,
      roughness: 0.92,
      metalness: 0.04,
      flatShading: true,
    });
    const capMat = new THREE.MeshStandardMaterial({
      color: 0xf1f5f9,
      roughness: 0.78,
      metalness: 0.02,
      flatShading: true,
    });

    const peaks = [
      { x: -175, z: -260, r: 85, h: 120 },
      { x: -85, z: -290, r: 75, h: 145 },
      { x: 18, z: -305, r: 95, h: 162 },
      { x: 112, z: -275, r: 78, h: 132 },
      { x: 205, z: -255, r: 90, h: 118 },
    ];
    for (const p of peaks) {
      const m = new THREE.Group();
      const body = new THREE.Mesh(new THREE.ConeGeometry(p.r, p.h, 6), peakMat);
      body.position.y = p.h * 0.35 - 24;
      const snow = new THREE.Mesh(new THREE.ConeGeometry(p.r * 0.48, p.h * 0.48, 6), capMat);
      snow.position.y = p.h * 0.62 - 24;
      m.add(body, snow);
      m.position.set(p.x, 0, p.z);
      m.rotation.y = p.x * 0.02;
      parent.add(m);
    }
  }

  private applyThemeVisuals(): void {
    const isAurora = this.config.sceneTheme === 'aurora';
    if (isAurora) {
      this.scene.background = new THREE.Color(0x071024);
      this.scene.fog = new THREE.FogExp2(0x0b1a36, 0.0054);
      this.hemiLight.color.setHex(0x38bdf8);
      this.hemiLight.groundColor.setHex(0x0f172a);
      this.hemiLight.intensity = 0.42;
      this.sunLight.color.setHex(0x93c5fd);
      this.sunLight.intensity = 0.72;
      this.aurora.mesh.visible = true;
      this.starPoints.visible = true;
      this.moonDisc.visible = true;
      this.sunDisc.visible = false;
      this.mats.huskyBandana.color.setHex(0x10b981);
      this.mats.snowCap.color.setHex(0xcbe0f4);
    } else {
      this.scene.background = new THREE.Color(0x6bb8ea);
      this.scene.fog = new THREE.FogExp2(0xd4ebfc, 0.0042);
      this.hemiLight.color.setHex(0xaad9fc);
      this.hemiLight.groundColor.setHex(0xe8f2fc);
      this.hemiLight.intensity = 0.92;
      this.sunLight.color.setHex(0xfff4d6);
      this.sunLight.intensity = 1.98;
      this.aurora.mesh.visible = false;
      this.starPoints.visible = false;
      this.moonDisc.visible = false;
      this.sunDisc.visible = true;
      this.mats.huskyBandana.color.setHex(0xf97316);
      this.mats.snowCap.color.setHex(0xffffff);
    }

    // Update terrain material on active chunks
    const activeTerrainMat = isAurora ? this.terrainMatAurora : this.terrainMatSunny;
    this.chunks.forEach((chunk) => {
      const terrain = chunk.group.getObjectByName('terrain');
      if (terrain instanceof THREE.Mesh) {
        terrain.material = activeTerrainMat;
      }
    });
  }

  private applyVehicleVisibility(): void {
    this.huskyRig.group.visible = this.config.vehicleType === 'husky_sled';
    this.snowboardRig.group.visible = this.config.vehicleType === 'snowboard';
    this.skisRig.group.visible = this.config.vehicleType === 'skis';
  }

  public updateConfig(next: GameConfig): void {
    const themeChanged = next.sceneTheme !== this.config.sceneTheme;
    const modeChanged = next.gameMode !== this.config.gameMode;
    const vehicleChanged = next.vehicleType !== this.config.vehicleType;
    this.config = { ...next };
    this.audio.setMuted(next.muted);

    if (themeChanged) {
      this.applyThemeVisuals();
      if (this.phase === 'title') {
        this.rebuildWorld(this.runSeed);
      }
    }
    if (vehicleChanged) {
      this.applyVehicleVisibility();
      if (this.phase === 'title') {
        this.resetNpcs();
      }
    }
    if (modeChanged && this.phase === 'title') {
      this.rebuildWorld(this.runSeed);
      this.resetNpcs();
    }
    this.emitHud(true);
  }

  public setVirtualSteer(val: number): void {
    this.virtualSteer = Math.max(-1, Math.min(1, val));
  }

  public setVirtualBoost(active: boolean): void {
    this.virtualBoost = active;
  }

  public triggerJump(): void {
    this.audio.unlock();
    if (this.phase === 'playing') {
      this.sim.jumpBufferTimer = GAME_CONSTANTS.JUMP_BUFFER_S;
    }
  }

  public triggerFeed(): boolean {
    this.audio.unlock();
    if (this.phase !== 'playing') return false;
    if (applyFeedHusky(this.sim, this.config.vehicleType)) {
      this.feedAnimProgress = 0.01;
      this.audio.playHuskyFeed();
      this.pushNotice('哈士奇开心！+55 体力', 'feed', 1.7);
      // Spawn joyful golden treat sparkles ahead near the Husky
      const worldX = centerlineX(this.sim.distanceM + 3.5) + this.sim.lateral;
      const worldZ = -(this.sim.distanceM + 3.5);
      const worldY = terrainHeightAtOffset(this.sim.lateral, this.sim.distanceM + 3.5) + 0.8;
      this.spawnBurst(worldX, worldY, worldZ, 12, 0xfbbf24, 5.5);
      this.emitHud(true);
      return true;
    }
    return false;
  }

  public startRun(): void {
    this.audio.unlock();
    this.heldKeys.clear();
    this.virtualSteer = 0;
    this.virtualBoost = false;
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    this.sim = createInitialSimState();
    this.huskyStaminaGhost = 100;
    this.feedAnimProgress = 0;
    this.npcKnockdowns = 0;
    this.newRecordFlag = false;
    this.cameraTrauma = 0;
    this.cameraRoll = 0;
    this.hitFlashTimer = 0;
    this.noticeText = '';
    this.noticeTimer = 0;
    this.runSeed = Math.floor(Math.random() * 100000) + 17;
    this.rebuildWorld(this.runSeed);
    this.resetNpcs();
    this.phase = 'playing';
    this.syncBodyState();
    this.updateCameraTransform(0.016, 0, true);
    this.emitHud(true);
  }

  public togglePause(): void {
    if (this.phase === 'playing') {
      this.phase = 'paused';
      this.heldKeys.clear();
      this.virtualBoost = false;
      this.audio.updateLoop(false, 0, 0, false);
      this.syncBodyState();
      this.emitHud(true);
    } else if (this.phase === 'paused') {
      this.resumeRun();
    }
  }

  public resumeRun(): void {
    if (this.phase === 'paused') {
      this.audio.unlock();
      this.heldKeys.clear();
      this.phase = 'playing';
      this.lastFrameTimeMs = performance.now();
      this.syncBodyState();
      this.emitHud(true);
    }
  }

  public finishEndlessRun(): void {
    if (this.config.gameMode !== 'endless') return;
    if (this.phase !== 'playing' && this.phase !== 'paused') return;
    const { records, isNewRecord } = updateRecordsAfterRun(
      this.records,
      'endless',
      'endless_finish',
      this.sim.elapsedS,
      this.sim.coins,
      this.sim.distanceM,
    );
    this.records = records;
    this.newRecordFlag = isNewRecord;
    this.callbacks.onRecordsChange(records);
    this.phase = 'gameover';
    this.audio.updateLoop(false, 0, 0, false);
    this.audio.playVictory();
    this.syncBodyState();
    this.emitHud(true);
  }

  public returnToTitle(): void {
    this.heldKeys.clear();
    this.virtualSteer = 0;
    this.virtualBoost = false;
    this.audio.updateLoop(false, 0, 0, false);
    this.phase = 'title';
    this.titleCruiseD = 0;
    this.rebuildWorld(this.runSeed);
    this.resetNpcs();
    this.syncBodyState();
    this.emitHud(true);
  }

  private clearNpcMeshes(): void {
    this.npcHandles.forEach((handle) => {
      this.npcGroup.remove(handle.group);
      handle.dispose();
    });
    this.npcHandles.clear();
    this.builtNpcVehicle = null;
  }

  private resetNpcs(): void {
    const showNpcs = this.config.gameMode === 'timed';
    this.npcGroup.visible = showNpcs;
    if (!showNpcs) {
      this.npcs = [];
      return;
    }
    this.npcs = createNpcPack();
    if (this.npcHandles.size === 0 || this.builtNpcVehicle !== this.config.vehicleType) {
      this.clearNpcMeshes();
      for (const npc of this.npcs) {
        const handle = buildNpcRacerMesh(
          this.config.vehicleType,
          npc.id,
          npc.jacketColor,
          npc.accentColor,
          npc.helmetColor,
          npc.dogBreed,
          this.mats,
        );
        this.npcHandles.set(npc.id, handle);
        this.npcGroup.add(handle.group);
      }
      this.builtNpcVehicle = this.config.vehicleType;
    }
    this.syncNpcMeshes(0);
  }

  private syncNpcMeshes(titleOffsetD = 0): void {
    if (!this.npcGroup.visible) return;
    const t = this.elapsed;
    for (const npc of this.npcs) {
      const handle = this.npcHandles.get(npc.id);
      if (!handle) continue;
      const d = npc.distanceM + titleOffsetD;
      const wx = centerlineX(d) + npc.lateral;
      const wy = terrainHeightAtOffset(npc.lateral, d);
      const wz = -d;

      handle.group.position.set(wx, wy, wz);
      const heading = -Math.atan(centerlineSlope(d));
      handle.group.rotation.y = heading;

      if (npc.state === 'knocked' || npc.state === 'recovering') {
        handle.bodyPivot.position.y = npc.knockHeight;
        handle.bodyPivot.rotation.z = npc.knockDir * npc.tumbleAngle;
        handle.bodyPivot.rotation.x = Math.min(0.65, npc.tumbleAngle * 0.65);
        handle.bodyPivot.rotation.y = npc.knockDir * npc.tumbleAngle * 0.8;
      } else {
        const bobAmp = handle.vehicleType === 'husky_sled' ? 0.035 : 0.05;
        handle.bodyPivot.position.y = Math.abs(Math.sin(t * 7.5 + npc.id)) * bobAmp;
        const leanFactor = handle.vehicleType === 'snowboard' ? 0.42 : handle.vehicleType === 'husky_sled' ? 0.22 : 0.34;
        handle.bodyPivot.rotation.z = -npc.steerSmoothed * leanFactor;
        handle.bodyPivot.rotation.x = Math.atan(trackGradeSlope(d)) * 0.35;
        handle.bodyPivot.rotation.y = -npc.steerSmoothed * (handle.vehicleType === 'snowboard' ? 0.32 : 0.24);
      }

      handle.scarfMesh.rotation.y = Math.sin(t * 14 + npc.id * 2) * 0.35;
      if (handle.leftPole && handle.rightPole) {
        const poleSwing = Math.sin(t * 6.5 + npc.id) * 0.14;
        handle.leftPole.rotation.x = poleSwing;
        handle.rightPole.rotation.x = -poleSwing;
      }
      if (handle.dogGroup && handle.dogLegs && handle.dogTail) {
        const spdFactor = Math.max(0.6, npc.currentSpeed / GAME_CONSTANTS.BASE_CRUISE_SPEED);
        const gait = t * (8.5 + spdFactor * 5.2) + npc.id * 1.4;
        const amp = npc.state === 'knocked' ? 0.25 : 0.52;
        handle.dogLegs[0].rotation.x = Math.sin(gait) * amp;
        handle.dogLegs[1].rotation.x = Math.sin(gait + 0.55) * amp;
        handle.dogLegs[2].rotation.x = Math.sin(gait + Math.PI) * amp;
        handle.dogLegs[3].rotation.x = Math.sin(gait + Math.PI + 0.55) * amp;
        handle.dogTail.rotation.z = Math.sin(t * 12 + npc.id * 2.1) * 0.42;
        handle.dogGroup.position.x = -npc.steerSmoothed * 0.22;
        handle.dogGroup.rotation.y = -npc.steerSmoothed * 0.24;
      }
    }
  }

  private syncBodyState(): void {
    // Follow game shell convention: 'title' | 'playing' | 'paused' | 'gameover'
    document.body.dataset.state = this.phase === 'victory' ? 'gameover' : this.phase;
  }

  private pushNotice(text: string, kind: HudSnapshot['noticeKind'], duration = 1.4): void {
    this.noticeText = text;
    this.noticeKind = kind;
    this.noticeTimer = duration;
    this.eventSeq += 1;
  }

  private clearChunks(): void {
    this.chunks.forEach((chunk) => {
      this.worldGroup.remove(chunk.group);
      chunk.group.traverse((obj) => {
        if (obj instanceof THREE.Mesh && obj.name === 'terrain') {
          obj.geometry.dispose();
        }
      });
    });
    this.chunks.clear();
  }

  private rebuildWorld(seed: number): void {
    this.clearChunks();
    this.runSeed = seed;
    for (let i = 0; i <= 5; i++) {
      this.ensureChunk(i);
    }
  }

  private ensureChunk(index: number): void {
    if (index < 0 || this.chunks.has(index)) return;
    const isAurora = this.config.sceneTheme === 'aurora';
    const chunkGroup = new THREE.Group();
    const startD = index * CHUNK_LENGTH;

    // 1) Sculpted terrain mesh extending well beyond playable edges into snow banks
    const segZ = 18;
    const segX = 18;
    const halfTotalW = 54;
    const positions: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];

    for (let iz = 0; iz <= segZ; iz++) {
      const tz = iz / segZ;
      const d = startD + tz * CHUNK_LENGTH;
      const cx = centerlineX(d);
      const wz = -d;
      for (let ix = 0; ix <= segX; ix++) {
        // Concentrate X vertices cleanly near track edges for crisp berms
        const u = (ix / segX) * 2 - 1; // -1..1
        const lat = Math.sign(u) * Math.pow(Math.abs(u), 1.38) * halfTotalW;
        const wy = terrainHeightAtOffset(lat, d);
        positions.push(cx + lat, wy, wz);
        uvs.push((lat + halfTotalW) / 24, d / 24);
      }
    }
    const row = segX + 1;
    for (let iz = 0; iz < segZ; iz++) {
      for (let ix = 0; ix < segX; ix++) {
        const a = iz * row + ix;
        const b = a + 1;
        const c = a + row;
        const dIdx = c + 1;
        indices.push(a, b, c, b, dIdx, c);
      }
    }
    const terrainGeo = new THREE.BufferGeometry();
    terrainGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    terrainGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    terrainGeo.setIndex(indices);
    terrainGeo.computeVertexNormals();

    const terrainMesh = new THREE.Mesh(terrainGeo, isAurora ? this.terrainMatAurora : this.terrainMatSunny);
    terrainMesh.name = 'terrain';
    terrainMesh.receiveShadow = !this.isSoftwareGl;
    chunkGroup.add(terrainMesh);

    // 2) Flank pine trees, guide poles & night lamp posts
    const rng = seededRandom(this.runSeed * 3571 + index * 9973);
    const treeCount = 16;
    for (let i = 0; i < treeCount; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const d = startD + rng() * CHUNK_LENGTH;
      const lat = side * (GAME_CONSTANTS.TRACK_HALF_WIDTH + 3.4 + rng() * 24);
      const tree = buildPineTree(this.mats);
      const scale = 0.78 + rng() * 0.68;
      tree.scale.setScalar(scale);
      tree.rotation.y = rng() * Math.PI * 2;
      tree.position.set(centerlineX(d) + lat, terrainHeightAtOffset(lat, d) - 0.55, -d);
      chunkGroup.add(tree);
    }

    // Slalom trail guide poles on track shoulders (helps read upcoming curves instantly!)
    for (let dOff = 12; dOff < CHUNK_LENGTH; dOff += 22) {
      const d = startD + dOff;
      for (const side of [-1, 1]) {
        const lat = side * (GAME_CONSTANTS.TRACK_HALF_WIDTH + 0.5);
        const pole = new THREE.Mesh(
          new THREE.CylinderGeometry(0.06, 0.06, 1.45, 6),
          side < 0 ? this.mats.carrotOrange : this.mats.boostMatAurora,
        );
        pole.position.set(centerlineX(d) + lat, terrainHeightAtOffset(lat, d) + 0.7, -d);
        chunkGroup.add(pole);
      }
      if (isAurora && dOff % 44 === 12) {
        for (const side of [-1, 1]) {
          const lat = side * (GAME_CONSTANTS.TRACK_HALF_WIDTH + 1.8);
          const lamp = buildLampPost(this.mats);
          lamp.rotation.y = side < 0 ? 0 : Math.PI;
          lamp.position.set(centerlineX(d) + lat, terrainHeightAtOffset(lat, d) - 0.25, -d);
          chunkGroup.add(lamp);
        }
      }
    }

    // 3) Opening landmark arch on chunk 0, checkpoint arches & finish arch in timed mode
    if (index === 0) {
      const startArch = buildArchMesh('start', this.textures, this.mats, this.config.sceneTheme);
      const d = 28;
      startArch.position.set(centerlineX(d), trackBaseY(d) - 0.2, -d);
      startArch.rotation.y = Math.atan(centerlineSlope(d));
      chunkGroup.add(startArch);
    }
    if (this.config.gameMode === 'timed') {
      const endD = startD + CHUNK_LENGTH;
      const cpStep = GAME_CONSTANTS.TIMED_CHECKPOINT_INTERVAL;
      for (let d = Math.ceil((startD + 1) / cpStep) * cpStep; d <= endD; d += cpStep) {
        if (d <= 0 || d > GAME_CONSTANTS.TIMED_TRACK_LENGTH) continue;
        const isFinish = d === GAME_CONSTANTS.TIMED_TRACK_LENGTH;
        const arch = buildArchMesh(isFinish ? 'finish' : 'checkpoint', this.textures, this.mats, this.config.sceneTheme);
        arch.position.set(centerlineX(d), trackBaseY(d) - 0.2, -d);
        arch.rotation.y = Math.atan(centerlineSlope(d));
        chunkGroup.add(arch);
      }
    }

    // 4) Gameplay elements from pure deterministic generator
    const data = generateTrackChunk(index, this.config.gameMode, this.runSeed);
    const activeObstacles: ActiveChunk['obstacles'] = [];
    for (const def of data.obstacles) {
      const mesh = buildObstacleMesh(def.kind, this.mats);
      mesh.scale.setScalar(def.scale);
      mesh.rotation.y = def.rotationY;
      mesh.position.set(centerlineX(def.d) + def.lateral, terrainHeightAtOffset(def.lateral, def.d), -def.d);
      chunkGroup.add(mesh);
      activeObstacles.push({ def, hit: false, mesh });
    }

    const activeCoins: ActiveChunk['coins'] = [];
    for (const def of data.coins) {
      const mesh = buildCoinMesh(this.mats);
      const baseY = terrainHeightAtOffset(def.lateral, def.d) + def.heightAboveGround;
      mesh.position.set(centerlineX(def.d) + def.lateral, baseY, -def.d);
      chunkGroup.add(mesh);
      activeCoins.push({ def, collected: false, mesh, baseY });
    }

    const activePads: ActiveChunk['pads'] = [];
    for (const def of data.pads) {
      const mesh =
        def.kind === 'ramp'
          ? buildRampMesh(this.mats)
          : buildBoostPadMesh(this.mats, this.config.sceneTheme);
      const grade = trackGradeSlope(def.d);
      mesh.position.set(centerlineX(def.d) + def.lateral, terrainHeightAtOffset(def.lateral, def.d), -def.d);
      mesh.rotation.y = -Math.atan(centerlineSlope(def.d));
      mesh.rotation.x = Math.atan(grade) * 0.5;
      chunkGroup.add(mesh);
      activePads.push({ def, used: false, mesh });
    }

    this.worldGroup.add(chunkGroup);
    this.chunks.set(index, {
      index,
      group: chunkGroup,
      obstacles: activeObstacles,
      coins: activeCoins,
      pads: activePads,
    });
  }

  private pruneAndExtendChunks(currentD: number): void {
    const currentIdx = Math.floor(currentD / CHUNK_LENGTH);
    const minKeep = Math.max(0, currentIdx - 1);
    const maxNeed = currentIdx + 5;

    for (let i = minKeep; i <= maxNeed; i++) {
      this.ensureChunk(i);
    }

    this.chunks.forEach((chunk, idx) => {
      if (idx < minKeep || idx > maxNeed + 1) {
        this.worldGroup.remove(chunk.group);
        chunk.group.traverse((obj) => {
          if (obj instanceof THREE.Mesh && obj.name === 'terrain') {
            obj.geometry.dispose();
          }
        });
        this.chunks.delete(idx);
      }
    });
  }

  private spawnBurst(x: number, y: number, z: number, count: number, colorHex: number, speed = 7.5): void {
    let spawned = 0;
    for (let i = 0; i < BURST_POOL_SIZE && spawned < count; i++) {
      const p = this.burstPool[i];
      if (p.active) continue;
      p.active = true;
      p.x = x + (Math.random() - 0.5) * 0.6;
      p.y = y + Math.random() * 0.35;
      p.z = z + (Math.random() - 0.5) * 0.6;
      p.vx = (Math.random() - 0.5) * speed * 1.4;
      p.vy = 2.5 + Math.random() * speed;
      p.vz = (Math.random() - 0.5) * speed;
      p.life = 0;
      p.maxLife = 0.35 + Math.random() * 0.38;
      p.scale = 0.65 + Math.random() * 0.9;
      p.color.setHex(colorHex);
      spawned++;
    }
  }

  private updateBursts(dt: number): void {
    let dirty = false;
    for (let i = 0; i < BURST_POOL_SIZE; i++) {
      const p = this.burstPool[i];
      if (!p.active) continue;
      p.life += dt;
      if (p.life >= p.maxLife) {
        p.active = false;
        _mat4.makeTranslation(0, -999, 0);
        this.burstMesh.setMatrixAt(i, _mat4);
        dirty = true;
        continue;
      }
      p.vy -= 18 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      const s = p.scale * (1 - p.life / p.maxLife);
      _v1.set(p.x, p.y, p.z);
      _scaleVec.set(s, s, s);
      _quat.identity();
      _mat4.compose(_v1, _quat, _scaleVec);
      this.burstMesh.setMatrixAt(i, _mat4);
      this.burstMesh.setColorAt(i, p.color);
      dirty = true;
    }
    if (dirty) {
      this.burstMesh.instanceMatrix.needsUpdate = true;
      if (this.burstMesh.instanceColor) this.burstMesh.instanceColor.needsUpdate = true;
    }
  }

  private stepSimulation(rawDt: number): void {
    const dt = Math.min(rawDt, 0.05);
    this.elapsed += dt;

    if (this.config.sceneTheme === 'aurora') {
      this.aurora.update(this.elapsed);
    }

    if (this.noticeTimer > 0) {
      this.noticeTimer = Math.max(0, this.noticeTimer - dt);
      if (this.noticeTimer <= 0) this.noticeText = '';
    }
    if (this.hitFlashTimer > 0) {
      this.hitFlashTimer = Math.max(0, this.hitFlashTimer - dt);
    }
    if (this.cameraTrauma > 0) {
      this.cameraTrauma = Math.max(0, this.cameraTrauma - dt * 2.1);
    }

    if (this.phase === 'title') {
      this.titleCruiseD = (this.titleCruiseD + dt * 11.5) % 420;
      const cx = centerlineX(this.titleCruiseD);
      const cy = trackBaseY(this.titleCruiseD);
      const previewSteer = Math.sin(this.elapsed * 0.65) * 0.28;
      this.pruneAndExtendChunks(this.titleCruiseD);
      this.updateCameraTransform(dt, previewSteer, false, this.titleCruiseD, Math.sin(this.elapsed * 0.4) * 1.4);
      this.gaitPhase += dt * 7.5;
      this.updateVehicles(previewSteer, 0.65, 'happy', false, false);
      this.syncNpcMeshes(this.titleCruiseD);
      this.updateAmbientSnow(dt, cx, cy, -this.titleCruiseD, 11.5);
      this.spinVisibleCoins();
      this.updateBursts(dt);
      this.audio.updateLoop(false, 0, 0, false);
      return;
    }

    if (this.phase !== 'playing') {
      this.updateBursts(dt);
      this.audio.updateLoop(false, 0, 0, false);
      return;
    }

    // Real-time hitstop: freeze simulation physics briefly while shake & hit flash tick
    if (this.sim.hitstopTimer > 0) {
      this.sim.hitstopTimer = Math.max(0, this.sim.hitstopTimer - dt);
      this.updateBursts(dt);
      this.updateCameraTransform(dt, this.sim.steerSmoothed, false);
      return;
    }

    const sim = this.sim;

    // 1) Combine keyboard + virtual joystick steer input
    let kbSteer = 0;
    if (this.heldKeys.has('ArrowLeft') || this.heldKeys.has('KeyA')) kbSteer -= 1;
    if (this.heldKeys.has('ArrowRight') || this.heldKeys.has('KeyD')) kbSteer += 1;
    const rawSteer = Math.max(-1, Math.min(1, kbSteer + this.virtualSteer));
    sim.steerSmoothed = THREE.MathUtils.damp(sim.steerSmoothed, rawSteer, 11, dt);

    // 2) Boost energy & timers
    const wantsBoost =
      this.virtualBoost || this.heldKeys.has('ShiftLeft') || this.heldKeys.has('ShiftRight');
    sim.isBoosting = wantsBoost && sim.boostEnergy > 4;
    if (sim.isBoosting) {
      sim.boostEnergy = Math.max(0, sim.boostEnergy - GAME_CONSTANTS.BOOST_DRAIN_PER_S * dt);
    } else {
      sim.boostEnergy = Math.min(100, sim.boostEnergy + GAME_CONSTANTS.BOOST_REGEN_PER_S * dt);
    }

    if (sim.padBoostTimer > 0) sim.padBoostTimer = Math.max(0, sim.padBoostTimer - dt);
    if (sim.feedBoostTimer > 0) sim.feedBoostTimer = Math.max(0, sim.feedBoostTimer - dt);
    if (sim.eatingAnimTimer > 0) sim.eatingAnimTimer = Math.max(0, sim.eatingAnimTimer - dt);
    if (sim.invulnTimer > 0) sim.invulnTimer = Math.max(0, sim.invulnTimer - dt);
    if (sim.comboTimer > 0) {
      sim.comboTimer = Math.max(0, sim.comboTimer - dt);
      if (sim.comboTimer <= 0) sim.combo = 0;
    }

    // 3) Husky sled stamina drain & trailing ghost bar
    if (this.config.vehicleType === 'husky_sled') {
      const drain =
        sim.isBoosting || sim.padBoostTimer > 0
          ? GAME_CONSTANTS.HUSKY_STAMINA_DRAIN_BOOST
          : GAME_CONSTANTS.HUSKY_STAMINA_DRAIN_BASE;
      sim.huskyStamina = Math.max(0, sim.huskyStamina - drain * dt);
    } else {
      sim.huskyStamina = 100;
    }
    this.huskyStaminaGhost =
      sim.huskyStamina > this.huskyStaminaGhost
        ? sim.huskyStamina
        : THREE.MathUtils.damp(this.huskyStaminaGhost, sim.huskyStamina, 2.2, dt);

    if (this.feedAnimProgress > 0) {
      this.feedAnimProgress += dt * 1.9;
      if (this.feedAnimProgress >= 1) this.feedAnimProgress = 0;
    }

    // 4) Speed & forward/lateral kinematics
    const targetSpeed = computeTargetSpeed(sim, this.config.vehicleType);
    const accelRate = targetSpeed > sim.speed ? 3.8 : 4.2;
    sim.speed = THREE.MathUtils.damp(sim.speed, targetSpeed, accelRate, dt);
    sim.distanceM += sim.speed * dt;
    sim.elapsedS += dt;
    if (this.config.gameMode === 'timed') {
      sim.timeLeftS = Math.max(0, sim.timeLeftS - dt);
    }

    const lateralSpeed = 13.8 + (sim.speed / GAME_CONSTANTS.BASE_CRUISE_SPEED) * 3.2;
    sim.lateral = THREE.MathUtils.clamp(
      sim.lateral + sim.steerSmoothed * lateralSpeed * dt,
      -GAME_CONSTANTS.PLAYER_MAX_LATERAL,
      GAME_CONSTANTS.PLAYER_MAX_LATERAL,
    );

    // 5) Jump buffering, coyote time & gravity
    if (sim.isGrounded) {
      sim.coyoteTimer = GAME_CONSTANTS.COYOTE_TIME_S;
    } else {
      sim.coyoteTimer = Math.max(0, sim.coyoteTimer - dt);
    }
    if (sim.jumpBufferTimer > 0) {
      sim.jumpBufferTimer = Math.max(0, sim.jumpBufferTimer - dt);
      if (sim.coyoteTimer > 0) {
        sim.vy = GAME_CONSTANTS.JUMP_VELOCITY;
        sim.isGrounded = false;
        sim.coyoteTimer = 0;
        sim.jumpBufferTimer = 0;
        this.audio.playJump(false);
      }
    }

    if (!sim.isGrounded) {
      sim.vy -= GAME_CONSTANTS.GRAVITY * dt;
      sim.heightAboveGround += sim.vy * dt;
      if (sim.heightAboveGround <= 0) {
        sim.heightAboveGround = 0;
        if (sim.vy < -5) {
          this.audio.playLand();
          const wx = centerlineX(sim.distanceM) + sim.lateral;
          const wy = terrainHeightAtOffset(sim.lateral, sim.distanceM);
          this.spawnBurst(wx, wy + 0.1, -sim.distanceM, 8, 0xf1f5f9, 4.5);
        }
        sim.vy = 0;
        sim.isGrounded = true;
      }
    }

    // 6) Checkpoints & Timed outcome
    if (advanceCheckpoint(sim, this.config.gameMode)) {
      this.audio.playCheckpoint();
      this.pushNotice(
        `检查点 ${sim.checkpointsCleared}  +${GAME_CONSTANTS.TIMED_CHECKPOINT_BONUS_SECONDS}s`,
        'checkpoint',
        1.8,
      );
      this.emitHud(true);
    }

    // 7) Step NPC racers & collisions/pickups inside active nearby chunks
    if (this.config.gameMode === 'timed' && this.npcs.length > 0) {
      stepNpcPack(this.npcs, dt, sim.elapsedS);
      this.syncNpcMeshes(0);
    }
    this.pruneAndExtendChunks(sim.distanceM);
    this.checkInteractions();
    if (this.phase !== 'playing') {
      return;
    }

    // 8) Check victory / timeout
    const outcome = checkTimedOutcome(sim, this.config.gameMode);
    if (outcome !== 'playing') {
      const { records, isNewRecord } = updateRecordsAfterRun(
        this.records,
        this.config.gameMode,
        outcome,
        sim.elapsedS,
        sim.coins,
        sim.distanceM,
      );
      this.records = records;
      this.newRecordFlag = isNewRecord;
      this.callbacks.onRecordsChange(records);
      this.phase = outcome;
      this.audio.updateLoop(false, 0, 0, false);
      if (outcome === 'victory') this.audio.playVictory();
      else this.audio.playGameOver();
      this.syncBodyState();
      this.emitHud(true);
      return;
    }

    // 9) Camera, vehicles, ambient snow, particles & audio loop
    const speedRatio = sim.speed / GAME_CONSTANTS.BASE_CRUISE_SPEED;
    this.gaitPhase += dt * (4.8 + speedRatio * 7.8);
    this.updateCameraTransform(dt, sim.steerSmoothed, false);
    this.updateVehicles(
      sim.steerSmoothed,
      speedRatio,
      computeHuskyMood(sim),
      !sim.isGrounded,
      sim.isBoosting || sim.padBoostTimer > 0 || sim.feedBoostTimer > 0,
    );

    const worldX = centerlineX(sim.distanceM) + sim.lateral;
    const worldY = terrainHeightAtOffset(sim.lateral, sim.distanceM);
    this.updateAmbientSnow(dt, worldX, worldY, -sim.distanceM, sim.speed);
    this.spinVisibleCoins();
    this.updateBursts(dt);
    this.audio.updateLoop(true, speedRatio, sim.steerSmoothed, !sim.isGrounded);

    // Throttled HUD snapshot updates (<= 10Hz)
    const now = performance.now();
    if (now - this.lastHudEmitMs >= 100) {
      this.emitHud(false);
    }
  }

  private checkInteractions(): void {
    const sim = this.sim;
    const chunkIdx = Math.floor(sim.distanceM / CHUNK_LENGTH);
    const lookBehind = this.chunks.get(chunkIdx - 1);
    const lookCurr = this.chunks.get(chunkIdx);
    const lookNext = this.chunks.get(chunkIdx + 1);
    const candidateChunks = [lookBehind, lookCurr, lookNext].filter(Boolean) as ActiveChunk[];

    for (const chunk of candidateChunks) {
      // Coins (generous carving pickup + slight aerial magnetism)
      for (const coin of chunk.coins) {
        if (coin.collected) continue;
        const dd = Math.abs(coin.def.d - sim.distanceM);
        if (dd > 2.35) continue;
        const dx = Math.abs(coin.def.lateral - sim.lateral);
        const dy = Math.abs(coin.def.heightAboveGround - (sim.heightAboveGround + 0.95));
        if (dx < GAME_CONSTANTS.COIN_MAGNET_RADIUS && dy < 2.2) {
          coin.collected = true;
          coin.mesh.visible = false;
          const combo = applyCoinPickup(sim);
          this.audio.playCoin(combo);
          this.spawnBurst(coin.mesh.position.x, coin.mesh.position.y, coin.mesh.position.z, 6, 0xfbbf24, 4.5);
          this.emitHud(true);
        }
      }

      // Boost pads & Jump ramps
      for (const pad of chunk.pads) {
        if (pad.used) continue;
        const dd = Math.abs(pad.def.d - sim.distanceM);
        const dx = Math.abs(pad.def.lateral - sim.lateral);
        if (dd < pad.def.halfLength + 0.5 && dx < pad.def.halfWidth + 0.55) {
          if (pad.def.kind === 'boost_pad' && sim.heightAboveGround < 1.2) {
            pad.used = true;
            sim.padBoostTimer = GAME_CONSTANTS.PAD_BOOST_DURATION_S;
            sim.speed = Math.max(sim.speed, GAME_CONSTANTS.PAD_BOOST_SPEED * 0.9);
            this.cameraTrauma = Math.min(1, this.cameraTrauma + 0.25);
            this.audio.playBoostPad();
            this.pushNotice('疾速冲刺！', 'boost', 1.1);
            this.emitHud(true);
          } else if (pad.def.kind === 'ramp' && sim.heightAboveGround < 1.5 && sim.vy <= 2) {
            pad.used = true;
            sim.vy = GAME_CONSTANTS.RAMP_LAUNCH_VELOCITY;
            sim.isGrounded = false;
            sim.coyoteTimer = 0;
            this.audio.playJump(true);
          }
        }
      }

      // Obstacles: instant crash game-over in endless mode; pure slowdown in timed mode
      for (const obs of chunk.obstacles) {
        if (obs.hit) continue;
        const dd = Math.abs(obs.def.d - sim.distanceM);
        if (dd > 1.55) continue;
        if (
          doesHitObstacle(
            sim.lateral,
            sim.heightAboveGround,
            obs.def.lateral,
            obs.def.radius,
            obs.def.height,
            obs.def.jumpable,
          )
        ) {
          if (shouldEndRunOnObstacleHit(this.config.gameMode)) {
            obs.hit = true;
            sim.collisionCount += 1;
            sim.combo = 0;
            sim.comboTimer = 0;
            sim.padBoostTimer = 0;
            sim.feedBoostTimer = 0;
            sim.speed = 0;
            this.cameraTrauma = 1;
            this.hitFlashTimer = 0.3;
            this.audio.playHit();
            this.spawnBurst(obs.mesh.position.x, obs.mesh.position.y + 0.8, obs.mesh.position.z, 22, 0xf8fafc, 9.2);
            const { records, isNewRecord } = updateRecordsAfterRun(
              this.records,
              'endless',
              'gameover',
              sim.elapsedS,
              sim.coins,
              sim.distanceM,
            );
            this.records = records;
            this.newRecordFlag = isNewRecord;
            this.callbacks.onRecordsChange(records);
            this.phase = 'gameover';
            this.audio.updateLoop(false, 0, 0, false);
            this.audio.playGameOver();
            this.pushNotice('撞上障碍！', 'hit', 1.4);
            this.syncBodyState();
            this.emitHud(true);
            return;
          }
          if (applyObstacleSlowdown(sim)) {
            obs.hit = true;
            this.cameraTrauma = Math.min(1, this.cameraTrauma + 0.78);
            this.hitFlashTimer = 0.22;
            this.audio.playHit();
            this.spawnBurst(obs.mesh.position.x, obs.mesh.position.y + 0.8, obs.mesh.position.z, 18, 0xf8fafc, 8.5);
            this.pushNotice('碰撞减速！', 'hit', 1.15);
            this.emitHud(true);
          }
        }
      }
    }

    // Rival NPC skier knockdown collisions (clean bypass does not trigger!)
    if (this.config.gameMode === 'timed' && this.npcs.length > 0) {
      for (const npc of this.npcs) {
        if (
          checkPlayerNpcHit(
            sim.distanceM,
            sim.lateral,
            sim.heightAboveGround,
            npc,
            this.config.vehicleType,
          )
        ) {
          applyNpcKnockdown(npc, sim.lateral);
          this.npcKnockdowns += 1;
          // Playful bump: gentle slowdown (much lighter than hitting a rock!)
          sim.speed = Math.max(GAME_CONSTANTS.MIN_SPEED + 4, sim.speed * 0.82);
          sim.hitstopTimer = 0.032;
          this.cameraTrauma = Math.min(1, this.cameraTrauma + 0.42);
          this.audio.playNpcKnockdown();
          const wx = centerlineX(npc.distanceM) + npc.lateral;
          const wy = terrainHeightAtOffset(npc.lateral, npc.distanceM);
          this.spawnBurst(wx, wy + 0.9, -npc.distanceM, 16, 0xf8fafc, 8.0);
          this.pushNotice(`撞倒 ${npc.name}！`, 'boost', 1.2);
          this.emitHud(true);
        }
      }
    }
  }

  private spinVisibleCoins(): void {
    const t = this.elapsed;
    this.chunks.forEach((chunk) => {
      for (const coin of chunk.coins) {
        if (coin.collected) continue;
        coin.mesh.rotation.y = t * 2.8 + coin.def.id * 0.4;
        coin.mesh.position.y = coin.baseY + Math.sin(t * 3.2 + coin.def.id) * 0.14;
      }
    });
  }

  private updateVehicles(
    steer: number,
    speedRatio: number,
    mood: ReturnType<typeof computeHuskyMood>,
    airborne: boolean,
    boosting: boolean,
  ): void {
    if (this.config.vehicleType === 'husky_sled') {
      this.huskyRig.updateAnimation({
        gaitPhase: this.gaitPhase,
        steer,
        mood,
        speedRatio,
        elapsed: this.elapsed,
        feedProgress: this.feedAnimProgress,
        airborne,
      });
    } else if (this.config.vehicleType === 'snowboard') {
      this.snowboardRig.updateAnimation({
        steer,
        carveBob: this.gaitPhase * 0.7,
        airborne,
        boosting,
      });
    } else {
      this.skisRig.updateAnimation({
        gaitPhase: this.gaitPhase,
        steer,
        airborne,
        boosting,
      });
    }
  }

  private updateCameraTransform(
    dt: number,
    steer: number,
    snap: boolean,
    overrideD?: number,
    overrideLat?: number,
  ): void {
    const d = overrideD !== undefined ? overrideD : this.sim.distanceM;
    const lat = overrideLat !== undefined ? overrideLat : this.sim.lateral;
    const hOffset = overrideD !== undefined ? 0 : this.sim.heightAboveGround;

    const worldX = centerlineX(d) + lat;
    const groundY = terrainHeightAtOffset(lat, d);
    const eyeHeight = this.config.vehicleType === 'husky_sled' ? 1.88 : 1.72;
    const targetY = groundY + eyeHeight + hOffset;
    const worldZ = -d;

    this.camera.position.set(worldX, targetY, worldZ);

    // Look down the curving track ahead
    const lookDist = 22;
    const lookX = centerlineX(d + lookDist) + lat * 0.52;
    const lookY = terrainHeightAtOffset(lat * 0.52, d + lookDist) + 1.05 + hOffset * 0.55;
    const lookZ = -(d + lookDist);

    // Follow-cam directional light tight shadow frustum
    this.sunLight.position.set(worldX + 26, targetY + 42, worldZ + 14);
    this.sunLight.target.position.set(worldX, groundY, worldZ - 24);
    this.horizonGroup.position.set(worldX, targetY - 12, worldZ);

    // Dynamic FOV stretch during boost / boost pad rush
    const targetFov =
      this.phase === 'title'
        ? 60
        : this.sim.padBoostTimer > 0
          ? 81
          : this.sim.isBoosting || this.sim.feedBoostTimer > 0
            ? 74
            : 62 + Math.max(0, (this.sim.speed - GAME_CONSTANTS.BASE_CRUISE_SPEED) * 0.5);

    this.cameraFov = snap ? targetFov : THREE.MathUtils.damp(this.cameraFov, targetFov, 6.5, dt);
    if (Math.abs(this.camera.fov - this.cameraFov) > 0.05) {
      this.camera.fov = this.cameraFov;
      this.camera.updateProjectionMatrix();
    }

    // Subtle banking roll & decaying trauma shake
    const targetRoll = -steer * 0.085;
    this.cameraRoll = snap ? targetRoll : THREE.MathUtils.damp(this.cameraRoll, targetRoll, 9.0, dt);

    const shakeMag = this.cameraTrauma * this.cameraTrauma;
    const shakeX = (Math.random() - 0.5) * 0.36 * shakeMag;
    const shakeY = (Math.random() - 0.5) * 0.32 * shakeMag;

    _v1.set(lookX + shakeX, lookY + shakeY, lookZ);
    this.camera.lookAt(_v1);
    this.camera.rotation.z += this.cameraRoll + (Math.random() - 0.5) * 0.06 * shakeMag;
    this.cameraPitch = this.camera.rotation.x;
    void this.cameraPitch;
  }

  private updateAmbientSnow(dt: number, cx: number, cy: number, cz: number, speed: number): void {
    const arr = this.snowPositions;
    const fallSpeed = 3.2;
    const windZ = speed * 0.45;
    for (let i = 0; i < SNOW_FLAKE_COUNT; i++) {
      const ix = i * 3;
      arr[ix] += Math.sin(this.elapsed + i) * 0.6 * dt;
      arr[ix + 1] -= fallSpeed * dt;
      arr[ix + 2] += windZ * dt;

      // Wrap relative to camera position
      if (arr[ix + 1] < cy - 3 || arr[ix + 2] > cz + 4 || arr[ix + 2] < cz - 54) {
        arr[ix] = cx + (Math.random() - 0.5) * 44;
        arr[ix + 1] = cy + 8 + Math.random() * 14;
        arr[ix + 2] = cz - 8 - Math.random() * 44;
      }
    }
    this.snowPoints.geometry.attributes.position.needsUpdate = true;
  }

  private emitHud(force: boolean): void {
    const now = performance.now();
    if (!force && now - this.lastHudEmitMs < 95) return;
    this.lastHudEmitMs = now;

    const sim = this.sim;
    const snapshot: HudSnapshot = {
      phase: this.phase,
      speedKmh: Math.round(sim.speed * GAME_CONSTANTS.SPEED_TO_KMH),
      distanceM: Math.round(sim.distanceM),
      trackLengthM: GAME_CONSTANTS.TIMED_TRACK_LENGTH,
      timeLeftS: Math.max(0, sim.timeLeftS),
      elapsedS: sim.elapsedS,
      checkpointsCleared: sim.checkpointsCleared,
      totalCheckpoints: Math.floor(GAME_CONSTANTS.TIMED_TRACK_LENGTH / GAME_CONSTANTS.TIMED_CHECKPOINT_INTERVAL) - 1,
      coins: sim.coins,
      combo: sim.combo,
      maxCombo: sim.maxCombo,
      boostEnergy: Math.round(sim.boostEnergy),
      padBoostActive: sim.padBoostTimer > 0,
      huskyStamina: Math.round(sim.huskyStamina),
      huskyStaminaGhost: Math.round(this.huskyStaminaGhost),
      huskyMood: computeHuskyMood(sim),
      feedCount: sim.feedCount,
      collisionCount: sim.collisionCount,
      playerRank:
        this.config.gameMode === 'timed' && this.npcs.length > 0
          ? computePlayerRank(sim.distanceM, this.npcs)
          : 1,
      totalRacers:
        this.config.gameMode === 'timed' && this.npcs.length > 0
          ? this.npcs.length + 1
          : 1,
      knockdowns: this.npcKnockdowns,
      newRecord: this.newRecordFlag,
      hitFlash: this.hitFlashTimer > 0,
      noticeText: this.noticeText,
      noticeKind: this.noticeKind,
      lastEventSeq: this.eventSeq,
    };
    this.callbacks.onHudUpdate(snapshot);
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== 'function') {
      this.isTimeoutFrame = true;
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.isTimeoutFrame = true;
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.isTimeoutFrame = true;
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.isTimeoutFrame = true;
    this.frameId = window.setTimeout(poll, 5);
  }

  private scheduleNextFrame(): void {
    if (this.disposed) return;
    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.isTimeoutFrame = false;
      this.frameId = window.requestAnimationFrame(this.tick);
    }
  }

  private tick = (): void => {
    if (this.disposed) return;
    const now = performance.now();
    const rawDt = Math.max(0.001, (now - this.lastFrameTimeMs) / 1000);
    this.lastFrameTimeMs = now;

    this.stepSimulation(rawDt);
    this.renderer.render(this.scene, this.camera);
    this.scheduleNextFrame();
  };

  private handleKeyDown = (e: KeyboardEvent): void => {
    if (e.repeat && (e.code === 'Space' || e.code === 'KeyF' || e.code === 'Escape' || e.code === 'KeyP' || e.code === 'KeyM')) {
      return;
    }

    if (e.code === 'ArrowLeft' || e.code === 'ArrowRight' || e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'ArrowDown') {
      e.preventDefault();
    }

    if (e.code === 'KeyM') {
      this.audio.setMuted(!this.audio.isMuted());
      this.config.muted = this.audio.isMuted();
      this.emitHud(true);
      return;
    }

    if (this.phase === 'title' && (e.code === 'Enter' || e.code === 'Space')) {
      this.startRun();
      return;
    }

    if ((this.phase === 'playing' || this.phase === 'paused') && (e.code === 'Escape' || e.code === 'KeyP')) {
      this.togglePause();
      return;
    }

    if (this.phase === 'playing') {
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        this.triggerJump();
      } else if (e.code === 'KeyF') {
        this.triggerFeed();
      }
      this.heldKeys.add(e.code);
    }
  };

  private handleKeyUp = (e: KeyboardEvent): void => {
    this.heldKeys.delete(e.code);
  };

  private handleBlurOrHidden = (): void => {
    this.heldKeys.clear();
    this.virtualSteer = 0;
    this.virtualBoost = false;
  };

  private handleResize = (): void => {
    const width = Math.max(1, this.container.clientWidth || window.innerWidth);
    const height = Math.max(1, this.container.clientHeight || window.innerHeight);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  };

  private handleContextLost = (e: Event): void => {
    e.preventDefault();
    this.cancelPendingFrame();
  };

  private handleContextRestored = (): void => {
    this.lastFrameTimeMs = performance.now();
    this.scheduleNextFrame();
  };

  private bindEvents(): void {
    window.addEventListener('keydown', this.handleKeyDown, { passive: false });
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('blur', this.handleBlurOrHidden);
    document.addEventListener('visibilitychange', this.handleBlurOrHidden);
    this.renderer.domElement.addEventListener('webglcontextlost', this.handleContextLost);
    this.renderer.domElement.addEventListener('webglcontextrestored', this.handleContextRestored);

    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(this.handleResize);
      this.resizeObserver.observe(this.container);
    } else {
      window.addEventListener('resize', this.handleResize);
    }
    void this.pointerIdSteer;
  }

  private cancelPendingFrame(): void {
    if (this.frameId) {
      if (this.isTimeoutFrame) window.clearTimeout(this.frameId);
      else window.cancelAnimationFrame(this.frameId);
      this.frameId = 0;
    }
  }

  public dispose(): void {
    this.disposed = true;
    this.cancelPendingFrame();
    this.audio.dispose();

    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('blur', this.handleBlurOrHidden);
    document.removeEventListener('visibilitychange', this.handleBlurOrHidden);
    this.renderer.domElement.removeEventListener('webglcontextlost', this.handleContextLost);
    this.renderer.domElement.removeEventListener('webglcontextrestored', this.handleContextRestored);
    this.resizeObserver?.disconnect();
    window.removeEventListener('resize', this.handleResize);

    this.clearChunks();
    this.clearNpcMeshes();
    this.aurora.dispose();
    this.textures.dispose();
    this.mats.dispose();
    this.terrainMatSunny.dispose();
    this.terrainMatAurora.dispose();
    this.envTexture.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentElement === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}

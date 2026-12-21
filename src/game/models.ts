import * as THREE from 'three';
import type { DogBreed } from './npc';
import type { ProceduralTexturePack } from './textures';
import type { HuskyMood, ObstacleKind, SceneTheme, VehicleType } from './types';

export interface HuskySledRigHandle {
  group: THREE.Group;
  huskyGroup: THREE.Group;
  headPivot: THREE.Group;
  tailPivot: THREE.Group;
  tongueMesh: THREE.Mesh;
  leftEarPivot: THREE.Group;
  rightEarPivot: THREE.Group;
  legs: THREE.Group[];
  leftRope: THREE.Mesh;
  rightRope: THREE.Mesh;
  treatBone: THREE.Group;
  updateAnimation: (params: {
    gaitPhase: number;
    steer: number;
    mood: HuskyMood;
    speedRatio: number;
    elapsed: number;
    feedProgress: number; // 0 = hidden, 0..1 = flying arc from sled to husky
    airborne: boolean;
  }) => void;
}

export interface SnowboardRigHandle {
  group: THREE.Group;
  boardGroup: THREE.Group;
  updateAnimation: (params: {
    steer: number;
    carveBob: number;
    airborne: boolean;
    boosting: boolean;
  }) => void;
}

export interface SkisRigHandle {
  group: THREE.Group;
  leftSki: THREE.Group;
  rightSki: THREE.Group;
  leftPole: THREE.Group;
  rightPole: THREE.Group;
  updateAnimation: (params: {
    gaitPhase: number;
    steer: number;
    airborne: boolean;
    boosting: boolean;
  }) => void;
}

export interface MaterialBank {
  wood: THREE.MeshStandardMaterial;
  woodDark: THREE.MeshStandardMaterial;
  steel: THREE.MeshStandardMaterial;
  snowCap: THREE.MeshStandardMaterial;
  pineDark: THREE.MeshStandardMaterial;
  pineMid: THREE.MeshStandardMaterial;
  rock: THREE.MeshStandardMaterial;
  barrier: THREE.MeshStandardMaterial;
  coinGold: THREE.MeshStandardMaterial;
  boostMatSunny: THREE.MeshStandardMaterial;
  boostMatAurora: THREE.MeshStandardMaterial;
  contactShadowMat: THREE.MeshBasicMaterial;
  lampPostWood: THREE.MeshStandardMaterial;
  lampGlow: THREE.MeshStandardMaterial;
  huskyCoatDark: THREE.MeshStandardMaterial;
  huskyCoatLight: THREE.MeshStandardMaterial;
  huskyNose: THREE.MeshStandardMaterial;
  huskyEyeBlue: THREE.MeshStandardMaterial;
  huskyPupil: THREE.MeshStandardMaterial;
  huskyTongue: THREE.MeshStandardMaterial;
  huskyBandana: THREE.MeshStandardMaterial;
  ropeMat: THREE.MeshStandardMaterial;
  scarfRed: THREE.MeshStandardMaterial;
  carrotOrange: THREE.MeshStandardMaterial;
  dispose: () => void;
}

export function createMaterialBank(textures: ProceduralTexturePack): MaterialBank {
  const bank: MaterialBank = {
    wood: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.woodAlbedo,
      bumpMap: textures.woodBump,
      bumpScale: 0.04,
      roughness: 0.78,
      metalness: 0.04,
    }),
    woodDark: new THREE.MeshStandardMaterial({
      color: 0x5c3820,
      bumpMap: textures.woodBump,
      bumpScale: 0.03,
      roughness: 0.85,
      metalness: 0.04,
    }),
    steel: new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      roughness: 0.24,
      metalness: 0.88,
    }),
    snowCap: new THREE.MeshStandardMaterial({
      color: 0xf1f7fd,
      roughness: 0.72,
      metalness: 0.02,
    }),
    pineDark: new THREE.MeshStandardMaterial({
      color: 0x1e4d3b,
      roughness: 0.88,
      metalness: 0.0,
    }),
    pineMid: new THREE.MeshStandardMaterial({
      color: 0x2a664b,
      roughness: 0.84,
      metalness: 0.0,
    }),
    rock: new THREE.MeshStandardMaterial({
      color: 0x64748b,
      roughness: 0.9,
      metalness: 0.08,
    }),
    barrier: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.barrierStripe,
      roughness: 0.45,
      metalness: 0.08,
    }),
    coinGold: new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xb45309,
      emissiveIntensity: 0.35,
      roughness: 0.22,
      metalness: 0.92,
    }),
    boostMatSunny: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.boostChevronSunny,
      emissive: 0xf97316,
      emissiveMap: textures.boostChevronSunny,
      emissiveIntensity: 0.75,
      roughness: 0.3,
      metalness: 0.15,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
    boostMatAurora: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.boostChevronAurora,
      emissive: 0x10b981,
      emissiveMap: textures.boostChevronAurora,
      emissiveIntensity: 1.05,
      roughness: 0.25,
      metalness: 0.2,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
    contactShadowMat: new THREE.MeshBasicMaterial({
      map: textures.contactShadow,
      transparent: true,
      depthWrite: false,
      opacity: 0.46,
    }),
    lampPostWood: new THREE.MeshStandardMaterial({
      color: 0x475569,
      roughness: 0.65,
      metalness: 0.45,
    }),
    lampGlow: new THREE.MeshStandardMaterial({
      color: 0xfef3c7,
      emissive: 0xf59e0b,
      emissiveIntensity: 2.0,
      roughness: 0.2,
      metalness: 0.0,
    }),
    huskyCoatDark: new THREE.MeshStandardMaterial({
      color: 0x475569,
      roughness: 0.9,
      metalness: 0.0,
    }),
    huskyCoatLight: new THREE.MeshStandardMaterial({
      color: 0xf1f5f9,
      roughness: 0.88,
      metalness: 0.0,
    }),
    huskyNose: new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.26,
      metalness: 0.08,
    }),
    huskyEyeBlue: new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      emissive: 0x0284c7,
      emissiveIntensity: 0.18,
      roughness: 0.12,
      metalness: 0.05,
    }),
    huskyPupil: new THREE.MeshStandardMaterial({
      color: 0x090d16,
      roughness: 0.12,
      metalness: 0.1,
    }),
    huskyTongue: new THREE.MeshStandardMaterial({
      color: 0xfb7185,
      roughness: 0.35,
      metalness: 0.0,
    }),
    huskyBandana: new THREE.MeshStandardMaterial({
      color: 0xf97316,
      roughness: 0.68,
      metalness: 0.0,
    }),
    ropeMat: new THREE.MeshStandardMaterial({
      color: 0xd6b384,
      roughness: 0.85,
      metalness: 0.0,
    }),
    scarfRed: new THREE.MeshStandardMaterial({
      color: 0xe11d48,
      roughness: 0.82,
      metalness: 0.0,
    }),
    carrotOrange: new THREE.MeshStandardMaterial({
      color: 0xf97316,
      roughness: 0.72,
      metalness: 0.0,
    }),
    dispose: () => {
      Object.values(bank).forEach((val) => {
        if (val instanceof THREE.Material) val.dispose();
      });
    },
  };
  return bank;
}

/**
 * First-person goofy Husky & wooden sled rig anchored cleanly in the lower 20-24% of view.
 */
export function buildHuskySledRig(mats: MaterialBank): HuskySledRigHandle {
  const group = new THREE.Group();

  // --- Wooden sled front frame (visible at very bottom edge) ---
  const sledGroup = new THREE.Group();
  sledGroup.position.set(0, -1.08, -1.55);

  const runnerCurveL = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.52, -0.05, 0.8),
    new THREE.Vector3(-0.52, -0.05, -0.45),
    new THREE.Vector3(-0.52, 0.12, -0.82),
    new THREE.Vector3(-0.52, 0.38, -0.96),
  ]);
  const runnerCurveR = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.52, -0.05, 0.8),
    new THREE.Vector3(0.52, -0.05, -0.45),
    new THREE.Vector3(0.52, 0.12, -0.82),
    new THREE.Vector3(0.52, 0.38, -0.96),
  ]);
  const runnerGeoL = new THREE.TubeGeometry(runnerCurveL, 14, 0.048, 8, false);
  const runnerGeoR = new THREE.TubeGeometry(runnerCurveR, 14, 0.048, 8, false);
  sledGroup.add(new THREE.Mesh(runnerGeoL, mats.steel));
  sledGroup.add(new THREE.Mesh(runnerGeoR, mats.steel));

  // Front wooden brushbow bumper
  const bowCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.52, 0.34, -0.86),
    new THREE.Vector3(-0.32, 0.43, -1.02),
    new THREE.Vector3(0.0, 0.45, -1.06),
    new THREE.Vector3(0.32, 0.43, -1.02),
    new THREE.Vector3(0.52, 0.34, -0.86),
  ]);
  const brushBow = new THREE.Mesh(new THREE.TubeGeometry(bowCurve, 14, 0.042, 8, false), mats.wood);
  sledGroup.add(brushBow);

  // Deck slats
  const slatGeo = new THREE.BoxGeometry(0.92, 0.045, 0.14);
  for (let i = 0; i < 5; i++) {
    const slat = new THREE.Mesh(slatGeo, i % 2 === 0 ? mats.wood : mats.woodDark);
    slat.position.set(0, 0.08, -0.58 + i * 0.24);
    sledGroup.add(slat);
  }

  // Front angled uprights
  const postGeo = new THREE.CylinderGeometry(0.032, 0.035, 0.42, 8);
  for (const sx of [-0.46, 0.46]) {
    const post = new THREE.Mesh(postGeo, mats.wood);
    post.position.set(sx, 0.22, -0.58);
    post.rotation.x = -0.35;
    sledGroup.add(post);
  }
  const handleBar = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 1.02, 10), mats.woodDark);
  handleBar.rotation.z = Math.PI / 2;
  handleBar.position.set(0, 0.41, -0.68);
  sledGroup.add(handleBar);

  // Side rail accent metal trim
  const brassTrim = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.16, 10), mats.coinGold);
  brassTrim.rotation.z = Math.PI / 2;
  brassTrim.position.set(0, 0.41, -0.68);
  sledGroup.add(brassTrim);

  group.add(sledGroup);

  // --- Goofy Husky pulling ahead ---
  const huskyGroup = new THREE.Group();
  huskyGroup.position.set(0, -1.08, -3.55);

  // Soft contact shadow directly beneath the Husky
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(0.66, 20), mats.contactShadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -0.02;
  huskyGroup.add(shadow);

  // Plump torso (primary silhouette)
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.30, 0.62, 10, 14), mats.huskyCoatDark);
  torso.rotation.x = Math.PI / 2;
  torso.position.set(0, 0.48, 0);
  torso.castShadow = true;
  huskyGroup.add(torso);

  // Cream belly & chest fluff
  const belly = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.56, 8, 12), mats.huskyCoatLight);
  belly.rotation.x = Math.PI / 2;
  belly.position.set(0, 0.41, -0.04);
  huskyGroup.add(belly);

  // Fluffy shoulder ruff + red/orange bandana collar
  const ruff = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 12), mats.huskyCoatLight);
  ruff.scale.set(1.06, 0.92, 0.85);
  ruff.position.set(0, 0.56, -0.34);
  huskyGroup.add(ruff);

  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.052, 8, 18), mats.huskyBandana);
  collar.rotation.x = Math.PI / 2 + 0.3;
  collar.position.set(0, 0.60, -0.36);
  huskyGroup.add(collar);

  // Leather harness strap across back
  const strap = new THREE.Mesh(new THREE.TorusGeometry(0.305, 0.028, 6, 18), mats.woodDark);
  strap.position.set(0, 0.48, -0.1);
  huskyGroup.add(strap);

  // --- Articulated head (with goofy tilted ears, eyes, and wagging tongue!) ---
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.72, -0.44);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.25, 16, 14), mats.huskyCoatDark);
  skull.scale.set(1.05, 0.95, 1.0);
  headPivot.add(skull);

  // Cream facial mask cheeks
  const faceMask = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 12), mats.huskyCoatLight);
  faceMask.scale.set(1.02, 0.86, 0.78);
  faceMask.position.set(0, -0.04, -0.09);
  headPivot.add(faceMask);

  // Snout + shiny black nose
  const snout = new THREE.Mesh(new THREE.CapsuleGeometry(0.088, 0.14, 6, 10), mats.huskyCoatLight);
  snout.rotation.x = Math.PI / 2;
  snout.position.set(0, -0.06, -0.24);
  headPivot.add(snout);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 8), mats.huskyNose);
  nose.scale.set(1.15, 0.8, 0.9);
  nose.position.set(0, -0.02, -0.35);
  headPivot.add(nose);

  // Goofy ice-blue eyes on front/sides of head (visible when Husky looks back!)
  const eyeGeo = new THREE.SphereGeometry(0.048, 10, 8);
  const pupilGeo = new THREE.SphereGeometry(0.026, 8, 6);
  const leftEye = new THREE.Mesh(eyeGeo, mats.huskyEyeBlue);
  leftEye.position.set(-0.095, 0.06, -0.20);
  const leftPupil = new THREE.Mesh(pupilGeo, mats.huskyPupil);
  leftPupil.position.set(-0.082, 0.062, -0.24); // slightly cross-eyed!
  headPivot.add(leftEye, leftPupil);

  const rightEye = new THREE.Mesh(eyeGeo, mats.huskyEyeBlue);
  rightEye.scale.setScalar(1.16); // goofy slightly bigger right eye!
  rightEye.position.set(0.098, 0.068, -0.20);
  const rightPupil = new THREE.Mesh(pupilGeo, mats.huskyPupil);
  rightPupil.position.set(0.092, 0.058, -0.244);
  headPivot.add(rightEye, rightPupil);

  // Floppy pink tongue (peeks out cheerfully from the side of muzzle!)
  const tongueGeo = new THREE.CapsuleGeometry(0.036, 0.13, 6, 8);
  const tongueMesh = new THREE.Mesh(tongueGeo, mats.huskyTongue);
  tongueMesh.position.set(0.065, -0.145, -0.25);
  tongueMesh.rotation.set(0.75, 0, -0.45);
  headPivot.add(tongueMesh);

  // Asymmetric goofy pointed ears (left perked straight, right slightly floppy/tilted!)
  const earOuterGeo = new THREE.ConeGeometry(0.085, 0.22, 6);
  const earInnerGeo = new THREE.ConeGeometry(0.048, 0.14, 6);

  const leftEarPivot = new THREE.Group();
  leftEarPivot.position.set(-0.15, 0.19, 0.02);
  const leftEarOuter = new THREE.Mesh(earOuterGeo, mats.huskyCoatDark);
  leftEarOuter.position.y = 0.09;
  const leftEarInner = new THREE.Mesh(earInnerGeo, mats.huskyTongue);
  leftEarInner.position.set(0, 0.075, -0.042);
  leftEarPivot.add(leftEarOuter, leftEarInner);
  headPivot.add(leftEarPivot);

  const rightEarPivot = new THREE.Group();
  rightEarPivot.position.set(0.15, 0.18, 0.02);
  rightEarPivot.rotation.z = -0.34; // unmistakable goofy tilted ear!
  const rightEarOuter = new THREE.Mesh(earOuterGeo, mats.huskyCoatDark);
  rightEarOuter.position.y = 0.09;
  const rightEarInner = new THREE.Mesh(earInnerGeo, mats.huskyTongue);
  rightEarInner.position.set(0, 0.075, -0.042);
  rightEarPivot.add(rightEarOuter, rightEarInner);
  headPivot.add(rightEarPivot);

  huskyGroup.add(headPivot);

  // --- Fluffy curled bushy tail ---
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.56, 0.44);
  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, 0.22, 0.16),
    new THREE.Vector3(0, 0.44, 0.04),
    new THREE.Vector3(0, 0.36, -0.14),
  ]);
  const tailMain = new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 12, 0.088, 8, false), mats.huskyCoatDark);
  const tailTip = new THREE.Mesh(new THREE.SphereGeometry(0.10, 10, 8), mats.huskyCoatLight);
  tailTip.position.set(0, 0.38, -0.11);
  tailPivot.add(tailMain, tailTip);
  huskyGroup.add(tailPivot);

  // --- 4 Articulated Running Legs ---
  const legs: THREE.Group[] = [];
  const legOffsets: Array<[number, number, number]> = [
    [-0.17, 0.32, -0.26], // front left
    [0.17, 0.32, -0.26],  // front right
    [-0.18, 0.32, 0.26],  // back left
    [0.18, 0.32, 0.26],   // back right
  ];
  const legGeo = new THREE.CapsuleGeometry(0.068, 0.22, 6, 8);
  const pawGeo = new THREE.SphereGeometry(0.075, 8, 6);
  legOffsets.forEach(([lx, ly, lz]) => {
    const legPivot = new THREE.Group();
    legPivot.position.set(lx, ly, lz);
    const upper = new THREE.Mesh(legGeo, mats.huskyCoatDark);
    upper.position.y = -0.12;
    const paw = new THREE.Mesh(pawGeo, mats.huskyCoatLight);
    paw.scale.set(1.0, 0.72, 1.32);
    paw.position.set(0, -0.26, -0.03);
    legPivot.add(upper, paw);
    huskyGroup.add(legPivot);
    legs.push(legPivot);
  });

  group.add(huskyGroup);

  // --- Twin braided harness tow ropes ---
  const ropeGeo = new THREE.CylinderGeometry(0.015, 0.015, 1, 6);
  ropeGeo.rotateX(Math.PI / 2);
  const leftRope = new THREE.Mesh(ropeGeo, mats.ropeMat);
  const rightRope = new THREE.Mesh(ropeGeo, mats.ropeMat);
  group.add(leftRope, rightRope);

  // --- Flying 3D Kibble Bone Treat ---
  const treatBone = new THREE.Group();
  treatBone.visible = false;
  const boneMat = new THREE.MeshStandardMaterial({
    color: 0xfde68a,
    emissive: 0xd97706,
    emissiveIntensity: 0.25,
    roughness: 0.45,
    metalness: 0.05,
  });
  const boneShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.22, 8), boneMat);
  boneShaft.rotation.z = Math.PI / 2;
  treatBone.add(boneShaft);
  const knobGeo = new THREE.SphereGeometry(0.056, 8, 6);
  for (const sx of [-0.11, 0.11]) {
    for (const sy of [-0.035, 0.035]) {
      const knob = new THREE.Mesh(knobGeo, boneMat);
      knob.position.set(sx, sy, 0);
      treatBone.add(knob);
    }
  }
  group.add(treatBone);

  const _ropeStart = new THREE.Vector3();
  const _ropeEnd = new THREE.Vector3();
  const _ropeMid = new THREE.Vector3();
  const _ropeDir = new THREE.Vector3();
  const _zAxis = new THREE.Vector3(0, 0, 1);

  const updateRope = (rope: THREE.Mesh, x1: number, y1: number, z1: number, x2: number, y2: number, z2: number) => {
    _ropeStart.set(x1, y1, z1);
    _ropeEnd.set(x2, y2, z2);
    _ropeMid.addVectors(_ropeStart, _ropeEnd).multiplyScalar(0.5);
    _ropeDir.subVectors(_ropeEnd, _ropeStart);
    const len = _ropeDir.length();
    if (len > 0.001) {
      _ropeDir.divideScalar(len);
      rope.quaternion.setFromUnitVectors(_zAxis, _ropeDir);
    }
    rope.position.copy(_ropeMid);
    rope.scale.set(1, 1, len);
  };

  return {
    group,
    huskyGroup,
    headPivot,
    tailPivot,
    tongueMesh,
    leftEarPivot,
    rightEarPivot,
    legs,
    leftRope,
    rightRope,
    treatBone,
    updateAnimation: ({ gaitPhase, steer, mood, speedRatio, elapsed, feedProgress, airborne }) => {
      // Shift Husky laterally ahead into turns so steering feels lively and pulled!
      const huskyLat = steer * 0.48;
      const bounce = airborne ? 0.14 : Math.abs(Math.sin(gaitPhase * 2)) * (0.055 + speedRatio * 0.04);
      huskyGroup.position.x = huskyLat;
      huskyGroup.position.y = -1.08 + bounce;
      huskyGroup.rotation.y = -steer * 0.34;
      huskyGroup.rotation.z = -steer * 0.16;

      // Sled tilts slightly with carving
      sledGroup.rotation.z = -steer * 0.1;
      sledGroup.rotation.y = -steer * 0.08;

      // Connect tow ropes seamlessly between sled uprights & husky harness
      updateRope(
        leftRope,
        sledGroup.position.x - 0.34,
        sledGroup.position.y + 0.31,
        sledGroup.position.z - 0.88,
        huskyGroup.position.x - 0.21,
        huskyGroup.position.y + 0.46,
        huskyGroup.position.z + 0.14,
      );
      updateRope(
        rightRope,
        sledGroup.position.x + 0.34,
        sledGroup.position.y + 0.31,
        sledGroup.position.z - 0.88,
        huskyGroup.position.x + 0.21,
        huskyGroup.position.y + 0.46,
        huskyGroup.position.z + 0.14,
      );

      // Leg gallop animation synced to traveled distance
      const amp = airborne ? 0.35 : 0.48 + Math.min(0.42, speedRatio * 0.35);
      legs[0].rotation.x = Math.sin(gaitPhase) * amp;
      legs[1].rotation.x = Math.sin(gaitPhase + 0.55) * amp;
      legs[2].rotation.x = Math.sin(gaitPhase + Math.PI) * amp;
      legs[3].rotation.x = Math.sin(gaitPhase + Math.PI + 0.55) * amp;

      // Tail wags super fast when happy or eating!
      const wagSpeed = mood === 'eating' ? 18 : mood === 'happy' ? 11 : mood === 'tired' ? 2.5 : 6.5;
      const wagAmp = mood === 'eating' ? 0.55 : mood === 'tired' ? 0.14 : 0.36;
      tailPivot.rotation.z = Math.sin(elapsed * wagSpeed) * wagAmp;
      tailPivot.rotation.x = mood === 'tired' ? -0.6 : 0.08 + Math.sin(gaitPhase * 2) * 0.08;

      // Goofy head turn: occasionally peeks back at the player, and always looks back happily while eating!
      const peekWave = Math.sin(elapsed * 0.9);
      const wantsPeek = mood === 'eating' || mood === 'tired' || peekWave > 0.82;
      const targetYaw = wantsPeek
        ? (mood === 'eating' ? 2.15 : mood === 'tired' ? 1.85 : 1.55) * (Math.sin(elapsed * 0.45) >= 0 ? 1 : -1)
        : -steer * 0.22;
      headPivot.rotation.y += (targetYaw - headPivot.rotation.y) * 0.08;
      headPivot.rotation.x =
        mood === 'tired'
          ? -0.22 + Math.sin(elapsed * 5.2) * 0.08
          : mood === 'eating'
            ? 0.12 + Math.sin(elapsed * 16) * 0.14
            : Math.sin(gaitPhase * 2) * 0.06;

      // Ears perk / droop with mood
      const earDroop = mood === 'tired' ? 0.72 : 0;
      leftEarPivot.rotation.x = -earDroop + Math.sin(gaitPhase * 2) * 0.12;
      rightEarPivot.rotation.x = -earDroop + Math.sin(gaitPhase * 2 + 0.5) * 0.14;
      rightEarPivot.rotation.z = -0.34 - (mood === 'tired' ? 0.35 : 0);

      // Wagging floppy pink tongue
      tongueMesh.rotation.z = -0.45 + Math.sin(elapsed * (mood === 'tired' ? 11 : 7)) * 0.24;
      const tongueScale = mood === 'tired' ? 1.38 : mood === 'eating' ? 1.15 : 0.95;
      tongueMesh.scale.set(1, tongueScale, 1);

      // Flying kibble treat parabola from sled toward Husky mouth
      if (feedProgress > 0 && feedProgress < 1) {
        treatBone.visible = true;
        const t = feedProgress;
        treatBone.position.set(
          THREE.MathUtils.lerp(0, huskyGroup.position.x, t),
          THREE.MathUtils.lerp(-0.65, huskyGroup.position.y + 0.72, t) + Math.sin(t * Math.PI) * 0.95,
          THREE.MathUtils.lerp(-1.4, huskyGroup.position.z - 0.1, t),
        );
        treatBone.rotation.set(t * Math.PI * 5, t * Math.PI * 3, t * Math.PI * 2);
        const s = 1 - t * 0.35;
        treatBone.scale.setScalar(s);
      } else {
        treatBone.visible = false;
      }
    },
  };
}

/**
 * First-person carved snowboard nose & bindings anchored at bottom of viewport.
 */
export function buildSnowboardRig(textures: ProceduralTexturePack, mats: MaterialBank): SnowboardRigHandle {
  const group = new THREE.Group();
  const boardGroup = new THREE.Group();
  boardGroup.position.set(0, -1.04, -1.55);

  const deckShape = new THREE.Shape();
  deckShape.moveTo(-0.34, -0.85);
  deckShape.quadraticCurveTo(-0.36, 0.15, -0.28, 0.65);
  deckShape.quadraticCurveTo(0, 1.04, 0.28, 0.65);
  deckShape.quadraticCurveTo(0.36, 0.15, 0.34, -0.85);
  deckShape.closePath();

  const deckGeo = new THREE.ExtrudeGeometry(deckShape, {
    depth: 0.045,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.016,
    bevelSegments: 2,
  });
  // Normalize UVs cleanly across the snowboard deck face
  const pos = deckGeo.attributes.position;
  const uvs = deckGeo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i);
    const py = pos.getY(i);
    uvs.setXY(i, (px + 0.38) / 0.76, (py + 0.85) / 1.9);
  }
  uvs.needsUpdate = true;

  const deckMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.snowboardDeck,
    roughness: 0.26,
    metalness: 0.22,
  });

  const deckMesh = new THREE.Mesh(deckGeo, deckMat);
  deckMesh.rotation.x = -Math.PI / 2 + 0.14; // tilted gently upward so rider sees the nose carving
  boardGroup.add(deckMesh);

  // Brushed metal edge rim bar near nose
  const noseRim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.016, 6, 16, Math.PI), mats.steel);
  noseRim.rotation.x = -Math.PI / 2 + 0.14;
  noseRim.position.set(0, 0.14, -0.68);
  boardGroup.add(noseRim);

  // Twin front/back bindings & winter boot silhouettes
  const bootMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.78, metalness: 0.05 });
  const strapMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.42, metalness: 0.15 });
  for (const bz of [-0.14, 0.36]) {
    const binding = new THREE.Group();
    binding.position.set(0, 0.05 - bz * 0.14, bz);
    binding.rotation.y = bz < 0 ? 0.26 : -0.14;
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.03, 0.34), mats.steel);
    const boot = new THREE.Mesh(new THREE.CapsuleGeometry(0.105, 0.18, 6, 10), bootMat);
    boot.rotation.x = Math.PI / 2;
    boot.position.set(0, 0.12, 0.02);
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.05, 0.07), strapMat);
    strap.position.set(0, 0.15, -0.02);
    binding.add(base, boot, strap);
    boardGroup.add(binding);
  }

  group.add(boardGroup);

  return {
    group,
    boardGroup,
    updateAnimation: ({ steer, carveBob, airborne, boosting }) => {
      boardGroup.rotation.y = -steer * 0.28 + (airborne ? Math.sin(carveBob) * 0.06 : 0);
      boardGroup.rotation.z = -steer * 0.22;
      boardGroup.rotation.x = (airborne ? 0.14 : 0) + (boosting ? -0.05 : 0);
      boardGroup.position.x = steer * 0.18;
      boardGroup.position.y = -1.04 + Math.sin(carveBob) * (airborne ? 0.02 : 0.035);
    },
  };
}

/**
 * First-person twin carving skis & carbon poles with snow baskets and gloves.
 */
export function buildSkisRig(mats: MaterialBank): SkisRigHandle {
  const group = new THREE.Group();

  const skiTopMat = new THREE.MeshStandardMaterial({
    color: 0x0284c7,
    roughness: 0.26,
    metalness: 0.35,
  });
  const skiStripeMat = new THREE.MeshStandardMaterial({
    color: 0xf97316,
    roughness: 0.32,
    metalness: 0.2,
  });
  const gloveMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.72,
    metalness: 0.08,
  });

  const makeSki = (x: number): THREE.Group => {
    const ski = new THREE.Group();
    ski.position.set(x, -1.02, -1.65);

    const body = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.028, 1.35), skiTopMat);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.032, 1.2), skiStripeMat);
    const edge = new THREE.Mesh(new THREE.BoxGeometry(0.175, 0.015, 1.36), mats.steel);
    edge.position.y = -0.012;

    // Curved upturned ski tip
    const tipCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, -0.66),
      new THREE.Vector3(0, 0.06, -0.82),
      new THREE.Vector3(0, 0.20, -0.94),
    ]);
    const tip = new THREE.Mesh(new THREE.TubeGeometry(tipCurve, 10, 0.072, 6, false), skiStripeMat);
    tip.scale.set(1.05, 0.28, 1);

    const binding = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.07, 0.26), gloveMat);
    binding.position.set(0, 0.04, 0.28);

    ski.add(body, stripe, edge, tip, binding);
    return ski;
  };

  const leftSki = makeSki(-0.29);
  const rightSki = makeSki(0.29);
  group.add(leftSki, rightSki);

  const makePole = (side: -1 | 1): THREE.Group => {
    const pole = new THREE.Group();
    pole.position.set(side * 0.72, -0.58, -1.02);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.01, 1.12, 8), mats.steel);
    shaft.rotation.x = Math.PI * 0.36;
    shaft.position.set(0, -0.18, -0.35);

    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.028, 0.16, 8), mats.scarfRed);
    grip.rotation.x = Math.PI * 0.36;
    grip.position.set(0, 0.01, -0.01);

    const glove = new THREE.Mesh(new THREE.SphereGeometry(0.088, 10, 8), gloveMat);
    glove.scale.set(0.95, 0.9, 1.2);
    glove.position.set(side * -0.02, 0.02, 0.02);

    const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.016, 10), mats.scarfRed);
    basket.rotation.x = Math.PI * 0.36;
    basket.position.set(0, -0.38, -0.76);

    pole.add(shaft, grip, glove, basket);
    return pole;
  };

  const leftPole = makePole(-1);
  const rightPole = makePole(1);
  group.add(leftPole, rightPole);

  return {
    group,
    leftSki,
    rightSki,
    leftPole,
    rightPole,
    updateAnimation: ({ gaitPhase, steer, airborne, boosting }) => {
      const lean = -steer * 0.28;
      leftSki.rotation.z = lean;
      rightSki.rotation.z = lean;
      leftSki.rotation.y = -steer * 0.24;
      rightSki.rotation.y = -steer * 0.24;
      leftSki.position.x = -0.29 + steer * 0.12;
      rightSki.position.x = 0.29 + steer * 0.12;
      leftSki.rotation.x = airborne ? 0.16 : 0;
      rightSki.rotation.x = airborne ? 0.16 : 0;

      const poleSwing = boosting ? Math.sin(gaitPhase * 1.4) * 0.35 : Math.sin(gaitPhase * 0.8) * 0.12;
      leftPole.rotation.x = poleSwing - (boosting ? 0.18 : 0);
      rightPole.rotation.x = -poleSwing - (boosting ? 0.18 : 0);
      leftPole.rotation.z = 0.12 + steer * 0.16;
      rightPole.rotation.z = -0.12 + steer * 0.16;
    },
  };
}

/**
 * Multi-tier snow-covered alpine pine tree (grounded at bottom-center y=0).
 */
export function buildPineTree(mats: MaterialBank): THREE.Group {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 1.5, 7), mats.woodDark);
  trunk.position.y = 0.75;
  trunk.castShadow = true;
  g.add(trunk);

  const tiers = [
    { y: 2.0, r: 1.55, h: 1.9, mat: mats.pineDark },
    { y: 3.1, r: 1.22, h: 1.75, mat: mats.pineMid },
    { y: 4.1, r: 0.85, h: 1.55, mat: mats.pineDark },
  ];
  for (const t of tiers) {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(t.r, t.h, 8), t.mat);
    cone.position.y = t.y;
    cone.castShadow = true;
    g.add(cone);

    const snow = new THREE.Mesh(new THREE.ConeGeometry(t.r * 0.72, t.h * 0.42, 8), mats.snowCap);
    snow.position.y = t.y + t.h * 0.31;
    g.add(snow);
  }
  return g;
}

export function buildObstacleMesh(kind: ObstacleKind, mats: MaterialBank): THREE.Group {
  const g = new THREE.Group();

  // Contact shadow disc grounded just above snow
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(kind === 'log' || kind === 'barrier' ? 1.85 : 1.35, 16), mats.contactShadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.03;
  g.add(shadow);

  if (kind === 'rock') {
    const main = new THREE.Mesh(new THREE.DodecahedronGeometry(1.15, 0), mats.rock);
    main.scale.set(1.12, 0.92, 0.98);
    main.position.y = 0.72;
    main.castShadow = true;
    const sub = new THREE.Mesh(new THREE.DodecahedronGeometry(0.68, 0), mats.rock);
    sub.position.set(0.75, 0.38, 0.35);
    sub.castShadow = true;
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.95, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.45), mats.snowCap);
    cap.position.set(-0.04, 0.96, 0);
    cap.scale.set(1.06, 0.75, 0.92);
    g.add(main, sub, cap);
  } else if (kind === 'log') {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 3.1, 10), mats.wood);
    trunk.rotation.z = Math.PI / 2;
    trunk.position.y = 0.34;
    trunk.castShadow = true;
    const stub = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.14, 0.65, 7), mats.woodDark);
    stub.position.set(0.65, 0.56, 0.25);
    stub.rotation.set(0.5, 0, -0.5);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.11, 0.38), mats.snowCap);
    cap.position.y = 0.65;
    g.add(trunk, stub, cap);
  } else if (kind === 'barrier') {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.44, 0.18), mats.barrier);
    bar.position.y = 0.68;
    bar.castShadow = true;
    const legGeo = new THREE.CylinderGeometry(0.075, 0.085, 0.92, 7);
    for (const lx of [-1.2, 1.2]) {
      const leg = new THREE.Mesh(legGeo, mats.woodDark);
      leg.position.set(lx, 0.45, 0);
      leg.castShadow = true;
      g.add(leg);
    }
    const snowLip = new THREE.Mesh(new THREE.BoxGeometry(2.96, 0.08, 0.22), mats.snowCap);
    snowLip.position.y = 0.92;
    g.add(bar, snowLip);
  } else if (kind === 'snowman') {
    const b1 = new THREE.Mesh(new THREE.SphereGeometry(0.76, 12, 10), mats.snowCap);
    b1.position.y = 0.68;
    b1.castShadow = true;
    const b2 = new THREE.Mesh(new THREE.SphereGeometry(0.54, 12, 10), mats.snowCap);
    b2.position.y = 1.56;
    b2.castShadow = true;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.38, 12, 10), mats.snowCap);
    head.position.y = 2.22;
    head.castShadow = true;

    const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.08, 7, 14), mats.scarfRed);
    scarf.rotation.x = Math.PI / 2;
    scarf.position.y = 1.94;
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.42, 7), mats.carrotOrange);
    nose.rotation.x = Math.PI / 2;
    nose.position.set(0, 2.22, 0.44);

    // Tilted top hat
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.05, 12), mats.huskyNose);
    brim.position.set(0.04, 2.55, 0);
    brim.rotation.z = -0.14;
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.28, 0.42, 12), mats.huskyNose);
    crown.position.set(0.08, 2.75, 0);
    crown.rotation.z = -0.14;

    // Twig arms
    const armGeo = new THREE.CylinderGeometry(0.035, 0.045, 0.9, 6);
    const armL = new THREE.Mesh(armGeo, mats.woodDark);
    armL.position.set(-0.72, 1.68, 0);
    armL.rotation.z = 1.1;
    const armR = new THREE.Mesh(armGeo, mats.woodDark);
    armR.position.set(0.72, 1.68, 0);
    armR.rotation.z = -1.1;

    g.add(b1, b2, head, scarf, nose, brim, crown, armL, armR);
  } else {
    g.add(buildPineTree(mats));
  }

  return g;
}

export function buildCoinMesh(mats: MaterialBank): THREE.Group {
  const g = new THREE.Group();
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.14, 18), mats.coinGold);
  disc.rotation.x = Math.PI / 2;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.065, 8, 20), mats.coinGold);
  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), mats.snowCap);
  g.add(disc, rim, core);
  return g;
}

export function buildRampMesh(mats: MaterialBank): THREE.Group {
  const g = new THREE.Group();
  const shape = new THREE.Shape();
  shape.moveTo(-2.8, 0);
  shape.lineTo(2.8, 0);
  shape.lineTo(2.8, 1.35);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, { depth: 4.1, bevelEnabled: false });
  geo.translate(0, 0, -2.05);
  // Rotate so high launch edge points toward -Z (downhill forward)
  geo.rotateY(Math.PI / 2);

  const woodWedge = new THREE.Mesh(geo, mats.wood);
  woodWedge.castShadow = true;
  woodWedge.receiveShadow = true;
  g.add(woodWedge);

  // Side accent guide rails
  for (const sx of [-2.02, 2.02]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.18, 5.7), mats.carrotOrange);
    rail.position.set(sx, 0.72, 0);
    rail.rotation.x = Math.atan2(1.35, 5.6);
    g.add(rail);
  }
  return g;
}

export function buildBoostPadMesh(mats: MaterialBank, theme: SceneTheme): THREE.Group {
  const g = new THREE.Group();
  const pad = new THREE.Mesh(
    new THREE.PlaneGeometry(3.4, 8.0),
    theme === 'aurora' ? mats.boostMatAurora : mats.boostMatSunny,
  );
  pad.rotation.x = -Math.PI / 2;
  pad.position.y = 0.04;
  g.add(pad);
  return g;
}

export function buildArchMesh(
  variant: 'start' | 'checkpoint' | 'finish',
  textures: ProceduralTexturePack,
  mats: MaterialBank,
  theme: SceneTheme,
): THREE.Group {
  const g = new THREE.Group();
  const isFinish = variant === 'finish';
  const span = 18.8;
  const height = 8.2;

  const postGeo = new THREE.CylinderGeometry(0.32, 0.42, height, 10);
  for (const sx of [-span / 2, span / 2]) {
    const post = new THREE.Mesh(postGeo, mats.lampPostWood);
    post.position.set(sx, height / 2, 0);
    post.castShadow = true;
    g.add(post);

    const pennant = new THREE.Mesh(
      new THREE.ConeGeometry(0.65, 2.2, 4),
      isFinish ? mats.coinGold : variant === 'start' ? mats.carrotOrange : theme === 'aurora' ? mats.boostMatAurora : mats.carrotOrange,
    );
    pennant.position.set(sx, height + 0.9, 0);
    g.add(pennant);

    if (theme === 'aurora') {
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.38, 10, 8), mats.lampGlow);
      lamp.position.set(sx, height - 1.2, 0.52);
      g.add(lamp);
    }
  }

  const beam = new THREE.Mesh(new THREE.BoxGeometry(span + 1.2, 0.55, 0.55), mats.steel);
  beam.position.set(0, height - 0.1, 0);
  g.add(beam);

  const bannerTex =
    variant === 'finish'
      ? textures.finishBanner
      : variant === 'start'
        ? textures.startBanner
        : textures.checkpointBanner;
  const bannerMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: bannerTex,
    emissive: isFinish ? 0xf59e0b : variant === 'start' ? 0x38bdf8 : 0x10b981,
    emissiveIntensity: theme === 'aurora' ? 0.42 : 0.08,
    roughness: 0.42,
    metalness: 0.08,
    side: THREE.DoubleSide,
  });
  const banner = new THREE.Mesh(new THREE.PlaneGeometry(span - 1.6, 2.5), bannerMat);
  banner.position.set(0, height - 1.55, 0);
  g.add(banner);

  return g;
}

export function buildLampPost(mats: MaterialBank): THREE.Group {
  const g = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 4.4, 8), mats.lampPostWood);
  pole.position.y = 2.2;
  const arm = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.14, 0.14), mats.lampPostWood);
  arm.position.set(0.46, 4.3, 0);
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.28, 8), mats.steel);
  shade.position.set(0.95, 4.18, 0);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), mats.lampGlow);
  bulb.position.set(0.95, 3.98, 0);
  g.add(pole, arm, shade, bulb);
  return g;
}

/**
 * Animated procedural GLSL aurora borealis curtains for the Aurora night ski resort.
 */
export function buildAuroraCurtains(): { mesh: THREE.Group; update: (elapsed: number) => void; dispose: () => void } {
  const group = new THREE.Group();
  const materials: THREE.ShaderMaterial[] = [];

  const configs = [
    { z: -220, y: 46, w: 420, h: 76, colorA: '#10b981', colorB: '#38bdf8', phase: 0.0 },
    { z: -255, y: 62, w: 460, h: 88, colorA: '#06b6d4', colorB: '#a78bfa', phase: 2.1 },
  ];

  for (const cfg of configs) {
    const geo = new THREE.PlaneGeometry(cfg.w, cfg.h, 36, 1);
    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uPhase: { value: cfg.phase },
        uColorA: { value: new THREE.Color(cfg.colorA) },
        uColorB: { value: new THREE.Color(cfg.colorB) },
      },
      vertexShader: `
        uniform float uTime;
        uniform float uPhase;
        varying vec2 vUv;
        void main() {
          vUv = uv;
          vec3 p = position;
          p.z += sin(p.x * 0.02 + uTime * 0.5 + uPhase) * 26.0;
          p.y += sin(p.x * 0.015 - uTime * 0.35 + uPhase) * 9.0;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uPhase;
        uniform vec3 uColorA;
        uniform vec3 uColorB;
        varying vec2 vUv;
        void main() {
          float curtain = pow(sin(vUv.x * 16.0 + uTime * 0.65 + uPhase) * 0.5 + 0.5, 2.2);
          float shimmer = 0.62 + 0.38 * sin(vUv.x * 42.0 - uTime * 1.3);
          float vFade = smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.25, vUv.y);
          float hFade = smoothstep(0.0, 0.14, vUv.x) * smoothstep(1.0, 0.86, vUv.x);
          vec3 col = mix(uColorA, uColorB, vUv.y + sin(uTime * 0.3) * 0.2);
          float alpha = curtain * shimmer * vFade * hFade * 0.56;
          gl_FragColor = vec4(col, alpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
    materials.push(mat);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(0, cfg.y, cfg.z);
    group.add(mesh);
  }

  return {
    mesh: group,
    update: (elapsed: number) => {
      for (const m of materials) m.uniforms.uTime.value = elapsed;
    },
    dispose: () => {
      group.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
        }
      });
      for (const m of materials) m.dispose();
    },
  };
}

export interface NpcRacerHandle {
  group: THREE.Group;
  bodyPivot: THREE.Group;
  scarfMesh: THREE.Mesh;
  vehicleType: VehicleType;
  leftPole?: THREE.Group;
  rightPole?: THREE.Group;
  dogGroup?: THREE.Group;
  dogHead?: THREE.Group;
  dogTail?: THREE.Group;
  dogLegs?: THREE.Group[];
  dispose: () => void;
}

function createBibTexture(number: number, accentHex: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 128, 128);
  const accentCss = `#${accentHex.toString(16).padStart(6, '0')}`;
  ctx.fillStyle = accentCss;
  ctx.fillRect(0, 0, 128, 22);
  ctx.fillRect(0, 106, 128, 22);
  ctx.fillStyle = '#0f172a';
  ctx.font = '800 72px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(number), 64, 68);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

interface DogBreedStyle {
  primary: number;
  secondary: number;
  earInner: number;
  eyeColor: number;
  collarColor: number;
  legScaleY: number;
  torsoScale: [number, number, number];
  earScale: [number, number, number];
  earFlop: number;
  tailType: 'curled' | 'stubby' | 'long';
}

function getDogBreedStyle(breed: DogBreed, accentColor: number): DogBreedStyle {
  switch (breed) {
    case 'corgi':
      return {
        primary: 0xea8c3c,
        secondary: 0xfffdf8,
        earInner: 0xfba5a5,
        eyeColor: 0x3b2314,
        collarColor: 0xef4444,
        legScaleY: 0.56,
        torsoScale: [1.14, 0.96, 1.04],
        earScale: [1.38, 1.38, 1.15],
        earFlop: -0.34,
        tailType: 'stubby',
      };
    case 'white_dog':
      return {
        primary: 0xf8fafc,
        secondary: 0xfff7ed,
        earInner: 0xfbcfe8,
        eyeColor: 0x1e293b,
        collarColor: 0xec4899,
        legScaleY: 1.0,
        torsoScale: [1.12, 1.06, 1.0],
        earScale: [0.95, 0.92, 0.95],
        earFlop: -0.14,
        tailType: 'curled',
      };
    case 'yellow_dog':
      return {
        primary: 0xe0a236,
        secondary: 0xfef3c7,
        earInner: 0xf5c396,
        eyeColor: 0x451a03,
        collarColor: 0x10b981,
        legScaleY: 1.04,
        torsoScale: [1.02, 1.0, 1.04],
        earScale: [1.02, 1.08, 0.92],
        earFlop: 0.62,
        tailType: 'long',
      };
    case 'black_dog':
      return {
        primary: 0x1f2937,
        secondary: 0x4b5563,
        earInner: 0x6b7280,
        eyeColor: 0xf59e0b,
        collarColor: 0x8b5cf6,
        legScaleY: 1.08,
        torsoScale: [0.96, 0.98, 1.08],
        earScale: [0.92, 1.06, 0.95],
        earFlop: -0.12,
        tailType: 'long',
      };
    case 'shiba':
      return {
        primary: 0xd96b27,
        secondary: 0xfff8e7,
        earInner: 0xf9a8a8,
        eyeColor: 0x1f140c,
        collarColor: 0xf59e0b,
        legScaleY: 0.9,
        torsoScale: [1.0, 0.96, 0.96],
        earScale: [0.96, 0.98, 0.95],
        earFlop: -0.18,
        tailType: 'curled',
      };
    case 'brown_husky':
      return {
        primary: 0x6f4326,
        secondary: 0xf8fafc,
        earInner: 0xe2a8a8,
        eyeColor: 0x7dd3fc,
        collarColor: 0x14b8a6,
        legScaleY: 1.06,
        torsoScale: [1.02, 1.02, 1.04],
        earScale: [0.98, 1.08, 0.96],
        earFlop: -0.15,
        tailType: 'curled',
      };
    case 'husky':
    default:
      return {
        primary: 0x475569,
        secondary: 0xf1f5f9,
        earInner: 0xfb92a6,
        eyeColor: 0x7dd3fc,
        collarColor: accentColor === 0x1e293b ? 0xf97316 : accentColor,
        legScaleY: 1.04,
        torsoScale: [1.04, 1.0, 1.02],
        earScale: [1.0, 1.08, 0.96],
        earFlop: -0.16,
        tailType: 'curled',
      };
  }
}

/**
 * Multi-part procedural rival NPC skier grounded at bottom-center (y = 0).
 */
export function buildNpcSkierMesh(
  racerId: number,
  jacketColor: number,
  accentColor: number,
  helmetColor: number,
  mats: MaterialBank,
): NpcRacerHandle {
  const group = new THREE.Group();
  const bodyPivot = new THREE.Group();
  group.add(bodyPivot);

  const ownedMaterials: THREE.Material[] = [];
  const ownedGeometries: THREE.BufferGeometry[] = [];
  const bibTex = createBibTexture(racerId, jacketColor);

  const jacketMat = new THREE.MeshStandardMaterial({
    color: jacketColor,
    roughness: 0.62,
    metalness: 0.08,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: accentColor,
    roughness: 0.45,
    metalness: 0.12,
  });
  const helmetMat = new THREE.MeshStandardMaterial({
    color: helmetColor,
    roughness: 0.25,
    metalness: 0.35,
  });
  const pantsMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.85,
    metalness: 0.04,
  });
  const bibMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: bibTex,
    roughness: 0.72,
    metalness: 0.0,
  });
  const goggleMat = new THREE.MeshStandardMaterial({
    color: 0x090d16,
    roughness: 0.1,
    metalness: 0.85,
  });
  ownedMaterials.push(jacketMat, accentMat, helmetMat, pantsMat, bibMat, goggleMat);

  // Soft radial contact shadow beneath skis
  const shadowGeo = new THREE.CircleGeometry(0.95, 16);
  ownedGeometries.push(shadowGeo);
  const shadow = new THREE.Mesh(shadowGeo, mats.contactShadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.03;
  group.add(shadow);

  // Twin carved skis facing -Z (downhill forward)
  const skiGeo = new THREE.BoxGeometry(0.16, 0.035, 1.85);
  const tipGeo = new THREE.BoxGeometry(0.16, 0.032, 0.34);
  ownedGeometries.push(skiGeo, tipGeo);
  for (const sx of [-0.24, 0.24]) {
    const ski = new THREE.Mesh(skiGeo, accentMat);
    ski.position.set(sx, 0.03, 0);
    ski.castShadow = true;
    const tip = new THREE.Mesh(tipGeo, jacketMat);
    tip.position.set(sx, 0.09, -0.98);
    tip.rotation.x = 0.42;
    bodyPivot.add(ski, tip);
  }

  // Boots & snow pants legs (slight athletic crouch!)
  const legGeo = new THREE.CapsuleGeometry(0.115, 0.48, 6, 10);
  ownedGeometries.push(legGeo);
  for (const sx of [-0.2, 0.2]) {
    const leg = new THREE.Mesh(legGeo, pantsMat);
    leg.position.set(sx, 0.44, 0.04);
    leg.rotation.x = 0.24;
    leg.castShadow = true;
    bodyPivot.add(leg);
  }

  // Insulated ski jacket torso leaning into downhill tuck
  const torsoGeo = new THREE.CapsuleGeometry(0.28, 0.46, 8, 12);
  ownedGeometries.push(torsoGeo);
  const torso = new THREE.Mesh(torsoGeo, jacketMat);
  torso.position.set(0, 1.02, -0.06);
  torso.rotation.x = 0.36;
  torso.castShadow = true;
  bodyPivot.add(torso);

  // Shoulder stripe accent
  const shoulderGeo = new THREE.BoxGeometry(0.66, 0.16, 0.32);
  ownedGeometries.push(shoulderGeo);
  const shoulder = new THREE.Mesh(shoulderGeo, accentMat);
  shoulder.position.set(0, 1.24, -0.14);
  shoulder.rotation.x = 0.36;
  bodyPivot.add(shoulder);

  // Crisp numbered racing bib panel on the back (+Z side facing pursuing player!)
  const bibGeo = new THREE.PlaneGeometry(0.42, 0.44);
  ownedGeometries.push(bibGeo);
  const bib = new THREE.Mesh(bibGeo, bibMat);
  bib.position.set(0, 1.02, 0.305);
  bib.rotation.x = 0.36;
  bodyPivot.add(bib);

  // Fluttering scarf tail streaming backward (+Z)
  const scarfGeo = new THREE.BoxGeometry(0.14, 0.04, 0.56);
  ownedGeometries.push(scarfGeo);
  const scarfMesh = new THREE.Mesh(scarfGeo, accentMat);
  scarfMesh.position.set(0.08, 1.38, 0.22);
  scarfMesh.rotation.x = -0.18;
  bodyPivot.add(scarfMesh);

  // Helmet + glossy goggles
  const helmetGeo = new THREE.SphereGeometry(0.23, 12, 10);
  const goggleGeo = new THREE.BoxGeometry(0.32, 0.1, 0.12);
  ownedGeometries.push(helmetGeo, goggleGeo);
  const helmet = new THREE.Mesh(helmetGeo, helmetMat);
  helmet.position.set(0, 1.54, -0.2);
  helmet.castShadow = true;
  const goggles = new THREE.Mesh(goggleGeo, goggleMat);
  goggles.position.set(0, 1.53, -0.39);
  bodyPivot.add(helmet, goggles);

  // Left & Right arms + carbon ski poles angled backward
  const armGeo = new THREE.CapsuleGeometry(0.085, 0.38, 6, 8);
  const poleGeo = new THREE.CylinderGeometry(0.014, 0.012, 1.15, 6);
  ownedGeometries.push(armGeo, poleGeo);

  const makeArmPole = (side: -1 | 1): THREE.Group => {
    const p = new THREE.Group();
    p.position.set(side * 0.34, 1.2, -0.1);
    const arm = new THREE.Mesh(armGeo, jacketMat);
    arm.position.set(side * 0.06, -0.18, -0.06);
    arm.rotation.z = side * 0.28;
    arm.rotation.x = 0.55;
    const pole = new THREE.Mesh(poleGeo, mats.steel);
    pole.position.set(side * 0.16, -0.22, 0.44);
    pole.rotation.x = Math.PI * 0.42;
    p.add(arm, pole);
    return p;
  };
  const leftPole = makeArmPole(-1);
  const rightPole = makeArmPole(1);
  bodyPivot.add(leftPole, rightPole);

  return {
    group,
    bodyPivot,
    scarfMesh,
    vehicleType: 'skis',
    leftPole,
    rightPole,
    dispose: () => {
      ownedGeometries.forEach((g) => g.dispose());
      ownedMaterials.forEach((m) => m.dispose());
      bibTex.dispose();
    },
  };
}

/**
 * Multi-part procedural sideways-stance NPC snowboarder grounded at y = 0.
 * Alternates regular/goofy stance by racerId for lively authenticity.
 */
export function buildNpcSnowboarderMesh(
  racerId: number,
  jacketColor: number,
  accentColor: number,
  helmetColor: number,
  mats: MaterialBank,
): NpcRacerHandle {
  const group = new THREE.Group();
  const bodyPivot = new THREE.Group();
  group.add(bodyPivot);

  const ownedMaterials: THREE.Material[] = [];
  const ownedGeometries: THREE.BufferGeometry[] = [];
  const bibTex = createBibTexture(racerId, jacketColor);

  const jacketMat = new THREE.MeshStandardMaterial({
    color: jacketColor,
    roughness: 0.62,
    metalness: 0.08,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: accentColor,
    roughness: 0.45,
    metalness: 0.12,
  });
  const helmetMat = new THREE.MeshStandardMaterial({
    color: helmetColor,
    roughness: 0.25,
    metalness: 0.35,
  });
  const pantsMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.85,
    metalness: 0.04,
  });
  const boardBaseMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.34,
    metalness: 0.25,
  });
  const bibMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: bibTex,
    roughness: 0.72,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });
  const goggleMat = new THREE.MeshStandardMaterial({
    color: 0x090d16,
    roughness: 0.1,
    metalness: 0.85,
  });
  ownedMaterials.push(jacketMat, accentMat, helmetMat, pantsMat, boardBaseMat, bibMat, goggleMat);

  // Soft radial contact shadow beneath snowboard
  const shadowGeo = new THREE.CircleGeometry(1.05, 16);
  ownedGeometries.push(shadowGeo);
  const shadow = new THREE.Mesh(shadowGeo, mats.contactShadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.03;
  group.add(shadow);

  // Wide carved snowboard deck pointing downhill along -Z
  const boardGeo = new THREE.BoxGeometry(0.46, 0.045, 2.02);
  const boardCapGeo = new THREE.CylinderGeometry(0.23, 0.23, 0.045, 12);
  const stripeGeo = new THREE.BoxGeometry(0.22, 0.052, 1.88);
  const edgeGeo = new THREE.BoxGeometry(0.49, 0.02, 2.04);
  ownedGeometries.push(boardGeo, boardCapGeo, stripeGeo, edgeGeo);

  const board = new THREE.Group();
  const deck = new THREE.Mesh(boardGeo, boardBaseMat);
  deck.position.y = 0.045;
  deck.castShadow = true;
  const edge = new THREE.Mesh(edgeGeo, mats.steel);
  edge.position.y = 0.03;
  const stripe = new THREE.Mesh(stripeGeo, jacketMat);
  stripe.position.y = 0.052;
  const nose = new THREE.Mesh(boardCapGeo, accentMat);
  nose.position.set(0, 0.095, -1.04);
  nose.rotation.x = 0.26;
  const tail = new THREE.Mesh(boardCapGeo, accentMat);
  tail.position.set(0, 0.085, 1.04);
  tail.rotation.x = -0.22;
  board.add(deck, edge, stripe, nose, tail);
  bodyPivot.add(board);

  // Sideways stance: regular vs goofy (feet mounted crosswise along Z)
  const stanceSign = racerId % 2 === 0 ? 1 : -1;
  const riderPivot = new THREE.Group();
  riderPivot.rotation.y = stanceSign * 1.02; // ~58° crisp sideways carving stance!
  bodyPivot.add(riderPivot);

  // Boots + angled wide bindings along the board axis (local X of riderPivot)
  const bootGeo = new THREE.BoxGeometry(0.22, 0.14, 0.34);
  const legGeo = new THREE.CapsuleGeometry(0.115, 0.48, 6, 10);
  ownedGeometries.push(bootGeo, legGeo);
  for (const sx of [-0.34, 0.34]) {
    const boot = new THREE.Mesh(bootGeo, boardBaseMat);
    boot.position.set(sx, 0.12, 0.02);
    const leg = new THREE.Mesh(legGeo, pantsMat);
    leg.position.set(sx * 0.88, 0.44, 0.02);
    leg.rotation.z = sx > 0 ? 0.18 : -0.18;
    leg.rotation.x = 0.12;
    leg.castShadow = true;
    riderPivot.add(boot, leg);
  }

  // Torso slightly crouched and tilted sideways for carving flow
  const torsoGeo = new THREE.CapsuleGeometry(0.28, 0.48, 8, 12);
  const shoulderGeo = new THREE.BoxGeometry(0.68, 0.16, 0.34);
  ownedGeometries.push(torsoGeo, shoulderGeo);
  const torso = new THREE.Mesh(torsoGeo, jacketMat);
  torso.position.set(0, 1.0, 0);
  torso.rotation.x = 0.12;
  torso.castShadow = true;
  const shoulder = new THREE.Mesh(shoulderGeo, accentMat);
  shoulder.position.set(0, 1.23, -0.02);
  shoulder.rotation.x = 0.12;
  riderPivot.add(torso, shoulder);

  // Wide outstretched balancing arms along the board nose/tail direction (zero ski poles!)
  const armGeo = new THREE.CapsuleGeometry(0.082, 0.48, 6, 8);
  const gloveGeo = new THREE.SphereGeometry(0.088, 8, 6);
  ownedGeometries.push(armGeo, gloveGeo);
  for (const side of [-1, 1]) {
    const armGroup = new THREE.Group();
    armGroup.position.set(side * 0.34, 1.22, 0);
    armGroup.rotation.z = side * (side > 0 ? 1.26 : 1.08);
    armGroup.rotation.x = side > 0 ? -0.12 : 0.16;
    const arm = new THREE.Mesh(armGeo, jacketMat);
    arm.position.y = -0.24;
    const glove = new THREE.Mesh(gloveGeo, boardBaseMat);
    glove.position.y = -0.5;
    armGroup.add(arm, glove);
    riderPivot.add(armGroup);
  }

  // Crisp single racing bib centered on the torso face angled toward pursuing camera (+Z)
  const bibGeo = new THREE.PlaneGeometry(0.4, 0.42);
  ownedGeometries.push(bibGeo);
  const bib = new THREE.Mesh(bibGeo, bibMat);
  bib.position.set(0, 0.99, 0.335);
  bib.rotation.x = 0.12;
  riderPivot.add(bib);

  // Head turned forward toward downhill (-Z in world space) with helmet & goggles
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.54, -0.02);
  headGroup.rotation.y = -stanceSign * 0.85; // gazes down the slope!
  const helmetGeo = new THREE.SphereGeometry(0.23, 12, 10);
  const goggleGeo = new THREE.BoxGeometry(0.32, 0.1, 0.12);
  ownedGeometries.push(helmetGeo, goggleGeo);
  const helmet = new THREE.Mesh(helmetGeo, helmetMat);
  helmet.castShadow = true;
  const goggles = new THREE.Mesh(goggleGeo, goggleMat);
  goggles.position.set(0, -0.01, -0.19);
  headGroup.add(helmet, goggles);
  riderPivot.add(headGroup);

  // Fluttering scarf streaming downhill-rear (+Z in group space)
  const scarfGeo = new THREE.BoxGeometry(0.14, 0.04, 0.56);
  ownedGeometries.push(scarfGeo);
  const scarfMesh = new THREE.Mesh(scarfGeo, accentMat);
  scarfMesh.position.set(0.06, 1.38, 0.32);
  scarfMesh.rotation.x = -0.16;
  bodyPivot.add(scarfMesh);

  return {
    group,
    bodyPivot,
    scarfMesh,
    vehicleType: 'snowboard',
    dispose: () => {
      ownedGeometries.forEach((g) => g.dispose());
      ownedMaterials.forEach((m) => m.dispose());
      bibTex.dispose();
    },
  };
}

/**
 * Multi-part procedural NPC wooden sled pulled by diverse dog breeds
 * (husky, corgi, white dog, black dog, yellow dog, shiba, brown husky).
 */
export function buildNpcDogSledMesh(
  racerId: number,
  jacketColor: number,
  accentColor: number,
  helmetColor: number,
  dogBreed: DogBreed,
  mats: MaterialBank,
): NpcRacerHandle {
  const group = new THREE.Group();
  const bodyPivot = new THREE.Group();
  group.add(bodyPivot);

  const ownedMaterials: THREE.Material[] = [];
  const ownedGeometries: THREE.BufferGeometry[] = [];
  const bibTex = createBibTexture(racerId, jacketColor);
  const breedStyle = getDogBreedStyle(dogBreed, accentColor);

  const jacketMat = new THREE.MeshStandardMaterial({
    color: jacketColor,
    roughness: 0.62,
    metalness: 0.08,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: accentColor,
    roughness: 0.45,
    metalness: 0.12,
  });
  const helmetMat = new THREE.MeshStandardMaterial({
    color: helmetColor,
    roughness: 0.25,
    metalness: 0.35,
  });
  const pantsMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.85,
    metalness: 0.04,
  });
  const bibMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: bibTex,
    roughness: 0.72,
    metalness: 0.0,
  });
  const goggleMat = new THREE.MeshStandardMaterial({
    color: 0x090d16,
    roughness: 0.1,
    metalness: 0.85,
  });
  const dogPrimaryMat = new THREE.MeshStandardMaterial({
    color: breedStyle.primary,
    roughness: 0.86,
    metalness: 0.0,
  });
  const dogSecondaryMat = new THREE.MeshStandardMaterial({
    color: breedStyle.secondary,
    roughness: 0.88,
    metalness: 0.0,
  });
  const dogEarInnerMat = new THREE.MeshStandardMaterial({
    color: breedStyle.earInner,
    roughness: 0.82,
    metalness: 0.0,
  });
  const dogEyeMat = new THREE.MeshStandardMaterial({
    color: breedStyle.eyeColor,
    roughness: 0.15,
    metalness: 0.08,
  });
  const dogCollarMat = new THREE.MeshStandardMaterial({
    color: breedStyle.collarColor,
    roughness: 0.55,
    metalness: 0.1,
  });
  ownedMaterials.push(
    jacketMat,
    accentMat,
    helmetMat,
    pantsMat,
    bibMat,
    goggleMat,
    dogPrimaryMat,
    dogSecondaryMat,
    dogEarInnerMat,
    dogEyeMat,
    dogCollarMat,
  );

  // Soft contact shadows under both sled and pulling dog
  const sledShadowGeo = new THREE.CircleGeometry(1.12, 16);
  const dogShadowGeo = new THREE.CircleGeometry(0.68, 14);
  ownedGeometries.push(sledShadowGeo, dogShadowGeo);
  const sledShadow = new THREE.Mesh(sledShadowGeo, mats.contactShadowMat);
  sledShadow.rotation.x = -Math.PI / 2;
  sledShadow.position.set(0, 0.03, 0.6);
  const dogShadow = new THREE.Mesh(dogShadowGeo, mats.contactShadowMat);
  dogShadow.rotation.x = -Math.PI / 2;
  dogShadow.position.set(0, 0.03, -1.65);
  group.add(sledShadow, dogShadow);

  // --- Wooden sled (rear half, z = +0.55) ---
  const sled = new THREE.Group();
  sled.position.set(0, 0.04, 0.58);

  const runnerGeo = new THREE.BoxGeometry(0.08, 0.06, 1.95);
  const runnerTipGeo = new THREE.BoxGeometry(0.08, 0.055, 0.42);
  const slatGeo = new THREE.BoxGeometry(0.84, 0.045, 0.22);
  const postGeo = new THREE.CylinderGeometry(0.034, 0.038, 0.86, 8);
  const barGeo = new THREE.CylinderGeometry(0.036, 0.036, 0.9, 8);
  ownedGeometries.push(runnerGeo, runnerTipGeo, slatGeo, postGeo, barGeo);

  for (const sx of [-0.44, 0.44]) {
    const runner = new THREE.Mesh(runnerGeo, mats.steel);
    runner.position.set(sx, 0.03, 0.05);
    const tip = new THREE.Mesh(runnerTipGeo, mats.steel);
    tip.position.set(sx, 0.16, -0.98);
    tip.rotation.x = 0.72;
    const post = new THREE.Mesh(postGeo, mats.wood);
    post.position.set(sx, 0.46, 0.52);
    post.rotation.x = -0.18;
    sled.add(runner, tip, post);
  }
  for (let i = 0; i < 4; i++) {
    const slat = new THREE.Mesh(slatGeo, i % 2 === 0 ? mats.wood : mats.woodDark);
    slat.position.set(0, 0.2, -0.62 + i * 0.34);
    slat.castShadow = true;
    sled.add(slat);
  }
  const frontRail = new THREE.Mesh(barGeo, mats.woodDark);
  frontRail.rotation.z = Math.PI / 2;
  frontRail.position.set(0, 0.34, -0.92);
  const handlebar = new THREE.Mesh(barGeo, mats.woodDark);
  handlebar.rotation.z = Math.PI / 2;
  handlebar.position.set(0, 0.88, 0.46);
  sled.add(frontRail, handlebar);
  bodyPivot.add(sled);

  // --- Musher rider seated/crouching on sled holding handlebar ---
  const rider = new THREE.Group();
  rider.position.set(0, 0.18, 0.88);
  const legGeo = new THREE.CapsuleGeometry(0.11, 0.44, 6, 8);
  const torsoGeo = new THREE.CapsuleGeometry(0.26, 0.44, 8, 12);
  const shoulderGeo = new THREE.BoxGeometry(0.62, 0.14, 0.3);
  const bibGeo = new THREE.PlaneGeometry(0.4, 0.42);
  const helmetGeo = new THREE.SphereGeometry(0.22, 12, 10);
  const goggleGeo = new THREE.BoxGeometry(0.3, 0.09, 0.11);
  const armGeo = new THREE.CapsuleGeometry(0.08, 0.42, 6, 8);
  ownedGeometries.push(legGeo, torsoGeo, shoulderGeo, bibGeo, helmetGeo, goggleGeo, armGeo);

  for (const sx of [-0.18, 0.18]) {
    const leg = new THREE.Mesh(legGeo, pantsMat);
    leg.position.set(sx, 0.32, 0.06);
    leg.rotation.x = 0.22;
    rider.add(leg);
  }
  const torso = new THREE.Mesh(torsoGeo, jacketMat);
  torso.position.set(0, 0.82, -0.02);
  torso.rotation.x = 0.28;
  torso.castShadow = true;
  const shoulder = new THREE.Mesh(shoulderGeo, accentMat);
  shoulder.position.set(0, 1.03, -0.08);
  shoulder.rotation.x = 0.28;
  const bib = new THREE.Mesh(bibGeo, bibMat);
  bib.position.set(0, 0.82, 0.285);
  bib.rotation.x = 0.28;
  const helmet = new THREE.Mesh(helmetGeo, helmetMat);
  helmet.position.set(0, 1.32, -0.14);
  helmet.castShadow = true;
  const goggles = new THREE.Mesh(goggleGeo, goggleMat);
  goggles.position.set(0, 1.31, -0.32);

  for (const sx of [-0.31, 0.31]) {
    const arm = new THREE.Mesh(armGeo, jacketMat);
    arm.position.set(sx, 0.82, -0.24);
    arm.rotation.x = 1.05;
    arm.rotation.z = sx > 0 ? 0.16 : -0.16;
    rider.add(arm);
  }
  rider.add(torso, shoulder, bib, helmet, goggles);
  bodyPivot.add(rider);

  // Fluttering scarf streaming backward (+Z)
  const scarfGeo = new THREE.BoxGeometry(0.14, 0.04, 0.54);
  ownedGeometries.push(scarfGeo);
  const scarfMesh = new THREE.Mesh(scarfGeo, accentMat);
  scarfMesh.position.set(0.08, 1.36, 1.18);
  scarfMesh.rotation.x = -0.16;
  bodyPivot.add(scarfMesh);

  // --- Breed-customized pulling sled dog (z = -1.65) ---
  const dogBodyY = 0.48 * breedStyle.legScaleY;

  // --- Twin braided harness tow ropes connecting sled bumper to dog harness ---
  const ropeStartZ = -0.34;
  const ropeStartY = 0.38;
  const ropeEndZ = -1.65;
  const ropeEndY = dogBodyY + 0.06;
  const ropeDz = ropeEndZ - ropeStartZ;
  const ropeDy = ropeEndY - ropeStartY;
  const ropeLen = Math.hypot(ropeDz, ropeDy);
  const ropePitch = Math.atan2(ropeDy, -ropeDz);
  const ropeGeo = new THREE.CylinderGeometry(0.016, 0.016, ropeLen, 6);
  ropeGeo.rotateX(Math.PI / 2);
  ownedGeometries.push(ropeGeo);
  for (const sx of [-0.26, 0.26]) {
    const rope = new THREE.Mesh(ropeGeo, mats.ropeMat);
    rope.position.set(sx, (ropeStartY + ropeEndY) * 0.5, (ropeStartZ + ropeEndZ) * 0.5);
    rope.rotation.x = ropePitch;
    bodyPivot.add(rope);
  }

  const dogGroup = new THREE.Group();
  dogGroup.position.set(0, dogBodyY, -1.65);

  const dogTorsoGeo = new THREE.CapsuleGeometry(0.28, 0.58, 8, 12);
  const dogBellyGeo = new THREE.CapsuleGeometry(0.22, 0.5, 6, 10);
  const dogRuffGeo = new THREE.SphereGeometry(0.3, 12, 10);
  const dogCollarGeo = new THREE.TorusGeometry(0.23, 0.05, 8, 16);
  const dogStrapGeo = new THREE.TorusGeometry(0.29, 0.026, 6, 16);
  ownedGeometries.push(dogTorsoGeo, dogBellyGeo, dogRuffGeo, dogCollarGeo, dogStrapGeo);

  const dogTorso = new THREE.Mesh(dogTorsoGeo, dogPrimaryMat);
  dogTorso.rotation.x = Math.PI / 2;
  dogTorso.scale.set(...breedStyle.torsoScale);
  dogTorso.castShadow = true;
  const dogBelly = new THREE.Mesh(dogBellyGeo, dogSecondaryMat);
  dogBelly.rotation.x = Math.PI / 2;
  dogBelly.position.set(0, -0.07, -0.03);
  const dogRuff = new THREE.Mesh(dogRuffGeo, dogSecondaryMat);
  dogRuff.scale.set(1.04, 0.9, 0.8);
  dogRuff.position.set(0, 0.08, -0.32);
  const dogCollar = new THREE.Mesh(dogCollarGeo, dogCollarMat);
  dogCollar.rotation.x = Math.PI / 2 + 0.3;
  dogCollar.position.set(0, 0.12, -0.34);
  const dogStrap = new THREE.Mesh(dogStrapGeo, mats.woodDark);
  dogStrap.position.set(0, 0.0, -0.08);
  dogGroup.add(dogTorso, dogBelly, dogRuff, dogCollar, dogStrap);

  // Dog head with breed-specific ears
  const dogHead = new THREE.Group();
  dogHead.position.set(0, 0.24, -0.44);
  const skullGeo = new THREE.SphereGeometry(0.23, 12, 10);
  const maskGeo = new THREE.SphereGeometry(0.19, 10, 8);
  const snoutGeo = new THREE.CapsuleGeometry(0.082, 0.13, 6, 8);
  const noseGeo = new THREE.SphereGeometry(0.048, 8, 6);
  const eyeGeo = new THREE.SphereGeometry(0.042, 8, 6);
  const earOuterGeo = new THREE.ConeGeometry(0.082, 0.22, 6);
  const earInnerGeo = new THREE.ConeGeometry(0.046, 0.14, 6);
  ownedGeometries.push(skullGeo, maskGeo, snoutGeo, noseGeo, eyeGeo, earOuterGeo, earInnerGeo);

  const skull = new THREE.Mesh(skullGeo, dogPrimaryMat);
  const mask = new THREE.Mesh(maskGeo, dogSecondaryMat);
  mask.position.set(0, -0.04, -0.09);
  const snout = new THREE.Mesh(snoutGeo, dogSecondaryMat);
  snout.rotation.x = Math.PI / 2;
  snout.position.set(0, -0.06, -0.22);
  const nose = new THREE.Mesh(noseGeo, mats.huskyNose);
  nose.position.set(0, -0.02, -0.33);
  const eyeL = new THREE.Mesh(eyeGeo, dogEyeMat);
  eyeL.position.set(-0.088, 0.055, -0.19);
  const eyeR = new THREE.Mesh(eyeGeo, dogEyeMat);
  eyeR.position.set(0.088, 0.055, -0.19);

  for (const side of [-1, 1]) {
    const ear = new THREE.Group();
    ear.position.set(side * 0.14, 0.17, 0.02);
    ear.rotation.z = side * breedStyle.earFlop;
    ear.scale.set(...breedStyle.earScale);
    const outer = new THREE.Mesh(earOuterGeo, dogPrimaryMat);
    outer.position.y = 0.09;
    const inner = new THREE.Mesh(earInnerGeo, dogEarInnerMat);
    inner.position.set(0, 0.075, -0.04);
    ear.add(outer, inner);
    dogHead.add(ear);
  }
  dogHead.add(skull, mask, snout, nose, eyeL, eyeR);
  dogGroup.add(dogHead);

  // Breed-specific tail
  const dogTail = new THREE.Group();
  dogTail.position.set(0, 0.08, 0.44);
  if (breedStyle.tailType === 'stubby') {
    const stubGeo = new THREE.SphereGeometry(0.11, 10, 8);
    ownedGeometries.push(stubGeo);
    const stub = new THREE.Mesh(stubGeo, dogSecondaryMat);
    stub.scale.set(0.95, 1.0, 1.2);
    stub.position.set(0, 0.04, 0.08);
    dogTail.add(stub);
  } else if (breedStyle.tailType === 'long') {
    const longCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, 0.12, 0.24),
      new THREE.Vector3(0, 0.28, 0.44),
    ]);
    const longGeo = new THREE.TubeGeometry(longCurve, 10, 0.068, 7, false);
    ownedGeometries.push(longGeo);
    dogTail.add(new THREE.Mesh(longGeo, dogPrimaryMat));
  } else {
    const curlCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, 0.2, 0.14),
      new THREE.Vector3(0, 0.4, 0.02),
      new THREE.Vector3(0, 0.32, -0.14),
    ]);
    const curlGeo = new THREE.TubeGeometry(curlCurve, 10, 0.082, 7, false);
    const tipGeo = new THREE.SphereGeometry(0.092, 8, 6);
    ownedGeometries.push(curlGeo, tipGeo);
    const tip = new THREE.Mesh(tipGeo, dogSecondaryMat);
    tip.position.set(0, 0.34, -0.11);
    dogTail.add(new THREE.Mesh(curlGeo, dogPrimaryMat), tip);
  }
  dogGroup.add(dogTail);

  // 4 Articulated running dog legs (scaled shorter for adorable Corgi!)
  const dogLegs: THREE.Group[] = [];
  const dLegGeo = new THREE.CapsuleGeometry(0.062, 0.24, 6, 8);
  const dPawGeo = new THREE.SphereGeometry(0.072, 8, 6);
  ownedGeometries.push(dLegGeo, dPawGeo);
  const legOffsets: Array<[number, number, number]> = [
    [-0.17, -0.16, -0.25],
    [0.17, -0.16, -0.25],
    [-0.17, -0.16, 0.25],
    [0.17, -0.16, 0.25],
  ];
  for (const [lx, ly, lz] of legOffsets) {
    const lp = new THREE.Group();
    lp.position.set(lx, ly, lz);
    const upper = new THREE.Mesh(dLegGeo, dogBreed === 'corgi' ? dogSecondaryMat : dogPrimaryMat);
    upper.scale.set(1, breedStyle.legScaleY, 1);
    upper.position.y = -0.12 * breedStyle.legScaleY;
    const paw = new THREE.Mesh(dPawGeo, dogSecondaryMat);
    paw.scale.set(1, 0.72, 1.25);
    paw.position.set(0, -0.24 * breedStyle.legScaleY, -0.02);
    lp.add(upper, paw);
    dogGroup.add(lp);
    dogLegs.push(lp);
  }
  bodyPivot.add(dogGroup);

  return {
    group,
    bodyPivot,
    scarfMesh,
    vehicleType: 'husky_sled',
    dogGroup,
    dogHead,
    dogTail,
    dogLegs,
    dispose: () => {
      ownedGeometries.forEach((g) => g.dispose());
      ownedMaterials.forEach((m) => m.dispose());
      bibTex.dispose();
    },
  };
}

/**
 * Unified factory that builds an NPC racer matching the player's selected vehicle.
 */
export function buildNpcRacerMesh(
  vehicleType: VehicleType,
  racerId: number,
  jacketColor: number,
  accentColor: number,
  helmetColor: number,
  dogBreed: DogBreed,
  mats: MaterialBank,
): NpcRacerHandle {
  if (vehicleType === 'snowboard') {
    return buildNpcSnowboarderMesh(racerId, jacketColor, accentColor, helmetColor, mats);
  }
  if (vehicleType === 'husky_sled') {
    return buildNpcDogSledMesh(racerId, jacketColor, accentColor, helmetColor, dogBreed, mats);
  }
  return buildNpcSkierMesh(racerId, jacketColor, accentColor, helmetColor, mats);
}

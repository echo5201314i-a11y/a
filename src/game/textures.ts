import * as THREE from 'three';

export interface ProceduralTexturePack {
  snowAlbedoSunny: THREE.CanvasTexture;
  snowAlbedoAurora: THREE.CanvasTexture;
  snowBump: THREE.CanvasTexture;
  woodAlbedo: THREE.CanvasTexture;
  woodBump: THREE.CanvasTexture;
  barrierStripe: THREE.CanvasTexture;
  boostChevronSunny: THREE.CanvasTexture;
  boostChevronAurora: THREE.CanvasTexture;
  snowboardDeck: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  snowflake: THREE.CanvasTexture;
  startBanner: THREE.CanvasTexture;
  checkpointBanner: THREE.CanvasTexture;
  finishBanner: THREE.CanvasTexture;
  dispose: () => void;
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

function createSeededRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function drawWrappedRadialPatch(
  ctx: CanvasRenderingContext2D,
  size: number,
  x: number,
  y: number,
  r: number,
  innerColor: string,
  outerColor: string,
): void {
  for (const ox of [-size, 0, size]) {
    for (const oy of [-size, 0, size]) {
      const px = x + ox;
      const py = y + oy;
      if (px + r < 0 || px - r > size || py + r < 0 || py - r > size) continue;
      const grad = ctx.createRadialGradient(px, py, 0, px, py, r);
      grad.addColorStop(0, innerColor);
      grad.addColorStop(1, outerColor);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function createSnowAlbedo(isAurora: boolean, anisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const rng = createSeededRng(isAurora ? 90210 : 42069);

  // Clean, luminous natural white snow base (moonlit cool-white for Aurora)
  ctx.fillStyle = isAurora ? '#9fbad8' : '#f6faff';
  ctx.fillRect(0, 0, size, size);

  // Soft seamless wind-swept snow drift undulations (no harsh stripes!)
  for (let i = 0; i < 42; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const r = 56 + rng() * 92;
    const isHighlight = i % 2 === 0;
    const inner = isAurora
      ? isHighlight
        ? 'rgba(205, 226, 248, 0.24)'
        : 'rgba(104, 134, 174, 0.20)'
      : isHighlight
        ? 'rgba(255, 255, 255, 0.52)'
        : 'rgba(218, 232, 248, 0.26)';
    const outer = isAurora
      ? isHighlight
        ? 'rgba(205, 226, 248, 0)'
        : 'rgba(104, 134, 174, 0)'
      : isHighlight
        ? 'rgba(255, 255, 255, 0)'
        : 'rgba(218, 232, 248, 0)';
    drawWrappedRadialPatch(ctx, size, x, y, r, inner, outer);
  }

  // Medium soft powder tufts for gentle spatial depth while skiing fast
  for (let i = 0; i < 120; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const r = 14 + rng() * 28;
    const bright = rng() > 0.45;
    const inner = isAurora
      ? bright
        ? 'rgba(216, 234, 252, 0.16)'
        : 'rgba(92, 122, 162, 0.16)'
      : bright
        ? 'rgba(255, 255, 255, 0.36)'
        : 'rgba(206, 224, 244, 0.18)';
    const outer = 'rgba(255, 255, 255, 0)';
    drawWrappedRadialPatch(ctx, size, x, y, r, inner, outer);
  }

  // Crisp fine crystalline snow sparkles
  for (let i = 0; i < 1400; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const r = rng() * 1.45 + 0.45;
    ctx.fillStyle = isAurora
      ? rng() > 0.45
        ? 'rgba(224, 242, 255, 0.46)'
        : 'rgba(84, 114, 152, 0.22)'
      : rng() > 0.4
        ? 'rgba(255, 255, 255, 0.92)'
        : 'rgba(198, 218, 240, 0.26)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  return finalizeTexture(c, true, anisotropy, 5, 10);
}

function createSnowBump(anisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const rng = createSeededRng(7331);

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  // Seamless soft pillowy snow mounds (zero corduroy stripes)
  for (let i = 0; i < 68; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const r = 18 + rng() * 38;
    const raised = rng() > 0.45;
    drawWrappedRadialPatch(
      ctx,
      size,
      x,
      y,
      r,
      raised ? 'rgba(218, 218, 218, 0.28)' : 'rgba(82, 82, 82, 0.24)',
      'rgba(128, 128, 128, 0)',
    );
  }

  // Subtle fine powder grain
  for (let i = 0; i < 900; i++) {
    ctx.fillStyle = rng() > 0.5 ? 'rgba(255,255,255,0.16)' : 'rgba(0,0,0,0.12)';
    ctx.fillRect(rng() * size, rng() * size, 2, 2);
  }
  return finalizeTexture(c, false, anisotropy, 5, 10);
}

function createWoodTexture(isColor: boolean, anisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = isColor ? '#8b5732' : '#787878';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 64; i++) {
    const y = (i / 64) * 256;
    const h = 2 + Math.random() * 3;
    ctx.fillStyle = isColor
      ? i % 3 === 0
        ? 'rgba(58, 34, 16, 0.35)'
        : 'rgba(176, 122, 74, 0.25)'
      : i % 2 === 0
        ? 'rgba(40,40,40,0.4)'
        : 'rgba(210,210,210,0.35)';
    ctx.fillRect(0, y, 256, h);
  }
  return finalizeTexture(c, isColor, anisotropy, 1, 1);
}

function createBarrierStripe(anisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 256, 64);

  ctx.fillStyle = '#ea580c';
  for (let x = -64; x < 320; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 64);
    ctx.lineTo(x + 24, 64);
    ctx.lineTo(x + 56, 0);
    ctx.lineTo(x + 32, 0);
    ctx.closePath();
    ctx.fill();
  }
  return finalizeTexture(c, true, anisotropy, 1, 1);
}

function createBoostChevron(isAurora: boolean, anisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = isAurora ? '#072230' : '#1e293b';
  ctx.fillRect(0, 0, 256, 512);

  // Side rails
  ctx.fillStyle = isAurora ? '#10b981' : '#f97316';
  ctx.fillRect(0, 0, 14, 512);
  ctx.fillRect(242, 0, 14, 512);

  // Forward-pointing chevrons
  for (let y = 0; y < 512; y += 128) {
    const grad = ctx.createLinearGradient(0, y, 0, y + 96);
    if (isAurora) {
      grad.addColorStop(0, '#38bdf8');
      grad.addColorStop(0.5, '#10b981');
      grad.addColorStop(1, '#065f46');
    } else {
      grad.addColorStop(0, '#fef08a');
      grad.addColorStop(0.5, '#f97316');
      grad.addColorStop(1, '#c2410c');
    }
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(128, y + 12);
    ctx.lineTo(222, y + 84);
    ctx.lineTo(222, y + 114);
    ctx.lineTo(128, y + 44);
    ctx.lineTo(34, y + 114);
    ctx.lineTo(34, y + 84);
    ctx.closePath();
    ctx.fill();
  }

  return finalizeTexture(c, true, anisotropy, 1, 1);
}

function createSnowboardDeck(anisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 256, 512);

  // Diagonal alpine graphic bands
  ctx.fillStyle = '#f97316';
  ctx.beginPath();
  ctx.moveTo(0, 180);
  ctx.lineTo(256, 70);
  ctx.lineTo(256, 175);
  ctx.lineTo(0, 285);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.moveTo(0, 290);
  ctx.lineTo(256, 180);
  ctx.lineTo(256, 232);
  ctx.lineTo(0, 342);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.moveTo(0, 348);
  ctx.lineTo(256, 238);
  ctx.lineTo(256, 260);
  ctx.lineTo(0, 370);
  ctx.closePath();
  ctx.fill();

  // Subtle mountain peak emblem near nose
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.moveTo(64, 128);
  ctx.lineTo(128, 36);
  ctx.lineTo(192, 128);
  ctx.lineTo(156, 128);
  ctx.lineTo(128, 86);
  ctx.lineTo(100, 128);
  ctx.closePath();
  ctx.fill();

  const tex = finalizeTexture(c, true, anisotropy, 1, 1);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

function createContactShadow(anisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  grad.addColorStop(0, 'rgba(15, 23, 42, 0.55)');
  grad.addColorStop(0.55, 'rgba(15, 23, 42, 0.22)');
  grad.addColorStop(1, 'rgba(15, 23, 42, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  return tex;
}

function createSnowflake(anisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(32, 32, 1, 32, 32, 30);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.45, 'rgba(235, 246, 255, 0.85)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  return tex;
}

function createBannerTexture(label: string, isFinish: boolean, anisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d')!;

  if (isFinish) {
    // Crisp checkered racing banner
    const sq = 32;
    for (let y = 0; y < 128; y += sq) {
      for (let x = 0; x < 512; x += sq) {
        ctx.fillStyle = ((x / sq) + (y / sq)) % 2 === 0 ? '#0f172a' : '#f8fafc';
        ctx.fillRect(x, y, sq, sq);
      }
    }
    ctx.fillStyle = 'rgba(15, 23, 42, 0.84)';
    ctx.fillRect(108, 22, 296, 84);
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 4;
    ctx.strokeRect(108, 22, 296, 84);
  } else {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 512, 128);
    ctx.fillStyle = '#10b981';
    ctx.fillRect(0, 0, 512, 12);
    ctx.fillRect(0, 116, 512, 12);
  }

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 54px "Plus Jakarta Sans", "PingFang SC", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 256, 66);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  return tex;
}

export function createProceduralTextures(renderer: THREE.WebGLRenderer): ProceduralTexturePack {
  const anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy() || 1);
  const pack: ProceduralTexturePack = {
    snowAlbedoSunny: createSnowAlbedo(false, anisotropy),
    snowAlbedoAurora: createSnowAlbedo(true, anisotropy),
    snowBump: createSnowBump(anisotropy),
    woodAlbedo: createWoodTexture(true, anisotropy),
    woodBump: createWoodTexture(false, anisotropy),
    barrierStripe: createBarrierStripe(anisotropy),
    boostChevronSunny: createBoostChevron(false, anisotropy),
    boostChevronAurora: createBoostChevron(true, anisotropy),
    snowboardDeck: createSnowboardDeck(anisotropy),
    contactShadow: createContactShadow(anisotropy),
    snowflake: createSnowflake(anisotropy),
    startBanner: createBannerTexture('ALPINE RUSH', false, anisotropy),
    checkpointBanner: createBannerTexture('CHECKPOINT +13s', false, anisotropy),
    finishBanner: createBannerTexture('FINISH', true, anisotropy),
    dispose: () => {
      pack.snowAlbedoSunny.dispose();
      pack.snowAlbedoAurora.dispose();
      pack.snowBump.dispose();
      pack.woodAlbedo.dispose();
      pack.woodBump.dispose();
      pack.barrierStripe.dispose();
      pack.boostChevronSunny.dispose();
      pack.boostChevronAurora.dispose();
      pack.snowboardDeck.dispose();
      pack.contactShadow.dispose();
      pack.snowflake.dispose();
      pack.startBanner.dispose();
      pack.checkpointBanner.dispose();
      pack.finishBanner.dispose();
    },
  };
  return pack;
}

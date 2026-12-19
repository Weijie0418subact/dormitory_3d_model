import * as THREE from 'three';

function makeWoodTexture({
  baseRGB = [168, 92, 40],
  darkRGB = [108, 52, 18],
  lightRGB = [196, 118, 60],
  grainDensity = 36,
  seed = 1,
}) {
  const w = 512, h = 512;
  const diffCanvas = document.createElement('canvas');
  diffCanvas.width = w; diffCanvas.height = h;
  const ctx = diffCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = w; bumpCanvas.height = h;
  const bctx = bumpCanvas.getContext('2d');

  const img = ctx.createImageData(w, h);
  const bimg = bctx.createImageData(w, h);

  // Deterministic pseudo-noise
  const hash = (x, y) => {
    const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453123;
    return n - Math.floor(n);
  };
  const smoothNoise = (x, y) => {
    const ix = Math.floor(x), iy = Math.floor(y);
    const fx = x - ix, fy = y - iy;
    const ux = fx * fx * (3 - 2 * fx);
    const uy = fy * fy * (3 - 2 * fy);
    const a = hash(ix, iy), b = hash(ix + 1, iy);
    const c = hash(ix, iy + 1), d = hash(ix + 1, iy + 1);
    return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const u = x / w;
      const v = y / h;
      const warp = smoothNoise(u * 4.0, v * 12.0) * 0.45 + smoothNoise(u * 10.0, v * 30.0) * 0.15;
      const ring = Math.sin((v * grainDensity + warp * 5.0) * Math.PI * 2) * 0.5 + 0.5;
      const streak = smoothNoise(u * 3.0, v * 90.0);
      const fine = smoothNoise(u * 24.0, v * 160.0);

      const t = Math.min(1, Math.max(0, ring * 0.55 + streak * 0.30 + fine * 0.15));
      let r, g, b;
      if (t < 0.5) {
        const k = t * 2;
        r = darkRGB[0] + (baseRGB[0] - darkRGB[0]) * k;
        g = darkRGB[1] + (baseRGB[1] - darkRGB[1]) * k;
        b = darkRGB[2] + (baseRGB[2] - darkRGB[2]) * k;
      } else {
        const k = (t - 0.5) * 2;
        r = baseRGB[0] + (lightRGB[0] - baseRGB[0]) * k;
        g = baseRGB[1] + (lightRGB[1] - baseRGB[1]) * k;
        b = baseRGB[2] + (lightRGB[2] - baseRGB[2]) * k;
      }

      const idx = (y * w + x) * 4;
      img.data[idx] = Math.round(r);
      img.data[idx + 1] = Math.round(g);
      img.data[idx + 2] = Math.round(b);
      img.data[idx + 3] = 255;

      const bv = Math.round(115 + (t - 0.5) * 80);
      bimg.data[idx] = bv;
      bimg.data[idx + 1] = bv;
      bimg.data[idx + 2] = bv;
      bimg.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  bctx.putImageData(bimg, 0, 0);

  const map = new THREE.CanvasTexture(diffCanvas);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.anisotropy = 8;

  return { map, bumpMap };
}

function makeTileTexture() {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size; c.height = size;
  const ctx = c.getContext('2d');

  // Cream/warm beige glossy dorm ceramic tile (60x60 cm per tile)
  const grad = ctx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, '#e5dfd1');
  grad.addColorStop(0.5, '#ded7c8');
  grad.addColorStop(1, '#e3ddcf');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Subtle marble/ceramic mottling
  for (let i = 0; i < 650; i++) {
    const x = (Math.sin(i * 91.3) * 0.5 + 0.5) * size;
    const y = (Math.cos(i * 47.7) * 0.5 + 0.5) * size;
    const r = 12 + (i % 30);
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,252,245,0.035)' : 'rgba(170,158,140,0.035)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Clean dark-grey grout lines along edges
  ctx.strokeStyle = '#9a9386';
  ctx.lineWidth = 6;
  ctx.strokeRect(0, 0, size, size);

  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  return map;
}

function makeCurtainTexture() {
  const w = 256, h = 256;
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#a8a9ad';
  ctx.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += 16) {
    const g = ctx.createLinearGradient(x, 0, x + 16, 0);
    g.addColorStop(0, 'rgba(60,62,68,0.22)');
    g.addColorStop(0.5, 'rgba(240,242,245,0.18)');
    g.addColorStop(1, 'rgba(60,62,68,0.22)');
    ctx.fillStyle = g;
    ctx.fillRect(x, 0, 16, h);
  }
  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;
  return map;
}

export function createMaterials() {
  const bedWoodTex = makeWoodTexture({
    baseRGB: [162, 86, 36],
    darkRGB: [108, 48, 16],
    lightRGB: [194, 114, 54],
    grainDensity: 26,
    seed: 11,
  });
  const deskWoodTex = makeWoodTexture({
    baseRGB: [88, 50, 31],
    darkRGB: [52, 26, 15],
    lightRGB: [116, 68, 42],
    grainDensity: 34,
    seed: 29,
  });

  // Vertical grain clones for posts & wardrobe doors
  const bedWoodVertMap = bedWoodTex.map.clone();
  bedWoodVertMap.needsUpdate = true;
  bedWoodVertMap.center.set(0.5, 0.5);
  bedWoodVertMap.rotation = Math.PI / 2;

  const deskWoodVertMap = deskWoodTex.map.clone();
  deskWoodVertMap.needsUpdate = true;
  deskWoodVertMap.center.set(0.5, 0.5);
  deskWoodVertMap.rotation = Math.PI / 2;

  const tileMap = makeTileTexture();
  const curtainMap = makeCurtainTexture();

  return {
    bedWood: new THREE.MeshStandardMaterial({
      map: bedWoodTex.map,
      bumpMap: bedWoodTex.bumpMap,
      bumpScale: 0.004,
      roughness: 0.42,
      metalness: 0.04,
    }),
    bedWoodVert: new THREE.MeshStandardMaterial({
      map: bedWoodVertMap,
      bumpMap: bedWoodTex.bumpMap,
      bumpScale: 0.004,
      roughness: 0.42,
      metalness: 0.04,
    }),
    deskWood: new THREE.MeshStandardMaterial({
      map: deskWoodTex.map,
      bumpMap: deskWoodTex.bumpMap,
      bumpScale: 0.003,
      roughness: 0.36,
      metalness: 0.05,
    }),
    deskWoodVert: new THREE.MeshStandardMaterial({
      map: deskWoodVertMap,
      bumpMap: deskWoodTex.bumpMap,
      bumpScale: 0.003,
      roughness: 0.38,
      metalness: 0.05,
    }),
    wardrobeInterior: new THREE.MeshStandardMaterial({
      color: 0x4b2d1d,
      roughness: 0.65,
      metalness: 0.02,
    }),
    trimWood: new THREE.MeshStandardMaterial({
      color: 0x5c2b14,
      roughness: 0.35,
      metalness: 0.05,
    }),
    brushedSilver: new THREE.MeshStandardMaterial({
      color: 0xd0d5dc,
      roughness: 0.24,
      metalness: 0.88,
    }),
    chromeRod: new THREE.MeshStandardMaterial({
      color: 0xe2e6ec,
      roughness: 0.16,
      metalness: 0.94,
    }),
    lampDarkMetal: new THREE.MeshStandardMaterial({
      color: 0x1d1f24,
      roughness: 0.45,
      metalness: 0.45,
    }),
    lampCreamHood: new THREE.MeshStandardMaterial({
      color: 0xeae5d3,
      roughness: 0.32,
      metalness: 0.06,
      side: THREE.DoubleSide,
    }),
    lampGoldRim: new THREE.MeshStandardMaterial({
      color: 0xd9a84e,
      roughness: 0.22,
      metalness: 0.88,
    }),
    lampBulb: new THREE.MeshStandardMaterial({
      color: 0xfff8e7,
      emissive: new THREE.Color(0xffdfa0),
      emissiveIntensity: 1.8,
      roughness: 0.25,
      metalness: 0.0,
    }),
    chairFabric: new THREE.MeshStandardMaterial({
      color: 0x1a2030,
      roughness: 0.82,
      metalness: 0.04,
    }),
    chairPlastic: new THREE.MeshStandardMaterial({
      color: 0x16181e,
      roughness: 0.48,
      metalness: 0.18,
    }),
    beddingSheet: new THREE.MeshStandardMaterial({
      color: 0x5d6776,
      roughness: 0.88,
      metalness: 0.0,
    }),
    beddingPillow: new THREE.MeshStandardMaterial({
      color: 0xd8dde4,
      roughness: 0.85,
      metalness: 0.0,
    }),
    floorTile: new THREE.MeshStandardMaterial({
      map: tileMap,
      roughness: 0.24,
      metalness: 0.04,
    }),
    wallPlaster: new THREE.MeshStandardMaterial({
      color: 0xf1eee4,
      roughness: 0.88,
      metalness: 0.0,
    }),
    ceilingWhite: new THREE.MeshStandardMaterial({
      color: 0xf4f2eb,
      roughness: 0.92,
      metalness: 0.0,
    }),
    baseboard: new THREE.MeshStandardMaterial({
      color: 0x3b2419,
      roughness: 0.55,
      metalness: 0.04,
    }),
    curtain: new THREE.MeshStandardMaterial({
      map: curtainMap,
      roughness: 0.9,
      metalness: 0.0,
      side: THREE.DoubleSide,
    }),
    windowFrame: new THREE.MeshStandardMaterial({
      color: 0x6e737a,
      roughness: 0.4,
      metalness: 0.65,
    }),
    windowGlass: new THREE.MeshPhysicalMaterial({
      color: 0xdceeff,
      roughness: 0.08,
      metalness: 0.0,
      transmission: 0.65,
      transparent: true,
      opacity: 0.45,
    }),
    acWhite: new THREE.MeshStandardMaterial({
      color: 0xefede4,
      roughness: 0.35,
      metalness: 0.05,
    }),
    darkDoor: new THREE.MeshStandardMaterial({
      color: 0x34241b,
      roughness: 0.52,
      metalness: 0.08,
    }),
    entryDoor: new THREE.MeshStandardMaterial({
      color: 0x262422,
      roughness: 0.58,
      metalness: 0.2,
    }),
    fridgeWhite: new THREE.MeshStandardMaterial({
      color: 0xe6e8eb,
      roughness: 0.28,
      metalness: 0.12,
    }),
    roommateWood: new THREE.MeshStandardMaterial({
      color: 0x9b5729,
      roughness: 0.55,
      metalness: 0.03,
    }),
    roommateDesk: new THREE.MeshStandardMaterial({
      color: 0x523120,
      roughness: 0.55,
      metalness: 0.04,
    }),
  };
}

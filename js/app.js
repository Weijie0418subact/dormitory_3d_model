import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CSS2DRenderer } from 'three/addons/renderers/CSS2DRenderer.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';

import { createMaterials } from './textures.js';
import { buildMyBedUnit, DIM } from './myBedUnit.js';
import { buildDormRoom } from './dormRoom.js';
import { buildDimensionsOverlay } from './dimensions.js';

// ============================================================================
// 1. Scene, Realistic Renderer & Environment
// ============================================================================
const container = document.getElementById('viewport');
const labelContainer = document.getElementById('label-layer');

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x1b1e26);

const camera = new THREE.PerspectiveCamera(44, window.innerWidth / window.innerHeight, 0.05, 40);
camera.position.set(0.75, 1.38, 3.68);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
renderer.outputColorSpace = THREE.SRGBColorSpace;
container.appendChild(renderer.domElement);

// Subtle room IBL reflections for varnished wood, metal handles, gold lamp rim & ceramic floor
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.35;

const labelRenderer = new CSS2DRenderer();
labelRenderer.setSize(window.innerWidth, window.innerHeight);
labelContainer.appendChild(labelRenderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.07;
controls.target.set(1.16, 0.96, 0.55);
controls.minDistance = 0.5;
controls.maxDistance = 9.0;
controls.maxPolarAngle = Math.PI / 2 - 0.02;

// ============================================================================
// 2. Realistic Dorm Lighting Rig
// ============================================================================
const hemiLight = new THREE.HemisphereLight(0xf6f4ee, 0x5c4f44, 0.55);
scene.add(hemiLight);

// Ceiling light over user's alcove (primary warm-neutral key light)
const ceilLightAlcove = new THREE.PointLight(0xfff4e0, 4.2, 8.5, 1.5);
ceilLightAlcove.position.set(1.00, 2.92, 1.15);
ceilLightAlcove.castShadow = true;
ceilLightAlcove.shadow.mapSize.set(2048, 2048);
ceilLightAlcove.shadow.bias = -0.0005;
ceilLightAlcove.shadow.normalBias = 0.015;
scene.add(ceilLightAlcove);

// Ceiling light in main dorm corridor
const ceilLightMain = new THREE.PointLight(0xfff5e4, 3.2, 9.0, 1.6);
ceilLightMain.position.set(0.55, 2.92, 2.65);
scene.add(ceilLightMain);

// Soft cool daylight coming in through the right-side window & balcony
const windowLight = new THREE.DirectionalLight(0xdcebff, 1.15);
windowLight.position.set(4.5, 2.6, 1.4);
windowLight.target.position.set(0.9, 0.8, 0.6);
windowLight.castShadow = true;
windowLight.shadow.mapSize.set(1024, 1024);
windowLight.shadow.camera.left = -2.5;
windowLight.shadow.camera.right = 2.5;
windowLight.shadow.camera.top = 2.5;
windowLight.shadow.camera.bottom = -1.5;
windowLight.shadow.bias = -0.0006;
scene.add(windowLight, windowLight.target);

// ============================================================================
// 3. Build Models & Dimensions
// ============================================================================
const mats = createMaterials();
const myBed = buildMyBedUnit(mats);
scene.add(myBed.root);

const room = buildDormRoom(mats);
scene.add(room.alcoveGroup);
scene.add(room.contextGroup);

const dims = buildDimensionsOverlay();
scene.add(dims.root);

// ============================================================================
// 4. Wardrobe <-> Ladder Test Item Placer + Live Collision Checker
// ============================================================================
const testItemGroup = new THREE.Group();
testItemGroup.visible = false;
scene.add(testItemGroup);

const testItemMat = new THREE.MeshStandardMaterial({
  color: 0x10b981,
  transparent: true,
  opacity: 0.62,
  roughness: 0.35,
  metalness: 0.05,
});
const testItemMesh = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), testItemMat);
testItemMesh.castShadow = true;
testItemMesh.receiveShadow = true;
testItemGroup.add(testItemMesh);

const testItemEdgeMat = new THREE.LineBasicMaterial({ color: 0x34d399 });
const testItemEdges = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)), testItemEdgeMat);
testItemGroup.add(testItemEdges);

const itemState = {
  enabled: false,
  w: 0.40, // m
  d: 0.32,
  h: 0.48,
  cx: 0.58, // center X in meters
  gapFromWardrobe: 0.22, // distance from wardrobe front (Z=0.60) to item back face
};

function updateTestItemAndCheckCollision() {
  testItemGroup.visible = itemState.enabled;
  if (!itemState.enabled) return;

  const { w, d, h, cx, gapFromWardrobe } = itemState;
  const x0 = cx - w / 2, x1 = cx + w / 2;
  const z0 = DIM.WARDROBE_FRONT_Z + gapFromWardrobe;
  const z1 = z0 + d;

  testItemMesh.scale.set(w, h, d);
  testItemMesh.position.set(cx, h / 2, (z0 + z1) / 2);
  testItemEdges.scale.set(w, h, d);
  testItemEdges.position.set(cx, h / 2, (z0 + z1) / 2);

  // 1. Check Slanted Ladder collision:
  // Ladder spans X in [0.065, 0.525], back face at height y is: zBack(y) = 1.4025 - (y / 1.40) * 0.4025
  const overlapsLadderX = x0 < DIM.LADDER_X1 && x1 > DIM.LADDER_X0;
  const ladderBackAtTop = 1.4025 - (Math.min(h, 1.40) / 1.40) * 0.4025;
  const hitLadder = overlapsLadderX && z1 > ladderBackAtTop;

  // 2. Check Left Wardrobe Door swing (hinge at X=0.068, Z=0.590, radius=0.395, Y in [0.30, 1.388])
  const doorW = myBed.parts.doorW;
  const hitDoorHeight = h > 0.30;
  const distToHingeL = Math.hypot(
    Math.max(x0 - 0.068, 0, 0.068 - x1),
    Math.max(z0 - 0.590, 0, 0.590 - z1)
  );
  const blocksDoorL = hitDoorHeight && distToHingeL < doorW && x0 < 0.068 + doorW;

  // 3. Check Right Wardrobe Door swing (hinge at X=0.862, Z=0.590, radius=0.395, Y in [0.30, 1.388])
  const distToHingeR = Math.hypot(
    Math.max(x0 - 0.862, 0, 0.862 - x1),
    Math.max(z0 - 0.590, 0, 0.590 - z1)
  );
  const blocksDoorR = hitDoorHeight && distToHingeR < doorW && x1 > 0.862 - doorW;

  // 4. Check Lower Double-Handle Drawer (X in [0.068, 0.862], Y in [0.034, 0.294])
  const overlapsDrawerX = x0 < 0.862 && x1 > 0.068;
  const maxDrawerPullCm = overlapsDrawerX ? Math.max(0, Math.round(gapFromWardrobe * 100)) : 42;

  const statusEl = document.getElementById('item-collision-status');
  const lines = [];

  if (hitLadder) {
    lines.push(`<div class="status-err">⚠️ 會撞到斜梯！（該高度斜梯背緣距衣櫃僅 ${Math.round((ladderBackAtTop - DIM.WARDROBE_FRONT_Z) * 100)} cm）</div>`);
  } else {
    lines.push(`<div class="status-ok">✅ 斜梯淨空通過（不撞梯）</div>`);
  }

  if (blocksDoorL || blocksDoorR) {
    const which = blocksDoorL && blocksDoorR ? '左右衣櫃門' : (blocksDoorL ? '衣櫃左門' : '衣櫃右門');
    lines.push(`<div class="status-warn">⚠️ 會擋住「${which}」完全開啟（物品高於 30 cm）</div>`);
  } else {
    lines.push(`<div class="status-ok">✅ 衣櫃左右門可自由開關</div>`);
  }

  if (maxDrawerPullCm < 25) {
    lines.push(`<div class="status-warn">⚠️ 下抽屜僅能拉出約 ${maxDrawerPullCm} cm</div>`);
  } else {
    lines.push(`<div class="status-ok">✅ 下抽屜可拉出 ${Math.min(42, maxDrawerPullCm)} cm</div>`);
  }

  statusEl.innerHTML = lines.join('');

  if (hitLadder) {
    testItemMat.color.setHex(0xef4444);
    testItemEdgeMat.color.setHex(0xfca5a5);
  } else if (blocksDoorL || blocksDoorR) {
    testItemMat.color.setHex(0xf59e0b);
    testItemEdgeMat.color.setHex(0xfde68a);
  } else {
    testItemMat.color.setHex(0x10b981);
    testItemEdgeMat.color.setHex(0x6ee7b7);
  }
}

// ============================================================================
// 5. Interactive Animation Targets (Doors, Drawers, Camera Tween)
// ============================================================================
const anim = {
  doorLTarget: 0,      // deg
  doorLCurrent: 0,
  doorRTarget: 0,      // deg
  doorRCurrent: 0,
  wDrawerTarget: 0,    // meters (0..0.42)
  wDrawerCurrent: 0,
  midDrawerTarget: 0,  // meters (0..0.32)
  midDrawerCurrent: 0,
  kbTrayTarget: 0,     // meters (0..0.28)
  kbTrayCurrent: 0,
  deskLampOn: true,
};

let camTween = null;
function flyTo(pos, target) {
  camTween = {
    startPos: camera.position.clone(),
    endPos: new THREE.Vector3(...pos),
    startTarget: controls.target.clone(),
    endTarget: new THREE.Vector3(...target),
    t: 0,
  };
}

const CAM_PRESETS = {
  photo:    { pos: [0.75, 1.38, 3.68], target: [1.16, 0.96, 0.55] },
  wardrobe: { pos: [1.18, 0.88, 2.25], target: [0.42, 0.65, 0.85] },
  desk:     { pos: [1.36, 1.18, 1.82], target: [1.38, 0.96, 0.28] },
  top:      { pos: [0.98, 4.40, 1.35], target: [0.98, 0.40, 0.85] },
  room:     { pos: [-1.55, 1.95, 3.45], target: [0.85, 1.05, 1.25] },
};

// ============================================================================
// 6. Direct 3D Click Raycasting (Click Doors / Drawers / Lamp!)
// ============================================================================
const raycaster = new THREE.Raycaster();
const pointerDownPos = new THREE.Vector2();

renderer.domElement.addEventListener('pointerdown', (e) => {
  pointerDownPos.set(e.clientX, e.clientY);
});

renderer.domElement.addEventListener('pointerup', (e) => {
  if (Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y) > 5) return;
  const ndc = new THREE.Vector2(
    (e.clientX / window.innerWidth) * 2 - 1,
    -(e.clientY / window.innerHeight) * 2 + 1
  );
  raycaster.setFromCamera(ndc, camera);
  const hits = raycaster.intersectObjects(myBed.interactables, false);
  if (!hits.length) return;

  const kind = hits[0].object.userData.interactive;
  if (kind === 'doorL') {
    anim.doorLTarget = anim.doorLTarget > 40 ? 0 : 95;
    syncSliders();
  } else if (kind === 'doorR') {
    anim.doorRTarget = anim.doorRTarget > 40 ? 0 : 95;
    syncSliders();
  } else if (kind === 'wardrobeDrawer') {
    anim.wDrawerTarget = anim.wDrawerTarget > 0.15 ? 0 : 0.36;
    syncSliders();
  } else if (kind === 'midDrawer') {
    anim.midDrawerTarget = anim.midDrawerTarget > 0.1 ? 0 : 0.28;
  } else if (kind === 'kbTray') {
    anim.kbTrayTarget = anim.kbTrayTarget > 0.1 ? 0 : 0.24;
  } else if (kind === 'deskLamp') {
    anim.deskLampOn = !anim.deskLampOn;
    document.getElementById('chk-desk-lamp').checked = anim.deskLampOn;
    applyDeskLamp();
  }
});

// ============================================================================
// 7. UI Event Bindings
// ============================================================================
let dimMasterOn = true;
const dimSub = { bed: true, ladder: true, desk: true };

function syncDimensions() {
  dims.setVisibility(dimMasterOn, dimSub);
  const btn = document.getElementById('btn-dim-master');
  btn.classList.toggle('active', dimMasterOn);
  document.getElementById('btn-dim-master-text').textContent = `顯示尺寸 (cm)：${dimMasterOn ? '開' : '關'}`;
}

document.getElementById('btn-dim-master').addEventListener('click', () => {
  dimMasterOn = !dimMasterOn;
  syncDimensions();
});

for (const key of ['bed', 'ladder', 'desk']) {
  document.getElementById(`chk-dim-${key}`).addEventListener('change', (e) => {
    dimSub[key] = e.target.checked;
    syncDimensions();
  });
}

// Panel collapse/expand
const panel = document.getElementById('control-panel');
const btnOpenPanel = document.getElementById('btn-open-panel');
document.getElementById('btn-close-panel').addEventListener('click', () => {
  panel.classList.add('collapsed');
  btnOpenPanel.style.display = 'block';
});
btnOpenPanel.addEventListener('click', () => {
  panel.classList.remove('collapsed');
  btnOpenPanel.style.display = 'none';
});

// Camera preset buttons
document.querySelectorAll('[data-cam]').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('[data-cam]').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const p = CAM_PRESETS[btn.dataset.cam];
    if (p) flyTo(p.pos, p.target);
  });
});

// Wardrobe doors & drawers sliders
const slDoorL = document.getElementById('sl-doorL');
const slDoorR = document.getElementById('sl-doorR');
const slWDrawer = document.getElementById('sl-wDrawer');

function syncSliders() {
  slDoorL.value = Math.round(anim.doorLTarget);
  document.getElementById('val-doorL').textContent = `${Math.round(anim.doorLTarget)}°`;
  slDoorR.value = Math.round(anim.doorRTarget);
  document.getElementById('val-doorR').textContent = `${Math.round(anim.doorRTarget)}°`;
  slWDrawer.value = Math.round(anim.wDrawerTarget * 100);
  document.getElementById('val-wDrawer').textContent = `${Math.round(anim.wDrawerTarget * 100)} cm`;
}

slDoorL.addEventListener('input', () => { anim.doorLTarget = +slDoorL.value; syncSliders(); });
slDoorR.addEventListener('input', () => { anim.doorRTarget = +slDoorR.value; syncSliders(); });
slWDrawer.addEventListener('input', () => { anim.wDrawerTarget = +slWDrawer.value / 100; syncSliders(); });

document.getElementById('btn-wardrobe-all').addEventListener('click', () => {
  const anyOpen = anim.doorLTarget > 20 || anim.doorRTarget > 20 || anim.wDrawerTarget > 0.1;
  anim.doorLTarget = anyOpen ? 0 : 95;
  anim.doorRTarget = anyOpen ? 0 : 95;
  anim.wDrawerTarget = anyOpen ? 0 : 0.36;
  syncSliders();
});

document.getElementById('btn-mid-drawer').addEventListener('click', () => {
  anim.midDrawerTarget = anim.midDrawerTarget > 0.1 ? 0 : 0.28;
});
document.getElementById('btn-kb-tray').addEventListener('click', () => {
  anim.kbTrayTarget = anim.kbTrayTarget > 0.1 ? 0 : 0.24;
});

document.getElementById('chk-clearance').addEventListener('change', (e) => {
  myBed.parts.clearanceGroup.visible = e.target.checked;
});

// Test Item Placer UI
const chkTestItem = document.getElementById('chk-test-item');
const testControls = document.getElementById('test-item-controls');
chkTestItem.addEventListener('change', () => {
  itemState.enabled = chkTestItem.checked;
  testControls.style.display = itemState.enabled ? 'flex' : 'none';
  updateTestItemAndCheckCollision();
});

function bindItemSlider(id, valId, prop, scale = 0.01) {
  const el = document.getElementById(id);
  el.addEventListener('input', () => {
    itemState[prop] = +el.value * scale;
    document.getElementById(valId).textContent = `${el.value} cm`;
    updateTestItemAndCheckCollision();
  });
}
bindItemSlider('sl-itemW', 'val-itemW', 'w');
bindItemSlider('sl-itemD', 'val-itemD', 'd');
bindItemSlider('sl-itemH', 'val-itemH', 'h');
bindItemSlider('sl-itemX', 'val-itemX', 'cx');
bindItemSlider('sl-itemZ', 'val-itemZ', 'gapFromWardrobe');

document.querySelectorAll('[data-preset]').forEach(btn => {
  btn.addEventListener('click', () => {
    const [w, d, h] = btn.dataset.preset.split(',').map(Number);
    itemState.w = w / 100; itemState.d = d / 100; itemState.h = h / 100;
    document.getElementById('sl-itemW').value = w; document.getElementById('val-itemW').textContent = `${w} cm`;
    document.getElementById('sl-itemD').value = d; document.getElementById('val-itemD').textContent = `${d} cm`;
    document.getElementById('sl-itemH').value = h; document.getElementById('val-itemH').textContent = `${h} cm`;
    updateTestItemAndCheckCollision();
  });
});

// Lighting Presets & Desk Lamp Toggle
let currentLightMode = 'day';

function applyDeskLamp() {
  const isLampOnly = currentLightMode === 'lamp';
  myBed.parts.deskLampLight.intensity = anim.deskLampOn ? (isLampOnly ? 1.65 : 1.45) : 0.0;
  myBed.parts.deskLampLight.distance = isLampOnly ? 1.95 : 2.4;
  myBed.parts.deskLampLight.decay = isLampOnly ? 2.0 : 1.8;
  mats.lampBulb.emissiveIntensity = anim.deskLampOn ? 2.1 : 0.04;
}

function applyLightPreset(mode) {
  currentLightMode = mode;
  if (mode === 'day') {
    scene.background.setHex(0x1b1e26);
    renderer.toneMappingExposure = 1.08;
    hemiLight.intensity = 0.58;
    ceilLightAlcove.intensity = 4.2;
    ceilLightMain.intensity = 3.2;
    windowLight.intensity = 1.25;
    scene.environmentIntensity = 0.36;
    room.ceilingFixtures.forEach(b => b.material.emissiveIntensity = 1.5);
  } else if (mode === 'night') {
    scene.background.setHex(0x0c0e14);
    renderer.toneMappingExposure = 1.00;
    hemiLight.intensity = 0.22;
    ceilLightAlcove.intensity = 4.4;
    ceilLightMain.intensity = 3.4;
    windowLight.intensity = 0.06;
    scene.environmentIntensity = 0.16;
    room.ceilingFixtures.forEach(b => b.material.emissiveIntensity = 1.8);
  } else if (mode === 'lamp') {
    // True dark night background — only desk area warmly lit by the desk lamp!
    scene.background.setHex(0x050609);
    renderer.toneMappingExposure = 0.90;
    hemiLight.intensity = 0.02;
    ceilLightAlcove.intensity = 0.0;
    ceilLightMain.intensity = 0.0;
    windowLight.intensity = 0.01;
    scene.environmentIntensity = 0.02;
    room.ceilingFixtures.forEach(b => b.material.emissiveIntensity = 0.0);
    anim.deskLampOn = true;
    document.getElementById('chk-desk-lamp').checked = true;
  }
  applyDeskLamp();
}

document.querySelectorAll('[data-light]').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('[data-light]').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    applyLightPreset(btn.dataset.light);
  });
});

document.getElementById('chk-desk-lamp').addEventListener('change', (e) => {
  anim.deskLampOn = e.target.checked;
  applyDeskLamp();
});

let isolateBedOnly = false;
const chkIsolateBed = document.getElementById('chk-isolate-bed');
const btnIsolateBed = document.getElementById('btn-isolate-bed');
const chkRoomContext = document.getElementById('chk-room-context');

function syncRoomVisibility() {
  room.alcoveGroup.visible = !isolateBedOnly;
  room.contextGroup.visible = !isolateBedOnly && chkRoomContext.checked;
  chkIsolateBed.checked = isolateBedOnly;
  btnIsolateBed.classList.toggle('active', isolateBedOnly);
  document.getElementById('btn-isolate-bed-text').textContent = `只顯示我的床位：${isolateBedOnly ? '開' : '關'}`;
}

chkIsolateBed.addEventListener('change', () => {
  isolateBedOnly = chkIsolateBed.checked;
  syncRoomVisibility();
});
btnIsolateBed.addEventListener('click', () => {
  isolateBedOnly = !isolateBedOnly;
  syncRoomVisibility();
});
chkRoomContext.addEventListener('change', () => {
  if (chkRoomContext.checked && isolateBedOnly) isolateBedOnly = false;
  syncRoomVisibility();
});

document.getElementById('chk-bedding').addEventListener('change', (e) => {
  myBed.parts.beddingGroup.visible = e.target.checked;
});

// Export updated GLB directly from live scene!
document.getElementById('btn-export-glb').addEventListener('click', () => {
  const prevClearance = myBed.parts.clearanceGroup.visible;
  myBed.parts.clearanceGroup.visible = false;
  const exporter = new GLTFExporter();
  exporter.parse(
    myBed.root,
    (result) => {
      myBed.parts.clearanceGroup.visible = prevClearance;
      const blob = new Blob([result], { type: 'model/gltf-binary' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'dorm_desk_seat_interactive.glb';
      a.click();
      URL.revokeObjectURL(url);
    },
    (err) => {
      myBed.parts.clearanceGroup.visible = prevClearance;
      console.error('GLB Export Error:', err);
    },
    { binary: true }
  );
});

// Resize handling
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  labelRenderer.setSize(window.innerWidth, window.innerHeight);
});

// Initialize states
syncDimensions();
applyDeskLamp();
applyLightPreset('day');

// ============================================================================
// 8. Render & Smooth Animation Loop
// ============================================================================
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const k = 1 - Math.exp(-10 * dt);

  // Smoothly animate wardrobe doors & drawers
  anim.doorLCurrent += (anim.doorLTarget - anim.doorLCurrent) * k;
  anim.doorRCurrent += (anim.doorRTarget - anim.doorRCurrent) * k;
  anim.wDrawerCurrent += (anim.wDrawerTarget - anim.wDrawerCurrent) * k;
  anim.midDrawerCurrent += (anim.midDrawerTarget - anim.midDrawerCurrent) * k;
  anim.kbTrayCurrent += (anim.kbTrayTarget - anim.kbTrayCurrent) * k;

  // Left door swings outward to the left (-Y rotation opens +X edge toward +Z)
  myBed.parts.doorLPivot.rotation.y = -THREE.MathUtils.degToRad(anim.doorLCurrent);
  // Right door swings outward to the right (+Y rotation opens -X edge toward +Z)
  myBed.parts.doorRPivot.rotation.y = THREE.MathUtils.degToRad(anim.doorRCurrent);

  myBed.parts.lowerDrawerGroup.position.z = anim.wDrawerCurrent;
  myBed.parts.midDrawerGroup.position.z = anim.midDrawerCurrent;
  myBed.parts.kbTrayGroup.position.z = anim.kbTrayCurrent;

  // Smooth camera preset transitions
  if (camTween) {
    camTween.t = Math.min(1, camTween.t + dt * 2.4);
    const e = 1 - Math.pow(1 - camTween.t, 3);
    camera.position.lerpVectors(camTween.startPos, camTween.endPos, e);
    controls.target.lerpVectors(camTween.startTarget, camTween.endTarget, e);
    if (camTween.t >= 1) camTween = null;
  }

  controls.update();
  renderer.render(scene, camera);
  labelRenderer.render(scene, camera);
}

animate();

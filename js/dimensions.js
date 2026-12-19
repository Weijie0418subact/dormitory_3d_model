import * as THREE from 'three';
import { CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import { DIM } from './myBedUnit.js';

function createDimLine(group, p1, p2, labelText, colorHex, cssClass, labelOffset = [0, 0, 0]) {
  const v1 = new THREE.Vector3(...p1);
  const v2 = new THREE.Vector3(...p2);
  const dir = new THREE.Vector3().subVectors(v2, v1);
  const len = dir.length();
  dir.normalize();

  // Pick perpendicular tick vector
  const ref = Math.abs(dir.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
  const perp = new THREE.Vector3().crossVectors(dir, ref).normalize().multiplyScalar(0.022);

  const pts = [
    v1, v2,
    v1.clone().add(perp), v1.clone().sub(perp),
    v2.clone().add(perp), v2.clone().sub(perp),
  ];

  const geom = new THREE.BufferGeometry().setFromPoints(pts);
  const mat = new THREE.LineBasicMaterial({
    color: colorHex,
    depthTest: false,
    transparent: true,
    opacity: 0.92,
  });
  const lines = new THREE.LineSegments(geom, mat);
  lines.renderOrder = 999;
  group.add(lines);

  const div = document.createElement('div');
  div.className = `dim-badge ${cssClass}`;
  div.textContent = labelText;
  const label = new CSS2DObject(div);
  const mid = v1.clone().add(v2).multiplyScalar(0.5);
  label.position.set(
    mid.x + labelOffset[0],
    mid.y + labelOffset[1],
    mid.z + labelOffset[2]
  );
  group.add(label);
}

export function buildDimensionsOverlay() {
  const root = new THREE.Group();
  root.name = 'DimensionsOverlay';

  const groups = {
    bed: new THREE.Group(),
    ladder: new THREE.Group(),
    desk: new THREE.Group(),
  };
  root.add(groups.bed, groups.ladder, groups.desk);

  const C_BED = 0xf59e0b;    // Amber
  const C_LADDER = 0x38bdf8; // Sky blue
  const C_DESK = 0x34d399;   // Emerald

  // === 1. BED FRAME & WALL GAPS ===
  // 床架總長 200 cm (top front)
  createDimLine(groups.bed, [0.000, 1.98, 1.00], [2.000, 1.98, 1.00], '床架總長 200 cm', C_BED, 'dim-bed', [0, 0.05, 0]);
  // 左柱離牆 2.5 cm
  createDimLine(groups.bed, [-0.025, 1.62, 1.02], [0.000, 1.62, 1.02], '左牆距 2.5 cm', C_BED, 'dim-bed', [-0.05, 0.05, 0]);
  // 右柱離牆 1.0 cm
  createDimLine(groups.bed, [2.000, 1.62, 1.02], [2.010, 1.62, 1.02], '右牆距 1.0 cm', C_BED, 'dim-bed', [0.04, 0.05, 0]);
  // 地板至側梁高度 140 cm (right side outside)
  createDimLine(groups.bed, [1.96, 0.00, 1.04], [1.96, 1.40, 1.04], '側梁高 140 cm', C_BED, 'dim-bed', [0.06, 0, 0]);
  // 床柱斷面 6.5 x 8.5 cm
  createDimLine(groups.bed, [1.935, 0.16, 1.015], [2.000, 0.16, 1.015], '柱 6.5×8.5 cm', C_BED, 'dim-bed', [0.0, 0.04, 0.04]);

  // === 2. WARDROBE & LADDER ===
  // 衣櫃寬度 80 cm
  createDimLine(groups.ladder, [DIM.WARDROBE_X0, 1.34, 0.62], [DIM.WARDROBE_X1, 1.34, 0.62], '衣櫃寬 80 cm', C_LADDER, 'dim-ladder', [-0.14, -0.05, 0]);
  // 斜梯寬度 46 cm (at top of ladder)
  createDimLine(groups.ladder, [DIM.LADDER_X0, 1.59, 1.03], [DIM.LADDER_X1, 1.59, 1.03], '斜梯寬 46 cm (貼齊左柱)', C_LADDER, 'dim-ladder', [0, 0.04, 0]);
  // 側梁(梯頂)至衣櫃水平距離 40 cm
  createDimLine(groups.ladder, [0.54, 1.39, DIM.WARDROBE_FRONT_Z], [0.54, 1.39, DIM.LADDER_TOP_Z], '梯頂至衣櫃 40 cm', C_LADDER, 'dim-ladder', [0.10, 0.03, 0]);
  // 梯子落地至衣櫃底部距離 84 cm
  createDimLine(groups.ladder, [0.54, 0.03, DIM.WARDROBE_FRONT_Z], [0.54, 0.03, DIM.LADDER_FOOT_Z], '梯腳至衣櫃 84 cm', C_LADDER, 'dim-ladder', [0.08, 0.03, 0]);

  // === 3. DESK, BOOKSHELF & LAMP ===
  // 前層桌面總寬 108 cm
  createDimLine(groups.desk, [DIM.DESK_X0, 0.77, 0.60], [DIM.DESK_X1, 0.77, 0.60], '前桌面寬 108 cm', C_DESK, 'dim-desk', [0, 0.03, 0.03]);
  // 上方內寬（書架區）103 cm
  createDimLine(groups.desk, [DIM.HUTCH_INNER_X0, 1.33, 0.23], [DIM.HUTCH_INNER_X1, 1.33, 0.23], '書架內寬 103 cm', C_DESK, 'dim-desk', [-0.08, 0.02, 0]);
  // 前層桌面深度 38 cm
  createDimLine(groups.desk, [0.92, 0.76, DIM.REAR_TIER_D], [0.92, 0.76, DIM.DESK_TOTAL_D], '前深 38 cm', C_DESK, 'dim-desk', [0.04, 0.02, 0]);
  // 後層墊高層深度 20 cm
  createDimLine(groups.desk, [0.92, 0.80, 0.00], [0.92, 0.80, DIM.REAR_TIER_D], '後深 20 cm (總深 58)', C_DESK, 'dim-desk', [0.12, 0.03, 0]);
  // 高低段差 3.5 cm
  createDimLine(groups.desk, [1.18, DIM.FRONT_DESK_TOP_Y, 0.21], [1.18, DIM.REAR_TIER_TOP_Y, 0.21], '段差 3.5 cm', C_DESK, 'dim-desk', [0.09, 0.02, 0.02]);
  // 後層桌面至上方層板淨高 45 cm
  createDimLine(groups.desk, [1.04, DIM.REAR_TIER_TOP_Y, 0.19], [1.04, DIM.SHELF_BOTTOM_Y, 0.19], '層板淨高 45 cm', C_DESK, 'dim-desk', [0.08, 0, 0]);
  // 左側至燈具寬度 68 cm
  createDimLine(groups.desk, [DIM.HUTCH_INNER_X0, 1.16, 0.22], [DIM.LAMP_MIN_X, 1.16, 0.22], '避開燈具寬 68 cm', C_DESK, 'dim-desk', [0, 0.03, 0]);
  // 燈具向下突出 12 cm
  createDimLine(groups.desk, [1.89, DIM.LAMP_MIN_Y, 0.23], [1.89, DIM.SHELF_BOTTOM_Y, 0.23], '燈具突出 12 cm', C_DESK, 'dim-desk', [0.04, -0.02, 0.03]);
  // 地板至中間抽屜底層淨高 60 cm
  createDimLine(groups.desk, [1.00, 0.00, 0.59], [1.00, DIM.DRAWER_CLEAR_Y, 0.59], '抽屜底淨高 60 cm', C_DESK, 'dim-desk', [0.06, -0.04, 0]);
  // 鍵盤架＋中間抽屜總厚 13 cm
  createDimLine(groups.desk, [1.00, DIM.DRAWER_CLEAR_Y, 0.59], [1.00, DIM.DESK_UNDERSIDE_Y, 0.59], '抽屜+鍵盤 13 cm', C_DESK, 'dim-desk', [0.12, 0, 0]);
  // 右側三抽屜櫃寬 33 cm
  createDimLine(groups.desk, [DIM.PEDESTAL_X0, 0.06, 0.61], [DIM.PEDESTAL_X1, 0.06, 0.61], '三抽屜櫃 33 cm', C_DESK, 'dim-desk', [0, 0.03, 0.02]);

  function setVisibility(masterOn, sub = { bed: true, ladder: true, desk: true }) {
    root.visible = masterOn;
    groups.bed.visible = masterOn && sub.bed;
    groups.ladder.visible = masterOn && sub.ladder;
    groups.desk.visible = masterOn && sub.desk;
    // Also toggle CSS2D DOM elements explicitly so hidden labels never linger
    root.traverse(obj => {
      if (obj.isCSS2DObject && obj.element) {
        let vis = obj.visible;
        let p = obj.parent;
        while (p) {
          if (!p.visible) { vis = false; break; }
          p = p.parent;
        }
        obj.element.style.display = vis ? '' : 'none';
      }
    });
  }

  return { root, groups, setVisibility };
}

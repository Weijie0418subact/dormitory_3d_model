import * as THREE from 'three';

// ============================================================================
// Exact Confirmed Dimensions (meters) — User's Standalone Loft Bed Unit
// Coordinate frame:
//   X = 0.000 .. 2.000 m  (Left bed post outer face -> Right bed post outer face)
//   Y = 0.000 m           (Floor)
//   Z = 0.000 .. 1.000 m  (Back wall -> Front outer face of bed side rail)
//   Left wall is at X = -0.025 (2.5 cm gap); Right wall is at X = +2.010 (1.0 cm gap)
// ============================================================================
export const DIM = {
  BED_LEN: 2.000,
  BED_DEPTH: 1.000,
  POST_W: 0.065,
  POST_D: 0.085,
  POST_H: 1.940,
  RAIL_BOTTOM_Y: 1.400,
  RAIL_H: 0.160,
  RAIL_TOP_Y: 1.560,
  RAIL_THICK: 0.032,

  LEFT_WALL_GAP: 0.025,
  RIGHT_WALL_GAP: 0.010,

  WARDROBE_X0: 0.065,
  WARDROBE_W: 0.800,
  WARDROBE_X1: 0.865,
  WARDROBE_BODY_D: 0.580,
  WARDROBE_DOOR_T: 0.020,
  WARDROBE_FRONT_Z: 0.600,

  DESK_X0: 0.865,
  DESK_FRONT_W: 1.080,
  DESK_X1: 1.945,
  HUTCH_INNER_W: 1.030,
  HUTCH_INNER_X0: 0.890,
  HUTCH_INNER_X1: 1.920,
  HUTCH_SIDE_R_X1: 1.935,

  REAR_TIER_D: 0.200,
  FRONT_DESK_D: 0.380,
  DESK_TOTAL_D: 0.580,

  DRAWER_CLEAR_Y: 0.600,
  DRAWER_KB_THICK: 0.130,
  DESK_UNDERSIDE_Y: 0.730,
  DESKTOP_THICK: 0.025,
  FRONT_DESK_TOP_Y: 0.755,
  TIER_STEP_H: 0.035,
  REAR_TIER_TOP_Y: 0.790,

  SHELF_CLEAR_H: 0.450,
  SHELF_BOTTOM_Y: 1.240,
  SHELF_THICK: 0.020,
  SHELF_TOP_Y: 1.260,

  LAMP_CLEAR_LEFT: 0.680,
  LAMP_MIN_X: 1.570,
  LAMP_DROP_H: 0.120,
  LAMP_MIN_Y: 1.120,

  PEDESTAL_W: 0.330,
  PEDESTAL_X0: 1.615,
  PEDESTAL_X1: 1.945,

  LADDER_W: 0.460,
  LADDER_X0: 0.065,
  LADDER_X1: 0.525,
  LADDER_RAIL_T: 0.032,
  LADDER_RAIL_D: 0.075,
  LADDER_TOP_Z: 1.000,
  LADDER_FOOT_Z: 1.440,
};

function addBox(parent, name, x0, x1, y0, y1, z0, z1, mat, castShadow = true, receiveShadow = true) {
  const sx = x1 - x0, sy = y1 - y0, sz = z1 - z0;
  const geom = new THREE.BoxGeometry(sx, sy, sz);
  const mesh = new THREE.Mesh(geom, mat);
  mesh.name = name;
  mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = receiveShadow;
  parent.add(mesh);
  return mesh;
}

export function buildMyBedUnit(mats) {
  const root = new THREE.Group();
  root.name = 'MyLoftBedUnit';

  const interactables = [];

  // ==========================================================================
  // 1. BED FRAME (200 x 100 cm, Posts 6.5 x 8.5 cm, Side Rail Bottom = 140 cm)
  // ==========================================================================
  const bedFrame = new THREE.Group();
  bedFrame.name = 'BedFrame';
  root.add(bedFrame);

  // 4 Corner Posts
  addBox(bedFrame, 'BedPost_BackL',  0.000, DIM.POST_W, 0, DIM.POST_H, 0.000, DIM.POST_D, mats.bedWoodVert);
  addBox(bedFrame, 'BedPost_FrontL', 0.000, DIM.POST_W, 0, DIM.POST_H, DIM.BED_DEPTH - DIM.POST_D, DIM.BED_DEPTH, mats.bedWoodVert);
  addBox(bedFrame, 'BedPost_BackR',  DIM.BED_LEN - DIM.POST_W, DIM.BED_LEN, 0, DIM.POST_H, 0.000, DIM.POST_D, mats.bedWoodVert);
  addBox(bedFrame, 'BedPost_FrontR', DIM.BED_LEN - DIM.POST_W, DIM.BED_LEN, 0, DIM.POST_H, DIM.BED_DEPTH - DIM.POST_D, DIM.BED_DEPTH, mats.bedWoodVert);

  // Side End-Frame Crossbars (Left & Right)
  const sL0 = (DIM.POST_W - 0.030) / 2, sL1 = sL0 + 0.030;
  const sR0 = DIM.BED_LEN - DIM.POST_W + sL0, sR1 = sR0 + 0.030;
  for (const [y0, y1, tag] of [
    [0.320, 0.410, 'EndRail_Low'],
    [0.770, 0.860, 'EndRail_Mid'],
    [1.420, 1.540, 'EndRail_Bed'],
    [1.750, 1.840, 'EndRail_Top'],
  ]) {
    addBox(bedFrame, `${tag}_L`, sL0, sL1, y0, y1, DIM.POST_D, DIM.BED_DEPTH - DIM.POST_D, mats.bedWood);
    addBox(bedFrame, `${tag}_R`, sR0, sR1, y0, y1, DIM.POST_D, DIM.BED_DEPTH - DIM.POST_D, mats.bedWood);
  }

  // Front & Back Main Side Rails
  addBox(bedFrame, 'FrontSideRail_140cm', DIM.POST_W, DIM.BED_LEN - DIM.POST_W, DIM.RAIL_BOTTOM_Y, DIM.RAIL_TOP_Y, DIM.BED_DEPTH - DIM.RAIL_THICK, DIM.BED_DEPTH, mats.bedWood);
  addBox(bedFrame, 'BackSideRail',        DIM.POST_W, DIM.BED_LEN - DIM.POST_W, DIM.RAIL_BOTTOM_Y, DIM.RAIL_TOP_Y, 0.000, DIM.RAIL_THICK, mats.bedWood);

  // Small white label sticker on FrontSideRail between ladder rails (matching photo!)
  addBox(bedFrame, 'BedRailSticker', 0.245, 0.345, 1.418, 1.452, DIM.BED_DEPTH, DIM.BED_DEPTH + 0.0015, mats.acWhite, false, false);

  // 9 Wooden Bed Slats
  const slatCount = 9, slatW = 0.090;
  const slatStart = DIM.POST_W + 0.050;
  const slatEnd = (DIM.BED_LEN - DIM.POST_W) - 0.050 - slatW;
  for (let i = 0; i < slatCount; i++) {
    const sx0 = slatStart + (slatEnd - slatStart) * (i / (slatCount - 1));
    addBox(bedFrame, `BedSlat_${i + 1}`, sx0, sx0 + slatW, 1.410, 1.430, 0.036, DIM.BED_DEPTH - 0.036, mats.bedWood);
  }

  // Front Guardrail (photo-accurate rounded overhanging left tip + left bolted post + 2 mid vertical blocks)
  const gY0 = 1.755, gY1 = 1.840, gR = (gY1 - gY0) / 2;
  const gShape = new THREE.Shape();
  gShape.moveTo(DIM.BED_LEN - DIM.POST_W, gY0);
  gShape.lineTo(0.5425, gY0);
  gShape.absarc(0.5425, (gY0 + gY1) / 2, gR, -Math.PI / 2, Math.PI / 2, true);
  gShape.lineTo(DIM.BED_LEN - DIM.POST_W, gY1);
  gShape.closePath();
  const gExtrude = new THREE.ExtrudeGeometry(gShape, { depth: 0.028, bevelEnabled: false });
  const gTopMesh = new THREE.Mesh(gExtrude, mats.bedWood);
  gTopMesh.position.z = DIM.BED_DEPTH - 0.028;
  gTopMesh.castShadow = true;
  gTopMesh.receiveShadow = true;
  bedFrame.add(gTopMesh);

  addBox(bedFrame, 'FrontGuardPost_L',     0.580, 0.660, 1.418, gY1, DIM.BED_DEPTH, DIM.BED_DEPTH + 0.020, mats.bedWoodVert);
  addBox(bedFrame, 'FrontGuardPost_LIn',   0.580, 0.660, DIM.RAIL_TOP_Y, gY0, DIM.BED_DEPTH - 0.028, DIM.BED_DEPTH, mats.bedWoodVert);
  addBox(bedFrame, 'FrontGuardBlock_Mid1', 1.045, 1.125, DIM.RAIL_TOP_Y, gY0, DIM.BED_DEPTH - 0.028, DIM.BED_DEPTH, mats.bedWoodVert);
  addBox(bedFrame, 'FrontGuardBlock_Mid2', 1.500, 1.580, DIM.RAIL_TOP_Y, gY0, DIM.BED_DEPTH - 0.028, DIM.BED_DEPTH, mats.bedWoodVert);

  // Cozy Upper Mattress & Pillow (subtle, realistic)
  const beddingGroup = new THREE.Group();
  beddingGroup.name = 'UpperBedding';
  addBox(beddingGroup, 'Mattress', DIM.POST_W + 0.015, DIM.BED_LEN - DIM.POST_W - 0.015, 1.432, 1.545, 0.042, DIM.BED_DEPTH - 0.042, mats.beddingSheet);
  const pillowGeom = new THREE.BoxGeometry(0.36, 0.11, 0.56);
  const pillow = new THREE.Mesh(pillowGeom, mats.beddingPillow);
  pillow.position.set(1.72, 1.595, 0.50);
  pillow.castShadow = true;
  pillow.receiveShadow = true;
  beddingGroup.add(pillow);
  bedFrame.add(beddingGroup);

  // ==========================================================================
  // 2. SLANTED LADDER (46 cm wide, FLUSH LEFT against BedPost_FrontL at X=0.065)
  // ==========================================================================
  const ladder = new THREE.Group();
  ladder.name = 'SlantedLadder_46cm';
  root.add(ladder);

  const footZBack = DIM.LADDER_FOOT_Z - DIM.LADDER_RAIL_D / 2;  // 1.4025
  const footZFront = DIM.LADDER_FOOT_Z + DIM.LADDER_RAIL_D / 2; // 1.4775
  const slopeDZDY = (DIM.LADDER_TOP_Z - footZBack) / DIM.RAIL_BOTTOM_Y; // -0.2875
  const topZFront = footZFront + DIM.RAIL_TOP_Y * slopeDZDY;    // 1.0290

  // 2D Shape in (Z, Y) then rotateY(-PI/2) so shape X -> world Z, shape Y -> world Y, extrude -> world X
  const railShape = new THREE.Shape();
  railShape.moveTo(footZBack, 0);
  railShape.lineTo(footZFront, 0);
  railShape.lineTo(topZFront, DIM.RAIL_TOP_Y);
  railShape.lineTo(DIM.LADDER_TOP_Z, DIM.RAIL_TOP_Y);
  railShape.lineTo(DIM.LADDER_TOP_Z, DIM.RAIL_BOTTOM_Y);
  railShape.closePath();

  const railExtrude = new THREE.ExtrudeGeometry(railShape, { depth: DIM.LADDER_RAIL_T, bevelEnabled: false });
  // Map shape (x=Z, y=Y, z=0..T) -> world (X, Y, Z): rotateY(-PI/2) sends (x,y,z) -> (-z, y, x)
  railExtrude.rotateY(-Math.PI / 2);
  // Now X is in [-T, 0], shift by +T so X is in [0, T]
  railExtrude.translate(DIM.LADDER_RAIL_T, 0, 0);

  const railL = new THREE.Mesh(railExtrude, mats.bedWoodVert);
  railL.position.x = DIM.LADDER_X0;
  railL.castShadow = true;
  railL.receiveShadow = true;
  ladder.add(railL);

  const railR = new THREE.Mesh(railExtrude, mats.bedWoodVert);
  railR.position.x = DIM.LADDER_X1 - DIM.LADDER_RAIL_T;
  railR.castShadow = true;
  railR.receiveShadow = true;
  ladder.add(railR);

  // 4 Horizontal Flat Steps
  const stepX0 = DIM.LADDER_X0 + DIM.LADDER_RAIL_T;
  const stepX1 = DIM.LADDER_X1 - DIM.LADDER_RAIL_T;
  for (const sy of [1.120, 0.840, 0.560, 0.280]) {
    const zCenter = footZBack + sy * slopeDZDY + DIM.LADDER_RAIL_D / 2;
    addBox(ladder, `LadderStep_${Math.round(sy * 100)}`, stepX0, stepX1, sy - 0.0125, sy + 0.0125, zCenter - 0.034, zCenter + 0.034, mats.bedWood);
  }

  // ==========================================================================
  // 3. INTERACTIVE WARDROBE (80 cm wide, Hollow Interior, Swinging Doors, Double-Handle Lower Drawer!)
  // ==========================================================================
  const wardrobe = new THREE.Group();
  wardrobe.name = 'Wardrobe_80cm';
  root.add(wardrobe);

  const wWall = 0.018;
  // Toe-kick base (full width 80 cm)
  addBox(wardrobe, 'WardrobeToeKick', DIM.WARDROBE_X0, DIM.WARDROBE_X1, 0.000, 0.030, 0.000, DIM.WARDROBE_BODY_D - 0.020, mats.deskWood);
  // Hollow outer shell (Left, Right, Back, Top, Bottom floor, Mid divider shelf at Y=0.300)
  addBox(wardrobe, 'WardrobeSideL',   DIM.WARDROBE_X0, DIM.WARDROBE_X0 + wWall, 0.030, DIM.RAIL_BOTTOM_Y, 0.000, DIM.WARDROBE_BODY_D, mats.deskWoodVert);
  addBox(wardrobe, 'WardrobeSideR',   DIM.WARDROBE_X1 - wWall, DIM.WARDROBE_X1, 0.030, DIM.RAIL_BOTTOM_Y, 0.000, DIM.WARDROBE_BODY_D, mats.deskWoodVert);
  addBox(wardrobe, 'WardrobeBack',    DIM.WARDROBE_X0 + wWall, DIM.WARDROBE_X1 - wWall, 0.030, DIM.RAIL_BOTTOM_Y, 0.000, wWall, mats.wardrobeInterior);
  addBox(wardrobe, 'WardrobeTop',     DIM.WARDROBE_X0 + wWall, DIM.WARDROBE_X1 - wWall, DIM.RAIL_BOTTOM_Y - wWall, DIM.RAIL_BOTTOM_Y, wWall, DIM.WARDROBE_BODY_D, mats.deskWood);
  addBox(wardrobe, 'WardrobeBottom',  DIM.WARDROBE_X0 + wWall, DIM.WARDROBE_X1 - wWall, 0.030, 0.048, wWall, DIM.WARDROBE_BODY_D, mats.wardrobeInterior);
  addBox(wardrobe, 'WardrobeMidShelf',DIM.WARDROBE_X0 + wWall, DIM.WARDROBE_X1 - wWall, 0.294, 0.312, wWall, DIM.WARDROBE_BODY_D - 0.004, mats.wardrobeInterior);
  // Interior upper shelf & stainless clothes hanging rod!
  addBox(wardrobe, 'WardrobeUpperShelf', DIM.WARDROBE_X0 + wWall, DIM.WARDROBE_X1 - wWall, 1.180, 1.196, wWall, DIM.WARDROBE_BODY_D - 0.040, mats.wardrobeInterior);
  const rodGeom = new THREE.CylinderGeometry(0.012, 0.012, DIM.WARDROBE_W - wWall * 2, 16);
  rodGeom.rotateZ(Math.PI / 2);
  const rodMesh = new THREE.Mesh(rodGeom, mats.chromeRod);
  rodMesh.position.set((DIM.WARDROBE_X0 + DIM.WARDROBE_X1) / 2, 1.120, 0.300);
  wardrobe.add(rodMesh);

  // Subtle hangers on the rod for realism when doors open
  for (const hx of [0.22, 0.34, 0.52, 0.66]) {
    const hGeom = new THREE.TorusGeometry(0.018, 0.003, 6, 12, Math.PI * 1.3);
    const hook = new THREE.Mesh(hGeom, mats.brushedSilver);
    hook.position.set(hx, 1.120, 0.300);
    wardrobe.add(hook);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.012, 0.34), mats.bedWood);
    bar.position.set(hx, 1.035, 0.300);
    wardrobe.add(bar);
  }

  // --- Interactive Left Wardrobe Door (hinged at X = 0.068, Z = 0.590) ---
  const doorMidX = (DIM.WARDROBE_X0 + DIM.WARDROBE_X1) / 2; // 0.465
  const doorGap = 0.004;
  const doorY0 = 0.300, doorY1 = 1.388;
  const doorW = (doorMidX - doorGap / 2) - (DIM.WARDROBE_X0 + 0.003); // 0.395 m

  const doorLPivot = new THREE.Group();
  doorLPivot.name = 'WardrobeDoorL_Pivot';
  doorLPivot.position.set(DIM.WARDROBE_X0 + 0.003, 0, DIM.WARDROBE_BODY_D + DIM.WARDROBE_DOOR_T / 2);
  wardrobe.add(doorLPivot);

  const doorLMesh = addBox(doorLPivot, 'WardrobeDoorL', 0, doorW, doorY0, doorY1, -DIM.WARDROBE_DOOR_T / 2, DIM.WARDROBE_DOOR_T / 2, mats.deskWoodVert);
  doorLMesh.userData.interactive = 'doorL';
  interactables.push(doorLMesh);

  const handleL = addBox(doorLPivot, 'WardrobeHandleL', doorW - 0.025, doorW - 0.015, 0.800, 0.910, DIM.WARDROBE_DOOR_T / 2, DIM.WARDROBE_DOOR_T / 2 + 0.018, mats.brushedSilver);
  handleL.userData.interactive = 'doorL';
  interactables.push(handleL);

  // --- Interactive Right Wardrobe Door (hinged at X = 0.862, Z = 0.590) ---
  const doorRPivot = new THREE.Group();
  doorRPivot.name = 'WardrobeDoorR_Pivot';
  doorRPivot.position.set(DIM.WARDROBE_X1 - 0.003, 0, DIM.WARDROBE_BODY_D + DIM.WARDROBE_DOOR_T / 2);
  wardrobe.add(doorRPivot);

  const doorRMesh = addBox(doorRPivot, 'WardrobeDoorR', -doorW, 0, doorY0, doorY1, -DIM.WARDROBE_DOOR_T / 2, DIM.WARDROBE_DOOR_T / 2, mats.deskWoodVert);
  doorRMesh.userData.interactive = 'doorR';
  interactables.push(doorRMesh);

  const handleR = addBox(doorRPivot, 'WardrobeHandleR', -doorW + 0.015, -doorW + 0.025, 0.800, 0.910, DIM.WARDROBE_DOOR_T / 2, DIM.WARDROBE_DOOR_T / 2 + 0.018, mats.brushedSilver);
  handleR.userData.interactive = 'doorR';
  interactables.push(handleR);

  // --- Interactive Lower Wardrobe Drawer WITH TWO HANDLES (一左一右!) ---
  const lowerDrawerGroup = new THREE.Group();
  lowerDrawerGroup.name = 'WardrobeLowerDrawer';
  wardrobe.add(lowerDrawerGroup);

  const dFront = addBox(lowerDrawerGroup, 'WardrobeLowerDrawerFront', DIM.WARDROBE_X0 + 0.003, DIM.WARDROBE_X1 - 0.003, 0.034, 0.294, DIM.WARDROBE_BODY_D, DIM.WARDROBE_FRONT_Z, mats.deskWood);
  dFront.userData.interactive = 'wardrobeDrawer';
  interactables.push(dFront);

  // Drawer interior box (so pulling it out shows a real hollow drawer!)
  const drX0 = DIM.WARDROBE_X0 + 0.026, drX1 = DIM.WARDROBE_X1 - 0.026;
  addBox(lowerDrawerGroup, 'WardrobeDrawerBottom', drX0, drX1, 0.055, 0.068, 0.080, DIM.WARDROBE_BODY_D, mats.wardrobeInterior);
  addBox(lowerDrawerGroup, 'WardrobeDrawerLeft',   drX0, drX0 + 0.014, 0.068, 0.245, 0.080, DIM.WARDROBE_BODY_D, mats.wardrobeInterior);
  addBox(lowerDrawerGroup, 'WardrobeDrawerRight',  drX1 - 0.014, drX1, 0.068, 0.245, 0.080, DIM.WARDROBE_BODY_D, mats.wardrobeInterior);
  addBox(lowerDrawerGroup, 'WardrobeDrawerBack',   drX0 + 0.014, drX1 - 0.014, 0.068, 0.245, 0.080, 0.094, mats.wardrobeInterior);

  // TWO HORIZONTAL HANDLES — 一左一右 (left at ~1/4 width, right at ~3/4 width!)
  const wHandleY0 = 0.158, wHandleY1 = 0.172;
  const wHandleL = addBox(lowerDrawerGroup, 'WardrobeDrawerHandle_L', 0.215, 0.315, wHandleY0, wHandleY1, DIM.WARDROBE_FRONT_Z, DIM.WARDROBE_FRONT_Z + 0.020, mats.brushedSilver);
  const wHandleR = addBox(lowerDrawerGroup, 'WardrobeDrawerHandle_R', 0.615, 0.715, wHandleY0, wHandleY1, DIM.WARDROBE_FRONT_Z, DIM.WARDROBE_FRONT_Z + 0.020, mats.brushedSilver);
  wHandleL.userData.interactive = 'wardrobeDrawer';
  wHandleR.userData.interactive = 'wardrobeDrawer';
  interactables.push(wHandleL, wHandleR);

  // ==========================================================================
  // 4. DESK & BOOKSHELF HUTCH (108 cm Front / 103 cm Inner / 38+20=58 cm Deep)
  // ==========================================================================
  const desk = new THREE.Group();
  desk.name = 'DeskAndBookshelf';
  root.add(desk);

  addBox(desk, 'DeskLeftPanel', DIM.DESK_X0, DIM.HUTCH_INNER_X0, 0, DIM.DESK_UNDERSIDE_Y, 0, DIM.DESK_TOTAL_D, mats.deskWoodVert);
  addBox(desk, 'DeskBackPanel', DIM.HUTCH_INNER_X0, DIM.HUTCH_SIDE_R_X1, 0, DIM.DESK_UNDERSIDE_Y, 0, 0.018, mats.deskWood);
  addBox(desk, 'FootrestRail',  DIM.HUTCH_INNER_X0, DIM.PEDESTAL_X0, 0, 0.100, 0.018, 0.130, mats.deskWood);

  // Right 3-Drawer Pedestal (33 cm wide)
  addBox(desk, 'PedestalToeKick',   DIM.PEDESTAL_X0 + 0.010, DIM.PEDESTAL_X1 - 0.010, 0, 0.050, DIM.POST_D, 0.520, mats.deskWood);
  addBox(desk, 'PedestalBody_33cm', DIM.PEDESTAL_X0, DIM.PEDESTAL_X1, 0.050, DIM.DESK_UNDERSIDE_Y, DIM.POST_D, DIM.DESK_TOTAL_D - 0.020, mats.deskWoodVert);
  const pedMidX = (DIM.PEDESTAL_X0 + DIM.PEDESTAL_X1) / 2;
  for (const [dy0, dy1, name] of [
    [0.062, 0.275, 'PedDrawer_1'],
    [0.283, 0.496, 'PedDrawer_2'],
    [0.504, 0.718, 'PedDrawer_3'],
  ]) {
    addBox(desk, name, DIM.PEDESTAL_X0 + 0.007, DIM.PEDESTAL_X1 - 0.007, dy0, dy1, DIM.DESK_TOTAL_D - 0.020, DIM.DESK_TOTAL_D, mats.deskWood);
    addBox(desk, `${name}_Handle`, pedMidX - 0.050, pedMidX + 0.050, (dy0 + dy1) / 2 - 0.006, (dy0 + dy1) / 2 + 0.006, DIM.DESK_TOTAL_D, DIM.DESK_TOTAL_D + 0.018, mats.brushedSilver);
  }

  // Interactive Middle Drawer (60 cm floor clearance) + Keyboard Tray (13 cm total zone)
  const kneeX0 = DIM.HUTCH_INNER_X0 + 0.005, kneeX1 = DIM.PEDESTAL_X0 - 0.005;
  const kneeMidX = (kneeX0 + kneeX1) / 2;

  const midDrawerGroup = new THREE.Group();
  desk.add(midDrawerGroup);
  const midDrMesh = addBox(midDrawerGroup, 'MiddleDrawer', kneeX0, kneeX1, DIM.DRAWER_CLEAR_Y, 0.675, 0.130, 0.570, mats.deskWood);
  const midDrHandle = addBox(midDrawerGroup, 'MiddleDrawerHandle', kneeMidX - 0.050, kneeMidX + 0.050, 0.6315, 0.6435, 0.570, 0.588, mats.brushedSilver);
  midDrMesh.userData.interactive = 'midDrawer';
  midDrHandle.userData.interactive = 'midDrawer';
  interactables.push(midDrMesh, midDrHandle);

  const kbTrayGroup = new THREE.Group();
  desk.add(kbTrayGroup);
  const kbMesh = addBox(kbTrayGroup, 'KeyboardTray', kneeX0 + 0.002, kneeX1 - 0.002, 0.682, 0.722, 0.160, 0.562, mats.deskWood);
  kbMesh.userData.interactive = 'kbTray';
  interactables.push(kbMesh);

  // Two-Tier Desktop (108 x 38 cm front + 103 x 20 cm rear raised by 3.5 cm)
  addBox(desk, 'FrontDesktop_108x38cm', DIM.DESK_X0, DIM.DESK_X1, DIM.DESK_UNDERSIDE_Y, DIM.FRONT_DESK_TOP_Y, DIM.REAR_TIER_D, DIM.DESK_TOTAL_D, mats.deskWood);
  addBox(desk, 'FrontDesktop_RightReturn', DIM.HUTCH_SIDE_R_X1, DIM.DESK_X1, DIM.DESK_UNDERSIDE_Y, DIM.FRONT_DESK_TOP_Y, DIM.POST_D, DIM.REAR_TIER_D, mats.deskWood);
  addBox(desk, 'BackRaisedTier_20cm', DIM.HUTCH_INNER_X0, DIM.HUTCH_INNER_X1, DIM.DESK_UNDERSIDE_Y, DIM.REAR_TIER_TOP_Y, 0.000, DIM.REAR_TIER_D, mats.deskWood);
  addBox(desk, 'StepEdgeBevel', DIM.HUTCH_INNER_X0, DIM.HUTCH_INNER_X1, DIM.REAR_TIER_TOP_Y - 0.008, DIM.REAR_TIER_TOP_Y, DIM.REAR_TIER_D - 0.003, DIM.REAR_TIER_D + 0.004, mats.trimWood);

  // Upper Bookshelf Hutch (103 cm inner width, 45 cm clearance above rear tier)
  addBox(desk, 'HutchSideL', DIM.DESK_X0, DIM.HUTCH_INNER_X0, DIM.FRONT_DESK_TOP_Y, DIM.RAIL_BOTTOM_Y, 0.000, DIM.REAR_TIER_D, mats.deskWoodVert);
  addBox(desk, 'HutchSideR', DIM.HUTCH_INNER_X1, DIM.HUTCH_SIDE_R_X1, DIM.DESK_UNDERSIDE_Y, DIM.RAIL_BOTTOM_Y, 0.000, DIM.REAR_TIER_D, mats.deskWoodVert);
  addBox(desk, 'HutchBack',  DIM.HUTCH_INNER_X0, DIM.HUTCH_INNER_X1, DIM.REAR_TIER_TOP_Y, DIM.RAIL_BOTTOM_Y, 0.000, 0.016, mats.deskWood);
  addBox(desk, 'OverheadShelf_45cm', DIM.HUTCH_INNER_X0, DIM.HUTCH_INNER_X1, DIM.SHELF_BOTTOM_Y, DIM.SHELF_TOP_Y, 0.016, 0.220, mats.deskWood);
  addBox(desk, 'BookshelfDivider_1', DIM.HUTCH_INNER_X0 + 0.335, DIM.HUTCH_INNER_X0 + 0.353, DIM.SHELF_TOP_Y, DIM.RAIL_BOTTOM_Y, 0.016, DIM.REAR_TIER_D, mats.deskWoodVert);
  addBox(desk, 'BookshelfDivider_2', DIM.HUTCH_INNER_X0 + 0.678, DIM.HUTCH_INNER_X0 + 0.696, DIM.SHELF_TOP_Y, DIM.RAIL_BOTTOM_Y, 0.016, DIM.REAR_TIER_D, mats.deskWoodVert);

  // ==========================================================================
  // 5. PHOTO-ACCURATE DESK LAMP (68 cm clear from left, 12 cm drop, cream scoop + gold rim + E27 bulb!)
  // ==========================================================================
  const lampGroup = new THREE.Group();
  lampGroup.name = 'DeskLamp';
  root.add(lampGroup);

  // Black rectangular mount box (X_min = 1.570 = 68.0 cm clear!)
  const mountBox = addBox(lampGroup, 'LampMountBox', DIM.LAMP_MIN_X, DIM.LAMP_MIN_X + 0.055, DIM.SHELF_BOTTOM_Y - 0.028, DIM.SHELF_BOTTOM_Y, 0.065, 0.130, mats.lampDarkMetal);
  mountBox.userData.interactive = 'deskLamp';
  interactables.push(mountBox);

  // Articulated dark gooseneck arm
  const armCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(DIM.LAMP_MIN_X + 0.028, DIM.SHELF_BOTTOM_Y - 0.024, 0.098),
    new THREE.Vector3(DIM.LAMP_MIN_X + 0.032, DIM.SHELF_BOTTOM_Y - 0.058, 0.118),
    new THREE.Vector3(DIM.LAMP_MIN_X + 0.072, DIM.SHELF_BOTTOM_Y - 0.076, 0.155),
    new THREE.Vector3(DIM.LAMP_MIN_X + 0.125, DIM.SHELF_BOTTOM_Y - 0.080, 0.185),
  ]);
  const armMesh = new THREE.Mesh(new THREE.TubeGeometry(armCurve, 18, 0.008, 10, false), mats.lampDarkMetal);
  armMesh.castShadow = true;
  armMesh.userData.interactive = 'deskLamp';
  lampGroup.add(armMesh);
  interactables.push(armMesh);

  // Cream scoop shade (half-cylinder trough with rounded end caps) + Gold Rim + White E27 LED Bulb
  const shadeGroup = new THREE.Group();
  shadeGroup.position.set(DIM.LAMP_MIN_X + 0.215, DIM.LAMP_MIN_Y + 0.044, 0.195);
  shadeGroup.rotation.z = -0.10;
  lampGroup.add(shadeGroup);

  // Half-cylinder outer cream hood
  const hoodGeom = new THREE.CylinderGeometry(0.042, 0.042, 0.185, 20, 1, true, 0, Math.PI);
  hoodGeom.rotateZ(Math.PI / 2);
  hoodGeom.rotateX(-Math.PI / 2);
  const hoodMesh = new THREE.Mesh(hoodGeom, mats.lampCreamHood);
  hoodMesh.castShadow = true;
  hoodMesh.userData.interactive = 'deskLamp';
  shadeGroup.add(hoodMesh);
  interactables.push(hoodMesh);

  // Rounded front & back caps of scoop
  const capGeom = new THREE.SphereGeometry(0.042, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2);
  const capL = new THREE.Mesh(capGeom, mats.lampCreamHood);
  capL.position.x = -0.092;
  const capR = new THREE.Mesh(capGeom, mats.lampCreamHood);
  capR.position.x = 0.092;
  shadeGroup.add(capL, capR);

  // Metallic gold/brass rim along the lower scoop lip (signature detail from close-up photo!)
  const rimL = new THREE.Mesh(new THREE.BoxGeometry(0.186, 0.006, 0.006), mats.lampGoldRim);
  rimL.position.set(0, 0, 0.042);
  const rimR = new THREE.Mesh(new THREE.BoxGeometry(0.186, 0.006, 0.006), mats.lampGoldRim);
  rimR.position.set(0, 0, -0.042);
  const rimEnd1 = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.0035, 8, 16, Math.PI), mats.lampGoldRim);
  rimEnd1.rotation.x = Math.PI / 2;
  rimEnd1.rotation.z = Math.PI / 2;
  rimEnd1.position.x = -0.092;
  const rimEnd2 = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.0035, 8, 16, Math.PI), mats.lampGoldRim);
  rimEnd2.rotation.x = Math.PI / 2;
  rimEnd2.rotation.z = -Math.PI / 2;
  rimEnd2.position.x = 0.092;
  shadeGroup.add(rimL, rimR, rimEnd1, rimEnd2);

  // Milky-white E27 LED bulb inside the scoop (lowest point aligns with LAMP_MIN_Y = 1.120!)
  const socket = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.032, 12), mats.lampDarkMetal);
  socket.rotation.z = Math.PI / 2;
  socket.position.set(-0.055, -0.002, 0);
  shadeGroup.add(socket);

  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.030, 18, 14), mats.lampBulb);
  bulb.position.set(-0.005, -0.006, 0);
  bulb.userData.interactive = 'deskLamp';
  shadeGroup.add(bulb);
  interactables.push(bulb);

  // Real warm PointLight inside the desk lamp
  const deskLampLight = new THREE.PointLight(0xffe0a8, 1.35, 2.4, 1.8);
  deskLampLight.position.set(DIM.LAMP_MIN_X + 0.215, DIM.LAMP_MIN_Y - 0.02, 0.21);
  deskLampLight.castShadow = true;
  deskLampLight.shadow.mapSize.set(512, 512);
  deskLampLight.shadow.bias = -0.001;
  lampGroup.add(deskLampLight);

  // ==========================================================================
  // 6. DETAILED OFFICE CHAIR (Floor-resting casters, rounded-arch backrest)
  // ==========================================================================
  const chair = new THREE.Group();
  chair.name = 'OfficeChair';
  chair.position.set((DIM.HUTCH_INNER_X0 + DIM.PEDESTAL_X0) / 2, 0, 0.80);
  root.add(chair);

  const legLen = 0.265, casterR = 0.022;
  for (let i = 0; i < 5; i++) {
    const a = (i * 2 * Math.PI) / 5 + Math.PI / 2;
    const ex = Math.cos(a) * legLen, ez = Math.sin(a) * legLen;
    const c = new THREE.LineCurve3(new THREE.Vector3(0, 0.070, 0), new THREE.Vector3(ex, casterR * 2 + 0.006, ez));
    const leg = new THREE.Mesh(new THREE.TubeGeometry(c, 4, 0.014, 8, false), mats.chairPlastic);
    leg.castShadow = true;
    chair.add(leg);

    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(casterR, casterR, 0.028, 12), mats.chairPlastic);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(ex, casterR, ez);
    wheel.castShadow = true;
    chair.add(wheel);
  }
  const lift = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.38, 16), mats.chairPlastic);
  lift.position.y = 0.24;
  lift.castShadow = true;
  chair.add(lift);

  addBox(chair, 'ChairSeat', -0.22, 0.22, 0.425, 0.480, -0.21, 0.21, mats.chairFabric);
  addBox(chair, 'ChairSpineB', -0.030, 0.030, 0.415, 0.435, 0.020, 0.238, mats.chairPlastic);
  addBox(chair, 'ChairSpineV', -0.030, 0.030, 0.415, 0.620, 0.228, 0.246, mats.chairPlastic);

  const bShape = new THREE.Shape();
  bShape.moveTo(-0.21, 0.49);
  bShape.lineTo(0.21, 0.49);
  bShape.lineTo(0.21, 0.74);
  bShape.absellipse(0, 0.74, 0.21, 0.16, 0, Math.PI, false, 0);
  bShape.closePath();
  const bExtrude = new THREE.ExtrudeGeometry(bShape, { depth: 0.045, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 3 });
  const backMesh = new THREE.Mesh(bExtrude, mats.chairFabric);
  backMesh.position.z = 0.182;
  backMesh.castShadow = true;
  backMesh.receiveShadow = true;
  chair.add(backMesh);

  // ==========================================================================
  // 7. FLOOR CLEARANCE & DOOR SWING ARC OVERLAY (Wardrobe <-> Ladder Space!)
  // ==========================================================================
  const clearanceGroup = new THREE.Group();
  clearanceGroup.name = 'WardrobeLadderClearanceOverlay';
  root.add(clearanceGroup);

  // Translucent floor zone between wardrobe front (Z=0.60) and ladder foot (Z=1.4025)
  const zoneGeom = new THREE.PlaneGeometry(DIM.WARDROBE_W, 0.80);
  zoneGeom.rotateX(-Math.PI / 2);
  const zoneMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.13, depthWrite: false });
  const zoneMesh = new THREE.Mesh(zoneGeom, zoneMat);
  zoneMesh.position.set(DIM.WARDROBE_X0 + DIM.WARDROBE_W / 2, 0.004, DIM.WARDROBE_FRONT_Z + 0.40);
  clearanceGroup.add(zoneMesh);

  // Left Door 90-deg swing arc on floor (rotateX(+PI/2) maps +Y -> +Z outward!)
  const arcLGeom = new THREE.RingGeometry(doorW - 0.012, doorW, 32, 1, 0, Math.PI * 0.56);
  arcLGeom.rotateX(Math.PI / 2);
  const arcMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false });
  const arcL = new THREE.Mesh(arcLGeom, arcMat);
  arcL.position.set(DIM.WARDROBE_X0 + 0.003, 0.006, DIM.WARDROBE_FRONT_Z);
  clearanceGroup.add(arcL);

  // Right Door 90-deg swing arc on floor
  const arcRGeom = new THREE.RingGeometry(doorW - 0.012, doorW, 32, 1, Math.PI * 0.44, Math.PI * 0.56);
  arcRGeom.rotateX(Math.PI / 2);
  const arcR = new THREE.Mesh(arcRGeom, arcMat);
  arcR.position.set(DIM.WARDROBE_X1 - 0.003, 0.006, DIM.WARDROBE_FRONT_Z);
  clearanceGroup.add(arcR);

  return {
    root,
    interactables,
    parts: {
      doorLPivot,
      doorRPivot,
      lowerDrawerGroup,
      midDrawerGroup,
      kbTrayGroup,
      deskLampLight,
      beddingGroup,
      clearanceGroup,
      chair,
      doorW,
    },
  };
}

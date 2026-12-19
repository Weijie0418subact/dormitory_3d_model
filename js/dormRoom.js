import * as THREE from 'three';
import { DIM } from './myBedUnit.js';

function addBox(parent, x0, x1, y0, y1, z0, z1, mat, cast = false, receive = true) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat);
  mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  mesh.castShadow = cast;
  mesh.receiveShadow = receive;
  parent.add(mesh);
  return mesh;
}

// Simplified roommate loft bed (for opposite wall context — clean, lightweight)
function createSimplifiedLoftBed(mats) {
  const g = new THREE.Group();
  // 4 posts
  for (const [x0, x1] of [[0, 0.065], [1.935, 2.000]]) {
    for (const [z0, z1] of [[0, 0.085], [0.915, 1.000]]) {
      addBox(g, x0, x1, 0, 1.94, z0, z1, mats.roommateWood, true, true);
    }
  }
  addBox(g, 0.065, 1.935, 1.40, 1.56, 0.968, 1.000, mats.roommateWood, true, true);
  addBox(g, 0.065, 1.935, 1.43, 1.55, 0.04, 0.96, mats.beddingSheet, true, true);
  addBox(g, 0.58, 1.935, 1.75, 1.84, 0.972, 1.000, mats.roommateWood, true, true);
  // Wardrobe + Desk block underneath
  addBox(g, 0.065, 0.865, 0, 1.40, 0.0, 0.60, mats.roommateDesk, true, true);
  addBox(g, 0.865, 1.935, 0.73, 0.76, 0.20, 0.58, mats.roommateDesk, true, true);
  addBox(g, 1.61, 1.935, 0, 0.73, 0.08, 0.58, mats.roommateDesk, true, true);
  addBox(g, 0.89, 1.92, 1.24, 1.26, 0.02, 0.22, mats.roommateDesk, false, true);
  // Properly slanted ladder (flush left, flat floor feet, 4 horizontal rungs!)
  const footZBack = 1.4025, footZFront = 1.4775;
  const slope = (1.000 - footZBack) / 1.400;
  const topZFront = footZFront + 1.560 * slope;
  const rShape = new THREE.Shape();
  rShape.moveTo(footZBack, 0);
  rShape.lineTo(footZFront, 0);
  rShape.lineTo(topZFront, 1.560);
  rShape.lineTo(1.000, 1.560);
  rShape.lineTo(1.000, 1.400);
  rShape.closePath();
  const rGeom = new THREE.ExtrudeGeometry(rShape, { depth: 0.032, bevelEnabled: false });
  rGeom.rotateY(-Math.PI / 2);
  rGeom.translate(0.032, 0, 0);
  for (const lx of [0.065, 0.525 - 0.032]) {
    const rail = new THREE.Mesh(rGeom, mats.roommateWood);
    rail.position.x = lx;
    rail.castShadow = true;
    rail.receiveShadow = true;
    g.add(rail);
  }
  for (const sy of [1.12, 0.84, 0.56, 0.28]) {
    const zc = footZBack + sy * slope + 0.0375;
    addBox(g, 0.097, 0.493, sy - 0.012, sy + 0.012, zc - 0.032, zc + 0.032, mats.roommateWood, true, true);
  }
  return g;
}

export function buildDormRoom(mats) {
  const alcoveGroup = new THREE.Group();
  alcoveGroup.name = 'MyAlcoveWalls';

  const contextGroup = new THREE.Group();
  contextGroup.name = 'FullDormRoomContext';

  // Exact wall coordinates around User's Bed:
  // Left wall (bathroom outer wall): X = -0.025 (EXACT 2.5 cm gap from left post X = 0.000!)
  // Right wall (exterior window wall): X = +2.010 (EXACT 1.0 cm gap from right post X = 2.000!)
  // Back wall: Z = -0.005 (flush behind bed)
  const X_WALL_L = -DIM.LEFT_WALL_GAP;                  // -0.025
  const X_WALL_R = DIM.BED_LEN + DIM.RIGHT_WALL_GAP;    // +2.010
  const Z_BACK = -0.005;
  const CEIL_Y = 3.10;
  const Z_ROOM_FRONT = 4.35; // Opposite wall with 2 roommates' beds

  // --- FLOOR (60 x 60 cm glossy ceramic tiles!) ---
  const floorW = 6.2, floorD = 5.4;
  const floorTex = mats.floorTile.map;
  floorTex.repeat.set(floorW / 0.60, floorD / 0.60);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(floorW, floorD), mats.floorTile);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0.2, 0.0, 2.2);
  floor.receiveShadow = true;
  alcoveGroup.add(floor);

  // --- USER'S ALCOVE BACK WALL + BEAM + SPLIT AC UNIT ---
  addBox(alcoveGroup, X_WALL_L - 0.14, X_WALL_R + 0.14, 0, CEIL_Y, Z_BACK - 0.14, Z_BACK, mats.wallPlaster, false, true);
  // Concrete overhead beam along back wall (visible in photo!)
  addBox(alcoveGroup, X_WALL_L, X_WALL_R, 2.38, 2.66, Z_BACK, Z_BACK + 0.24, mats.wallPlaster, true, true);
  // Split AC unit mounted above user's bed (matching Turn 1 photo & ceiling photo!)
  addBox(alcoveGroup, 0.68, 1.50, 2.52, 2.80, Z_BACK, Z_BACK + 0.22, mats.acWhite, true, true);
  addBox(alcoveGroup, 0.72, 1.46, 2.54, 2.59, Z_BACK + 0.215, Z_BACK + 0.225, mats.chairPlastic); // vent louver

  // --- LEFT WALL OF ALCOVE (Bathroom side wall, EXACT 2.5 cm from BedPost_FrontL!) ---
  addBox(alcoveGroup, X_WALL_L - 0.14, X_WALL_L, 0, CEIL_Y, Z_BACK, 1.38, mats.wallPlaster, true, true);
  // Dark brown baseboard along left wall
  addBox(alcoveGroup, X_WALL_L, X_WALL_L + 0.010, 0, 0.095, Z_BACK, 1.38, mats.baseboard);
  // White wall light switch on left wall near ladder (matching Turn 1 photo!)
  addBox(alcoveGroup, X_WALL_L, X_WALL_L + 0.012, 1.18, 1.30, 1.14, 1.21, mats.acWhite);

  // --- RIGHT WALL OF ALCOVE (Exterior window wall, EXACT 1.0 cm from BedPost_FrontR!) ---
  // Below window, above window, left/right of window (window sits at Z = 0.45 .. 1.35, Y = 1.05 .. 2.25)
  addBox(alcoveGroup, X_WALL_R, X_WALL_R + 0.16, 0, 1.05, Z_BACK, 1.80, mats.wallPlaster, false, true);
  addBox(alcoveGroup, X_WALL_R, X_WALL_R + 0.16, 2.25, CEIL_Y, Z_BACK, 1.80, mats.wallPlaster, false, true);
  addBox(alcoveGroup, X_WALL_R, X_WALL_R + 0.16, 1.05, 2.25, Z_BACK, 0.45, mats.wallPlaster, false, true);
  addBox(alcoveGroup, X_WALL_R, X_WALL_R + 0.16, 1.05, 2.25, 1.35, 1.80, mats.wallPlaster, false, true);
  // Baseboard on right wall
  addBox(alcoveGroup, X_WALL_R - 0.010, X_WALL_R, 0, 0.095, Z_BACK, 1.80, mats.baseboard);

  // Window frame, glass & pleated grey curtain (matching Turn 1 photo!)
  addBox(alcoveGroup, X_WALL_R, X_WALL_R + 0.08, 1.05, 1.10, 0.45, 1.35, mats.windowFrame);
  addBox(alcoveGroup, X_WALL_R, X_WALL_R + 0.08, 2.20, 2.25, 0.45, 1.35, mats.windowFrame);
  addBox(alcoveGroup, X_WALL_R, X_WALL_R + 0.08, 1.05, 2.25, 0.45, 0.50, mats.windowFrame);
  addBox(alcoveGroup, X_WALL_R, X_WALL_R + 0.08, 1.05, 2.25, 1.30, 1.35, mats.windowFrame);
  addBox(alcoveGroup, X_WALL_R + 0.03, X_WALL_R + 0.05, 1.10, 2.20, 0.50, 1.30, mats.windowGlass);
  // Grey curtain gathered on the right side of the window
  const curtainMesh = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.48, 0.32), mats.curtain);
  curtainMesh.position.set(X_WALL_R - 0.035, 1.66, 1.24);
  curtainMesh.castShadow = true;
  alcoveGroup.add(curtainMesh);

  // --- CEILING & 3 FLUSH-MOUNT CEILING LIGHTS (matching ceiling photo!) ---
  const ceilingFixtures = [];
  const ceilPositions = [
    [1.00, 1.15], // Over user's bed alcove
    [0.55, 2.65], // Main corridor center
    [-0.95, 2.85], // Near entry / opposite beds
  ];
  for (const [cx, cz] of ceilPositions) {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.05, 20), mats.acWhite);
    base.position.set(cx, CEIL_Y - 0.025, cz);
    contextGroup.add(base);
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.065, 14, 10),
      new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff5e0, emissiveIntensity: 1.5 })
    );
    bulb.position.set(cx, CEIL_Y - 0.07, cz);
    contextGroup.add(bulb);
    ceilingFixtures.push(bulb);
  }

  // ==========================================================================
  // SURROUNDING FULL DORM ROOM CONTEXT (Toggleable)
  // ==========================================================================
  // Ceiling slab (backside hidden from above via SingleSide on PlaneGeometry so top-down view sees inside!)
  const ceilPlane = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 4.6), mats.ceilingWhite);
  ceilPlane.rotation.x = Math.PI / 2;
  ceilPlane.position.set(0.0, CEIL_Y, 2.2);
  contextGroup.add(ceilPlane);

  // Bathroom protruding front wall + dark wood bathroom door (facing corridor!)
  addBox(contextGroup, -1.85, X_WALL_L, 0, CEIL_Y, 1.38, 1.52, mats.wallPlaster, false, true);
  // Bathroom door
  addBox(contextGroup, -1.20, -0.40, 0, 2.12, 1.52, 1.56, mats.darkDoor, true, true);
  addBox(contextGroup, -0.52, -0.44, 0.96, 1.00, 1.56, 1.60, mats.brushedSilver);

  // Main entry wall & dark embossed entry door (far left of corridor)
  addBox(contextGroup, -2.25, -2.10, 0, CEIL_Y, 1.38, Z_ROOM_FRONT, mats.wallPlaster, false, true);
  addBox(contextGroup, -2.10, -2.05, 0, 2.12, 2.25, 3.18, mats.entryDoor, true, true);
  addBox(contextGroup, -2.05, -2.01, 0.96, 1.00, 2.34, 2.42, mats.brushedSilver);

  // Mini-fridge next to bathroom wall (matching panorama photo!)
  addBox(contextGroup, -0.55, -0.04, 0, 0.86, 1.56, 2.08, mats.fridgeWhite, true, true);

  // Far right wall extension + Balcony sliding glass door with grey curtains
  addBox(contextGroup, X_WALL_R, X_WALL_R + 0.16, 0, CEIL_Y, 1.80, 2.18, mats.wallPlaster);
  addBox(contextGroup, X_WALL_R, X_WALL_R + 0.16, 2.25, CEIL_Y, 2.18, 3.55, mats.wallPlaster);
  addBox(contextGroup, X_WALL_R, X_WALL_R + 0.16, 0, CEIL_Y, 3.55, Z_ROOM_FRONT, mats.wallPlaster);
  // Balcony glass sliding door
  addBox(contextGroup, X_WALL_R, X_WALL_R + 0.06, 0, 2.25, 2.18, 2.24, mats.windowFrame);
  addBox(contextGroup, X_WALL_R, X_WALL_R + 0.06, 0, 2.25, 3.49, 3.55, mats.windowFrame);
  addBox(contextGroup, X_WALL_R + 0.02, X_WALL_R + 0.04, 0.05, 2.22, 2.24, 3.49, mats.windowGlass);
  // Balcony curtains
  addBox(contextGroup, X_WALL_R - 0.06, X_WALL_R - 0.01, 0.05, 2.28, 2.12, 2.48, mats.curtain, true, false);
  addBox(contextGroup, X_WALL_R - 0.06, X_WALL_R - 0.01, 0.05, 2.28, 3.24, 3.60, mats.curtain, true, false);

  // Opposite wall (Z = 4.35) + overhead beam + 2 Roommates' Loft Beds side-by-side!
  addBox(contextGroup, -2.25, X_WALL_R + 0.16, 0, CEIL_Y, Z_ROOM_FRONT, Z_ROOM_FRONT + 0.14, mats.wallPlaster);
  addBox(contextGroup, -2.10, X_WALL_R, 2.42, 2.72, Z_ROOM_FRONT - 0.24, Z_ROOM_FRONT, mats.wallPlaster);

  const roommateBed1 = createSimplifiedLoftBed(mats);
  roommateBed1.rotation.y = Math.PI;
  roommateBed1.position.set(1.98, 0, Z_ROOM_FRONT - 0.02);
  contextGroup.add(roommateBed1);

  const roommateBed2 = createSimplifiedLoftBed(mats);
  roommateBed2.rotation.y = Math.PI;
  roommateBed2.position.set(-0.04, 0, Z_ROOM_FRONT - 0.02);
  contextGroup.add(roommateBed2);

  return { alcoveGroup, contextGroup, ceilingFixtures };
}

import * as THREE from 'three';
import { addBox } from './arch-helpers.js';

function placeGroup(parent, x, y, z, rotY) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = rotY;
  parent.add(g);
  return g;
}

export function createBed(parent, cx, y, cz, rotY, mats) {
  // Centered at (cx, cz), headboard at local z = -1.0 (faces +Z)
  const g = placeGroup(parent, cx, y, cz, rotY);
  // Wooden base & legs
  addBox(g, -0.88, 0.08, -0.98, 1.76, 0.22, 1.98, mats.woodDark);
  [[-0.85, -0.95], [0.77, -0.95], [-0.85, 0.90], [0.77, 0.90]].forEach(([lx, lz]) => {
    addBox(g, lx, 0, lz, 0.08, 0.08, 0.08, mats.woodDark);
  });
  // Tufted Headboard
  addBox(g, -0.92, 0.08, -1.04, 1.84, 1.05, 0.08, mats.woodDark);
  addBox(g, -0.84, 0.35, -0.96, 1.68, 0.72, 0.04, mats.fabricSofa);
  // Mattress
  addBox(g, -0.84, 0.30, -0.94, 1.68, 0.20, 1.90, mats.fabricBed);
  // Duvet / Blanket
  addBox(g, -0.86, 0.50, -0.25, 1.72, 0.05, 1.23, mats.fabricDuvet);
  // Pillows
  addBox(g, -0.74, 0.50, -0.86, 0.66, 0.11, 0.40, mats.porcelain);
  addBox(g, 0.08, 0.50, -0.86, 0.66, 0.11, 0.40, mats.porcelain);

  // Two Nightstands + Lamps
  [-1.24, 0.96].forEach((nx) => {
    addBox(g, nx, 0, -1.00, 0.42, 0.48, 0.42, mats.woodLight);
    addBox(g, nx + 0.03, 0.26, -0.58, 0.36, 0.18, 0.02, mats.woodDark);
    const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.14, 12), mats.chrome);
    lampBase.position.set(nx + 0.21, 0.55, -0.79);
    g.add(lampBase);
    const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.11, 0.14, 14), mats.emissiveWarm);
    shade.position.set(nx + 0.21, 0.68, -0.79);
    g.add(shade);
  });
}

export function createWardrobe(parent, cx, y, cz, w, d, rotY, mats) {
  const g = placeGroup(parent, cx, y, cz, rotY);
  const h = 2.15;
  addBox(g, -w / 2, 0, -d / 2, w, h, d, mats.woodLight);
  // Door panels & handles
  const doors = Math.max(2, Math.round(w / 0.55));
  const dw = (w - 0.04) / doors;
  for (let i = 0; i < doors; i++) {
    const dx = -w / 2 + 0.02 + i * dw;
    addBox(g, dx + 0.01, 0.05, d / 2, dw - 0.02, h - 0.1, 0.02, mats.woodDark);
    addBox(g, dx + dw - 0.08, 0.95, d / 2 + 0.02, 0.02, 0.24, 0.025, mats.chrome);
  }
}

export function createWC(parent, cx, y, cz, rotY, mats) {
  const g = placeGroup(parent, cx, y, cz, rotY);
  // Cistern / Tank at -Z
  addBox(g, -0.20, 0.36, -0.32, 0.40, 0.40, 0.18, mats.porcelain);
  addBox(g, -0.04, 0.76, -0.25, 0.08, 0.015, 0.05, mats.chrome);
  // Bowl & Pedestal
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.38, 16), mats.porcelain);
  ped.position.set(0, 0.19, 0.02);
  ped.castShadow = true;
  g.add(ped);
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.15, 0.16, 18), mats.porcelain);
  bowl.scale.set(0.95, 1, 1.25);
  bowl.position.set(0, 0.36, 0.05);
  bowl.castShadow = true;
  g.add(bowl);
  // Seat lid
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.025, 18), mats.porcelain);
  lid.scale.set(0.95, 1, 1.22);
  lid.position.set(0, 0.45, 0.05);
  g.add(lid);
}

export function createWashBasin(parent, cx, y, cz, rotY, mats) {
  const g = placeGroup(parent, cx, y, cz, rotY);
  // Vanity cabinet
  addBox(g, -0.28, 0.20, -0.22, 0.56, 0.58, 0.44, mats.woodLight);
  // Countertop & porcelain basin
  addBox(g, -0.30, 0.78, -0.24, 0.60, 0.04, 0.48, mats.granite);
  const basin = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.16, 0.11, 20), mats.porcelain);
  basin.scale.set(1.15, 1, 0.85);
  basin.position.set(0, 0.85, 0.02);
  basin.castShadow = true;
  g.add(basin);
  // Chrome Faucet
  addBox(g, -0.02, 0.82, -0.17, 0.04, 0.14, 0.04, mats.chrome);
  addBox(g, -0.015, 0.94, -0.17, 0.03, 0.025, 0.11, mats.chrome);
  // Wall Mirror
  addBox(g, -0.26, 1.12, -0.23, 0.52, 0.72, 0.02, mats.windowFrame);
  addBox(g, -0.24, 1.14, -0.21, 0.48, 0.68, 0.015, mats.glass);
}

export function createShower(parent, cx, y, cz, rotY, mats) {
  const g = placeGroup(parent, cx, y, cz, rotY);
  // Mixer valve & pipe
  addBox(g, -0.10, 1.05, -0.04, 0.20, 0.08, 0.04, mats.chrome);
  addBox(g, -0.015, 1.13, -0.04, 0.03, 0.95, 0.03, mats.chrome);
  addBox(g, -0.015, 2.06, -0.04, 0.03, 0.03, 0.34, mats.chrome);
  const head = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.02, 16), mats.chrome);
  head.position.set(0, 2.04, 0.28);
  g.add(head);
}

export function createSofa(parent, cx, y, cz, w, rotY, mats) {
  const g = placeGroup(parent, cx, y, cz, rotY);
  // Base frame
  addBox(g, -w / 2, 0.08, -0.42, w, 0.20, 0.84, mats.woodDark);
  // Seat cushions
  const seats = 3;
  const sw = (w - 0.24) / seats;
  for (let i = 0; i < seats; i++) {
    addBox(g, -w / 2 + 0.12 + i * sw + 0.01, 0.28, -0.34, sw - 0.02, 0.15, 0.72, mats.fabricSofa);
  }
  // Backrest & Armrests
  addBox(g, -w / 2 + 0.10, 0.28, -0.42, w - 0.20, 0.56, 0.16, mats.fabricSofa);
  addBox(g, -w / 2, 0.08, -0.42, 0.14, 0.54, 0.84, mats.fabricSofa);
  addBox(g, w / 2 - 0.14, 0.08, -0.42, 0.14, 0.54, 0.84, mats.fabricSofa);
  // Accent throw pillows
  addBox(g, -w / 2 + 0.18, 0.43, -0.24, 0.28, 0.26, 0.10, mats.fabricCushion);
  addBox(g, w / 2 - 0.46, 0.43, -0.24, 0.28, 0.26, 0.10, mats.fabricCushion);
}

export function createRoundCoffeeTable(parent, cx, y, cz, mats) {
  const g = placeGroup(parent, cx, y, cz, 0);
  // Area rug beneath
  addBox(g, -1.15, 0.004, -0.85, 2.30, 0.012, 1.70, mats.fabricBed);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.04, 28), mats.granite);
  top.position.set(0, 0.40, 0);
  top.castShadow = true;
  top.receiveShadow = true;
  g.add(top);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.30, 0.38, 20), mats.woodDark);
  base.position.set(0, 0.19, 0);
  base.castShadow = true;
  g.add(base);
}

export function createTVUnit(parent, cx, y, cz, rotY, mats) {
  const g = placeGroup(parent, cx, y, cz, rotY);
  // Low media console
  addBox(g, -1.05, 0.08, -0.22, 2.10, 0.40, 0.44, mats.woodDark);
  addBox(g, -1.00, 0.12, 0.22, 0.96, 0.32, 0.02, mats.woodLight);
  addBox(g, 0.04, 0.12, 0.22, 0.96, 0.32, 0.02, mats.woodLight);
  // 55" Flat Screen TV
  addBox(g, -0.72, 0.78, -0.14, 1.44, 0.82, 0.04, mats.windowFrame);
  addBox(g, -0.69, 0.81, -0.10, 1.38, 0.76, 0.015, mats.screenDark);
}

export function createDiningSet(parent, cx, y, cz, mats) {
  const g = placeGroup(parent, cx, y, cz, 0);
  // 6-seater Dining Table (1.80 x 1.00)
  addBox(g, -0.90, 0.72, -0.50, 1.80, 0.06, 1.00, mats.woodDark);
  [[-0.82, -0.42], [0.74, -0.42], [-0.82, 0.34], [0.74, 0.34]].forEach(([lx, lz]) => {
    addBox(g, lx, 0, lz, 0.08, 0.72, 0.08, mats.woodDark);
  });
  // Centerpiece bowl
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.09, 0.08, 16), mats.porcelain);
  bowl.position.set(0, 0.82, 0);
  g.add(bowl);

  function chair(px, pz, r) {
    const cg = placeGroup(g, px, 0, pz, r);
    addBox(cg, -0.21, 0.43, -0.21, 0.42, 0.05, 0.42, mats.fabricSofa);
    addBox(cg, -0.21, 0.48, -0.21, 0.42, 0.44, 0.05, mats.woodDark);
    [[-0.19, -0.19], [0.14, -0.19], [-0.19, 0.14], [0.14, 0.14]].forEach(([lx, lz]) => {
      addBox(cg, lx, 0, lz, 0.05, 0.43, 0.05, mats.woodDark);
    });
  }
  // 2 top, 2 bottom, 1 left, 1 right (exact match to BAHEEJ GF PLAN)
  chair(-0.42, -0.78, 0);
  chair(0.42, -0.78, 0);
  chair(-0.42, 0.78, Math.PI);
  chair(0.42, 0.78, Math.PI);
  chair(-1.18, 0, Math.PI / 2);
  chair(1.18, 0, -Math.PI / 2);
}

export function createKitchen(parent, y, mats) {
  // Kitchen occupies x: 0.20..3.60, z: 6.40..11.10
  // L-shaped counter: West leg (x: 0.22..0.84, z: 7.55..11.05) + South leg (x: 0.22..3.45, z: 10.42..11.05)
  const g = placeGroup(parent, 0, y, 0, 0);

  // Lower cabinets
  addBox(g, 0.22, 0, 7.55, 0.60, 0.84, 3.50, mats.woodLight);
  addBox(g, 0.82, 0, 10.44, 2.63, 0.84, 0.60, mats.woodLight);
  // Black granite countertop
  addBox(g, 0.21, 0.84, 7.54, 0.64, 0.04, 3.53, mats.granite);
  addBox(g, 0.85, 0.84, 10.42, 2.62, 0.04, 0.65, mats.granite);

  // Upper wall cabinets on West wall (avoiding sink window z:8.4..9.8)
  addBox(g, 0.22, 1.48, 7.58, 0.34, 0.68, 0.80, mats.woodDark);
  addBox(g, 0.22, 1.48, 9.85, 0.34, 0.68, 1.15, mats.woodDark);

  // Stainless Steel Sink + Drainboard on West leg (under window z: 8.6..9.5)
  addBox(g, 0.32, 0.86, 8.75, 0.44, 0.03, 0.82, mats.applianceSteel);
  addBox(g, 0.36, 0.87, 8.80, 0.36, 0.02, 0.40, mats.screenDark);
  // Gooseneck faucet
  addBox(g, 0.26, 0.88, 9.00, 0.03, 0.24, 0.03, mats.chrome);
  addBox(g, 0.26, 1.10, 9.00, 0.14, 0.03, 0.03, mats.chrome);

  // 4-Burner Gas Hob on South leg (x: 1.65..2.45, z: 10.50..11.00)
  addBox(g, 1.65, 0.88, 10.50, 0.78, 0.04, 0.50, mats.screenDark);
  [[1.82, 10.64], [2.25, 10.64], [1.82, 10.86], [2.25, 10.86]].forEach(([bx, bz]) => {
    const burner = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.02, 16), mats.chrome);
    burner.position.set(bx, 0.93, bz);
    g.add(burner);
  });
  // Range Hood / Chimney above stove
  addBox(g, 1.60, 1.62, 10.48, 0.88, 0.08, 0.54, mats.applianceSteel);
  addBox(g, 1.92, 1.70, 10.74, 0.24, 1.10, 0.28, mats.applianceSteel);

  // Refrigerator at South-East corner of kitchen (x: 2.85..3.52, z: 9.55..10.25)
  addBox(g, 2.85, 0, 6.45, 0.68, 1.78, 0.68, mats.applianceSteel);
  addBox(g, 2.85, 0.98, 7.13, 0.68, 0.02, 0.02, mats.windowFrame);

  // Front-Load Washing Machine in Kitchen/Utility nook (x: 2.05..2.72, z: 6.45..7.08)
  addBox(g, 2.05, 0, 6.45, 0.62, 0.85, 0.60, mats.applianceWhite);
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.04, 20), mats.windowFrame);
  drum.rotation.x = Math.PI / 2;
  drum.position.set(2.36, 0.45, 7.05);
  g.add(drum);
  const drumGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.05, 20), mats.glass);
  drumGlass.rotation.x = Math.PI / 2;
  drumGlass.position.set(2.36, 0.45, 7.05);
  g.add(drumGlass);
}

export function createSitoutChair(parent, cx, y, cz, mats) {
  const g = placeGroup(parent, cx, y, cz, 0);
  const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.20, 0.06, 18), mats.woodLight);
  seat.position.set(0, 0.44, 0);
  seat.castShadow = true;
  g.add(seat);
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.16, 0.42, 14), mats.charcoalTrim);
  ped.position.set(0, 0.21, 0);
  g.add(ped);
}

export function createPlant(parent, cx, y, cz, scale = 1, mats) {
  const g = placeGroup(parent, cx, y, cz, 0);
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.18 * scale, 0.13 * scale, 0.34 * scale, 14), mats.charcoalTrim);
  pot.position.set(0, 0.17 * scale, 0);
  pot.castShadow = true;
  g.add(pot);
  for (let i = 0; i < 6; i++) {
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.16 * scale, 10, 8), i % 2 ? mats.foliage : mats.foliageLight);
    const a = (i / 6) * Math.PI * 2;
    leaf.scale.set(0.7, 1.4, 0.7);
    leaf.position.set(Math.cos(a) * 0.12 * scale, (0.44 + (i % 2) * 0.10) * scale, Math.sin(a) * 0.12 * scale);
    leaf.castShadow = true;
    g.add(leaf);
  }
}

export function createStaircase(parent, yBase, mats) {
  // Exact U-shaped dog-leg stair: 18 steps, rise = 3.05/18 = 0.1694m, tread = 0.25m, width = 1.00m
  // Well: x = 0.90 .. 4.30, z = 3.65 .. 6.40
  const g = placeGroup(parent, 0, yBase, 0, 0);
  const rise = 3.05 / 18;
  const tread = 0.25;

  // Lower flight: starts at x=4.15, goes LEFT (-X) at z: 5.25..6.25 (9 steps)
  for (let i = 0; i < 9; i++) {
    const sx = 4.15 - (i + 1) * tread;
    const sy = i * rise;
    addBox(g, sx, sy, 5.25, tread, rise, 1.00, mats.intWall);
    addBox(g, sx - 0.015, sy + rise, 5.24, tread + 0.02, 0.035, 1.02, mats.woodLight);
  }

  // Mid-landing: x = 0.95 .. 1.90, z = 3.80 .. 6.25 at y = 9 * rise
  const midY = 9 * rise;
  addBox(g, 0.95, midY - 0.14, 3.80, 0.95, 0.14, 2.45, mats.intWall);
  addBox(g, 0.95, midY, 3.80, 0.95, 0.035, 2.45, mats.woodLight);

  // Upper flight: starts at x=1.90, goes RIGHT (+X) at z: 3.80..4.80 (9 steps)
  for (let i = 0; i < 9; i++) {
    const sx = 1.90 + i * tread;
    const sy = midY + i * rise;
    addBox(g, sx, sy, 3.80, tread, rise, 1.00, mats.intWall);
    addBox(g, sx - 0.01, sy + rise, 3.79, tread + 0.02, 0.035, 1.02, mats.woodLight);
  }

  // Handrails along inner stairwell edge
  addBox(g, 1.90, midY, 5.18, 2.25, 0.90, 0.02, mats.glass);
  addBox(g, 1.90, midY + 0.90, 5.17, 2.25, 0.04, 0.04, mats.woodDark);
  addBox(g, 1.90, midY + 0.85, 4.82, 2.25, 0.90, 0.02, mats.glass);
  addBox(g, 1.90, midY + 1.75, 4.81, 2.25, 0.04, 0.04, mats.woodDark);
}

import * as THREE from 'three';

export function addBox(parent, x, y, z, w, h, d, mat, castShadow = true, receiveShadow = true) {
  if (w <= 0.001 || h <= 0.001 || d <= 0.001) return null;
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = receiveShadow;
  parent.add(mesh);
  return mesh;
}

/**
 * Builds an axis-aligned or arbitrary wall from (x1, z1) to (x2, z2) with true cutouts
 * for doors, windows, and ventilators.
 *
 * openings: Array<{
 *   type: 'door' | 'window' | 'vent',
 *   offset: number,   // distance from (x1,z1) along the wall to opening start
 *   width: number,
 *   sill?: number,    // 0 for doors, ~0.9 for windows, ~1.85 for vents
 *   height: number,
 *   swing?: number,   // +1 or -1 for door swing side
 *   hingeEnd?: boolean // false = hinge at offset, true = hinge at offset+width
 * }>
 */
export function buildWall(
  parent,
  x1,
  z1,
  x2,
  z2,
  yBase,
  wallHeight,
  thickness,
  openings = [],
  wallMat,
  mats,
  cutawayGroup = null
) {
  const dx = x2 - x1;
  const dz = z2 - z1;
  const length = Math.hypot(dx, dz);
  if (length < 0.01) return;

  const angle = Math.atan2(dz, dx);
  const wallGroup = new THREE.Group();
  wallGroup.position.set(x1, yBase, z1);
  wallGroup.rotation.y = -angle;
  parent.add(wallGroup);

  // Separate lower (always visible in cutaway) and upper (hidden/sliced in cutaway) parts
  const lower = new THREE.Group();
  const upper = new THREE.Group();
  upper.userData.isUpperWall = true;
  if (cutawayGroup) cutawayGroup.push(upper);
  wallGroup.add(lower);
  wallGroup.add(upper);

  const cutH = 1.32;
  const sorted = [...openings].sort((a, b) => a.offset - b.offset);

  function addSegmentedSpan(xStart, spanLen, yStart, spanH, mat) {
    if (spanLen <= 0.005 || spanH <= 0.005) return;
    const yEnd = yStart + spanH;
    if (yStart < cutH) {
      const lowH = Math.min(cutH, yEnd) - yStart;
      addBox(lower, xStart, yStart, -thickness / 2, spanLen, lowH, thickness, mat);
    }
    if (yEnd > cutH) {
      const upStart = Math.max(cutH, yStart);
      const upH = yEnd - upStart;
      addBox(upper, xStart, upStart, -thickness / 2, spanLen, upH, thickness, mat);
    }
  }

  let cursor = 0;
  for (const op of sorted) {
    const opStart = Math.max(0, op.offset);
    const opEnd = Math.min(length, op.offset + op.width);
    if (opStart > cursor) {
      addSegmentedSpan(cursor, opStart - cursor, 0, wallHeight, wallMat);
    }

    const sill = op.sill ?? (op.type === 'door' ? 0 : op.type === 'vent' ? 1.85 : 0.9);
    const opH = op.height ?? (op.type === 'door' ? 2.1 : op.type === 'vent' ? 0.55 : 1.25);

    // Sill wall below opening
    if (sill > 0.005) {
      addSegmentedSpan(opStart, opEnd - opStart, 0, sill, wallMat);
    }
    // Lintel wall above opening
    const lintelY = sill + opH;
    if (wallHeight - lintelY > 0.005) {
      addSegmentedSpan(opStart, opEnd - opStart, lintelY, wallHeight - lintelY, wallMat);
    }

    // Place 3D Door / Window / Vent assembly
    if (op.type === 'door') {
      buildDoorUnit(lower, upper, opStart, opEnd - opStart, opH, thickness, mats, op);
    } else if (op.type === 'window' || op.type === 'vent') {
      buildWindowUnit(lower, upper, opStart, sill, opEnd - opStart, opH, thickness, mats, op.type === 'vent');
    }

    cursor = Math.max(cursor, opEnd);
  }

  if (cursor < length) {
    addSegmentedSpan(cursor, length - cursor, 0, wallHeight, wallMat);
  }
}

function buildDoorUnit(lower, upper, x, w, h, wallT, mats, op) {
  const frameT = 0.045;
  const frameD = wallT + 0.025;
  const cutH = 1.32;

  // Side jambs split at cutH
  addBox(lower, x, 0, -frameD / 2, frameT, Math.min(cutH, h), frameD, mats.woodDark);
  addBox(lower, x + w - frameT, 0, -frameD / 2, frameT, Math.min(cutH, h), frameD, mats.woodDark);
  if (h > cutH) {
    addBox(upper, x, cutH, -frameD / 2, frameT, h - cutH, frameD, mats.woodDark);
    addBox(upper, x + w - frameT, cutH, -frameD / 2, frameT, h - cutH, frameD, mats.woodDark);
    addBox(upper, x, h - frameT, -frameD / 2, w, frameT, frameD, mats.woodDark);
  }

  // Door leaf (slightly ajar by 28 degrees for clear spatial readability)
  const leafW = w - frameT * 2;
  const leafT = 0.04;
  const swing = op.swing ?? 1;
  const hingeRight = !!op.hingeEnd;
  const pivot = new THREE.Group();
  pivot.position.set(hingeRight ? x + w - frameT : x + frameT, 0, 0);
  pivot.rotation.y = swing * (hingeRight ? -0.45 : 0.45);

  const leafX = hingeRight ? -leafW : 0;
  const leafMat = op.isFiber ? mats.charcoalTrim : mats.woodLight;
  addBox(pivot, leafX, 0.01, -leafT / 2, leafW, Math.min(cutH, h) - 0.01, leafT, leafMat);

  // Brass/chrome handle
  const handleX = hingeRight ? -leafW + 0.09 : leafW - 0.14;
  addBox(pivot, handleX, 0.98, -leafT / 2 - 0.025, 0.08, 0.025, leafT + 0.05, mats.chrome);

  lower.add(pivot);

  if (h > cutH) {
    const pivotTop = new THREE.Group();
    pivotTop.position.copy(pivot.position);
    pivotTop.rotation.copy(pivot.rotation);
    addBox(pivotTop, leafX, cutH, -leafT / 2, leafW, h - frameT - cutH, leafT, leafMat);
    upper.add(pivotTop);
  }
}

function buildWindowUnit(lower, upper, x, sill, w, h, wallT, mats, isVent) {
  const frameT = 0.04;
  const frameD = wallT + 0.03;
  const cutH = 1.32;
  const yTop = sill + h;

  const addSeg = (lx, ly, lw, lh, ld, mat) => {
    if (lh <= 0.002) return;
    const lyEnd = ly + lh;
    if (ly < cutH) {
      addBox(lower, lx, ly, -ld / 2, lw, Math.min(cutH, lyEnd) - ly, ld, mat);
    }
    if (lyEnd > cutH) {
      const s = Math.max(cutH, ly);
      addBox(upper, lx, s, -ld / 2, lw, lyEnd - s, ld, mat);
    }
  };

  // Sill ledge
  addSeg(x - 0.03, sill - 0.025, w + 0.06, 0.03, wallT + 0.07, mats.granite);
  // Outer frame
  addSeg(x, sill, frameT, h, frameD, mats.windowFrame);
  addSeg(x + w - frameT, sill, frameT, h, frameD, mats.windowFrame);
  addSeg(x, sill, w, frameT, frameD, mats.windowFrame);
  addSeg(x, yTop - frameT, w, frameT, frameD, mats.windowFrame);

  // Mullions
  const panels = isVent ? 2 : Math.max(1, Math.round(w / 0.65));
  for (let i = 1; i < panels; i++) {
    const mx = x + (w / panels) * i - 0.015;
    addSeg(mx, sill + frameT, 0.03, h - frameT * 2, frameD * 0.7, mats.windowFrame);
  }

  // Glass pane
  addSeg(x + frameT, sill + frameT, w - frameT * 2, h - frameT * 2, 0.014, mats.glass);
}

/**
 * Builds a pitched gable roof with overhangs, soffit, fascia, and tiled slopes.
 * ridgeAxis: 'x' (ridge runs along X, slopes face -Z and +Z) or 'z' (ridge runs along Z, slopes face -X and +X)
 */
export function buildGableRoof(parent, x, z, w, d, yBase, ridgeH, ridgeAxis, overhang, mats) {
  const g = new THREE.Group();
  parent.add(g);

  const ox = x - overhang;
  const oz = z - overhang;
  const ow = w + overhang * 2;
  const od = d + overhang * 2;
  const slabT = 0.14;

  if (ridgeAxis === 'x') {
    const halfD = od / 2;
    const slopeLen = Math.hypot(halfD, ridgeH);
    const angle = Math.atan2(ridgeH, halfD);

    // Front slope (+Z)
    const frontSlope = new THREE.Mesh(new THREE.BoxGeometry(ow, slabT, slopeLen), mats.roofTile);
    frontSlope.position.set(ox + ow / 2, yBase + ridgeH / 2, oz + od * 0.75);
    frontSlope.rotation.x = angle;
    frontSlope.castShadow = true;
    frontSlope.receiveShadow = true;
    g.add(frontSlope);

    // Back slope (-Z)
    const backSlope = new THREE.Mesh(new THREE.BoxGeometry(ow, slabT, slopeLen), mats.roofTile);
    backSlope.position.set(ox + ow / 2, yBase + ridgeH / 2, oz + od * 0.25);
    backSlope.rotation.x = -angle;
    backSlope.castShadow = true;
    backSlope.receiveShadow = true;
    g.add(backSlope);

    // Ridge cap
    addBox(g, ox, yBase + ridgeH - 0.02, oz + halfD - 0.09, ow, 0.12, 0.18, mats.charcoalTrim);

    // Gable triangular walls on left (x) and right (x + w)
    const shape = new THREE.Shape();
    shape.moveTo(-d / 2, 0);
    shape.lineTo(d / 2, 0);
    shape.lineTo(0, ridgeH - 0.05);
    shape.closePath();
    const gableGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.2, bevelEnabled: false });

    const leftGable = new THREE.Mesh(gableGeo, mats.extWall);
    leftGable.rotation.y = Math.PI / 2;
    leftGable.position.set(x, yBase, z + d / 2);
    leftGable.castShadow = true;
    leftGable.receiveShadow = true;
    g.add(leftGable);

    const rightGable = new THREE.Mesh(gableGeo, mats.extWall);
    rightGable.rotation.y = Math.PI / 2;
    rightGable.position.set(x + w - 0.2, yBase, z + d / 2);
    rightGable.castShadow = true;
    rightGable.receiveShadow = true;
    g.add(rightGable);
  } else {
    // ridgeAxis === 'z' (gable faces Front +Z and Back -Z, matching Front Elevation!)
    const halfW = ow / 2;
    const slopeLen = Math.hypot(halfW, ridgeH);
    const angle = Math.atan2(ridgeH, halfW);

    const leftSlope = new THREE.Mesh(new THREE.BoxGeometry(slopeLen, slabT, od), mats.roofTile);
    leftSlope.position.set(ox + ow * 0.25, yBase + ridgeH / 2, oz + od / 2);
    leftSlope.rotation.z = angle;
    leftSlope.castShadow = true;
    leftSlope.receiveShadow = true;
    g.add(leftSlope);

    const rightSlope = new THREE.Mesh(new THREE.BoxGeometry(slopeLen, slabT, od), mats.roofTile);
    rightSlope.position.set(ox + ow * 0.75, yBase + ridgeH / 2, oz + od / 2);
    rightSlope.rotation.z = -angle;
    rightSlope.castShadow = true;
    rightSlope.receiveShadow = true;
    g.add(rightSlope);

    // Ridge cap
    addBox(g, ox + halfW - 0.09, yBase + ridgeH - 0.02, oz, 0.18, 0.12, od, mats.charcoalTrim);

    // Front & Back triangular gable walls
    const shape = new THREE.Shape();
    shape.moveTo(-w / 2, 0);
    shape.lineTo(w / 2, 0);
    shape.lineTo(0, ridgeH - 0.05);
    shape.closePath();
    const gableGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.2, bevelEnabled: false });

    const backGable = new THREE.Mesh(gableGeo, mats.extWall);
    backGable.position.set(x + w / 2, yBase, z);
    backGable.castShadow = true;
    backGable.receiveShadow = true;
    g.add(backGable);

    const frontGable = new THREE.Mesh(gableGeo, mats.extWall);
    frontGable.position.set(x + w / 2, yBase, z + d - 0.2);
    frontGable.castShadow = true;
    frontGable.receiveShadow = true;
    g.add(frontGable);
  }
}

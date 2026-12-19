import * as THREE from 'three';
import { addBox, buildWall, buildGableRoof } from './arch-helpers.js';
import {
  createBed,
  createWardrobe,
  createWC,
  createWashBasin,
  createShower,
  createSofa,
  createRoundCoffeeTable,
  createTVUnit,
  createDiningSet,
  createKitchen,
  createSitoutChair,
  createPlant,
  createStaircase,
} from './furniture.js';

export const ROOM_WAYPOINTS = {
  exterior: { label: 'Exterior Hero', pos: [17.5, 9.2, 20.5], target: [6.2, 3.0, 5.5], view: 'both', cut: false },
  sitout: { label: 'Front Sit-out', pos: [8.6, 2.2, 13.0], target: [8.6, 1.8, 8.0], view: 'both', cut: false },
  living: { label: 'Living Room', pos: [8.1, 2.25, 4.3], target: [10.6, 1.65, 6.4], view: 'ground', cut: false },
  dining: { label: 'Dining Area', pos: [7.1, 2.25, 7.3], target: [5.2, 1.45, 8.9], view: 'ground', cut: false },
  kitchen: { label: 'Kitchen & Utility', pos: [3.3, 2.25, 7.0], target: [1.3, 1.5, 9.8], view: 'ground', cut: false },
  bed1: { label: 'GF Bedroom 1', pos: [3.4, 2.25, 3.1], target: [1.8, 1.35, 1.1], view: 'ground', cut: false },
  bed2: { label: 'GF Bedroom 2', pos: [7.8, 2.25, 3.1], target: [9.4, 1.35, 1.1], view: 'ground', cut: false },
  stair: { label: 'Staircase', pos: [4.8, 2.4, 5.1], target: [1.8, 2.1, 5.0], view: 'both', cut: true },
  bed3: { label: 'FF Bedroom 3', pos: [3.4, 5.3, 3.1], target: [1.8, 4.4, 1.1], view: 'first', cut: false },
  bed4: { label: 'FF Bedroom 4', pos: [7.8, 5.3, 4.0], target: [9.5, 4.4, 6.0], view: 'first', cut: false },
  terrace: { label: 'Open Terrace', pos: [6.4, 5.4, 1.0], target: [8.5, 4.5, 2.2], view: 'first', cut: false },
  balcony: { label: 'FF Balcony', pos: [14.5, 6.0, 9.5], target: [11.5, 4.8, 6.8], view: 'both', cut: false },
};

export function buildHouseModel(scene, mats) {
  const root = new THREE.Group();
  scene.add(root);

  const cutawayTargets = [];
  const groups = {
    ground: new THREE.Group(),
    first: new THREE.Group(),
    roofs: new THREE.Group(),
    site: new THREE.Group(),
    nightLights: [],
  };
  Object.values(groups).forEach((g) => {
    if (g instanceof THREE.Group) root.add(g);
  });

  const PLINTH_H = 0.60;
  const GF_H = 2.95;
  const SLAB_T = 0.10;
  const FF_Y = PLINTH_H + GF_H + SLAB_T; // 3.65m
  const FF_H = 2.95;
  const ROOF_Y = FF_Y + FF_H + SLAB_T; // 6.70m

  // =========================================================================
  // 1. GROUND FLOOR (y = 0.60m)
  // =========================================================================
  const gf = groups.ground;

  // Plinth Masonry Base (0 .. 0.60m)
  addBox(gf, 0.0, 0, 0.0, 11.25, PLINTH_H, 3.65, mats.plinth);
  addBox(gf, 0.90, 0, 3.65, 11.35, PLINTH_H, 2.75, mats.plinth);
  addBox(gf, 0.0, 0, 6.40, 3.75, PLINTH_H, 4.70, mats.plinth);
  addBox(gf, 3.75, 0, 6.40, 3.60, PLINTH_H, 4.10, mats.plinth);
  addBox(gf, 7.35, 0, 6.40, 4.90, PLINTH_H, 1.35, mats.plinth);
  addBox(gf, 7.35, 0, 7.75, 2.50, PLINTH_H, 1.90, mats.plinth);

  // GF Floor Slabs
  addBox(gf, 0.10, PLINTH_H - 0.04, 0.10, 3.75, 0.04, 3.45, mats.floorMain); // Bed 1
  addBox(gf, 3.85, PLINTH_H - 0.04, 0.10, 1.85, 0.04, 2.25, mats.floorWet);  // Toilet 1
  addBox(gf, 3.85, PLINTH_H - 0.04, 2.35, 1.85, 0.04, 1.25, mats.floorMain); // Bed 1 Alcove
  addBox(gf, 5.70, PLINTH_H - 0.04, 0.10, 1.65, 0.04, 2.25, mats.floorWet);  // Toilet 2
  addBox(gf, 5.70, PLINTH_H - 0.04, 2.35, 1.65, 0.04, 1.25, mats.floorMain); // Center Hall
  addBox(gf, 7.35, PLINTH_H - 0.04, 0.10, 3.80, 0.04, 3.45, mats.floorMain); // Bed 2
  addBox(gf, 0.95, PLINTH_H - 0.04, 3.55, 11.20, 0.04, 2.85, mats.floorMain); // Stair+Hall+Living
  addBox(gf, 0.10, PLINTH_H - 0.04, 6.40, 3.65, 0.04, 4.65, mats.floorMain); // Kitchen
  addBox(gf, 3.75, PLINTH_H - 0.04, 6.40, 3.60, 0.04, 4.05, mats.floorMain); // Dining
  addBox(gf, 7.35, PLINTH_H - 0.04, 6.40, 4.80, 0.04, 1.30, mats.floorMain); // Living front
  addBox(gf, 7.35, PLINTH_H - 0.04, 7.70, 2.50, 0.04, 1.95, mats.floorTerrace); // Sitout

  // Front Sitout Steps (3 steps leading down to y=0)
  for (let i = 0; i < 3; i++) {
    const sy = PLINTH_H - (i + 1) * 0.18;
    addBox(gf, 7.45, 0, 9.65 + i * 0.30, 2.30, sy + 0.18, 0.32, mats.granite);
  }
  // Sitout Columns
  addBox(gf, 7.38, PLINTH_H, 9.45, 0.22, GF_H, 0.22, mats.accentWall);
  addBox(gf, 9.62, PLINTH_H, 9.45, 0.22, GF_H, 0.22, mats.accentWall);

  // GF Exterior & Interior Walls
  const OW = 0.20;
  const IW = 0.15;

  // Back wall (z = 0.10)
  buildWall(gf, 0.10, 0.10, 11.15, 0.10, PLINTH_H, GF_H, OW, [
    { type: 'window', offset: 0.70, width: 0.85, sill: 0.90, height: 1.25 },
    { type: 'window', offset: 2.35, width: 0.85, sill: 0.90, height: 1.25 },
    { type: 'vent', offset: 4.40, width: 0.70, sill: 1.90, height: 0.50 },
    { type: 'vent', offset: 6.15, width: 0.70, sill: 1.90, height: 0.50 },
    { type: 'window', offset: 8.10, width: 0.85, sill: 0.90, height: 1.25 },
    { type: 'window', offset: 9.75, width: 0.85, sill: 0.90, height: 1.25 },
  ], mats.extWall, mats, cutawayTargets);

  // Bed 1 Left Wall (x = 0.10, z: 0.10..3.60)
  buildWall(gf, 0.10, 0.10, 0.10, 3.60, PLINTH_H, GF_H, OW, [
    { type: 'window', offset: 1.15, width: 1.20, sill: 0.90, height: 1.25 },
  ], mats.extWall, mats, cutawayTargets);

  // Bed 1 / Toilet 1 Divider (x = 3.85, z: 0.10..2.35)
  buildWall(gf, 3.85, 0.10, 3.85, 2.35, PLINTH_H, GF_H, IW, [], mats.intWall, mats, cutawayTargets);
  // Toilet 1 Bottom Wall (z = 2.35, x: 3.85..5.70) with Door D1 from Bed 1 alcove
  buildWall(gf, 3.85, 2.35, 5.70, 2.35, PLINTH_H, GF_H, IW, [
    { type: 'door', offset: 0.15, width: 0.80, height: 2.10, swing: -1, isFiber: true },
  ], mats.intWall, mats, cutawayTargets);
  // Toilet 1 / Toilet 2 Divider (x = 5.70, z: 0.10..3.60)
  buildWall(gf, 5.70, 0.10, 5.70, 3.60, PLINTH_H, GF_H, IW, [], mats.intWall, mats, cutawayTargets);
  // Toilet 2 Bottom Wall (z = 2.35, x: 5.70..7.35) with Door D1 from Center Hall
  buildWall(gf, 5.70, 2.35, 7.35, 2.35, PLINTH_H, GF_H, IW, [
    { type: 'door', offset: 0.15, width: 0.80, height: 2.10, swing: -1, isFiber: true },
  ], mats.intWall, mats, cutawayTargets);
  // Toilet 2 / Bed 2 Divider (x = 7.35, z: 0.10..3.60)
  buildWall(gf, 7.35, 0.10, 7.35, 3.60, PLINTH_H, GF_H, IW, [], mats.intWall, mats, cutawayTargets);

  // Bed 2 Right Wall (x = 11.15, z: 0.10..3.60)
  buildWall(gf, 11.15, 0.10, 11.15, 3.60, PLINTH_H, GF_H, OW, [
    { type: 'window', offset: 1.15, width: 1.20, sill: 0.90, height: 1.25 },
  ], mats.extWall, mats, cutawayTargets);

  // Bed 1 Bottom Wall (z = 3.60, x: 0.10..5.70) with Door D from Stair Hall
  buildWall(gf, 0.10, 3.60, 5.70, 3.60, PLINTH_H, GF_H, IW, [
    { type: 'door', offset: 4.10, width: 0.90, height: 2.10, swing: -1, hingeEnd: true },
  ], mats.intWall, mats, cutawayTargets);

  // Bed 2 Bottom Wall (z = 3.60, x: 7.35..12.15) with Door D from Living
  buildWall(gf, 7.35, 3.60, 12.15, 3.60, PLINTH_H, GF_H, IW, [
    { type: 'door', offset: 0.25, width: 0.90, height: 2.10, swing: -1 },
  ], mats.intWall, mats, cutawayTargets);

  // Staircase Left Outer Wall (recessed at x = 0.95, z: 3.60..6.40)
  buildWall(gf, 0.95, 3.60, 0.95, 6.40, PLINTH_H, GF_H, OW, [
    { type: 'window', offset: 0.70, width: 1.35, sill: 1.10, height: 1.45 },
  ], mats.extWall, mats, cutawayTargets);

  // Living Room Right Outer Wall (x = 12.15, z: 3.60..7.65)
  buildWall(gf, 12.15, 3.60, 12.15, 7.65, PLINTH_H, GF_H, OW, [
    { type: 'window', offset: 1.40, width: 1.50, sill: 0.90, height: 1.30 },
  ], mats.extWall, mats, cutawayTargets);

  // Living Room Bottom Wall (z = 7.65, x: 7.35..12.15) with Main Entrance Door D0
  buildWall(gf, 7.35, 7.65, 12.15, 7.65, PLINTH_H, GF_H, OW, [
    { type: 'door', offset: 0.25, width: 1.20, height: 2.10, swing: -1 },
  ], mats.extWall, mats, cutawayTargets);

  // Sitout / Dining Divider Wall (x = 7.35, z: 7.65..10.45)
  buildWall(gf, 7.35, 7.65, 7.35, 10.45, PLINTH_H, GF_H, OW, [], mats.extWall, mats, cutawayTargets);

  // Dining Front Wall (z = 10.45, x: 3.70..7.35) with large Dining Window
  buildWall(gf, 3.70, 10.45, 7.35, 10.45, PLINTH_H, GF_H, OW, [
    { type: 'window', offset: 0.85, width: 1.80, sill: 0.85, height: 1.35 },
  ], mats.extWall, mats, cutawayTargets);

  // Kitchen Left Outer Wall (x = 0.10, z: 6.40..11.10) with Utility Door + Sink Window
  buildWall(gf, 0.10, 6.40, 0.10, 11.10, PLINTH_H, GF_H, OW, [
    { type: 'door', offset: 0.20, width: 0.90, height: 2.10, swing: 1 },
    { type: 'window', offset: 2.10, width: 1.40, sill: 1.05, height: 1.15 },
  ], mats.extWall, mats, cutawayTargets);

  // Kitchen Front Wall (z = 11.10, x: 0.10..3.70)
  buildWall(gf, 0.10, 11.10, 3.70, 11.10, PLINTH_H, GF_H, OW, [
    { type: 'window', offset: 1.10, width: 1.50, sill: 1.05, height: 1.15 },
  ], mats.extWall, mats, cutawayTargets);

  // Kitchen / Dining Right Front Stub (x = 3.70, z: 10.45..11.10)
  buildWall(gf, 3.70, 10.45, 3.70, 11.10, PLINTH_H, GF_H, OW, [], mats.accentWall, mats, cutawayTargets);

  // Stair / Kitchen Back Divider (z = 6.40, x: 0.10..4.15)
  buildWall(gf, 0.10, 6.40, 4.15, 6.40, PLINTH_H, GF_H, IW, [], mats.intWall, mats, cutawayTargets);

  // GF Furniture & Fixtures (100% Plan-Faithful!)
  createBed(gf, 2.00, PLINTH_H, 1.25, 0, mats);           // Bed 1 (headboard at back wall)
  createWardrobe(gf, 1.35, PLINTH_H, 3.22, 2.10, 0.55, 0, mats);
  createWC(gf, 4.78, PLINTH_H, 0.62, 0, mats);            // Toilet 1 WC
  createShower(gf, 5.56, PLINTH_H, 1.20, -Math.PI / 2, mats);
  createWashBasin(gf, 5.34, PLINTH_H, 1.98, -Math.PI / 2, mats);

  createWC(gf, 6.52, PLINTH_H, 0.62, 0, mats);            // Toilet 2 WC
  createShower(gf, 5.84, PLINTH_H, 1.20, Math.PI / 2, mats);
  createWashBasin(gf, 7.00, PLINTH_H, 1.98, -Math.PI / 2, mats);

  createBed(gf, 9.25, PLINTH_H, 1.25, 0, mats);           // Bed 2 (headboard at back wall)
  createWardrobe(gf, 10.05, PLINTH_H, 3.22, 1.90, 0.55, Math.PI, mats);

  createStaircase(gf, PLINTH_H, mats);                    // 18-step Dog-Leg Stair

  // Living Room L-Shaped Sofas + Coffee Table + TV Unit
  createSofa(gf, 9.95, PLINTH_H, 4.15, 2.20, 0, mats);    // Top Sofa
  addBox(gf, 8.32, PLINTH_H, 3.76, 0.48, 0.52, 0.48, mats.woodLight); // End table
  createSofa(gf, 11.58, PLINTH_H, 5.95, 2.20, -Math.PI / 2, mats); // Right Sofa
  createRoundCoffeeTable(gf, 9.85, PLINTH_H, 5.75, mats);
  createTVUnit(gf, 9.85, PLINTH_H, 7.30, Math.PI, mats);  // TV Unit on bottom wall

  // Sitout
  createSitoutChair(gf, 8.95, PLINTH_H, 8.15, mats);
  createSitoutChair(gf, 9.52, PLINTH_H, 8.15, mats);
  createPlant(gf, 7.62, PLINTH_H, 9.15, 0.9, mats);

  // Dining & Kitchen
  createDiningSet(gf, 5.55, PLINTH_H, 8.55, mats);
  createKitchen(gf, PLINTH_H, mats);

  // =========================================================================
  // 2. FIRST FLOOR (y = 3.65m)
  // =========================================================================
  const ff = groups.first;

  // FF Floor Slabs (stairwell x: 0.95..4.15, z: 3.60..6.40 stays open!)
  addBox(ff, 0.10, FF_Y - SLAB_T, 0.10, 3.75, SLAB_T, 3.50, mats.floorMain); // Bed 3
  addBox(ff, 3.85, FF_Y - SLAB_T, 0.10, 1.85, SLAB_T, 2.25, mats.floorWet);  // Toilet 3
  addBox(ff, 3.85, FF_Y - SLAB_T, 2.35, 1.85, SLAB_T, 1.25, mats.floorMain); // Bed 3 alcove
  addBox(ff, 5.70, FF_Y - SLAB_T, 0.10, 5.45, SLAB_T, 1.60, mats.floorTerrace); // Open Terrace North
  addBox(ff, 5.70, FF_Y - SLAB_T, 1.70, 3.25, SLAB_T, 1.90, mats.floorTerrace); // Open Terrace West
  addBox(ff, 8.95, FF_Y - SLAB_T, 1.70, 2.20, SLAB_T, 1.90, mats.floorWet);  // Toilet 4
  addBox(ff, 4.15, FF_Y - SLAB_T, 3.60, 3.20, SLAB_T, 2.80, mats.floorMain); // FF Hall
  addBox(ff, 7.35, FF_Y - SLAB_T, 3.60, 3.80, SLAB_T, 3.45, mats.floorMain); // Bed 4
  addBox(ff, 11.15, FF_Y - SLAB_T, 5.75, 1.35, SLAB_T, 2.25, mats.floorTerrace); // Balcony

  // FF Walls
  buildWall(ff, 0.10, 0.10, 5.70, 0.10, FF_Y, FF_H, OW, [
    { type: 'window', offset: 0.70, width: 0.85, sill: 0.90, height: 1.25 },
    { type: 'window', offset: 2.35, width: 0.85, sill: 0.90, height: 1.25 },
    { type: 'vent', offset: 4.40, width: 0.70, sill: 1.90, height: 0.50 },
  ], mats.extWall, mats, cutawayTargets);

  // Open Terrace Parapet (Back & Right)
  addBox(ff, 5.70, FF_Y, 0.10, 5.45, 0.95, 0.15, mats.extWall);
  addBox(ff, 11.00, FF_Y, 0.10, 0.15, 0.95, 1.60, mats.extWall);

  // Bed 3 Left Wall
  buildWall(ff, 0.10, 0.10, 0.10, 3.60, FF_Y, FF_H, OW, [
    { type: 'window', offset: 1.15, width: 1.20, sill: 0.90, height: 1.25 },
  ], mats.extWall, mats, cutawayTargets);

  // Bed 3 / Toilet 3 walls
  buildWall(ff, 3.85, 0.10, 3.85, 2.35, FF_Y, FF_H, IW, [], mats.intWall, mats, cutawayTargets);
  buildWall(ff, 3.85, 2.35, 5.70, 2.35, FF_Y, FF_H, IW, [
    { type: 'door', offset: 0.15, width: 0.80, height: 2.10, swing: -1, isFiber: true },
  ], mats.intWall, mats, cutawayTargets);
  // Toilet 3 / Open Terrace Wall
  buildWall(ff, 5.70, 0.10, 5.70, 3.60, FF_Y, FF_H, OW, [
    { type: 'door', offset: 2.45, width: 0.90, height: 2.10, swing: 1 },
  ], mats.extWall, mats, cutawayTargets);

  // Bed 3 Bottom Wall
  buildWall(ff, 0.10, 3.60, 5.70, 3.60, FF_Y, FF_H, IW, [
    { type: 'door', offset: 4.10, width: 0.90, height: 2.10, swing: -1, hingeEnd: true },
  ], mats.intWall, mats, cutawayTargets);

  // FF Staircase Left Wall
  buildWall(ff, 0.95, 3.60, 0.95, 6.40, FF_Y, FF_H, OW, [
    { type: 'window', offset: 0.70, width: 1.35, sill: 0.90, height: 1.35 },
  ], mats.extWall, mats, cutawayTargets);

  // FF Hall Front Wall (overlooking GF Dining roof)
  buildWall(ff, 0.95, 6.40, 7.35, 6.40, FF_Y, FF_H, OW, [
    { type: 'window', offset: 3.70, width: 1.75, sill: 0.85, height: 1.35 },
  ], mats.extWall, mats, cutawayTargets);

  // FF Hall / Open Terrace Wall (x = 7.35, z: 3.60..6.40? Wait: Open Terrace door is at z:2.45..3.35, and FF Hall to Bed 4 is at x=7.35!)
  buildWall(ff, 5.70, 3.60, 7.35, 3.60, FF_Y, FF_H, OW, [
    { type: 'window', offset: 0.30, width: 1.00, sill: 0.90, height: 1.30 },
  ], mats.extWall, mats, cutawayTargets);

  // Toilet 4 (x: 8.95..11.15, z: 1.70..3.60)
  buildWall(ff, 8.95, 1.70, 11.15, 1.70, FF_Y, FF_H, OW, [
    { type: 'vent', offset: 0.75, width: 0.70, sill: 1.90, height: 0.50 },
  ], mats.extWall, mats, cutawayTargets);
  buildWall(ff, 8.95, 1.70, 8.95, 3.60, FF_Y, FF_H, OW, [], mats.extWall, mats, cutawayTargets);
  buildWall(ff, 11.15, 1.70, 11.15, 7.05, FF_Y, FF_H, OW, [
    { type: 'door', offset: 4.30, width: 0.90, height: 2.10, swing: 1 }, // Balcony Door!
  ], mats.extWall, mats, cutawayTargets);

  // Toilet 4 / Bed 4 Divider (z = 3.60, x: 7.35..11.15)
  buildWall(ff, 7.35, 3.60, 11.15, 3.60, FF_Y, FF_H, IW, [
    { type: 'door', offset: 1.70, width: 0.80, height: 2.10, swing: -1, isFiber: true },
  ], mats.intWall, mats, cutawayTargets);

  // FF Hall / Bed 4 Wall (x = 7.35, z: 3.60..7.05)
  buildWall(ff, 7.35, 3.60, 7.35, 7.05, FF_Y, FF_H, IW, [
    { type: 'door', offset: 0.25, width: 0.90, height: 2.10, swing: -1 },
  ], mats.intWall, mats, cutawayTargets);

  // Bed 4 Front Wall (z = 7.05, x: 7.35..11.15)
  buildWall(ff, 7.35, 7.05, 11.15, 7.05, FF_Y, FF_H, OW, [
    { type: 'window', offset: 1.25, width: 1.40, sill: 0.95, height: 1.25 },
  ], mats.extWall, mats, cutawayTargets);

  // Balcony Glass + Steel Railings
  addBox(ff, 11.15, FF_Y, 5.75, 1.35, 0.25, 0.08, mats.extWall);
  addBox(ff, 12.42, FF_Y, 5.75, 0.08, 0.25, 2.25, mats.extWall);
  addBox(ff, 11.15, FF_Y, 7.92, 1.35, 0.25, 0.08, mats.extWall);
  addBox(ff, 11.15, FF_Y + 0.25, 5.78, 1.30, 0.75, 0.02, mats.glass);
  addBox(ff, 12.44, FF_Y + 0.25, 5.78, 0.02, 0.75, 2.18, mats.glass);
  addBox(ff, 11.15, FF_Y + 0.25, 7.94, 1.30, 0.75, 0.02, mats.glass);
  addBox(ff, 11.15, FF_Y + 1.00, 5.76, 1.32, 0.04, 0.05, mats.chrome);
  addBox(ff, 12.43, FF_Y + 1.00, 5.76, 0.05, 0.04, 2.22, mats.chrome);
  addBox(ff, 11.15, FF_Y + 1.00, 7.93, 1.32, 0.04, 0.05, mats.chrome);

  // FF Furniture & Fixtures (100% Plan-Faithful!)
  createBed(ff, 2.00, FF_Y, 1.25, 0, mats);                // Bed 3
  createWardrobe(ff, 1.35, FF_Y, 3.22, 2.10, 0.55, 0, mats);
  createWC(ff, 4.78, FF_Y, 0.62, 0, mats);                 // Toilet 3
  createShower(ff, 5.56, FF_Y, 1.20, -Math.PI / 2, mats);
  createWashBasin(ff, 5.34, FF_Y, 1.98, -Math.PI / 2, mats);

  // Toilet 4: Wash basin top-left, WC bottom-right, Shower right wall
  createWashBasin(ff, 9.26, FF_Y, 2.12, Math.PI / 2, mats);
  createWC(ff, 10.65, FF_Y, 3.15, Math.PI, mats);
  createShower(ff, 11.00, FF_Y, 2.40, -Math.PI / 2, mats);

  // Bed 4: Headboard on FRONT (Bottom) wall z=7.00, facing -Z! Wardrobe on RIGHT wall!
  createBed(ff, 9.05, FF_Y, 5.88, Math.PI, mats);
  createWardrobe(ff, 10.76, FF_Y, 4.80, 1.80, 0.55, -Math.PI / 2, mats);
  createPlant(ff, 12.10, FF_Y, 7.55, 0.9, mats);

  // =========================================================================
  // 3. ROOFS & FRONT ELEVATION (Kerala Sloped Gable Roofs)
  // =========================================================================
  const rf = groups.roofs;
  // Lower Roof over GF Kitchen + Dining (front projection)
  buildGableRoof(rf, 0.05, 6.40, 7.35, 4.75, FF_Y, 1.65, 'z', 0.45, mats);
  // Lower Roof over GF Sitout
  buildGableRoof(rf, 7.30, 7.65, 2.65, 2.15, FF_Y, 1.10, 'z', 0.40, mats);
  // Lower Roof over GF Living Right Wing
  buildGableRoof(rf, 11.05, 3.60, 1.25, 4.10, FF_Y, 1.05, 'x', 0.35, mats);

  // Upper Main Roof over FF Bed 3 + Staircase + Toilet 3
  buildGableRoof(rf, 0.05, 0.05, 5.75, 6.45, ROOF_Y, 1.85, 'z', 0.50, mats);
  // Upper Roof over FF Bed 4 + Toilet 4
  buildGableRoof(rf, 7.30, 1.65, 3.95, 5.45, ROOF_Y, 1.65, 'z', 0.45, mats);

  // =========================================================================
  // 4. SITE PLAN & LANDSCAPING
  // =========================================================================
  const st = groups.site;
  // Lawn ground
  const lawn = new THREE.Mesh(new THREE.PlaneGeometry(54, 54), mats.grass);
  lawn.rotation.x = -Math.PI / 2;
  lawn.position.set(6, -0.02, 6);
  lawn.receiveShadow = true;
  st.add(lawn);

  // Interlocking Paver Driveway & Front Courtyard (to Sitout steps & road)
  addBox(st, 6.8, -0.01, 9.65, 6.8, 0.03, 5.8, mats.paver, false, true);
  addBox(st, -0.6, -0.01, 11.1, 7.4, 0.03, 2.4, mats.paver, false, true);

  // 3.0m Wide Front Road (as per Site Plan)
  addBox(st, -12, -0.03, 15.6, 36, 0.04, 3.4, mats.roadAsphalt, false, true);

  // Compound Wall & Front Gate
  addBox(st, -2.5, 0, 15.3, 9.3, 1.35, 0.20, mats.extWall);
  addBox(st, 11.4, 0, 15.3, 4.5, 1.35, 0.20, mats.extWall);
  addBox(st, 6.8, 0, 15.2, 0.38, 1.75, 0.38, mats.accentWall);
  addBox(st, 11.1, 0, 15.2, 0.38, 1.75, 0.38, mats.accentWall);
  // Modern slatted metal gate
  addBox(st, 7.2, 0.15, 15.35, 3.9, 1.25, 0.06, mats.charcoalTrim);

  // Existing Well (NE corner as in SITE_PLAN.pdf)
  const wellOuter = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.85, 24), mats.plinth);
  wellOuter.position.set(13.8, 0.42, 1.8);
  wellOuter.castShadow = true;
  wellOuter.receiveShadow = true;
  st.add(wellOuter);
  const wellWater = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.72, 20), mats.glass);
  wellWater.position.set(13.8, 0.36, 1.8);
  st.add(wellWater);

  // Tropical Kerala Garden Trees
  function addTree(tx, tz, h = 4.5) {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.18, h, 10), mats.woodDark);
    trunk.position.set(tx, h / 2, tz);
    trunk.castShadow = true;
    st.add(trunk);
    const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(1.35, 1), mats.foliage);
    crown.position.set(tx, h + 0.6, tz);
    crown.castShadow = true;
    st.add(crown);
  }
  addTree(-2.2, 3.0, 4.2);
  addTree(-1.8, 13.5, 3.6);
  addTree(14.5, 11.0, 4.8);
  addTree(13.8, 5.2, 3.8);

  // =========================================================================
  // 5. WARM INTERIOR & EXTERIOR ARCHITECTURAL LIGHTS
  // =========================================================================
  const lightPositions = [
    [9.6, PLINTH_H + 2.55, 5.6, gf, 1.4],   // Living
    [5.5, PLINTH_H + 2.55, 8.5, gf, 1.2],   // Dining
    [2.0, PLINTH_H + 2.55, 8.8, gf, 1.1],   // Kitchen
    [2.0, PLINTH_H + 2.55, 1.8, gf, 1.0],   // Bed 1
    [9.2, PLINTH_H + 2.55, 1.8, gf, 1.0],   // Bed 2
    [8.6, PLINTH_H + 2.55, 8.6, gf, 1.3],   // Sitout porch light
    [2.0, FF_Y + 2.55, 1.8, ff, 1.0],       // Bed 3
    [9.2, FF_Y + 2.55, 5.4, ff, 1.1],       // Bed 4
    [11.8, FF_Y + 2.40, 6.8, ff, 1.0],      // Balcony light
  ];
  lightPositions.forEach(([lx, ly, lz, parent, intensity]) => {
    const pt = new THREE.PointLight(0xffd296, intensity, 8.5, 1.6);
    pt.position.set(lx, ly, lz);
    parent.add(pt);
    groups.nightLights.push({ light: pt, baseIntensity: intensity });
    // Ceiling recessed fixture disc
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.03, 12), mats.emissiveWarm);
    disc.position.set(lx, ly + 0.12, lz);
    parent.add(disc);
  });

  return { root, groups, cutawayTargets };
}

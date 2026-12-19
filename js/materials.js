import * as THREE from 'three';
import {
  createPlasterTextures,
  createTileTextures,
  createWoodTextures,
  createRoofTileTextures,
  createStoneCladdingTextures,
  createGrassTextures,
  createPaverTextures,
} from './textures.js';

export function createMaterials() {
  const plaster = createPlasterTextures();
  const mainTile = createTileTextures('#efeae1', '#ccc3b4', 4);
  const wetTile = createTileTextures('#dce4e8', '#aab8c0', 6);
  const terraceTile = createTileTextures('#c6bdb1', '#9a9084', 6);
  const woodLight = createWoodTextures(false);
  const woodDark = createWoodTextures(true);
  const roof = createRoofTileTextures();
  const stone = createStoneCladdingTextures();
  const grass = createGrassTextures();
  const paver = createPaverTextures();

  return {
    extWall: new THREE.MeshStandardMaterial({
      map: plaster.map,
      bumpMap: plaster.bumpMap,
      bumpScale: 0.008,
      color: 0xfaf7f2,
      roughness: 0.85,
      metalness: 0.02,
    }),
    intWall: new THREE.MeshStandardMaterial({
      map: plaster.map,
      bumpMap: plaster.bumpMap,
      bumpScale: 0.004,
      color: 0xf4efe6,
      roughness: 0.82,
      metalness: 0.02,
    }),
    accentWall: new THREE.MeshStandardMaterial({
      map: stone.map,
      bumpMap: stone.bumpMap,
      bumpScale: 0.03,
      roughness: 0.88,
      metalness: 0.04,
    }),
    charcoalTrim: new THREE.MeshStandardMaterial({
      color: 0x353b42,
      roughness: 0.55,
      metalness: 0.15,
    }),
    plinth: new THREE.MeshStandardMaterial({
      map: stone.map,
      bumpMap: stone.bumpMap,
      bumpScale: 0.025,
      color: 0x76736e,
      roughness: 0.9,
      metalness: 0.05,
    }),
    floorMain: new THREE.MeshPhysicalMaterial({
      map: mainTile.map,
      bumpMap: mainTile.bumpMap,
      bumpScale: 0.004,
      roughness: 0.28,
      metalness: 0.04,
      clearcoat: 0.45,
      clearcoatRoughness: 0.22,
    }),
    floorWet: new THREE.MeshStandardMaterial({
      map: wetTile.map,
      bumpMap: wetTile.bumpMap,
      bumpScale: 0.008,
      roughness: 0.52,
      metalness: 0.04,
    }),
    floorTerrace: new THREE.MeshStandardMaterial({
      map: terraceTile.map,
      bumpMap: terraceTile.bumpMap,
      bumpScale: 0.01,
      roughness: 0.72,
      metalness: 0.03,
    }),
    granite: new THREE.MeshPhysicalMaterial({
      color: 0x26292d,
      roughness: 0.22,
      metalness: 0.12,
      clearcoat: 0.75,
      clearcoatRoughness: 0.14,
    }),
    woodLight: new THREE.MeshStandardMaterial({
      map: woodLight.map,
      bumpMap: woodLight.bumpMap,
      bumpScale: 0.01,
      roughness: 0.5,
      metalness: 0.05,
    }),
    woodDark: new THREE.MeshStandardMaterial({
      map: woodDark.map,
      bumpMap: woodDark.bumpMap,
      bumpScale: 0.01,
      roughness: 0.42,
      metalness: 0.06,
    }),
    roofTile: new THREE.MeshStandardMaterial({
      map: roof.map,
      bumpMap: roof.bumpMap,
      bumpScale: 0.045,
      roughness: 0.62,
      metalness: 0.12,
    }),
    roofSoffit: new THREE.MeshStandardMaterial({
      color: 0xede8df,
      roughness: 0.85,
      metalness: 0.02,
    }),
    glass: new THREE.MeshPhysicalMaterial({
      color: 0xb7d9e8,
      transparent: true,
      opacity: 0.42,
      roughness: 0.06,
      metalness: 0.08,
      reflectivity: 0.9,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      side: THREE.DoubleSide,
    }),
    windowFrame: new THREE.MeshStandardMaterial({
      color: 0x2b3036,
      roughness: 0.38,
      metalness: 0.55,
    }),
    porcelain: new THREE.MeshPhysicalMaterial({
      color: 0xf8f9fa,
      roughness: 0.15,
      metalness: 0.04,
      clearcoat: 0.8,
      clearcoatRoughness: 0.1,
    }),
    chrome: new THREE.MeshStandardMaterial({
      color: 0xd9e0e6,
      roughness: 0.18,
      metalness: 0.92,
    }),
    fabricSofa: new THREE.MeshStandardMaterial({
      color: 0x4b6374,
      roughness: 0.92,
      metalness: 0.0,
    }),
    fabricCushion: new THREE.MeshStandardMaterial({
      color: 0xd59c5b,
      roughness: 0.88,
      metalness: 0.0,
    }),
    fabricBed: new THREE.MeshStandardMaterial({
      color: 0xe6e1d7,
      roughness: 0.9,
      metalness: 0.0,
    }),
    fabricDuvet: new THREE.MeshStandardMaterial({
      color: 0x496d78,
      roughness: 0.9,
      metalness: 0.0,
    }),
    applianceWhite: new THREE.MeshPhysicalMaterial({
      color: 0xf2f4f7,
      roughness: 0.25,
      metalness: 0.15,
      clearcoat: 0.5,
    }),
    applianceSteel: new THREE.MeshStandardMaterial({
      color: 0xb5bcc4,
      roughness: 0.3,
      metalness: 0.78,
    }),
    screenDark: new THREE.MeshStandardMaterial({
      color: 0x11151a,
      roughness: 0.15,
      metalness: 0.35,
    }),
    grass: new THREE.MeshStandardMaterial({
      map: grass.map,
      roughness: 0.95,
      metalness: 0.0,
    }),
    paver: new THREE.MeshStandardMaterial({
      map: paver.map,
      bumpMap: paver.bumpMap,
      bumpScale: 0.015,
      roughness: 0.85,
      metalness: 0.04,
    }),
    roadAsphalt: new THREE.MeshStandardMaterial({
      color: 0x3b4046,
      roughness: 0.92,
      metalness: 0.02,
    }),
    foliage: new THREE.MeshStandardMaterial({
      color: 0x3a6e38,
      roughness: 0.8,
      metalness: 0.02,
    }),
    foliageLight: new THREE.MeshStandardMaterial({
      color: 0x578c47,
      roughness: 0.78,
      metalness: 0.02,
    }),
    emissiveWarm: new THREE.MeshStandardMaterial({
      color: 0xfff1d6,
      emissive: 0xffc978,
      emissiveIntensity: 1.8,
      roughness: 0.3,
    }),
  };
}

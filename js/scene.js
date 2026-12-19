import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Sky } from 'three/addons/objects/Sky.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { createMaterials } from './materials.js';
import { buildHouseModel, ROOM_WAYPOINTS } from './house-model.js';

export const TIME_PRESETS = {
  morning: { label: 'Morning', elevation: 26, azimuth: 118, sunInt: 3.1, sunCol: 0xfff0dd, hemiInt: 1.15, exposure: 1.05, nightFactor: 0.25 },
  day:     { label: 'Midday',  elevation: 58, azimuth: 155, sunInt: 3.6, sunCol: 0xffffff, hemiInt: 1.35, exposure: 1.10, nightFactor: 0.15 },
  sunset:  { label: 'Golden Hour', elevation: 7, azimuth: 232, sunInt: 2.8, sunCol: 0xffa65c, hemiInt: 0.85, exposure: 1.15, nightFactor: 1.35 },
  night:   { label: 'Night',   elevation: -4, azimuth: 240, sunInt: 0.35, sunCol: 0x7a96c8, hemiInt: 0.42, exposure: 1.25, nightFactor: 2.60 },
};

export function createHouseViewer(canvasContainer, callbacks = {}) {
  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 220);
  camera.position.set(17.5, 9.2, 20.5);

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.10;
  canvasContainer.appendChild(renderer.domElement);

  // Environment IBL for realistic reflections on glass, polished tiles, and chrome
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;

  // Procedural Physical Sky
  const sky = new Sky();
  sky.scale.setScalar(180);
  scene.add(sky);
  const skyUniforms = sky.material.uniforms;
  skyUniforms['turbidity'].value = 5.5;
  skyUniforms['rayleigh'].value = 1.8;
  skyUniforms['mieCoefficient'].value = 0.005;
  skyUniforms['mieDirectionalG'].value = 0.82;

  // Lighting
  const hemiLight = new THREE.HemisphereLight(0xdceeff, 0x5c6852, 1.35);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xffffff, 3.6);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 1;
  sunLight.shadow.camera.far = 65;
  sunLight.shadow.camera.left = -18;
  sunLight.shadow.camera.right = 18;
  sunLight.shadow.camera.top = 18;
  sunLight.shadow.camera.bottom = -18;
  sunLight.shadow.bias = -0.0004;
  sunLight.target.position.set(6, 2, 5.5);
  scene.add(sunLight);
  scene.add(sunLight.target);

  // Post-Processing Pipeline (Subtle Architectural Bloom + ACES Output)
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(window.innerWidth, window.innerHeight),
    0.16, // subtle bloom strength
    0.45,
    0.88
  );
  composer.addPass(bloomPass);
  composer.addPass(new OutputPass());

  // Build Materials & Exact House Model
  const mats = createMaterials();
  const { groups, cutawayTargets } = buildHouseModel(scene, mats);

  // OrbitControls
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.065;
  controls.maxPolarAngle = Math.PI / 2 - 0.025;
  controls.minDistance = 1.2;
  controls.maxDistance = 45;
  controls.target.set(6.2, 3.0, 5.5);
  controls.update();

  // State
  let currentView = 'both';
  let isCutaway = false;
  let camAnim = null;
  let tourActive = false;
  let tourTimer = null;
  const keys = new Set();

  function setTimeOfDay(presetKey) {
    const p = TIME_PRESETS[presetKey] || TIME_PRESETS.day;
    const phi = THREE.MathUtils.degToRad(90 - p.elevation);
    const theta = THREE.MathUtils.degToRad(p.azimuth);
    const sunDir = new THREE.Vector3().setFromSphericalCoords(1, phi, theta);

    skyUniforms['sunPosition'].value.copy(sunDir);
    sunLight.position.copy(sunDir).multiplyScalar(28).add(new THREE.Vector3(6, 0, 5.5));
    sunLight.intensity = p.sunInt;
    sunLight.color.setHex(p.sunCol);
    hemiLight.intensity = p.hemiInt;
    renderer.toneMappingExposure = p.exposure;
    scene.environmentIntensity = presetKey === 'night' ? 0.18 : 0.55;

    groups.nightLights.forEach(({ light, baseIntensity }) => {
      light.intensity = baseIntensity * p.nightFactor;
    });
    mats.emissiveWarm.emissiveIntensity = presetKey === 'night' ? 3.2 : presetKey === 'sunset' ? 2.1 : 0.8;
  }

  function applyVisibility() {
    const showGF = currentView !== 'first';
    const showFF = currentView !== 'ground';
    const showRoofs = currentView === 'both' && !isCutaway;

    groups.ground.visible = showGF;
    groups.first.visible = showFF;
    groups.roofs.visible = showRoofs;

    cutawayTargets.forEach((upperWall) => {
      upperWall.visible = !isCutaway;
    });
  }

  function setViewMode(view, cutaway = isCutaway) {
    currentView = view;
    isCutaway = cutaway;
    applyVisibility();
  }

  function flyTo(pos, target, durationMs = 1100) {
    camAnim = {
      startPos: camera.position.clone(),
      endPos: new THREE.Vector3(...pos),
      startTarget: controls.target.clone(),
      endTarget: new THREE.Vector3(...target),
      startTime: performance.now(),
      duration: durationMs,
    };
  }

  function goToRoom(roomKey) {
    const wp = ROOM_WAYPOINTS[roomKey];
    if (!wp) return;
    setViewMode(wp.view, wp.cut);
    flyTo(wp.pos, wp.target, 1150);
    if (callbacks.onStateSync) callbacks.onStateSync(wp.view, wp.cut, wp.label);
  }

  function stopTour() {
    tourActive = false;
    if (tourTimer) {
      clearTimeout(tourTimer);
      tourTimer = null;
    }
  }

  function startTour() {
    stopTour();
    tourActive = true;
    const order = ['exterior', 'sitout', 'living', 'dining', 'kitchen', 'bed1', 'bed2', 'stair', 'bed3', 'terrace', 'bed4', 'balcony'];
    let idx = 0;
    function step() {
      if (!tourActive) return;
      goToRoom(order[idx]);
      idx = (idx + 1) % order.length;
      tourTimer = setTimeout(step, 4200);
    }
    step();
  }

  // Keyboard WASD / Arrow walkthrough movement
  const onKeyDown = (e) => keys.add(e.code);
  const onKeyUp = (e) => keys.delete(e.code);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  const onResize = () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    composer.setSize(window.innerWidth, window.innerHeight);
  };
  window.addEventListener('resize', onResize);

  // Initialize Daylight
  setTimeOfDay('day');
  applyVisibility();

  const forward = new THREE.Vector3();
  const right = new THREE.Vector3();
  let lastTime = performance.now();
  let rafId = 0;

  function animate(now) {
    rafId = requestAnimationFrame(animate);
    const dt = Math.min((now - lastTime) / 1000, 0.1);
    lastTime = now;

    // Smooth camera flight
    if (camAnim) {
      const t = Math.min(1, (now - camAnim.startTime) / camAnim.duration);
      const ease = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      camera.position.lerpVectors(camAnim.startPos, camAnim.endPos, ease);
      controls.target.lerpVectors(camAnim.startTarget, camAnim.endTarget, ease);
      if (t >= 1) camAnim = null;
    }

    // WASD / Arrow walk
    if (keys.size > 0) {
      const speed = (keys.has('ShiftLeft') || keys.has('ShiftRight') ? 6.5 : 3.2) * dt;
      camera.getWorldDirection(forward);
      forward.y = 0;
      forward.normalize();
      right.crossVectors(forward, camera.up).normalize();

      const move = new THREE.Vector3();
      if (keys.has('KeyW') || keys.has('ArrowUp')) move.addScaledVector(forward, speed);
      if (keys.has('KeyS') || keys.has('ArrowDown')) move.addScaledVector(forward, -speed);
      if (keys.has('KeyD') || keys.has('ArrowRight')) move.addScaledVector(right, speed);
      if (keys.has('KeyA') || keys.has('ArrowLeft')) move.addScaledVector(right, -speed);

      if (move.lengthSq() > 0) {
        camAnim = null;
        camera.position.add(move);
        controls.target.add(move);
      }
    }

    controls.update();
    composer.render();
  }
  rafId = requestAnimationFrame(animate);

  return {
    setViewMode,
    setTimeOfDay,
    goToRoom,
    startTour,
    stopTour,
    resetCamera: () => {
      stopTour();
      goToRoom('exterior');
    },
    dispose: () => {
      stopTour();
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
    },
  };
}

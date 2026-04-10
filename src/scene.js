import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

let scene, renderer, camera, controls;

export const lights = {
  directional: null,
  ambient: null,
  pointLed: null,
};

export const DAY = {
  dirIntensity: 1.2,
  ambIntensity: 0.6,
  ambColor: 0xfff4e0,
  ledIntensity: 0,
  bg: new THREE.Color(0xc8d8e8),
};

export const NIGHT = {
  dirIntensity: 0.05,
  ambIntensity: 0.15,
  ambColor: 0x8090c0,
  ledIntensity: 0.8,
  bg: new THREE.Color(0x05050f),
};

export let isDayMode = true;

export function initScene() {
  const canvas = document.getElementById('cv-canvas');

  renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  scene = new THREE.Scene();
  scene.background = DAY.bg.clone();

  camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(2, 1.8, 3.5);

  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.05;
  controls.enablePan = false;
  controls.minDistance = 1.5;
  controls.maxDistance = 6;
  controls.maxPolarAngle = Math.PI / 2 - 0.05;
  controls.target.set(0, 0.7, 0);
  controls.update();

  lights.directional = new THREE.DirectionalLight(0xfff4e0, DAY.dirIntensity);
  lights.directional.position.set(3, 5, 4);
  lights.directional.castShadow = true;
  lights.directional.shadow.mapSize.set(2048, 2048);
  scene.add(lights.directional);

  lights.ambient = new THREE.AmbientLight(DAY.ambColor, DAY.ambIntensity);
  scene.add(lights.ambient);

  lights.pointLed = new THREE.PointLight(0x6040ff, 0, 3);
  lights.pointLed.position.set(-0.5, 0.85, 0.3);
  scene.add(lights.pointLed);
}

export function getScene() { return scene; }
export function getRenderer() { return renderer; }
export function getCamera() { return camera; }
export function getControls() { return controls; }

export function setDayMode(isDay) {
  isDayMode = isDay;
  // Mise à jour immédiate — ui.js peut ensuite animer via GSAP par-dessus
  const config = isDay ? DAY : NIGHT;
  if (lights.directional) lights.directional.intensity = config.dirIntensity;
  if (lights.ambient) {
    lights.ambient.intensity = config.ambIntensity;
    lights.ambient.color.setHex(config.ambColor);
  }
  if (lights.pointLed) lights.pointLed.intensity = config.ledIntensity;
}

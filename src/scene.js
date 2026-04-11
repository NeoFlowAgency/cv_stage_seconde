import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

let scene, renderer, camera, controls;

export const lights = {
  directional: null,
  ambient: null,
  pointLed: null,
};

export const DAY = {
  dirIntensity: 1.4,
  ambIntensity: 0.7,
  ambColor: 0xfff8f2,
  ledIntensity: 0,
  bg: new THREE.Color(0xf0eeea),  // blanc cassé comme les murs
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

  // Vue "assis au bureau" — caméra à hauteur des yeux face à l'écran
  camera = new THREE.PerspectiveCamera(65, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 1.05, 1.2);

  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.05;
  controls.enablePan = false;
  controls.minDistance = 0.5;
  controls.maxDistance = 4;
  controls.maxPolarAngle = Math.PI / 2 + 0.1;
  controls.target.set(0, 0.85, -0.3);
  controls.update();

  // Lumière naturelle depuis la fenêtre à droite
  lights.directional = new THREE.DirectionalLight(0xfff8f0, DAY.dirIntensity);
  lights.directional.position.set(4, 5, 1);
  lights.directional.castShadow = true;
  lights.directional.shadow.mapSize.set(2048, 2048);
  lights.directional.shadow.camera.near = 0.1;
  lights.directional.shadow.camera.far = 20;
  lights.directional.shadow.camera.left = -3;
  lights.directional.shadow.camera.right = 3;
  lights.directional.shadow.camera.top = 3;
  lights.directional.shadow.camera.bottom = -3;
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
}

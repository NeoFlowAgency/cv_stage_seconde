import * as THREE from 'three';
import gsap from 'gsap';
import { getCamera, getControls } from './scene.js';

const INIT_POS = new THREE.Vector3(0, 1.05, 1.2);
const INIT_TARGET = new THREE.Vector3(0, 0.85, -0.3);

export function initCamera() {
  // Exported for symmetry — no init needed
}

export function computeFocusPosition(object) {
  const bbox = new THREE.Box3().setFromObject(object);
  const center = bbox.getCenter(new THREE.Vector3());
  const size = bbox.getSize(new THREE.Vector3());
  const dist = Math.max(size.x, size.y, size.z) * 2.5;
  return {
    position: new THREE.Vector3(center.x, center.y + dist * 0.3, center.z + dist),
    target: center.clone(),
  };
}

export function animateToObject(object, duration = 1.0) {
  const camera = getCamera();
  const controls = getControls();
  controls.enabled = false;

  const { position, target } = computeFocusPosition(object);

  gsap.killTweensOf(camera.position);
  gsap.killTweensOf(controls.target);

  gsap.to(camera.position, {
    x: position.x, y: position.y, z: position.z,
    duration, ease: 'power2.inOut',
  });
  gsap.to(controls.target, {
    x: target.x, y: target.y, z: target.z,
    duration, ease: 'power2.inOut',
    onUpdate: () => controls.update(),
  });
}

export function animateToScreen(screenObject, onComplete) {
  const camera = getCamera();
  const controls = getControls();
  controls.enabled = false;

  const bbox = new THREE.Box3().setFromObject(screenObject);
  const center = bbox.getCenter(new THREE.Vector3());

  gsap.killTweensOf(camera.position);
  gsap.killTweensOf(controls.target);

  gsap.to(camera.position, {
    x: center.x, y: center.y, z: center.z + 0.5,
    duration: 1.2, ease: 'power2.inOut',
    onComplete,
  });
  gsap.to(controls.target, {
    x: center.x, y: center.y, z: center.z,
    duration: 1.2, ease: 'power2.inOut',
    onUpdate: () => controls.update(),
  });
}

export function resetCamera(duration = 0.8) {
  const camera = getCamera();
  const controls = getControls();

  gsap.killTweensOf(camera.position);
  gsap.killTweensOf(controls.target);

  gsap.to(camera.position, {
    x: INIT_POS.x, y: INIT_POS.y, z: INIT_POS.z,
    duration, ease: 'power2.inOut',
    onComplete: () => { controls.enabled = true; },
  });
  gsap.to(controls.target, {
    x: INIT_TARGET.x, y: INIT_TARGET.y, z: INIT_TARGET.z,
    duration, ease: 'power2.inOut',
    onUpdate: () => controls.update(),
  });
}

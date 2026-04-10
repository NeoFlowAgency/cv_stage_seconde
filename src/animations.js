import gsap from 'gsap';
import { droneObjects, armParts } from './objects.js';

const DRONE_FLOAT = {
  amplitude: 0.02,
  frequency: 0.001,
};

let droneBaseY = [];
let armAnimated = false;

export function initAnimations() {
  // Store base Y for each drone at init time
  droneBaseY = droneObjects.map(d => d.position.y);

  // Robot arm click animation
  window.addEventListener('object:selected', (e) => {
    const { panelType } = e.detail ?? {};
    if (panelType === 'panel-robotarm') {
      animateArmActive();
    } else {
      resetArm();
    }
  });
}

export function updateAnimations(timestamp) {
  // Drone float — sin wave Y oscillation, different phase per drone
  droneObjects.forEach((drone, i) => {
    const phase = i * Math.PI; // drone 0: 0, drone 1: Math.PI (opposite phase)
    drone.position.y = droneBaseY[i] + Math.sin(timestamp * DRONE_FLOAT.frequency + phase) * DRONE_FLOAT.amplitude;
  });
}

function animateArmActive() {
  if (armAnimated || !armParts.arm1 || !armParts.arm2) return;
  armAnimated = true;
  gsap.to(armParts.arm1.rotation, { z: 0.4, duration: 0.6, ease: 'power2.inOut' });
  gsap.to(armParts.arm2.rotation, { z: -0.5, duration: 0.6, ease: 'power2.inOut' });
}

function resetArm() {
  if (!armAnimated || !armParts.arm1 || !armParts.arm2) return;
  armAnimated = false;
  gsap.to(armParts.arm1.rotation, { z: 0, duration: 0.6, ease: 'power2.inOut' });
  gsap.to(armParts.arm2.rotation, { z: 0.3, duration: 0.6, ease: 'power2.inOut' });
}

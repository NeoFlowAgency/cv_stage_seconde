import * as THREE from 'three';
import gsap from 'gsap';
import { getCamera, getRenderer } from './scene.js';
import { interactiveObjects } from './objects.js';
import { animateToObject, animateToScreen, resetCamera } from './camera.js';

const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();
let hoveredObject = null;
let selectedObjectId = null;

const HIGHLIGHT_EMISSIVE = {
  'screen': new THREE.Color(0x3060b0),
  'robot-arm': new THREE.Color(0x204060),
  'drone-mini4pro': new THREE.Color(0x405020),
  'drone-avata': new THREE.Color(0x405020),
  'cv-sheet': new THREE.Color(0x606060),
};

const BASE_EMISSIVE = {
  'screen': new THREE.Color(0x1a3060),
};

export function initInteractions() {
  const renderer = getRenderer();
  renderer.domElement.addEventListener('mousemove', onMouseMove);
  renderer.domElement.addEventListener('click', onClick);
}

export function clearSelection() {
  selectedObjectId = null;
  resetCamera();
}

function onMouseMove(e) {
  mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;

  raycaster.setFromCamera(mouse, getCamera());
  const hits = raycaster.intersectObjects(interactiveObjects);

  if (hits.length > 0) {
    const obj = hits[0].object;
    document.body.style.cursor = 'pointer';
    if (hoveredObject !== obj) {
      if (hoveredObject) clearHighlight(hoveredObject);
      hoveredObject = obj;
      setHighlight(obj);
    }
  } else {
    document.body.style.cursor = 'default';
    if (hoveredObject) {
      clearHighlight(hoveredObject);
      hoveredObject = null;
    }
  }
}

function setHighlight(obj) {
  const id = obj.userData.objectId;
  const color = HIGHLIGHT_EMISSIVE[id] ?? new THREE.Color(0x333333);
  if (obj.material && obj.material.emissive) {
    gsap.to(obj.material.emissive, { r: color.r, g: color.g, b: color.b, duration: 0.2 });
  }
}

function clearHighlight(obj) {
  const id = obj.userData.objectId;
  const base = BASE_EMISSIVE[id] ?? new THREE.Color(0, 0, 0);
  if (obj.material && obj.material.emissive) {
    gsap.to(obj.material.emissive, { r: base.r, g: base.g, b: base.b, duration: 0.2 });
  }
}

function onClick(e) {
  raycaster.setFromCamera(mouse, getCamera());
  const hits = raycaster.intersectObjects(interactiveObjects);
  if (hits.length === 0) return;

  const obj = hits[0].object;
  const objectId = obj.userData.objectId;
  if (!objectId || objectId === selectedObjectId) return;
  selectedObjectId = objectId;

  if (objectId === 'screen') {
    animateToScreen(obj, () => {
      window.dispatchEvent(new CustomEvent('object:selected', {
        detail: { objectId: 'screen', panelType: 'browser' }
      }));
    });
  } else {
    animateToObject(obj);
    const panelMap = {
      'robot-arm': 'panel-robotarm',
      'drone-mini4pro': 'panel-drones',
      'drone-avata': 'panel-drones',
      'cv-sheet': 'panel-cv',
    };
    window.dispatchEvent(new CustomEvent('object:selected', {
      detail: { objectId, panelType: panelMap[objectId] }
    }));
  }
}

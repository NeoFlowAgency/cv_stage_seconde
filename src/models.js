import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { getScene } from './scene.js';
import { interactiveObjects } from './objects.js';

const loader = new GLTFLoader();
const draco = new DRACOLoader();
draco.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.6/');
loader.setDRACOLoader(draco);

const DESK_TOP = 0.80;
const SHELF_TOP = 0.76;

function loadGLB(path) {
  return new Promise((resolve, reject) => {
    loader.load(path, gltf => resolve(gltf.scene), undefined, reject);
  });
}

function fitAndPlace(model, { targetSize, x, y, z, rotY = 0 }) {
  // Normalise la taille du modèle à targetSize (dimension max)
  const bbox = new THREE.Box3().setFromObject(model);
  const size = bbox.getSize(new THREE.Vector3());
  const maxDim = Math.max(size.x, size.y, size.z);
  const scale = targetSize / maxDim;
  model.scale.setScalar(scale);

  // Recentre à la base (bas du modèle = y)
  const bbox2 = new THREE.Box3().setFromObject(model);
  const center = bbox2.getCenter(new THREE.Vector3());
  const minY = bbox2.min.y;
  model.position.set(x - center.x, y - minY, z - center.z);
  model.rotation.y = rotY;

  // Ombres
  model.traverse(c => {
    if (c.isMesh) {
      c.castShadow = true;
      c.receiveShadow = true;
    }
  });
}

export async function loadModels() {
  const scene = getScene();
  const results = await Promise.allSettled([
    loadGLB('/models/asus_pc_gaming_monitor.glb'),
    loadGLB('/models/mechanical_keyboard.glb'),
    loadGLB('/models/computer_mouse.glb'),
    loadGLB('/models/gaming_pc.glb'),
    loadGLB('/models/arctis_9x_i_bluetoothxbox_gaming_headset.glb'),
    loadGLB('/models/alexa_echo_dot_iii_rd_generation.glb'),
    loadGLB('/models/robotic_arm.glb'),
  ]);

  const [monitorR, keyboardR, mouseR, pcR, headsetR, alexaR, armR] = results;

  // Écran — sans pied, incliné contre le mur
  if (monitorR.status === 'fulfilled') {
    const monitor = monitorR.value;
    fitAndPlace(monitor, { targetSize: 0.65, x: -0.15, y: DESK_TOP + 0.01, z: -0.28, rotY: 0 });
    monitor.rotation.x = 0.15;
    // Rend l'écran interactif
    monitor.traverse(c => {
      if (c.isMesh) {
        c.userData.objectId = 'screen';
        interactiveObjects.push(c);
      }
    });
    scene.add(monitor);
  }

  // Clavier
  if (keyboardR.status === 'fulfilled') {
    const keyboard = keyboardR.value;
    fitAndPlace(keyboard, { targetSize: 0.46, x: -0.18, y: DESK_TOP, z: 0.04, rotY: 0 });
    scene.add(keyboard);
  }

  // Souris
  if (mouseR.status === 'fulfilled') {
    const mouse = mouseR.value;
    fitAndPlace(mouse, { targetSize: 0.12, x: 0.28, y: DESK_TOP, z: 0.04, rotY: 0 });
    scene.add(mouse);
  }

  // PC tower — sur le meuble à cases
  if (pcR.status === 'fulfilled') {
    const pc = pcR.value;
    fitAndPlace(pc, { targetSize: 0.48, x: 1.08, y: SHELF_TOP, z: 0.0, rotY: Math.PI });
    scene.add(pc);
  }

  // Casque — à gauche de l'écran
  if (headsetR.status === 'fulfilled') {
    const headset = headsetR.value;
    fitAndPlace(headset, { targetSize: 0.22, x: -0.56, y: DESK_TOP, z: -0.12, rotY: Math.PI * 0.3 });
    scene.add(headset);
  }

  // Alexa Echo Dot
  if (alexaR.status === 'fulfilled') {
    const alexa = alexaR.value;
    fitAndPlace(alexa, { targetSize: 0.09, x: 0.30, y: DESK_TOP, z: -0.30, rotY: 0 });
    scene.add(alexa);
  }

  // Bras robotique — sur le meuble à cases
  if (armR.status === 'fulfilled') {
    const arm = armR.value;
    fitAndPlace(arm, { targetSize: 0.30, x: 1.08, y: SHELF_TOP, z: 0.32, rotY: -Math.PI * 0.5 });
    arm.traverse(c => {
      if (c.isMesh) c.userData.objectId = 'robot-arm';
    });
    // Rend interactif (premier mesh trouvé)
    arm.traverse(c => {
      if (c.isMesh && !interactiveObjects.includes(c)) interactiveObjects.push(c);
    });
    scene.add(arm);
  }
}

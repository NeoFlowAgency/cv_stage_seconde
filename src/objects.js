import * as THREE from 'three';
import { getScene } from './scene.js';

export const interactiveObjects = [];
export const droneObjects = [];
export const armParts = { arm1: null, arm2: null };

export async function initObjects() {
  const scene = getScene();
  buildRoom(scene);
  buildDesk(scene);
  buildDeskItems(scene);
  buildPlaceholders(scene);
  document.getElementById('loader').classList.add('hidden');
}

function mat(color, roughness = 0.8, metalness = 0) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness });
}

function box(w, h, d, material, x, y, z, castShadow = true) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  mesh.position.set(x, y, z);
  if (castShadow) { mesh.castShadow = true; mesh.receiveShadow = true; }
  return mesh;
}

function buildRoom(scene) {
  const floor = box(10, 0.05, 10, mat(0xd0c8b8), 0, -0.025, 0, false);
  floor.receiveShadow = true;
  scene.add(floor);

  const wallBack = box(10, 4, 0.1, mat(0xf0ece0), 0, 2, -2.5, false);
  wallBack.receiveShadow = true;
  scene.add(wallBack);

  const wallLeft = box(0.1, 4, 8, mat(0xeae6d8), -5, 2, 0, false);
  wallLeft.receiveShadow = true;
  scene.add(wallLeft);
}

function buildDesk(scene) {
  const deskMat = mat(0xffffff, 0.4);
  const legMat = mat(0xb0b8c0, 0.6, 0.3);

  // Plateau bureau (120x60cm)
  scene.add(box(1.2, 0.04, 0.6, deskMat, -0.3, 0.75, 0));

  // 4 pieds
  [[-0.85, 0], [0.25, 0], [-0.85, -0.55], [0.25, -0.55]].forEach(([x, z]) => {
    scene.add(box(0.05, 0.75, 0.05, legMat, x, 0.375, z));
  });

  // Meuble a cases (a droite du bureau, forme le L)
  const shelfMat = mat(0xf5f0e8, 0.5);
  scene.add(box(0.6, 0.75, 1.0, shelfMat, 0.6, 0.375, 0.2));

  // Tablettes interieures
  [0.2, 0.45].forEach(y => {
    scene.add(box(0.58, 0.02, 0.98, mat(0xe8e4d8, 0.5), 0.6, y, 0.2));
  });
}

function buildDeskItems(scene) {
  // Ecran 27" pose incline contre le mur (deja allume - emissive active)
  const screenFrame = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.38, 0.025),
    mat(0x1a1a1a, 0.7, 0.3)
  );
  screenFrame.position.set(-0.2, 1.0, -0.52);
  screenFrame.rotation.x = 0.12;
  screenFrame.castShadow = true;
  scene.add(screenFrame);

  const screenMat = new THREE.MeshStandardMaterial({
    color: 0x1a2a4a,
    emissive: 0x1a3060,
    emissiveIntensity: 0.8,
    roughness: 0.1,
  });
  const screenDisplay = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.34, 0.005), screenMat);
  screenDisplay.position.set(-0.2, 1.0, -0.51);
  screenDisplay.rotation.x = 0.12;
  screenDisplay.userData.objectId = 'screen';
  interactiveObjects.push(screenDisplay);
  scene.add(screenDisplay);

  // Clavier (non-interactif)
  scene.add(box(0.44, 0.015, 0.14, mat(0x222228, 0.8), -0.15, 0.768, 0.1));

  // Tapis de souris (non-interactif)
  scene.add(box(0.35, 0.005, 0.28, mat(0x1a1a1a, 0.95), 0.12, 0.753, 0.05));

  // Souris (non-interactif)
  const mouseMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 0.03, 0.1),
    mat(0x222228, 0.7, 0.2)
  );
  mouseMesh.position.set(0.13, 0.768, 0.02);
  scene.add(mouseMesh);

  // Feuille CV A4 (cliquable)
  const cvSheet = new THREE.Mesh(
    new THREE.BoxGeometry(0.21, 0.002, 0.297),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 })
  );
  cvSheet.position.set(-0.7, 0.752, 0.1);
  cvSheet.rotation.y = 0.15;
  cvSheet.castShadow = true;
  cvSheet.userData.objectId = 'cv-sheet';
  interactiveObjects.push(cvSheet);
  scene.add(cvSheet);
}

function buildPlaceholders(scene) {
  // Tour PC gaming (sur le meuble a cases)
  const pcTower = box(0.2, 0.45, 0.42, mat(0x111118, 0.5, 0.4), 0.62, 1.0, 0.05);
  scene.add(pcTower);

  const pcGlass = new THREE.Mesh(
    new THREE.BoxGeometry(0.01, 0.4, 0.38),
    new THREE.MeshStandardMaterial({ color: 0x2a2a40, transparent: true, opacity: 0.6, roughness: 0.1 })
  );
  pcGlass.position.set(0.515, 1.0, 0.05);
  scene.add(pcGlass);

  // Lueur AORUS (RTX 5060 Ti)
  const aorus = new THREE.PointLight(0xff6020, 0.3, 0.5);
  aorus.position.set(0.52, 0.82, 0.05);
  scene.add(aorus);

  // Alexa Echo Dot (entre ecran et tour PC, sur le bureau)
  const alexa = box(0.09, 0.09, 0.09, mat(0x1a1a1a, 0.8), 0.26, 0.795, -0.22);
  scene.add(alexa);

  // Anneau LED Alexa
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.045, 0.006, 8, 32),
    new THREE.MeshStandardMaterial({ color: 0x00aaff, emissive: 0x0066cc, emissiveIntensity: 0.5 })
  );
  ring.position.set(0.26, 0.84, -0.22);
  ring.rotation.x = Math.PI / 2;
  scene.add(ring);

  // Bras robotique (cliquable) — pieces separees pour animation
  const armBase = box(0.08, 0.04, 0.08, mat(0x222228, 0.6, 0.4), -0.55, 0.77, -0.1);
  const arm1 = box(0.04, 0.15, 0.04, mat(0x2a2a30, 0.5, 0.5), -0.55, 0.895, -0.1);
  const arm2 = box(0.03, 0.12, 0.03, mat(0x333340, 0.5, 0.5), -0.52, 1.025, -0.08);
  arm2.rotation.z = 0.3;

  armBase.userData.objectId = 'robot-arm';
  arm1.userData.objectId = 'robot-arm';
  arm1.userData.armPart = 'arm1';
  arm2.userData.objectId = 'robot-arm';
  arm2.userData.armPart = 'arm2';

  armParts.arm1 = arm1;
  armParts.arm2 = arm2;

  interactiveObjects.push(armBase, arm1, arm2);
  scene.add(armBase, arm1, arm2);

  // DJI Mini 4 Pro (sur le meuble — meme projet que l'Avata)
  const mini4pro = buildDronePlaceholder(mat(0xddddcc, 0.7), 0.42, 0.78, 0.5);
  mini4pro.traverse(c => {
    if (c.isMesh) {
      c.userData.objectId = 'drone-mini4pro';
      interactiveObjects.push(c);
    }
  });
  droneObjects.push(mini4pro);
  scene.add(mini4pro);

  // DJI Avata 360 (sur le bureau)
  const avata = buildDronePlaceholder(mat(0x111111, 0.6), -0.78, 0.77, -0.35);
  avata.traverse(c => {
    if (c.isMesh) {
      c.userData.objectId = 'drone-avata';
      interactiveObjects.push(c);
    }
  });
  droneObjects.push(avata);
  scene.add(avata);
}

function buildDronePlaceholder(bodyMat, x, y, z) {
  const group = new THREE.Group();
  group.position.set(x, y, z);

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.03, 0.1), bodyMat);
  group.add(body);

  const armMat = mat(0x333333, 0.8);
  const helixMat = new THREE.MeshStandardMaterial({ color: 0x444444, transparent: true, opacity: 0.7 });

  [[-0.09, 0.08], [0.09, 0.08], [-0.09, -0.08], [0.09, -0.08]].forEach(([ax, az]) => {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.005, 0.005), armMat);
    arm.position.set(ax, 0.015, az);
    const helix = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.003, 8), helixMat);
    helix.position.set(ax, 0.02, az);
    helix.userData.isHelix = true;
    group.add(arm, helix);
  });

  return group;
}

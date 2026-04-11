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
  // Parquet bois foncé
  const floor = box(8, 0.05, 8, mat(0x5a4535, 0.9), 0, -0.025, 0, false);
  floor.receiveShadow = true;
  scene.add(floor);

  // Mur du fond blanc/gris très clair
  const wallBack = box(8, 4, 0.08, mat(0xf2f2f0, 0.9), 0, 2, -2.2, false);
  wallBack.receiveShadow = true;
  scene.add(wallBack);

  // Mur gauche blanc
  const wallLeft = box(0.08, 4, 8, mat(0xf0f0ee, 0.9), -3.5, 2, 0, false);
  wallLeft.receiveShadow = true;
  scene.add(wallLeft);

  // Mur droit (avec fenêtre = source de lumière)
  // Mur bas sous fenêtre
  scene.add(box(0.08, 0.8, 8, mat(0xf0f0ee, 0.9), 3.5, 0.4, 0, false));
  // Mur haut au-dessus fenêtre
  scene.add(box(0.08, 1.2, 8, mat(0xf0f0ee, 0.9), 3.5, 3.4, 0, false));
  // Cadre fenêtre (lumière naturelle visible)
  const windowGlass = new THREE.Mesh(
    new THREE.BoxGeometry(0.04, 1.6, 1.4),
    new THREE.MeshStandardMaterial({
      color: 0xc8e8ff,
      transparent: true,
      opacity: 0.25,
      roughness: 0.0,
      emissive: 0xb0d8ff,
      emissiveIntensity: 0.4,
    })
  );
  windowGlass.position.set(3.48, 1.8, 0);
  scene.add(windowGlass);
}

function buildDesk(scene) {
  // Plateau verre vert menthe — bureau électrique réglable
  const deskMat = new THREE.MeshStandardMaterial({
    color: 0xc8ddd0,       // vert menthe clair
    roughness: 0.15,
    metalness: 0.05,
    transparent: true,
    opacity: 0.92,
  });
  // Tranche épaisse blanche (bureau électrique)
  const edgeMat = mat(0xf5f5f5, 0.5);
  const legMat = mat(0xf0f0f0, 0.4, 0.1); // pieds blancs épais

  // Plateau (160x80cm, plus grand)
  scene.add(box(1.6, 0.06, 0.8, deskMat, 0, 0.77, 0));
  // Tranche avant épaisse (tiroirs intégrés)
  scene.add(box(1.6, 0.06, 0.04, edgeMat, 0, 0.71, 0.42));

  // Pieds blancs épais style bureau électrique
  const legW = 0.07;
  [[-0.72, 0.34], [0.72, 0.34], [-0.72, -0.34], [0.72, -0.34]].forEach(([x, z]) => {
    scene.add(box(legW, 0.74, legW, legMat, x, 0.37, z));
  });
  // Traverse horizontale basse
  scene.add(box(1.5, 0.04, 0.05, legMat, 0, 0.07, 0.34));
  scene.add(box(1.5, 0.04, 0.05, legMat, 0, 0.07, -0.34));

  // Meuble a cases blanc (à droite du bureau, même hauteur)
  const shelfMat = mat(0xf0f0f0, 0.5);
  scene.add(box(0.55, 0.76, 0.55, shelfMat, 1.08, 0.38, 0.12));
  // Tablettes interieures
  [0.18, 0.42].forEach(y => {
    scene.add(box(0.53, 0.02, 0.53, mat(0xe8e8e8, 0.5), 1.08, y, 0.12));
  });
}

function buildDeskItems(scene) {
  const DESK_TOP = 0.80; // surface du plateau

  // Ecran Acer 27" cadre noir fin, incliné, avec pied
  const screenFrame = new THREE.Mesh(
    new THREE.BoxGeometry(0.65, 0.40, 0.022),
    mat(0x111111, 0.7, 0.3)
  );
  screenFrame.position.set(-0.15, DESK_TOP + 0.22, -0.36);
  screenFrame.rotation.x = 0.15;
  screenFrame.castShadow = true;
  scene.add(screenFrame);

  // Pied écran
  scene.add(box(0.18, 0.02, 0.18, mat(0x111111, 0.8), -0.15, DESK_TOP + 0.01, -0.28));
  scene.add(box(0.03, 0.18, 0.03, mat(0x111111, 0.7), -0.15, DESK_TOP + 0.10, -0.32));

  const screenMat = new THREE.MeshStandardMaterial({
    color: 0x0a1520,
    emissive: 0x1a3060,
    emissiveIntensity: 0.9,
    roughness: 0.05,
  });
  const screenDisplay = new THREE.Mesh(new THREE.BoxGeometry(0.61, 0.36, 0.005), screenMat);
  screenDisplay.position.set(-0.15, DESK_TOP + 0.22, -0.35);
  screenDisplay.rotation.x = 0.15;
  screenDisplay.userData.objectId = 'screen';
  interactiveObjects.push(screenDisplay);
  scene.add(screenDisplay);

  // Grand mousepad noir XXL (motif japonais)
  scene.add(box(0.85, 0.004, 0.40, mat(0x111111, 0.98), -0.1, DESK_TOP + 0.002, 0.04));

  // Clavier noir filaire
  scene.add(box(0.46, 0.018, 0.15, mat(0x1a1a1a, 0.85), -0.18, DESK_TOP + 0.011, 0.04));

  // Souris
  const mouseMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.065, 0.032, 0.115),
    mat(0x1a1a1a, 0.7, 0.15)
  );
  mouseMesh.position.set(0.28, DESK_TOP + 0.018, 0.04);
  scene.add(mouseMesh);

  // Feuille CV A4 (cliquable) — posée à gauche hors mousepad
  const cvSheet = new THREE.Mesh(
    new THREE.BoxGeometry(0.21, 0.002, 0.297),
    new THREE.MeshStandardMaterial({ color: 0xfafafa, roughness: 0.9 })
  );
  cvSheet.position.set(-0.62, DESK_TOP + 0.003, 0.14);
  cvSheet.rotation.y = 0.12;
  cvSheet.castShadow = true;
  cvSheet.userData.objectId = 'cv-sheet';
  interactiveObjects.push(cvSheet);
  scene.add(cvSheet);
}

function buildPlaceholders(scene) {
  const DESK_TOP = 0.80;
  const SHELF_TOP = 0.76; // dessus du meuble à cases

  // Tour PC gaming — boitier noir, sur le meuble à cases à droite
  // Full tower ATX, panneau vitré, style Lian Li
  const pcTower = box(0.22, 0.48, 0.46, mat(0x0d0d0d, 0.4, 0.5), 1.08, SHELF_TOP + 0.24, 0.0);
  scene.add(pcTower);

  // Panneau vitré côté gauche
  const pcGlass = new THREE.Mesh(
    new THREE.BoxGeometry(0.008, 0.44, 0.43),
    new THREE.MeshStandardMaterial({ color: 0x1a1a2a, transparent: true, opacity: 0.55, roughness: 0.05, metalness: 0.2 })
  );
  pcGlass.position.set(0.968, SHELF_TOP + 0.24, 0.0);
  scene.add(pcGlass);

  // Lueur AORUS RGB (intérieur PC)
  const aorus = new THREE.PointLight(0xff4010, 0.4, 0.6);
  aorus.position.set(1.0, SHELF_TOP + 0.18, 0.0);
  scene.add(aorus);

  // Casque Nacon RIG — posé à gauche de l'écran
  const headsetBase = box(0.08, 0.02, 0.10, mat(0x111111, 0.8), -0.56, DESK_TOP + 0.01, -0.12);
  scene.add(headsetBase);
  // Arceau
  const headsetArch = new THREE.Mesh(
    new THREE.TorusGeometry(0.09, 0.012, 8, 20, Math.PI),
    mat(0x111111, 0.7, 0.2)
  );
  headsetArch.position.set(-0.56, DESK_TOP + 0.10, -0.12);
  headsetArch.rotation.z = Math.PI / 2;
  scene.add(headsetArch);
  // Oreillettes
  [-0.09, 0.09].forEach(dy => {
    scene.add(box(0.04, 0.08, 0.07, mat(0x111111, 0.9), -0.56 + dy * 0, DESK_TOP + 0.10 + dy, -0.12));
  });

  // Alexa Echo Dot — cylindre aplati à droite de l'écran sur le bureau
  const alexaCyl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.048, 0.048, 0.042, 24),
    mat(0x111111, 0.9)
  );
  alexaCyl.position.set(0.30, DESK_TOP + 0.021, -0.30);
  scene.add(alexaCyl);
  // Anneau LED bleu dessus
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.038, 0.005, 8, 32),
    new THREE.MeshStandardMaterial({ color: 0x00aaff, emissive: 0x0066cc, emissiveIntensity: 0.6 })
  );
  ring.position.set(0.30, DESK_TOP + 0.043, -0.30);
  ring.rotation.x = Math.PI / 2;
  scene.add(ring);

  // Bras robotique (cliquable) — noir articulé, style épuré
  const armBase = box(0.09, 0.04, 0.09, mat(0x111114, 0.5, 0.5), -0.60, DESK_TOP + 0.02, -0.14);
  const arm1 = box(0.04, 0.16, 0.04, mat(0x111114, 0.45, 0.55), -0.60, DESK_TOP + 0.12, -0.14);
  const arm2 = box(0.035, 0.13, 0.035, mat(0x1a1a1e, 0.4, 0.5), -0.58, DESK_TOP + 0.27, -0.12);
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

  // DJI Mini 4 Pro (gris clair, sur le bureau à gauche)
  const mini4pro = buildDronePlaceholder(mat(0xc0c0b8, 0.6), -0.52, DESK_TOP + 0.015, 0.28);
  mini4pro.traverse(c => {
    if (c.isMesh) {
      c.userData.objectId = 'drone-mini4pro';
      interactiveObjects.push(c);
    }
  });
  droneObjects.push(mini4pro);
  scene.add(mini4pro);

  // DJI Avata 360 (gris foncé, sur le meuble à cases)
  const avata = buildDronePlaceholder(mat(0x2a2a2a, 0.5), 1.08, SHELF_TOP + 0.015, 0.28);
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

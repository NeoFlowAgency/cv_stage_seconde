# CV 3D Interactif — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Construire un CV 3D interactif single-page représentant le bureau de Noakim en Three.js, avec objets cliquables, faux navigateur, et toggle jour/nuit.

**Architecture:** Scène Three.js vanilla (pas de React) avec 7 modules JS séparés communiquant via CustomEvents. Les objets 3D sont des géométries procédurales en V1, remplacées par des GLTFs Meshy.ai en V2. Toutes les animations passent par GSAP.

**Tech Stack:** Vite 5, Three.js r170+, GSAP 3, HTML/CSS vanilla, déploiement Vercel

> **Note sur les tests :** Ce projet est 100% visuel/interactif — pas de tests unitaires automatisés. Chaque tâche se termine par une vérification dans le navigateur et un commit. Les étapes "Vérifier" remplacent les étapes "Run tests".

---

## Structure des fichiers

```
cv-interactif/
├── index.html                  ← structure HTML : canvas + overlays + panneaux
├── style.css                   ← UI globale : panneaux, faux navigateur, toggle, loader
├── src/
│   ├── main.js                 ← point d'entrée : init tous les modules, resize, loop
│   ├── scene.js                ← Three.js scene, renderer, lumières, état jour/nuit
│   ├── objects.js              ← tous les objets 3D (procéduraux + GLTF), liste interactiveObjects
│   ├── camera.js               ← OrbitControls, computeFocusPosition(), animateToObject(), resetCamera()
│   ├── interactions.js         ← Raycaster, hover, clic, dispatch CustomEvent 'object:selected'
│   ├── ui.js                   ← panneaux latéraux, toggle jour/nuit, intro overlay, mobile check
│   └── browser.js              ← faux navigateur : overlay, onglets, iframe, fallback, thème
├── models/                     ← .glb Meshy.ai (ajoutés en V2)
├── pages/                      ← pages locales pour projets sans URL externe
│   ├── jarvis.html
│   ├── neo-robot.html
│   └── n8n.html
├── assets/
│   └── cv-noakim.pdf
└── package.json
```

---

## Task 1 : Setup projet Vite + Three.js + GSAP

**Files:**
- Create: `package.json`
- Create: `index.html`
- Create: `style.css`
- Create: `src/main.js`

- [ ] **Step 1 : Initialiser le projet Vite**

```bash
cd "c:/Users/Noakim Grelier/Desktop/PROJETS/cv interactif stage de seconde"
npm create vite@latest . -- --template vanilla
```
Répondre : framework = Vanilla, variant = JavaScript. Écraser si demandé.

- [ ] **Step 2 : Installer les dépendances**

```bash
npm install three gsap
npm install
```

- [ ] **Step 3 : Nettoyer le template Vite**

Supprimer `counter.js`, `javascript.svg`. Vider `main.js` et `style.css`.

- [ ] **Step 4 : Écrire `index.html`**

```html
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Noakim Grelier — Portfolio 3D</title>
  <link rel="stylesheet" href="style.css" />
</head>
<body>
  <!-- Canvas Three.js -->
  <canvas id="cv-canvas"></canvas>

  <!-- Loader -->
  <div id="loader">
    <div id="loader-bar"><div id="loader-progress"></div></div>
    <p id="loader-text">Chargement...</p>
  </div>

  <!-- Intro overlay -->
  <div id="intro-overlay">
    <p>Explore mon bureau — clique sur les objets</p>
  </div>

  <!-- Mobile warning -->
  <div id="mobile-warning">
    <p>🖥️ Ce site est conçu pour desktop.<br>Ouvre-le sur un ordinateur.</p>
  </div>

  <!-- Toggle jour/nuit -->
  <button id="theme-toggle" aria-label="Toggle jour/nuit">☀️</button>

  <!-- Panneau latéral -->
  <aside id="side-panel" class="hidden">
    <button id="panel-close">✕</button>
    <div id="panel-content"></div>
  </aside>

  <!-- Faux navigateur -->
  <div id="browser-overlay" class="hidden">
    <div id="fake-browser">
      <div id="browser-titlebar">
        <div class="traffic-lights">
          <span class="tl red" id="browser-close"></span>
          <span class="tl orange"></span>
          <span class="tl green"></span>
        </div>
        <span id="browser-title">Noakim's Portfolio Browser</span>
      </div>
      <div id="browser-tabs"></div>
      <div id="browser-addressbar">
        <button id="browser-back">←</button>
        <button id="browser-forward">→</button>
        <button id="browser-reload">↺</button>
        <input id="browser-url" type="text" readonly />
      </div>
      <div id="browser-content">
        <iframe id="browser-iframe" sandbox="allow-scripts allow-same-origin allow-forms allow-popups"></iframe>
        <div id="browser-blocked" class="hidden">
          <p>Ce site ne peut pas être affiché dans un cadre.</p>
          <button id="browser-open-external">Ouvrir dans un nouvel onglet →</button>
        </div>
      </div>
    </div>
  </div>

  <script type="module" src="/src/main.js"></script>
</body>
</html>
```

- [ ] **Step 5 : Écrire `style.css` (base)**

```css
*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

body { overflow: hidden; background: #0a0a14; font-family: system-ui, sans-serif; }

#cv-canvas { display: block; width: 100vw; height: 100vh; }

/* Loader */
#loader {
  position: fixed; inset: 0; background: #0a0a14;
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  z-index: 100; color: white; gap: 16px;
}
#loader-bar { width: 300px; height: 4px; background: #ffffff20; border-radius: 2px; }
#loader-progress { height: 100%; background: #7c3aed; border-radius: 2px; width: 0%; transition: width 0.3s; }
#loader.hidden { display: none; }

/* Intro */
#intro-overlay {
  position: fixed; bottom: 40px; left: 50%; transform: translateX(-50%);
  background: rgba(0,0,0,0.6); color: white; padding: 12px 24px;
  border-radius: 24px; font-size: 14px; pointer-events: none;
  backdrop-filter: blur(8px); z-index: 50;
}

/* Mobile */
#mobile-warning {
  display: none; position: fixed; inset: 0;
  background: #0a0a14; color: white;
  align-items: center; justify-content: center;
  text-align: center; font-size: 18px; line-height: 1.6; z-index: 200;
}
@media (max-width: 768px) { #mobile-warning { display: flex; } }

/* Toggle */
#theme-toggle {
  position: fixed; top: 20px; right: 20px; z-index: 50;
  background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.2);
  border-radius: 50%; width: 44px; height: 44px; font-size: 20px;
  cursor: pointer; backdrop-filter: blur(8px); transition: background 0.3s;
}
#theme-toggle:hover { background: rgba(255,255,255,0.2); }

/* Panneau latéral */
#side-panel {
  position: fixed; right: 0; top: 0; height: 100vh; width: 380px;
  background: rgba(15, 15, 25, 0.95); backdrop-filter: blur(20px);
  border-left: 1px solid rgba(255,255,255,0.1); color: white;
  padding: 40px 28px 28px; overflow-y: auto; z-index: 60;
  transform: translateX(100%); transition: transform 0.4s ease;
}
#side-panel.open { transform: translateX(0); }
#side-panel.hidden { display: none; }
#panel-close {
  position: absolute; top: 16px; right: 16px;
  background: none; border: none; color: white; font-size: 20px; cursor: pointer;
}

/* Faux navigateur */
#browser-overlay {
  position: fixed; inset: 0; background: rgba(0,0,0,0.7);
  display: flex; align-items: center; justify-content: center;
  z-index: 80; backdrop-filter: blur(4px);
}
#browser-overlay.hidden { display: none; }
#fake-browser {
  width: 85vw; height: 80vh; background: #1e1e2e;
  border-radius: 12px; overflow: hidden;
  display: flex; flex-direction: column;
  box-shadow: 0 40px 80px rgba(0,0,0,0.6);
}

/* Mode clair du navigateur */
#fake-browser.light { background: #f5f5f5; }

#browser-titlebar {
  display: flex; align-items: center; gap: 12px;
  background: #2a2a3e; padding: 10px 16px; flex-shrink: 0;
}
#fake-browser.light #browser-titlebar { background: #e0e0e0; }
.traffic-lights { display: flex; gap: 6px; }
.tl { width: 12px; height: 12px; border-radius: 50%; cursor: pointer; }
.tl.red { background: #ff5f57; }
.tl.orange { background: #febc2e; }
.tl.green { background: #28c840; }
#browser-title { color: #ffffff80; font-size: 12px; margin: 0 auto; }
#fake-browser.light #browser-title { color: #00000060; }

#browser-tabs {
  display: flex; background: #252535; padding: 0 8px; flex-shrink: 0;
  border-bottom: 1px solid #ffffff10;
}
#fake-browser.light #browser-tabs { background: #dcdcdc; border-bottom-color: #00000015; }
.browser-tab {
  padding: 8px 16px; font-size: 12px; cursor: pointer;
  color: #ffffff50; border-bottom: 2px solid transparent; white-space: nowrap;
}
.browser-tab.active { color: white; border-bottom-color: #7c3aed; }
#fake-browser.light .browser-tab { color: #00000060; }
#fake-browser.light .browser-tab.active { color: #333; }

#browser-addressbar {
  display: flex; align-items: center; gap: 8px;
  padding: 8px 12px; background: #1a1a2e; flex-shrink: 0;
}
#fake-browser.light #browser-addressbar { background: #ececec; }
#browser-addressbar button {
  background: none; border: none; color: #ffffff50; font-size: 14px; cursor: pointer;
}
#fake-browser.light #browser-addressbar button { color: #00000050; }
#browser-url {
  flex: 1; background: #2a2a3e; border: none; border-radius: 6px;
  padding: 4px 10px; color: white; font-size: 12px;
}
#fake-browser.light #browser-url { background: white; color: #333; }

#browser-content { flex: 1; position: relative; overflow: hidden; }
#browser-iframe { width: 100%; height: 100%; border: none; }
#browser-blocked {
  position: absolute; inset: 0; display: flex; flex-direction: column;
  align-items: center; justify-content: center; gap: 16px;
  background: #1e1e2e; color: white;
}
#fake-browser.light #browser-blocked { background: #f5f5f5; color: #333; }
#browser-open-external {
  padding: 10px 20px; background: #7c3aed; color: white;
  border: none; border-radius: 8px; cursor: pointer; font-size: 14px;
}
#browser-blocked.hidden { display: none; }

/* Mode jour global */
body.day #side-panel { background: rgba(245,245,250,0.95); color: #111; border-left-color: rgba(0,0,0,0.1); }
body.day #theme-toggle { background: rgba(0,0,0,0.1); border-color: rgba(0,0,0,0.2); }
```

- [ ] **Step 6 : Écrire `src/main.js` (squelette)**

```js
import './style.css'; // importé par Vite depuis la racine
import { initScene, getScene, getRenderer, getCamera } from './scene.js';
import { initObjects } from './objects.js';
import { initCamera } from './camera.js';
import { initInteractions } from './interactions.js';
import { initUI } from './ui.js';
import { initBrowser } from './browser.js';

async function main() {
  initScene();
  initCamera();
  initUI();
  initBrowser();
  await initObjects();
  initInteractions();

  // Boucle de rendu
  const renderer = getRenderer();
  const scene = getScene();
  const camera = getCamera();

  function animate() {
    requestAnimationFrame(animate);
    renderer.render(scene, camera);
  }
  animate();

  // Resize
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
}

main();
```

- [ ] **Step 7 : Vérifier dans le navigateur**

```bash
npm run dev
```

Ouvrir `http://localhost:5173`. Attendu : page noire (canvas vide), pas d'erreur console, loader visible.

- [ ] **Step 8 : Commit**

```bash
git init
git add .
git commit -m "feat: setup Vite + Three.js + GSAP, HTML structure, base CSS"
```

---

## Task 2 : Scène Three.js — renderer, caméra, OrbitControls

**Files:**
- Create: `src/scene.js`

- [ ] **Step 1 : Écrire `src/scene.js`**

```js
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

let scene, renderer, camera, controls;

// État lumières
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

  // Renderer
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  // Scene
  scene = new THREE.Scene();
  scene.background = DAY.bg.clone();

  // Camera
  camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(2, 1.8, 3.5);

  // OrbitControls
  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.05;
  controls.enablePan = false;
  controls.minDistance = 1.5;
  controls.maxDistance = 6;
  controls.maxPolarAngle = Math.PI / 2 - 0.05; // pas sous le bureau
  controls.target.set(0, 0.7, 0);
  controls.update();

  // Lumières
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
  // Les transitions GSAP sont gérées dans ui.js
}
```

- [ ] **Step 2 : Mettre à jour `src/main.js` — appeler `controls.update()` dans la boucle**

Dans `animate()` ajouter avant `renderer.render` :

```js
import { getControls } from './scene.js';
// ...
const controls = getControls();
function animate() {
  requestAnimationFrame(animate);
  controls.update(); // nécessaire pour le damping
  renderer.render(scene, camera);
}
```

- [ ] **Step 3 : Vérifier**

`npm run dev` → canvas gris-bleu, pas d'erreur console. OrbitControls fonctionnel (rotation souris).

- [ ] **Step 4 : Commit**

```bash
git add src/scene.js src/main.js
git commit -m "feat: Three.js scene, renderer, camera, OrbitControls, lighting system"
```

---

## Task 3 : Objets 3D procéduraux — pièce et bureau

**Files:**
- Create: `src/objects.js`

- [ ] **Step 1 : Écrire `src/objects.js` — sol, murs, bureau, meuble**

```js
import * as THREE from 'three';
import { getScene } from './scene.js';

export const interactiveObjects = []; // objets cliquables pour le raycaster
export const droneObjects = [];       // les deux drones pour animation groupée

export async function initObjects() {
  const scene = getScene();
  buildRoom(scene);
  buildDesk(scene);
  buildDeskItems(scene);
  buildPlaceholders(scene);
  hideLoarder();
}

function hideLoarder() {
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
  // Sol
  const floor = box(10, 0.05, 10, mat(0xd0c8b8), 0, -0.025, 0, false);
  floor.receiveShadow = true;
  scene.add(floor);

  // Mur arrière
  const wallBack = box(10, 4, 0.1, mat(0xf0ece0), 0, 2, -2.5, false);
  wallBack.receiveShadow = true;
  scene.add(wallBack);

  // Mur gauche
  const wallLeft = box(0.1, 4, 8, mat(0xeae6d8), -5, 2, 0, false);
  wallLeft.receiveShadow = true;
  scene.add(wallLeft);
}

function buildDesk(scene) {
  // Bureau principal (120×60cm → 1.2×0.6 en unités Three.js, hauteur 0.75)
  const deskMat = mat(0xffffff, 0.4);
  const legMat = mat(0xb0b8c0, 0.6, 0.3);

  // Plateau bureau
  const deskTop = box(1.2, 0.04, 0.6, deskMat, -0.3, 0.75, 0);
  scene.add(deskTop);

  // Pieds bureau (4)
  [[-0.85, 0], [0.25, 0], [-0.85, -0.55], [0.25, -0.55]].forEach(([x, z]) => {
    scene.add(box(0.05, 0.75, 0.05, legMat, x, 0.375, z));
  });

  // Meuble à cases (à droite du bureau)
  // Le bureau va de x=-0.9 à x=0.3 (largeur 1.2, centré à -0.3)
  // Meuble positionné à droite : commence à x=0.3, largeur 0.6
  // Dépasse de 40cm en profondeur vers l'avant (z vers le joueur)
  const shelfMat = mat(0xf5f0e8, 0.5);
  const shelfBody = box(0.6, 0.75, 1.0, shelfMat, 0.6, 0.375, 0.2);
  scene.add(shelfBody);

  // Tablettes intérieures du meuble (visuelles)
  [0.2, 0.45].forEach(y => {
    scene.add(box(0.58, 0.02, 0.98, mat(0xe8e4d8, 0.5), 0.6, y, 0.2));
  });
}

function buildDeskItems(scene) {
  // Écran 27" posé incliné contre le mur (sans pied)
  // 27" ≈ 0.6m de large, 0.36m de haut
  const screenFrame = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.38, 0.025),
    mat(0x1a1a1a, 0.7, 0.3)
  );
  screenFrame.position.set(-0.2, 1.0, -0.52);
  screenFrame.rotation.x = 0.12; // légèrement incliné
  screenFrame.castShadow = true;

  // Écran (surface émissive — déjà allumé)
  const screenDisplay = new THREE.Mesh(
    new THREE.BoxGeometry(0.58, 0.34, 0.005),
    new THREE.MeshStandardMaterial({
      color: 0x1a2a4a,
      emissive: 0x1a3060,
      emissiveIntensity: 0.8,
      roughness: 0.1,
    })
  );
  screenDisplay.position.set(-0.2, 1.0, -0.51);
  screenDisplay.rotation.x = 0.12;

  // Rendre l'écran cliquable
  screenDisplay.userData.objectId = 'screen';
  interactiveObjects.push(screenDisplay);

  scene.add(screenFrame);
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
  // Placeholders colorés pour les GLTF — remplacés en V2

  // PC Tower (sur le meuble, à droite)
  const pcTower = box(0.2, 0.45, 0.42, mat(0x111118, 0.5, 0.4), 0.62, 1.0, 0.05);
  // Vitre légèrement colorée
  const pcGlass = new THREE.Mesh(
    new THREE.BoxGeometry(0.01, 0.4, 0.38),
    new THREE.MeshStandardMaterial({ color: 0x2a2a40, transparent: true, opacity: 0.6, roughness: 0.1 })
  );
  pcGlass.position.set(0.515, 1.0, 0.05);
  // Lueur AORUS
  const aorus = new THREE.PointLight(0xff6020, 0.3, 0.5);
  aorus.position.set(0.52, 0.82, 0.05);
  scene.add(pcTower, pcGlass, aorus);

  // Alexa Echo Dot (entre écran et PC, sur le bureau)
  const alexa = box(0.09, 0.09, 0.09, mat(0x1a1a1a, 0.8), 0.26, 0.795, -0.22);
  // Anneau LED Alexa
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.045, 0.006, 8, 32),
    new THREE.MeshStandardMaterial({ color: 0x00aaff, emissive: 0x0066cc, emissiveIntensity: 0.5 })
  );
  ring.position.set(0.26, 0.84, -0.22);
  ring.rotation.x = Math.PI / 2;
  scene.add(alexa, ring);

  // Bras robotique (sur le bureau, cliquable)
  const armBase = box(0.08, 0.04, 0.08, mat(0x222228, 0.6, 0.4), -0.55, 0.77, -0.1);
  const arm1 = box(0.04, 0.15, 0.04, mat(0x2a2a30, 0.5, 0.5), -0.55, 0.89, -0.1);
  const arm2 = box(0.03, 0.12, 0.03, mat(0x333340, 0.5, 0.5), -0.52, 1.01, -0.08);
  arm2.rotation.z = 0.3;
  const armGroup = new THREE.Group();
  armGroup.add(armBase, arm1, arm2);
  armGroup.userData.objectId = 'robot-arm';
  armGroup.userData.isGroup = true;
  // Ajouter tous les meshes du groupe au raycaster
  [armBase, arm1, arm2].forEach(m => {
    m.userData.objectId = 'robot-arm';
    interactiveObjects.push(m);
  });
  scene.add(armGroup);

  // Drone DJI Mini 4 Pro (sur le meuble)
  const mini4pro = buildDronePlaceholder(mat(0xddddcc, 0.7), 0.42, 0.78, 0.5);
  mini4pro.userData.objectId = 'drone-mini4pro';
  mini4pro.traverse(c => { if (c.isMesh) { c.userData.objectId = 'drone-mini4pro'; interactiveObjects.push(c); } });
  droneObjects.push(mini4pro);
  scene.add(mini4pro);

  // Drone DJI Avata 360 (sur le bureau)
  const avata = buildDronePlaceholder(mat(0x111111, 0.6), -0.78, 0.77, -0.35);
  avata.userData.objectId = 'drone-avata';
  avata.traverse(c => { if (c.isMesh) { c.userData.objectId = 'drone-avata'; interactiveObjects.push(c); } });
  droneObjects.push(avata);
  scene.add(avata);
}

function buildDronePlaceholder(bodyMat, x, y, z) {
  const group = new THREE.Group();
  group.position.set(x, y, z);

  // Corps
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.03, 0.1), bodyMat);
  group.add(body);

  // 4 bras + hélices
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
```

- [ ] **Step 2 : Vérifier dans le navigateur**

`npm run dev` → scène 3D visible avec bureau blanc, meuble gris, écran bleuté allumé, feuille blanche, bras robot, deux drones, clavier/souris. Pas d'erreur console.

- [ ] **Step 3 : Commit**

```bash
git add src/objects.js
git commit -m "feat: 3D objects - room, desk, screen, robot arm, drones, keyboard, mouse, CV sheet"
```

---

## Task 4 : Caméra — focus et animations GSAP

**Files:**
- Create: `src/camera.js`

- [ ] **Step 1 : Écrire `src/camera.js`**

```js
import * as THREE from 'three';
import gsap from 'gsap';
import { getCamera, getControls } from './scene.js';

// Position et target initiaux
const INIT_POS = new THREE.Vector3(2, 1.8, 3.5);
const INIT_TARGET = new THREE.Vector3(0, 0.7, 0);

export function initCamera() {
  // Rien à initialiser ici — appelé pour la symétrie
}

export function computeFocusPosition(object) {
  const box = new THREE.Box3().setFromObject(object);
  const center = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3());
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

  const box = new THREE.Box3().setFromObject(screenObject);
  const center = box.getCenter(new THREE.Vector3());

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
```

- [ ] **Step 2 : Commit**

```bash
git add src/camera.js
git commit -m "feat: camera animations with GSAP - focus, zoom to screen, reset"
```

---

## Task 5 : Interactions — hover, clic, events

**Files:**
- Create: `src/interactions.js`

- [ ] **Step 1 : Écrire `src/interactions.js`**

```js
import * as THREE from 'three';
import gsap from 'gsap';
import { getCamera, getRenderer } from './scene.js';
import { interactiveObjects } from './objects.js';
import { animateToObject, animateToScreen, resetCamera } from './camera.js';

const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();
let hoveredObject = null;
let selectedObjectId = null;

// Map objectId → highlight color
const HIGHLIGHT_EMISSIVE = {
  'screen': 0x3060b0,
  'robot-arm': 0x204060,
  'drone-mini4pro': 0x405020,
  'drone-avata': 0x405020,
  'cv-sheet': 0x606060,
};

export function initInteractions() {
  const renderer = getRenderer();
  renderer.domElement.addEventListener('mousemove', onMouseMove);
  renderer.domElement.addEventListener('click', onClick);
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
    if (hoveredObject) { clearHighlight(hoveredObject); hoveredObject = null; }
  }
}

function setHighlight(obj) {
  const color = HIGHLIGHT_EMISSIVE[obj.userData.objectId] ?? 0x333333;
  gsap.to(obj.material.emissive, { r: ((color >> 16) & 0xff) / 255, g: ((color >> 8) & 0xff) / 255, b: (color & 0xff) / 255, duration: 0.2 });
}

function clearHighlight(obj) {
  // Préserver l'émissive de base de l'écran
  const base = obj.userData.objectId === 'screen' ? { r: 0.1, g: 0.19, b: 0.38 } : { r: 0, g: 0, b: 0 };
  gsap.to(obj.material.emissive, { ...base, duration: 0.2 });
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
    // Zoom spécial vers l'écran → ouvre le navigateur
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

export function clearSelection() {
  selectedObjectId = null;
  resetCamera();
}
```

- [ ] **Step 2 : Vérifier dans le navigateur**

Survoler les objets → curseur change. Pas d'erreur console.

- [ ] **Step 3 : Commit**

```bash
git add src/interactions.js
git commit -m "feat: raycaster interactions - hover highlight, click dispatch"
```

---

## Task 6 : UI — panneaux latéraux et toggle jour/nuit

**Files:**
- Modify: `src/ui.js`

- [ ] **Step 1 : Écrire `src/ui.js`**

```js
import gsap from 'gsap';
import { lights, DAY, NIGHT, isDayMode, setDayMode, getScene } from './scene.js';
import { clearSelection } from './interactions.js';

const panel = document.getElementById('side-panel');
const panelContent = document.getElementById('panel-content');
const panelClose = document.getElementById('panel-close');
const themeToggle = document.getElementById('theme-toggle');
const introOverlay = document.getElementById('intro-overlay');
const loader = document.getElementById('loader');

// Contenu des panneaux
const PANEL_CONTENT = {
  'panel-robotarm': `
    <h2>🦾 Bras Robotique</h2>
    <p class="tag">Projet hardware · En cours</p>
    <p>Conception et construction d'un bras robotique articulé depuis zéro. Contrôlé par servomoteurs via ESP32. Le projet fait suite au démantèlement de NEO (OpenClaw).</p>
    <h3>Stack</h3>
    <ul><li>ESP32</li><li>Servomoteurs SG90</li><li>Arduino IDE</li><li>Modélisation Blender</li></ul>
  `,
  'panel-drones': `
    <h2>🚁 Projet Drones</h2>
    <p class="tag">Photographie aérienne & FPV</p>
    <p><strong>DJI Mini 4 Pro</strong> — drone stabilisé pour la photographie et vidéo aérienne. Compact, léger, 4K.</p>
    <p><strong>DJI Avata 360</strong> — drone FPV immersif avec caméra 360°. Utilisé pour des vidéos dynamiques.</p>
    <h3>Usages</h3>
    <ul><li>Prises de vue aériennes</li><li>Vidéo FPV</li><li>Exploration créative</li></ul>
  `,
  'panel-cv': `
    <h2>Noakim Grelier</h2>
    <p class="tag">Lycéen de Seconde — Développeur Full Stack & Maker</p>
    <hr/>
    <h3>Compétences</h3>
    <ul>
      <li>Next.js, React, TypeScript</li>
      <li>Python, Flask</li>
      <li>Three.js, GSAP</li>
      <li>Supabase, PostgreSQL</li>
      <li>ESP32, Arduino</li>
      <li>N8N, Automatisation</li>
      <li>Blender, Modélisation 3D</li>
      <li>Ollama, IA locale</li>
    </ul>
    <h3>Projets principaux</h3>
    <ul>
      <li>Neoflow BOS — SaaS gestion magasins</li>
      <li>My Own Jarvis — Assistant IA local</li>
      <li>NEO Robot — Robot physique IA</li>
      <li>Bras Robotique — Hardware</li>
    </ul>
    <h3>Contact</h3>
    <p>📧 [à compléter]</p>
    <p>🌐 neoflow-agency.cloud</p>
    <a href="/assets/cv-noakim.pdf" download class="btn-dl">⬇ Télécharger le CV PDF</a>
  `,
};

export function initUI() {
  // Intro overlay — disparaît après 3s
  setTimeout(() => {
    gsap.to(introOverlay, { opacity: 0, duration: 0.5, onComplete: () => introOverlay.remove() });
  }, 3000);

  // Écouter les sélections d'objets
  window.addEventListener('object:selected', (e) => {
    const { panelType } = e.detail;
    if (panelType === 'browser') return; // géré par browser.js
    openPanel(panelType);
  });

  // Fermer le panneau
  panelClose.addEventListener('click', closePanel);

  // Toggle jour/nuit
  themeToggle.addEventListener('click', toggleTheme);

  // Ajouter styles supplémentaires au panneau
  addPanelStyles();
}

function openPanel(panelType) {
  const content = PANEL_CONTENT[panelType] ?? '<p>Contenu à venir.</p>';
  panelContent.innerHTML = content;
  panel.classList.remove('hidden');
  requestAnimationFrame(() => panel.classList.add('open'));
}

export function closePanel() {
  panel.classList.remove('open');
  setTimeout(() => panel.classList.add('hidden'), 400);
  clearSelection();
}

function toggleTheme() {
  const toDay = !isDayMode;
  setDayMode(toDay);

  const target = toDay ? DAY : NIGHT;
  const scene = getScene();

  gsap.to(lights.directional, { intensity: target.dirIntensity, duration: 0.8 });
  gsap.to(lights.ambient, { intensity: target.ambIntensity, duration: 0.8 });
  gsap.to(lights.ambient.color, {
    r: ((target.ambColor >> 16) & 0xff) / 255,
    g: ((target.ambColor >> 8) & 0xff) / 255,
    b: (target.ambColor & 0xff) / 255,
    duration: 0.8,
  });
  gsap.to(lights.pointLed, { intensity: target.ledIntensity, duration: 0.8 });
  gsap.to(scene.background, {
    r: target.bg.r, g: target.bg.g, b: target.bg.b, duration: 0.8,
  });

  themeToggle.textContent = toDay ? '☀️' : '🌙';
  document.body.classList.toggle('day', toDay);

  // Sync navigateur
  const fakeBrowser = document.getElementById('fake-browser');
  if (fakeBrowser) fakeBrowser.classList.toggle('light', toDay);
}

function addPanelStyles() {
  const s = document.createElement('style');
  s.textContent = `
    #panel-content h2 { font-size: 22px; margin-bottom: 4px; }
    #panel-content h3 { font-size: 14px; margin: 16px 0 6px; opacity: 0.7; text-transform: uppercase; letter-spacing: 1px; }
    #panel-content p { font-size: 14px; line-height: 1.6; margin-bottom: 10px; opacity: 0.85; }
    #panel-content ul { padding-left: 18px; font-size: 14px; line-height: 1.8; opacity: 0.85; }
    #panel-content .tag { font-size: 12px; opacity: 0.5; margin-bottom: 16px; }
    #panel-content hr { border: none; border-top: 1px solid rgba(255,255,255,0.1); margin: 16px 0; }
    #panel-content .btn-dl { display: inline-block; margin-top: 16px; padding: 10px 20px; background: #7c3aed; color: white; border-radius: 8px; text-decoration: none; font-size: 14px; }
    body.day #panel-content .tag { opacity: 0.4; }
    body.day #panel-content hr { border-top-color: rgba(0,0,0,0.1); }
  `;
  document.head.appendChild(s);
}

function getScene() {
  // Proxy pour éviter l'import circulaire — on importe scene directement
  return window.__threeScene;
}
```

**Note :** pour éviter l'import circulaire `ui.js → scene.js → ui.js`, exposer la scene sur `window` dans `main.js` :

```js
// Dans main.js, après initScene() :
import { getScene } from './scene.js';
window.__threeScene = getScene();
```

Et corriger `ui.js` pour importer `getScene` directement depuis `scene.js` (pas de proxy nécessaire si les imports sont unidirectionnels) :

```js
// En haut de ui.js, remplacer la fausse getScene() par :
import { lights, DAY, NIGHT, isDayMode, setDayMode } from './scene.js';
import * as THREE from 'three';
// Et dans toggleTheme() :
import { getScene } from './scene.js'; // import statique en haut du fichier
```

- [ ] **Step 2 : Vérifier**

Cliquer feuille CV → panneau glisse. Cliquer bras → panneau bras. Toggle ☀️ → nuit. Pas d'erreur.

- [ ] **Step 3 : Commit**

```bash
git add src/ui.js
git commit -m "feat: UI - side panels, day/night toggle with GSAP, intro overlay"
```

---

## Task 7 : Faux navigateur

**Files:**
- Create: `src/browser.js`

- [ ] **Step 1 : Écrire `src/browser.js`**

```js
import gsap from 'gsap';
import { resetCamera } from './camera.js';
import { isDayMode } from './scene.js';

const overlay = document.getElementById('browser-overlay');
const fakeBrowser = document.getElementById('fake-browser');
const tabsContainer = document.getElementById('browser-tabs');
const urlBar = document.getElementById('browser-url');
const iframe = document.getElementById('browser-iframe');
const blockedOverlay = document.getElementById('browser-blocked');
const openExternalBtn = document.getElementById('browser-open-external');
const browserClose = document.getElementById('browser-close');

const PROJECTS = [
  { id: 'bos', label: 'Neoflow BOS', url: 'https://bos.neoflow-agency.cloud' },
  { id: 'jarvis', label: 'My Own Jarvis', url: '/pages/jarvis.html' },
  { id: 'neo', label: 'NEO Robot', url: '/pages/neo-robot.html' },
  { id: 'n8n', label: 'N8N Automations', url: '/pages/n8n.html' },
];

let activeTab = 0;

export function initBrowser() {
  // Écouter l'ouverture depuis interactions
  window.addEventListener('object:selected', (e) => {
    if (e.detail.panelType === 'browser') openBrowser();
  });

  // Fermeture
  browserClose.addEventListener('click', closeBrowser);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) closeBrowser(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !overlay.classList.contains('hidden')) closeBrowser(); });
  openExternalBtn.addEventListener('click', () => window.open(PROJECTS[activeTab].url, '_blank'));

  // Construire les onglets
  buildTabs();

  // Thème initial
  syncTheme();
  window.addEventListener('themeChanged', syncTheme);
}

function buildTabs() {
  tabsContainer.innerHTML = '';
  PROJECTS.forEach((p, i) => {
    const tab = document.createElement('div');
    tab.className = 'browser-tab' + (i === activeTab ? ' active' : '');
    tab.textContent = p.label;
    tab.addEventListener('click', () => switchTab(i));
    tabsContainer.appendChild(tab);
  });
}

function switchTab(index) {
  activeTab = index;
  buildTabs();
  loadProject(PROJECTS[index]);
}

function loadProject(project) {
  urlBar.value = project.url;
  blockedOverlay.classList.add('hidden');
  iframe.src = project.url;

  // Détecter si l'iframe est bloquée (CORS / X-Frame-Options)
  iframe.onload = () => {
    try {
      // Tenter d'accéder au document — lève une exception si cross-origin bloqué
      const _ = iframe.contentDocument;
      // Si on arrive ici, l'iframe est chargée normalement (page locale ou CORS ok)
      blockedOverlay.classList.add('hidden');
    } catch (err) {
      // Cross-origin bloqué
      blockedOverlay.classList.remove('hidden');
      openExternalBtn.onclick = () => window.open(project.url, '_blank');
    }
  };
}

function openBrowser() {
  overlay.classList.remove('hidden');
  fakeBrowser.style.opacity = '0';
  fakeBrowser.style.transform = 'scale(0.95)';
  syncTheme();
  loadProject(PROJECTS[activeTab]);
  gsap.to(fakeBrowser, { opacity: 1, scale: 1, duration: 0.35, ease: 'power2.out' });
}

function closeBrowser() {
  gsap.to(fakeBrowser, {
    opacity: 0, scale: 0.95, duration: 0.25, ease: 'power2.in',
    onComplete: () => {
      overlay.classList.add('hidden');
      iframe.src = '';
      resetCamera();
    },
  });
}

function syncTheme() {
  fakeBrowser.classList.toggle('light', isDayMode);
}
```

- [ ] **Step 2 : Créer les pages locales des projets**

`pages/jarvis.html` :
```html
<!DOCTYPE html>
<html lang="fr">
<head><meta charset="UTF-8"><title>My Own Jarvis</title>
<style>body{font-family:system-ui;padding:40px;max-width:700px;margin:auto;line-height:1.6}h1{margin-bottom:8px}p{opacity:.8}</style>
</head>
<body>
<h1>🤖 My Own Jarvis</h1>
<p><strong>Statut :</strong> En cours · Démarré il y a 1 semaine</p>
<p>Assistant IA 100% local capable de gérer des sous-agents autonomes. Les agents peuvent effectuer des actions sur le PC, se coder eux-mêmes, et gérer des tâches complexes en parallèle.</p>
<h2>Architecture</h2>
<ul><li>LLM local via Ollama</li><li>Sous-agents spécialisés</li><li>Actions PC (fichiers, apps)</li><li>Auto-codage</li></ul>
</body></html>
```

`pages/neo-robot.html` et `pages/n8n.html` — même structure, contenu adapté.

- [ ] **Step 3 : Vérifier**

Cliquer l'écran → zoom caméra → navigateur s'ouvre avec onglets. Changer d'onglet → URL change. Esc ou ✕ → fermeture + retour caméra.

- [ ] **Step 4 : Commit**

```bash
git add src/browser.js pages/
git commit -m "feat: fake browser with tabs, iframe loading, CORS fallback, day/night theme"
```

---

## Task 8 : Animations — bras et drones

**Files:**
- Modify: `src/objects.js`
- Modify: `src/main.js`

- [ ] **Step 1 : Ajouter animation bras robotique dans `interactions.js`**

Après le dispatch de l'event pour `robot-arm`, animer les parties :

```js
// Dans onClick(), après le dispatchEvent pour robot-arm :
if (objectId === 'robot-arm') {
  animateRobotArm();
}

function animateRobotArm() {
  // Récupérer les meshes par userData depuis la scène
  import { getScene } from './scene.js';
  const scene = getScene(); // ⚠ utiliser le bon import
  scene.traverse(obj => {
    if (obj.userData.armPart === 'arm1') gsap.to(obj.rotation, { z: -0.35, duration: 0.8, ease: 'power2.inOut' });
    if (obj.userData.armPart === 'arm2') gsap.to(obj.rotation, { z: 0.5, duration: 0.8, delay: 0.3, ease: 'power2.inOut' });
  });
}
```

**Et dans `objects.js`**, ajouter `userData.armPart` aux meshes du bras :

```js
arm1.userData.armPart = 'arm1';
arm2.userData.armPart = 'arm2';
```

- [ ] **Step 2 : Ajouter animation hélices dans `main.js`**

```js
import { droneObjects } from './objects.js';

// Dans animate() :
function animate(time) {
  requestAnimationFrame(animate);
  controls.update();

  // Rotation hélices drones
  droneObjects.forEach(drone => {
    drone.traverse(obj => {
      if (obj.userData.isHelix) obj.rotation.y += 0.25;
    });
    // Float sin wave (uniquement si drone sélectionné — optionnel V1)
  });

  renderer.render(scene, camera);
}
```

- [ ] **Step 3 : Vérifier**

Cliquer bras → animation joints. Hélices tournent en continu (subtil). Pas d'erreur.

- [ ] **Step 4 : Commit**

```bash
git add src/interactions.js src/objects.js src/main.js
git commit -m "feat: robot arm animation on click, drone helix rotation in render loop"
```

---

## Task 9 : Déploiement Vercel

**Files:**
- Create: `vercel.json`
- Create: `.gitignore`

- [ ] **Step 1 : Créer `.gitignore`**

```
node_modules/
dist/
.superpowers/
```

- [ ] **Step 2 : Créer `vercel.json`**

```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "framework": null
}
```

- [ ] **Step 3 : Build de vérification**

```bash
npm run build
```

Attendu : dossier `dist/` créé, pas d'erreur.

- [ ] **Step 4 : Push et déploiement Vercel**

```bash
git add vercel.json .gitignore
git commit -m "chore: Vercel config and .gitignore"
git remote add origin <URL_DU_REPO_GITHUB>
git push -u origin main
```

Puis sur vercel.com : importer le repo → déployer.

- [ ] **Step 5 : Vérifier le déploiement**

Ouvrir l'URL Vercel → site fonctionnel, pas d'erreur console.

---

## Task 10 : V2 — Intégration modèles GLTF (après Meshy.ai)

> Cette tâche est déclenchée une fois que les modèles `.glb` sont dans `models/`.

**Files:**
- Modify: `src/objects.js`

- [ ] **Step 1 : Ajouter `DRACOLoader` + `GLTFLoader` dans `objects.js`**

```js
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';

const dracoLoader = new DRACOLoader();
dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.6/');
const gltfLoader = new GLTFLoader();
gltfLoader.setDRACOLoader(dracoLoader);
```

- [ ] **Step 2 : Fonction utilitaire `loadGLTF`**

```js
function loadGLTF(path, onLoad) {
  gltfLoader.load(
    path,
    (gltf) => onLoad(gltf.scene),
    undefined,
    (err) => console.warn(`GLTF load failed: ${path}`, err)
  );
}
```

- [ ] **Step 3 : Remplacer les placeholders un par un**

Pour chaque modèle : supprimer le placeholder, charger le GLTF, positionner, scaler, ajouter à la scène et à `interactiveObjects`.

- [ ] **Step 4 : Vérifier chaque modèle individuellement**

Charger la page → le modèle apparaît à la bonne position, pas d'erreur.

- [ ] **Step 5 : Commit après chaque modèle intégré**

```bash
git add models/<nom>.glb src/objects.js
git commit -m "feat: replace <objet> placeholder with GLTF model"
```

---

## Checklist finale avant livraison

- [ ] Scène 3D visible au chargement sans erreur console
- [ ] OrbitControls smooth avec damping
- [ ] Hover → highlight sur tous les objets interactifs
- [ ] Clic écran → zoom → navigateur s'ouvre
- [ ] Navigateur : onglets fonctionnels, URL change, iframe charge
- [ ] Esc / ✕ → fermeture navigateur + retour caméra
- [ ] Clic bras → panneau + animation joints
- [ ] Clic drones (l'un ou l'autre) → même panneau + hélices
- [ ] Clic CV → panneau CV
- [ ] Toggle ☀️/🌙 → transition douce lumières + background
- [ ] Mode nuit → navigateur en dark, mode jour → light
- [ ] Mobile → message "ouvre sur desktop"
- [ ] Build Vite sans erreur
- [ ] Déployé et accessible sur Vercel

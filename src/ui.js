import gsap from 'gsap';
import { lights, DAY, NIGHT, isDayMode, setDayMode, getScene } from './scene.js';
import { clearSelection } from './interactions.js';

const panel = document.getElementById('side-panel');
const panelContent = document.getElementById('panel-content');
const panelClose = document.getElementById('panel-close');
const themeToggle = document.getElementById('theme-toggle');
const introOverlay = document.getElementById('intro-overlay');

const PANEL_CONTENT = {
  'panel-robotarm': `
    <h2>🦾 Bras Robotique</h2>
    <p class="tag">Projet hardware · En cours</p>
    <p>Conception et construction d'un bras robotique articulé depuis zéro. Bras construit à partir des pièces de NEO (OpenClaw). Contrôlé par servomoteurs via ESP32.</p>
    <h3>Stack</h3>
    <ul><li>ESP32</li><li>Servomoteurs SG90</li><li>Arduino IDE</li><li>Blender (modélisation)</li></ul>
  `,
  'panel-drones': `
    <h2>🚁 Projet Drones</h2>
    <p class="tag">Photographie aérienne & FPV</p>
    <p><strong>DJI Mini 4 Pro</strong> — drone stabilisé pour la photographie et vidéo aérienne 4K. Compact et léger.</p>
    <p><strong>DJI Avata 360</strong> — drone FPV immersif. Utilisé pour des vidéos dynamiques et créatives.</p>
    <h3>Usages</h3>
    <ul><li>Prises de vue aériennes</li><li>Vidéo FPV immersive</li><li>Exploration créative</li></ul>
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
      <li>Ollama, IA locale</li>
    </ul>
    <h3>Projets principaux</h3>
    <ul>
      <li><strong>Neoflow BOS</strong> — SaaS gestion magasins meubles</li>
      <li><strong>My Own Jarvis</strong> — Assistant IA 100% local</li>
      <li><strong>NEO Robot</strong> — Robot physique IA</li>
      <li><strong>Bras Robotique</strong> — Hardware ESP32</li>
    </ul>
    <h3>Contact</h3>
    <p>🌐 neoflow-agency.cloud</p>
  `,
};

export function initUI() {
  // Intro overlay disparaît après 3s
  gsap.to(introOverlay, {
    opacity: 0, duration: 0.5, delay: 3,
    onComplete: () => introOverlay.classList.add('hidden'),
  });

  // Écouter les objets sélectionnés
  window.addEventListener('object:selected', (e) => {
    const { panelType } = e.detail;
    if (!panelType || panelType === 'browser') return; // géré par browser.js
    openPanel(panelType);
  });

  // Fermeture panneau
  panelClose.addEventListener('click', closePanel);

  // Toggle jour/nuit
  themeToggle.addEventListener('click', toggleTheme);

  // Styles dynamiques pour le contenu des panneaux
  addPanelStyles();
}

function openPanel(panelType) {
  const content = PANEL_CONTENT[panelType] ?? '<p>Contenu à venir.</p>';
  panelContent.innerHTML = content;
  panel.classList.add('open');
}

export function closePanel() {
  panel.classList.remove('open');
  clearSelection();
}

function toggleTheme() {
  const scene = getScene();
  if (!scene) return;

  const toDay = !isDayMode;
  setDayMode(toDay);

  const target = toDay ? DAY : NIGHT;

  gsap.killTweensOf(lights.directional);
  gsap.killTweensOf(lights.ambient);
  gsap.killTweensOf(lights.ambient.color);
  gsap.killTweensOf(lights.pointLed);
  gsap.killTweensOf(scene.background);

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

  // Sync fake browser theme
  const fakeBrowser = document.getElementById('fake-browser');
  if (fakeBrowser) fakeBrowser.classList.toggle('light', toDay);

  // Dispatch pour browser.js
  window.dispatchEvent(new CustomEvent('themeChanged', { detail: { isDay: toDay } }));
}

function addPanelStyles() {
  if (document.getElementById('ui-panel-styles')) return;
  const s = document.createElement('style');
  s.id = 'ui-panel-styles';
  s.textContent = `
    #panel-content h2 { font-size: 22px; margin-bottom: 4px; }
    #panel-content h3 { font-size: 13px; margin: 16px 0 6px; opacity: 0.6; text-transform: uppercase; letter-spacing: 1px; }
    #panel-content p { font-size: 14px; line-height: 1.6; margin-bottom: 10px; opacity: 0.85; }
    #panel-content ul { padding-left: 18px; font-size: 14px; line-height: 1.8; opacity: 0.85; }
    #panel-content .tag { font-size: 12px; opacity: 0.5; margin-bottom: 16px; }
    #panel-content hr { border: none; border-top: 1px solid rgba(255,255,255,0.1); margin: 16px 0; }
    body.day #panel-content .tag { opacity: 0.4; }
    body.day #panel-content hr { border-top-color: rgba(0,0,0,0.1); }
    body.day #panel-content p, body.day #panel-content ul, body.day #panel-content h2 { color: #111; }
  `;
  document.head.appendChild(s);
}

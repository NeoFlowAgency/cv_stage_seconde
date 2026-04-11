import { initScene, getScene, getRenderer, getCamera, getControls } from './scene.js';
import { initObjects, droneObjects } from './objects.js';
import { initCamera } from './camera.js';
import { initInteractions } from './interactions.js';
import { initUI } from './ui.js';
import { initBrowser } from './browser.js';
import { initAnimations, updateAnimations } from './animations.js';
import { loadModels } from './models.js';

async function main() {
  initScene();
  initCamera();
  initUI();
  initBrowser();
  await initObjects();
  initInteractions();
  initAnimations();
  loadModels(); // charge les GLB en arrière-plan (pas de await — apparaissent progressivement)

  const renderer = getRenderer();
  const scene = getScene();
  const camera = getCamera();
  const controls = getControls();

  function animate() {
    requestAnimationFrame(animate);
    controls.update();

    // Drone float + arm animations
    updateAnimations(performance.now());

    // Rotation helices drones
    droneObjects.forEach(drone => {
      drone.traverse(obj => {
        if (obj.userData.isHelix) obj.rotation.y += 0.25;
      });
    });

    renderer.render(scene, camera);
  }
  animate();

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
}

main();

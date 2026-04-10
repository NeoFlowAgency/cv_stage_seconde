import { initScene, getScene, getRenderer, getCamera, getControls } from './scene.js';

async function main() {
  initScene();

  const renderer = getRenderer();
  const scene = getScene();
  const camera = getCamera();
  const controls = getControls();

  function animate() {
    requestAnimationFrame(animate);
    controls.update();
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

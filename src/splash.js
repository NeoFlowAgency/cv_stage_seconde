import { gsap } from 'gsap';
import { inject } from '@vercel/analytics';

// Initialize Vercel Analytics
inject();

// ── Curseur ────────────────────────────────────────────────────
const dot  = document.getElementById('cursor-dot');
const ring = document.getElementById('cursor-ring');
let mouseX = 0, mouseY = 0;
let ringX  = 0, ringY  = 0;

window.addEventListener('mousemove', e => {
  mouseX = e.clientX;
  mouseY = e.clientY;
  gsap.set(dot, { x: mouseX, y: mouseY });
});

(function animateRing() {
  ringX += (mouseX - ringX) * 0.12;
  ringY += (mouseY - ringY) * 0.12;
  gsap.set(ring, { x: ringX, y: ringY });
  requestAnimationFrame(animateRing);
})();

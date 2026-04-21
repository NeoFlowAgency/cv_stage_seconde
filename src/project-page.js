import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { inject } from '@vercel/analytics';

// Initialize Vercel Analytics
inject();

gsap.registerPlugin(ScrollTrigger);

// Curseur
const dot  = document.getElementById('cursor-dot');
const ring = document.getElementById('cursor-ring');
let mx = 0, my = 0, rx = 0, ry = 0;

window.addEventListener('mousemove', e => {
  mx = e.clientX; my = e.clientY;
  gsap.set(dot, { x: mx, y: my });
});

(function loop() {
  rx += (mx - rx) * 0.12;
  ry += (my - ry) * 0.12;
  gsap.set(ring, { x: rx, y: ry });
  requestAnimationFrame(loop);
})();

// Progress bar
const bar = document.getElementById('progress-bar');
window.addEventListener('scroll', () => {
  bar.style.width = (window.scrollY / (document.documentElement.scrollHeight - window.innerHeight) * 100) + '%';
}, { passive: true });

// Hero entrance
gsap.from('.proj-title', {
  y: 60, opacity: 0, duration: 1, ease: 'power4.out', delay: 0.1,
});
gsap.from('.proj-meta span', {
  y: 20, opacity: 0, duration: 0.6, stagger: 0.08, ease: 'power3.out', delay: 0.4,
});

// Draw line
document.querySelectorAll('.draw-line').forEach(line => {
  gsap.to(line, {
    strokeDashoffset: 0,
    duration: 1.2,
    ease: 'power2.inOut',
    scrollTrigger: { trigger: line, start: 'top 90%' },
  });
});

// Sections reveal
gsap.utils.toArray('.reveal').forEach(el => {
  gsap.from(el, {
    y: 40, opacity: 0, duration: 0.9, ease: 'power3.out',
    scrollTrigger: { trigger: el, start: 'top 82%' },
  });
});

// Tags
gsap.to('.tag', {
  opacity: 1, y: 0, duration: 0.5,
  stagger: { each: 0.05 },
  ease: 'power3.out',
  scrollTrigger: { trigger: '.tags-row', start: 'top 85%' },
});

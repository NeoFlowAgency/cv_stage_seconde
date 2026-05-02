import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { inject } from '@vercel/analytics';

// Initialize Vercel Analytics
inject();

gsap.registerPlugin(ScrollTrigger);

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

// ── Intro : "Ma passion," en GSAP + "ligne par ligne." manuscrit ──
const introTl = gsap.timeline({ delay: 0.1 });

introTl
  .from('.tl-intro-label', { opacity: 0, y: 14, duration: 0.6, ease: 'power3.out' })
  .from('.tl-title-main',  { y: '115%', duration: 1.1, ease: 'power4.out' }, '-=0.2')
  .from('.tl-intro-sub',   { opacity: 0, y: 20, duration: 0.7, ease: 'power3.out' }, '-=0.5')
  .call(() => {
    // Déclencher l'effet écriture manuscrite
    const hw = document.querySelector('.tl-handwrite');
    if (hw) hw.classList.add('writing');
  }, [], '-=0.1');

// ── Timeline — dessin du path ──────────────────────────────────
function initTimeline() {
  const path     = document.getElementById('tl-path');
  const section  = document.getElementById('timeline');
  const items    = document.querySelectorAll('.tl-item');
  const endBlock = document.querySelector('.tl-end-block');
  const dots     = document.querySelectorAll('.tl-milestone-dot');

  const pathLength = path.getTotalLength();
  path.style.strokeDasharray  = pathLength;
  path.style.strokeDashoffset = pathLength;

  // Positionner chaque item selon --tl-y
  items.forEach(item => {
    const y = parseInt(getComputedStyle(item).getPropertyValue('--tl-y'));
    item.style.top = (y - 60) + 'px';
  });
  if (endBlock) {
    const y = parseInt(getComputedStyle(endBlock).getPropertyValue('--tl-y'));
    endBlock.style.top = (y - 60) + 'px';
  }

  // Dessin de la ligne — démarre tôt
  gsap.to(path, {
    strokeDashoffset: 0,
    ease: 'none',
    scrollTrigger: {
      trigger: '#timeline',
      start: 'top 60%',
      end: 'bottom 80%',
      scrub: 1,
    },
  });

  // Cartes + dots — synchronisés avec la ligne
  const totalMilestones = dots.length;
  ScrollTrigger.create({
    trigger: '#timeline',
    start: 'top 60%',
    end: 'bottom 80%',
    onUpdate(self) {
      dots.forEach((dot, i) => {
        if (self.progress >= (i + 0.85) / (totalMilestones + 1))
          dot.classList.add('dot-visible');
      });
      items.forEach((item, i) => {
        if (self.progress >= (i + 0.9) / (items.length + 2))
          item.classList.add('tl-visible');
      });
      if (endBlock && self.progress >= 0.92)
        endBlock.classList.add('tl-visible');
    },
  });
}

if (document.readyState === 'complete') initTimeline();
else window.addEventListener('load', initTimeline);

// ── Transition cercle vers portfolio ──────────────────────────
const enterBtn = document.getElementById('tl-enter-btn');
const overlay  = document.getElementById('tl-transition-out');

if (enterBtn && overlay) {
  enterBtn.addEventListener('click', () => {
    sessionStorage.setItem('from-timeline', '1');

    const cx = mouseX || window.innerWidth / 2;
    const cy = mouseY || window.innerHeight / 2;

    // Rayon = diagonale entière de l'écran (garantit plein écran)
    const maxR = Math.ceil(Math.sqrt(
      Math.pow(window.innerWidth, 2) + Math.pow(window.innerHeight, 2)
    ));

    overlay.style.clipPath    = `circle(0px at ${cx}px ${cy}px)`;
    overlay.style.borderRadius = '0';
    overlay.style.pointerEvents = 'all';

    const start    = performance.now();
    const duration = 680;

    function expand(now) {
      const t     = Math.min((now - start) / duration, 1);
      const eased = t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t; // ease-in-out
      overlay.style.clipPath = `circle(${Math.ceil(eased * maxR)}px at ${cx}px ${cy}px)`;
      if (t < 1) requestAnimationFrame(expand);
      else window.location.href = '/portfolio.html';
    }

    requestAnimationFrame(expand);
  });
}

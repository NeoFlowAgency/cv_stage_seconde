import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { inject } from '@vercel/analytics';

// Initialize Vercel Analytics
inject();

gsap.registerPlugin(ScrollTrigger);

// ── Transition d'arrivée depuis timeline ──────────────────────
(function handleTransitionIn() {
  const overlay = document.getElementById('transition-overlay');
  if (!overlay) return;

  const fromTimeline = sessionStorage.getItem('from-timeline');
  if (!fromTimeline) return;
  sessionStorage.removeItem('from-timeline');

  // Rayon max = diagonale entière de l'écran
  const maxR = Math.ceil(Math.sqrt(
    Math.pow(window.innerWidth, 2) + Math.pow(window.innerHeight, 2)
  ));

  // Position curseur — mise à jour en temps réel tout au long de l'animation
  let cx = window.innerWidth  / 2;
  let cy = window.innerHeight / 2;

  const trackMouse = e => { cx = e.clientX; cy = e.clientY; };
  window.addEventListener('mousemove', trackMouse);

  // Démarrer plein écran
  overlay.style.clipPath     = `circle(${maxR}px at ${cx}px ${cy}px)`;
  overlay.style.borderRadius = '0';

  // Rétrécir vers la position ACTUELLE du curseur (suivie en live)
  requestAnimationFrame(() => {
    const start    = performance.now();
    const duration = 950;

    function shrink(now) {
      const t     = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3); // cubic ease-out
      const r     = maxR * (1 - eased);

      // cx et cy sont mis à jour par trackMouse à chaque frame
      overlay.style.clipPath = `circle(${Math.ceil(r)}px at ${cx}px ${cy}px)`;

      if (t < 1) {
        requestAnimationFrame(shrink);
      } else {
        window.removeEventListener('mousemove', trackMouse);
        // Le cercle est au curseur — fondu final
        overlay.style.transition = 'opacity 0.25s ease';
        overlay.style.opacity    = '0';
        setTimeout(() => { overlay.style.display = 'none'; }, 280);
      }
    }

    requestAnimationFrame(shrink);
  });
})();

// ── Curseur personnalisé ─────────────────────────────────────
const dot  = document.getElementById('cursor-dot');
const ring = document.getElementById('cursor-ring');
let mouseX = 0, mouseY = 0;
let ringX  = 0, ringY  = 0;

window.addEventListener('mousemove', e => {
  mouseX = e.clientX;
  mouseY = e.clientY;
  gsap.set(dot, { x: mouseX, y: mouseY });
});

// Ring suit avec lag
(function animateRing() {
  ringX += (mouseX - ringX) * 0.12;
  ringY += (mouseY - ringY) * 0.12;
  gsap.set(ring, { x: ringX, y: ringY });
  requestAnimationFrame(animateRing);
})();

// ── Barre de progression ──────────────────────────────────────
const progressBar = document.getElementById('progress-bar');
window.addEventListener('scroll', () => {
  const pct = (window.scrollY / (document.documentElement.scrollHeight - window.innerHeight)) * 100;
  progressBar.style.width = pct + '%';
}, { passive: true });

// ── Hero — entrance ───────────────────────────────────────────
const heroTl = gsap.timeline({ delay: 0.15 });

heroTl.from('.word', {
  y: '115%',
  duration: 1.1,
  stagger: 0.14,
  ease: 'power4.out',
});

heroTl.to('.hero-sub-row', {
  opacity: 1,
  duration: 0.7,
  ease: 'power3.out',
}, '-=0.4');

heroTl.to('.hero-scroll-hint', { opacity: 1, duration: 0.5 }, '-=0.2');
heroTl.to('.scroll-line', { scaleX: 1, duration: 0.9, ease: 'power3.inOut' }, '<');

// ── Hero — parallax déco ──────────────────────────────────────
gsap.to('.hero-deco', {
  y: 120,
  ease: 'none',
  scrollTrigger: {
    trigger: '#hero',
    start: 'top top',
    end: 'bottom top',
    scrub: true,
  },
});

// ── Séparateurs — lignes qui se dessinent ─────────────────────
document.querySelectorAll('.draw-line').forEach(line => {
  gsap.to(line, {
    strokeDashoffset: 0,
    duration: 1.2,
    ease: 'power2.inOut',
    scrollTrigger: {
      trigger: line,
      start: 'top 90%',
    },
  });
});

// ── About ─────────────────────────────────────────────────────
// Titre — mots qui montent un par un
splitAndReveal('.about-heading', 'top 82%');

gsap.from('.about-text', {
  y: 30,
  opacity: 0,
  duration: 0.8,
  stagger: 0.15,
  ease: 'power3.out',
  scrollTrigger: { trigger: '.about-text', start: 'top 85%' },
});

gsap.from('.about-stats', {
  x: 60,
  opacity: 0,
  duration: 1,
  ease: 'power3.out',
  scrollTrigger: { trigger: '.about-stats', start: 'top 80%' },
});

// Compteurs
document.querySelectorAll('.stat-number').forEach(el => {
  const target = parseInt(el.dataset.target, 10);
  const suffix = el.dataset.suffix || '';
  let done = false;
  ScrollTrigger.create({
    trigger: el,
    start: 'top 85%',
    onEnter: () => {
      if (done) return;
      done = true;
      const obj = { val: 0 };
      gsap.to(obj, {
        val: target,
        duration: 1.8,
        ease: 'power2.out',
        onUpdate() { el.textContent = Math.floor(obj.val) + suffix; },
      });
    },
  });
});

// ── Skills — cascade ─────────────────────────────────────────
splitAndReveal('.skills-heading', 'top 82%');

gsap.to('.tag', {
  opacity: 1,
  y: 0,
  duration: 0.5,
  stagger: { each: 0.05, from: 'start' },
  ease: 'power3.out',
  scrollTrigger: { trigger: '#skills', start: 'top 70%' },
});

// ── Projects — barres toutes noires (B&W) ────────────────────
document.querySelectorAll('.project-card').forEach(card => {
  card.querySelector('.card-top-bar').style.background = '#0A0A0A';
});

// Scroll horizontal pincé
const track = document.querySelector('.projects-track');
const cards = document.querySelectorAll('.project-card');
const totalCards = cards.length;
const progressFill = document.querySelector('.projects-progress-fill');
const cardCurrent = document.getElementById('card-current');

function getScrollDist() {
  return track.scrollWidth - window.innerWidth + 48;
}

const projST = ScrollTrigger.create({
  trigger: '#projects',
  start: 'top top',
  end: () => `+=${getScrollDist()}`,
  pin: true,
  scrub: 1,
  invalidateOnRefresh: true,
  anticipatePin: 1,
  onUpdate(self) {
    // Barre de progression
    const pct = self.progress * 100;
    progressFill.style.width = pct + '%';

    // Compteur de carte active
    const cardIdx = Math.min(Math.floor(self.progress * totalCards), totalCards - 1);
    const num = String(cardIdx + 1).padStart(2, '0');
    if (cardCurrent.textContent !== num) {
      gsap.to(cardCurrent, { opacity: 0, y: -8, duration: 0.15, onComplete: () => {
        cardCurrent.textContent = num;
        gsap.to(cardCurrent, { opacity: 1, y: 0, duration: 0.15 });
      }});
    }
  },
});

gsap.to(track, {
  x: () => -getScrollDist(),
  ease: 'none',
  scrollTrigger: {
    trigger: '#projects',
    start: 'top top',
    end: () => `+=${getScrollDist()}`,
    scrub: 1,
    invalidateOnRefresh: true,
  },
});

// Header qui s'estompe
gsap.to('.projects-header', {
  y: -30,
  opacity: 0.2,
  ease: 'none',
  scrollTrigger: {
    trigger: '#projects',
    start: 'top top',
    end: () => `+=${getScrollDist()}`,
    scrub: true,
  },
});

// ── Contact ───────────────────────────────────────────────────
gsap.set('.ch-line', { y: '110%' });

const contactTl = gsap.timeline({
  scrollTrigger: { trigger: '#contact', start: 'top 75%' },
});

contactTl.to('.ch-line', {
  y: '0%',
  duration: 1.1,
  stagger: 0.1,
  ease: 'power4.out',
});

contactTl.to('.contact-link', {
  opacity: 1,
  duration: 0.6,
  stagger: 0.12,
  ease: 'power3.out',
}, '-=0.3');

// Nav — inversion couleur sur section sombre
ScrollTrigger.create({
  trigger: '#contact',
  start: 'top 60%',
  onEnter: () => {
    gsap.to('.nav-logo, .nav-links a', { color: '#ffffff', duration: 0.4 });
  },
  onLeaveBack: () => {
    gsap.to('.nav-logo, .nav-links a', { color: 'var(--text)', duration: 0.4 });
  },
});

// ── Helper : split texte en mots et reveal ────────────────────
function splitAndReveal(selector, start) {
  const el = document.querySelector(selector);
  if (!el) return;

  // Wrap chaque mot dans un span masqué
  el.innerHTML = el.innerHTML.replace(/<em>(.*?)<\/em>/g, '<em>$1</em>').split(/(<[^>]+>|[^<\s]+)/g)
    .filter(Boolean)
    .map(part => {
      if (part.startsWith('<')) return part;
      if (part.trim() === '') return part;
      return `<span class="split-word-wrap"><span class="split-word">${part}</span></span>`;
    })
    .join(' ');

  gsap.from(el.querySelectorAll('.split-word'), {
    y: '110%',
    opacity: 0,
    duration: 0.8,
    stagger: 0.08,
    ease: 'power3.out',
    scrollTrigger: { trigger: el, start },
  });
}

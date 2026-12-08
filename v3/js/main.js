import { calm, fine as isFine, clamp, lerp, $, $$, on, emit } from './util.js';
import { retina } from './retina.js';
import { sphere } from './sphere.js';
import { detect } from './detect.js';
import { radio } from './audio.js';
import { flight } from './flight.js';

const { gsap, ScrollTrigger, Lenis } = window;
const still = calm();
const fine = isFine();
const root = document.documentElement;

// each feature stands alone: if one fails, the page still reads
const safe = (name, fn) => { try { return fn(); } catch (e) { console.error(name, e); } };

gsap.registerPlugin(ScrollTrigger);
gsap.defaults({ ease: 'expo.out' });

/* =========================================================
   split text: words and letters, original text kept for screen readers
   ========================================================= */
function split(el) {
  if (!el.hasAttribute('aria-label')) el.setAttribute('aria-label', el.textContent.trim().replace(/\s+/g, ' '));
  const chars = [];
  const doSplit = (node) => {
    const words = node.textContent.trim().split(/\s+/);
    node.textContent = '';
    words.forEach((w, i) => {
      const wd = document.createElement('span');
      wd.className = 'wd'; wd.setAttribute('aria-hidden', 'true');
      for (const c of w) {
        const ch = document.createElement('span');
        ch.className = 'ch'; ch.textContent = c;
        wd.appendChild(ch); chars.push(ch);
      }
      node.appendChild(wd);
      if (i < words.length - 1) node.appendChild(document.createTextNode(' '));
    });
  };
  if (el.matches('.hero-title')) $$('.word', el).forEach(doSplit);
  else if (el.matches('.reach')) $$(':scope > span', el).forEach(doSplit);
  else doSplit(el);
  return chars;
}

/* =========================================================
   smooth scroll + one shared scroll velocity (px/s)
   ========================================================= */
let lenis = null;
safe('lenis', () => {
  if (still || !Lenis) return;
  lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
});
const scrollY_ = () => (lenis ? lenis.animatedScroll : scrollY);
const motion = { v: 0, y: scrollY_(), t: performance.now() };
gsap.ticker.add(() => {
  const now = performance.now(), y = scrollY_(), dt = Math.max(1, now - motion.t) / 1000;
  motion.v = lerp(motion.v, (y - motion.y) / dt, 0.25);
  motion.y = y; motion.t = now;
});

const scrollToTarget = (target) => {
  if (lenis) lenis.scrollTo(target, { duration: 1.6, easing: (x) => 1 - Math.pow(1 - x, 4) });
  else if (target === 0) scrollTo({ top: 0 });
  else target.scrollIntoView();
};
$$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
  const id = a.getAttribute('href');
  const target = id === '#top' ? 0 : $(id);
  if (target === null) return;
  e.preventDefault();
  closeMenu();
  scrollToTarget(target);
  if (target !== 0) { history.replaceState(null, '', id); target.setAttribute('tabindex', '-1'); target.focus({ preventScroll: true }); }
}));

/* =========================================================
   mobile menu
   ========================================================= */
const menuBtn = $('.menu-btn'), menu = $('#menu');
function closeMenu() {
  if (menu.hidden) return;
  menu.hidden = true; menuBtn.setAttribute('aria-expanded', 'false'); menuBtn.textContent = 'Menu';
  lenis?.start();
}
menuBtn.addEventListener('click', () => {
  if (!menu.hidden) return closeMenu();
  menu.hidden = false; menuBtn.setAttribute('aria-expanded', 'true'); menuBtn.textContent = 'Close';
  lenis?.stop();
  if (!still) gsap.from($$('#menu nav a, .menu-tools .btn'), { yPercent: 100, opacity: 0, stagger: 0.05, duration: 0.8 });
});

/* =========================================================
   toasts + respect meter
   ========================================================= */
const mini = $('.mini-toast');
let miniTimer = 0;
function say(text) {
  $('span', mini).textContent = text;
  mini.classList.add('on');
  clearTimeout(miniTimer);
  miniTimer = setTimeout(() => mini.classList.remove('on'), 2600);
}

safe('respect', () => {
  const NAMES = { eye: 'Watched the eye', retina: 'Tried a retina grade', sphere: 'Threw the sphere', detect: 'Saw like a model', copy: 'Copied the email' };
  const KEY = 'mk-respect';
  let got = [];
  try { got = JSON.parse(localStorage.getItem(KEY) || '[]').filter((k) => NAMES[k]); } catch { got = []; }
  const stars = $$('.respect-stars i'), meter = $('.respect');
  const paint = (popIndex = -1) => {
    stars.forEach((s, i) => {
      s.classList.toggle('on', i < got.length);
      if (i === popIndex && !still) { s.classList.add('pop'); setTimeout(() => s.classList.remove('pop'), 420); }
    });
    meter.setAttribute('aria-label', `Respect: ${got.length} of 5`);
  };
  paint();
  on('respect', (id) => {
    if (!NAMES[id] || got.includes(id)) return;
    got.push(id);
    try { localStorage.setItem(KEY, JSON.stringify(got)); } catch { /* private mode: keep it for this visit */ }
    paint(got.length - 1);
    say(got.length === 5 ? 'Respect maxed · thanks for playing' : `Explorer +1 · ${NAMES[id]}`);
  });
});

/* =========================================================
   3D: the hero first, the contact sparkle when it is near
   ========================================================= */
const heroSection = $('.hero');
let hero = null;
const heroReady = import('./hero3d.js')
  .then((m) => { hero = m.hero3d({ canvas: $('.hero-gl'), section: heroSection, trailCanvas: $('.hero-trail'), fine }); })
  .catch((e) => console.error('hero3d', e))
  .finally(() => { if (!hero) root.classList.add('no-gl'); });   // no WebGL: the CSS sunset stays, the eye sticker goes

safe('eye-click', () => {
  const tag = $('.eye-tag');
  let timer = 0;
  heroSection.addEventListener('click', (e) => {
    if (!hero || e.target.closest('a, button') || !hero.hitEye(e.clientX, e.clientY)) return;
    hero.poke();
    gsap.set(tag, { x: e.clientX, y: e.clientY });
    tag.classList.add('on');
    clearTimeout(timer);
    timer = setTimeout(() => tag.classList.remove('on'), 1100);
  });
  heroSection.addEventListener('pointermove', (e) => {
    if (!hero || !fine) return;
    const over = hero.hitEye(e.clientX, e.clientY);
    heroSection.style.cursor = over ? 'pointer' : '';
  });
});

const starCanvas = $('.star-gl');
new IntersectionObserver(([e], io) => {
  if (!e.isIntersecting) return;
  io.disconnect();
  import('./star3d.js').then((m) => m.star3d(starCanvas, $('.contact'))).catch((err) => console.error('star3d', err));
}, { rootMargin: '600px' }).observe(starCanvas);

const lab = safe('retina', retina);
safe('sphere', () => sphere($('.sphere'), $('.used')));
const vision = safe('detect', () => detect({ get hero() { return hero; } }));

/* =========================================================
   loader, then the hero entrance
   ========================================================= */
const heroChars = split($('.hero-title'));
function intro() {
  if (still) return;
  const tl = gsap.timeline();
  tl.from(heroChars, { yPercent: 115, rotate: 10, duration: 1.3, stagger: 0.045 }, 0)
    .from('.nav', { yPercent: -160, duration: 1.1 }, 0.1)
    .from('.hero-kicker > *', { y: 24, opacity: 0, duration: 0.9, stagger: 0.06 }, 0.3)
    .from('.hero-lede, .hero-cta', { y: 30, opacity: 0, duration: 1, stagger: 0.1 }, 0.5)
    .from('.st-anu', { scale: 0, rotate: -60, duration: 1.3, ease: 'elastic.out(1, .5)', clearProps: 'transform', onComplete: () => $('.st-anu').classList.add('wob') }, 0.8)
    .set('.st-anu', { rotate: 12 }, 0.8)
    .from('.st-eye', { scale: 0, rotate: -30, transformOrigin: '100% 100%', duration: 1.2, ease: 'elastic.out(1, .55)' }, 1.0)
    .from('.st-eye path', { strokeDasharray: 200, strokeDashoffset: 200, duration: 0.9, ease: 'power2.inOut' }, 1.2)
    .from('.hero-scroll', { opacity: 0, duration: 1 }, 1.1);
}
safe('anu', () => { gsap.set('.st-anu', { rotate: 12 }); if (still) $('.st-anu').classList.remove('wob'); });

(async () => {
  const num = $('.loader-num b'), bar = $('.loader-bar i'), tipEl = $('.loader-tip em');
  if (still) { root.classList.add('loaded'); intro(); return; }
  const tips = [
    'move your cursor around the hero. something up there is watching.',
    'press V to see the page the way a model does.',
    'drag the sphere. throw it, even.',
  ];
  let tip = 0;
  const rotate = setInterval(() => {
    tipEl.classList.add('out');
    setTimeout(() => { tip = (tip + 1) % tips.length; tipEl.textContent = tips[tip]; tipEl.classList.remove('out'); }, 300);
  }, 1500);
  const state = { p: 0 };
  const show = () => { num.textContent = Math.round(state.p); bar.style.transform = `scaleX(${state.p / 100})`; };
  const count = gsap.to(state, { p: 92, duration: 1.4, ease: 'power2.out', onUpdate: show });
  await Promise.race([
    Promise.all([document.fonts.ready, heroReady, new Promise((r) => setTimeout(r, 1400))]),
    new Promise((r) => setTimeout(r, 4200)),
  ]);
  count.kill();
  await gsap.to(state, { p: 100, duration: 0.35, ease: 'power1.in', onUpdate: show });
  clearInterval(rotate);
  root.classList.add('loaded');
  intro();
  ScrollTrigger.refresh();
})();

/* =========================================================
   02 missions: the sideways ride (built first: it pins)
   ========================================================= */
const titleCard = $('.title-card');
const seenCards = new Set();
function missionStart(m, i) {
  if (still || seenCards.has(m)) return;
  seenCards.add(m);
  const p = $('p', titleCard);
  titleCard.style.setProperty('--c', getComputedStyle(m).getPropertyValue('--c'));
  $('.tc-no', titleCard).textContent = `Mission 0${i + 1}`;
  $('.tc-name', titleCard).textContent = m.dataset.name;
  gsap.timeline()
    .set(titleCard, { visibility: 'visible' })
    .fromTo(p, { xPercent: -105 }, { xPercent: 0, duration: 0.4, ease: 'expo.out' })
    .to(p, { xPercent: 105, duration: 0.34, ease: 'expo.in' }, '+=0.16')
    .set(titleCard, { visibility: 'hidden' });
}

safe('ride', () => {
  const work = $('.work'), track = $('.track'), missions = $$('.mission');
  const count = $('.work-count b'), meter = $('.work-bar i');
  let shown = 0;
  const setCount = (i) => {
    if (i === shown) return;
    const dir = i > shown ? 1 : -1;
    shown = i;
    if (still) { count.textContent = String(i + 1).padStart(2, '0'); return; }
    gsap.timeline()
      .to(count, { yPercent: -60 * dir, opacity: 0, duration: 0.15, ease: 'power2.in' })
      .call(() => { count.textContent = String(i + 1).padStart(2, '0'); })
      .fromTo(count, { yPercent: 60 * dir, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.35 });
  };
  const mm = gsap.matchMedia();
  mm.add('(min-width: 1000px) and (min-height: 620px) and (prefers-reduced-motion: no-preference)', () => {
    work.classList.add('ride');
    const distance = () => track.scrollWidth - document.documentElement.clientWidth;
    const tween = gsap.to(track, {
      x: () => -distance(), ease: 'none',
      scrollTrigger: {
        trigger: work, start: 'top top', end: () => '+=' + distance(), pin: true, scrub: still ? true : 0.8, invalidateOnRefresh: true, anticipatePin: 1,
        onUpdate: (st) => {
          setCount(Math.min(missions.length - 1, Math.round(st.progress * (missions.length - 1))));
          meter.style.transform = `scaleX(${0.2 + st.progress * 0.8})`;
        },
      },
    });
    missions.forEach((m, i) => {
      ScrollTrigger.create({ trigger: m, containerAnimation: tween, start: 'left 55%', onEnter: () => missionStart(m, i) });
      if (still) return;
      // the screenshots drift against the ride; the words slide in
      gsap.fromTo($('.frame.main', m), { xPercent: 3 }, { xPercent: -3, ease: 'none', scrollTrigger: { trigger: m, containerAnimation: tween, start: 'left right', end: 'right left', scrub: true } });
      gsap.fromTo($$('.mission-info > *', m), { x: 60, opacity: 0.15 }, { x: 0, opacity: 1, stagger: 0.04, ease: 'none', scrollTrigger: { trigger: m, containerAnimation: tween, start: 'left 90%', end: 'left 35%', scrub: true } });
    });
    return () => work.classList.remove('ride');
  });
  mm.add('(max-width: 999px), (max-height: 619px), (prefers-reduced-motion: reduce)', () => {   // reduced motion: no pinned ride, the missions stack
    missions.forEach((m, i) => {
      ScrollTrigger.create({ trigger: m, start: 'top 55%', onEnter: () => missionStart(m, i) });
      if (!still) gsap.from(m, { y: 80, opacity: 0, duration: 1.1, scrollTrigger: { trigger: m, start: 'top 88%', once: true } });
    });
  });

  // velocity skew: the screenshots lean into fast scrolling, then settle
  if (!still) {
    const shots = $$('.shots');
    let skew = 0;
    gsap.ticker.add(() => {
      const target = clamp(motion.v / 600, -4, 4);
      skew = lerp(skew, target, 0.12);
      if (Math.abs(skew) < 0.01 && Math.abs(target) < 0.01) { if (skew !== 0) { skew = 0; gsap.set(shots, { skewX: 0, skewY: 0 }); } return; }
      const side = work.classList.contains('ride');
      gsap.set(shots, side ? { skewX: -skew, skewY: 0 } : { skewY: skew * 0.5, skewX: 0 });
    });
  }
});

/* RGB split on the main screenshot: two channel layers that slide apart with the pointer */
safe('rgb-split', () => {
  if (!fine || still) return;
  $$('.mission .shots').forEach((shots) => {
    const holder = $('.frame.main .shot', shots), img = $('img', holder);
    let layers = null;
    const make = async () => {
      const mk = (cls) => { const c = img.cloneNode(); c.className = `ca ${cls}`; c.removeAttribute('loading'); c.alt = ''; holder.appendChild(c); gsap.set(c, { scale: 1.03 }); return c; };
      const r = mk('r'), gb = mk('gb');
      try { await Promise.all([r.decode(), gb.decode()]); } catch { /* still fine */ }
      img.classList.add('base');
      layers = { r: [gsap.quickTo(r, 'x', { duration: 0.5, ease: 'power3' }), gsap.quickTo(r, 'y', { duration: 0.5, ease: 'power3' })], gb: [gsap.quickTo(gb, 'x', { duration: 0.5, ease: 'power3' }), gsap.quickTo(gb, 'y', { duration: 0.5, ease: 'power3' })] };
      shots.classList.add('ca-ready');
    };
    shots.addEventListener('pointerenter', () => { if (!layers) make(); }, { once: true });
    shots.addEventListener('pointermove', (e) => {
      if (!layers) return;
      const b = shots.getBoundingClientRect();
      const dx = ((e.clientX - b.left) / b.width - 0.5) * 10, dy = ((e.clientY - b.top) / b.height - 0.5) * 6;
      layers.r[0](dx); layers.r[1](dy); layers.gb[0](-dx); layers.gb[1](-dy);
    });
    shots.addEventListener('pointerleave', () => { if (layers) { layers.r[0](0); layers.r[1](0); layers.gb[0](0); layers.gb[1](0); } });
  });
});

/* =========================================================
   headings roll in, letter by letter
   ========================================================= */
safe('headings', () => {
  $$('[data-split]').forEach((h) => {
    const chars = split(h);
    if (still) return;
    gsap.from(chars, { yPercent: 115, rotate: 6, duration: 1.1, stagger: 0.022, scrollTrigger: { trigger: h, start: 'top 88%', once: true } });
  });
  const reach = $('.reach');
  const rc = split(reach);
  if (!still) {
    gsap.from(rc, { yPercent: 115, duration: 1.2, stagger: 0.05, scrollTrigger: { trigger: reach, start: 'top 85%', once: true } });
    rc[5]?.classList.add('flicker');   // the A of TALK: a neon tube that buzzes now and then
  }
});

/* =========================================================
   entrances
   ========================================================= */
safe('entrances', () => {
  if (still) return;
  const once = (trigger, start = 'top 88%') => ({ trigger, start, once: true });
  gsap.from('.poster', { clipPath: 'inset(100% 0% 0% 0% round 28px)', duration: 1.5, ease: 'expo.inOut', scrollTrigger: once('.poster', 'top 85%') });
  gsap.from('.poster-me', { yPercent: 18, duration: 1.8, scrollTrigger: once('.poster', 'top 85%') });
  gsap.from('.about-text', { y: 30, opacity: 0, duration: 1, scrollTrigger: once('.about-text') });
  gsap.from('.stat i', { scaleX: 0, duration: 1.6, ease: 'expo.inOut', stagger: 0.12, scrollTrigger: once('.stats') });
  gsap.from('.stats-head, .stat > span', { opacity: 0, x: -20, duration: 0.8, stagger: 0.06, scrollTrigger: once('.stats') });
  gsap.from('.achievements li', { x: 60, opacity: 0, duration: 0.9, ease: 'back.out(1.6)', stagger: 0.1, scrollTrigger: once('.achievements') });
  gsap.from('.eye-wrap', { scale: 0.6, rotate: -30, opacity: 0, duration: 1.4, scrollTrigger: once('.eye-wrap', 'top 85%') });
  gsap.from('.grades button', { y: 20, opacity: 0, stagger: 0.06, duration: 0.7, ease: 'back.out(2)', scrollTrigger: once('.grades', 'top 90%') });
  gsap.from('.conf-row', { x: -20, opacity: 0, stagger: 0.05, duration: 0.7, scrollTrigger: once('.conf', 'top 92%') });
  gsap.from('.flight', { y: 60, opacity: 0, duration: 1.1, scrollTrigger: once('.flight', 'top 90%') });
  gsap.from('.rows li', { y: 40, opacity: 0, stagger: 0.06, duration: 0.8, scrollTrigger: once('.rows') });
  gsap.from('.sphere', { scale: 0.4, opacity: 0, duration: 1.6, scrollTrigger: once('.sphere', 'top 85%') });
  gsap.from('.contact-text, .actions .btn', { y: 30, opacity: 0, stagger: 0.08, duration: 0.9, scrollTrigger: once('.actions', 'top 95%') });

  // hand-written notes: the words pop, then the arrow draws itself
  $$('.note').forEach((n) => {
    const path = $('path', n), len = path.getTotalLength();
    gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
    gsap.timeline({ scrollTrigger: once(n, 'top 85%'), delay: 0.5 })
      .from(n, { scale: 0.4, opacity: 0, duration: 0.8, ease: 'back.out(2)' })
      .to(path, { strokeDashoffset: 0, duration: 0.8, ease: 'power2.inOut' }, '-=0.4');
  });
});

/* =========================================================
   04 the route: the line draws as you scroll; then the flight
   ========================================================= */
safe('route', () => {
  const line = $('.route-line i'), blip = $('.blip'), steps = $$('.step');
  ScrollTrigger.create({
    trigger: '.steps', start: 'top 65%', end: 'bottom 65%', scrub: still ? true : 0.6,
    onUpdate: (st) => { line.style.transform = `scaleY(${st.progress})`; blip.style.top = `${st.progress * 100}%`; },
  });
  steps.forEach((s) => ScrollTrigger.create({ trigger: s, start: 'top 65%', end: 'max', onToggle: (st) => s.classList.toggle('on', st.isActive) }));
  if (!still) steps.forEach((s) => gsap.from($('.step-card', s), { y: 60, opacity: 0, duration: 1, scrollTrigger: { trigger: s, start: 'top 85%', once: true } }));

  const map = flight($('.flight-map'));
  ScrollTrigger.create({ trigger: '.flight', start: 'top 75%', end: 'bottom 45%', scrub: still ? true : 0.8, onUpdate: (st) => map.set(st.progress) });
});

/* =========================================================
   marquees that speed up with the scroll
   ========================================================= */
safe('marquee', () => {
  const rows = $$('.band-row .band-inner, .foot-band .band-inner').map((el, i) => {
    el.innerHTML = el.innerHTML.repeat(4);
    return { el, x: 0, dir: i === 1 ? 1 : -1 };
  });
  if (still) return;
  rows.filter((r) => r.dir > 0).forEach((r) => { r.x = -r.el.scrollWidth / 4; });
  let boost = 0;
  gsap.ticker.add((time, delta) => {
    boost = lerp(boost, Math.min(40, Math.abs(motion.v) / 60), 0.1);
    const k = delta / 16.67;
    for (const r of rows) {
      const half = r.el.scrollWidth / 4;
      r.x += r.dir * (0.6 + boost * 0.35) * k;
      if (r.dir < 0 && r.x < -half) r.x += half;
      if (r.dir > 0 && r.x > 0) r.x -= half;
      r.el.style.transform = `translate3d(${r.x.toFixed(2)}px,0,0)`;
    }
  });
});

/* =========================================================
   time of night: progress bar, clock, chapter cues, nav state, the ending
   ========================================================= */
const START = 19 * 60 + 42, SPAN = 616;   // 19:42 → 05:58
const clockAt = (p) => {
  const m = Math.round(START + p * SPAN) % 1440;
  const hh = String(Math.floor(m / 60)).padStart(2, '0'), mm = String(m % 60).padStart(2, '0');
  const phase = m >= START || m < 0 ? (m < 20 * 60 + 30 ? 'Dusk' : m < 23 * 60 + 30 ? 'Night' : 'Midnight')
    : m < 30 ? 'Midnight' : m < 4 * 60 + 45 ? 'Late night' : m < 5 * 60 + 40 ? 'Before dawn' : 'Sunrise';
  return { text: `${hh}:${mm}`, phase };
};

safe('night', () => {
  const bar = $('.progress i'), time = $('.clock-time'), phase = $('.clock-phase'), dot = $('.clock-dot');
  const cue = $('.cue');
  let cueTimer = 0, ended = false, p = 0;
  const DUSK = [255, 140, 66], MOON = [255, 244, 234], DAWN = [255, 207, 90];
  const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
  const update = (st) => {
    p = st.progress;
    bar.style.transform = `scaleX(${p})`;
    const c = clockAt(p);
    time.textContent = c.text; phase.textContent = c.phase;
    // the dot rides an arc: setting sun, moon overhead, rising sun
    const a = Math.PI * (1 - p);
    dot.setAttribute('cx', (24 + Math.cos(a) * 20).toFixed(2));
    dot.setAttribute('cy', (22 - Math.sin(a) * 20).toFixed(2));
    const col = p < 0.5 ? mix(DUSK, MOON, p * 2) : mix(MOON, DAWN, (p - 0.5) * 2);
    dot.style.fill = `rgb(${col})`;
    dot.style.color = `rgb(${col})`;
    const end = p > 0.995;
    if (end !== ended) {
      ended = end;
      if (end) { cue.innerHTML = '<b>05:58</b> · Next stop: Canberra.'; cue.classList.add('on'); clearTimeout(cueTimer); }
      else cue.classList.remove('on');
    }
  };
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: update });
  update({ progress: 0 });

  $$('[data-chapter]').forEach((s) => ScrollTrigger.create({
    trigger: s, start: 'top 55%', end: 'bottom 55%',
    onToggle: (st) => {
      if (!st.isActive || ended) return;
      cue.innerHTML = `<b>${clockAt(p).text}</b> · Chapter ${s.dataset.chapter} · ${s.dataset.name}`;
      cue.classList.add('on');
      clearTimeout(cueTimer);
      cueTimer = setTimeout(() => cue.classList.remove('on'), 2200);
    },
  }));

  const links = $$('.nav-links a');
  links.forEach((a) => {
    const sec = $(a.getAttribute('href'));
    if (sec) ScrollTrigger.create({ trigger: sec, start: 'top 50%', end: 'bottom 50%', onToggle: (st) => a.classList.toggle('on', st.isActive) });
  });
});

// the HUD stays out of the hero's way until the drive starts
safe('hud', () => {
  ScrollTrigger.create({ trigger: '.hero', start: 'top+=35% top', end: 'max', onToggle: (st) => root.classList.toggle('hud-on', st.isActive) });
});

/* speedometer: the needle follows scroll speed and settles back */
safe('gauge', () => {
  const needle = $('.gauge-needle'), num = $('.gauge-num'), ticks = $('.gauge-ticks');
  for (let i = 0; i <= 7; i++) {
    const a = Math.PI * (1 - i / 7), r1 = 26, r2 = i % 7 === 0 ? 20 : 22;
    const l = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    l.setAttribute('x1', (32 + Math.cos(a) * r1).toFixed(1)); l.setAttribute('y1', (34 - Math.sin(a) * r1).toFixed(1));
    l.setAttribute('x2', (32 + Math.cos(a) * r2).toFixed(1)); l.setAttribute('y2', (34 - Math.sin(a) * r2).toFixed(1));
    ticks.appendChild(l);
  }
  let mph = 0, shown = -1;
  gsap.ticker.add(() => {
    const target = Math.min(140, Math.abs(motion.v) / 28);
    mph = lerp(mph, target, target > mph ? 0.18 : 0.06);   // quick to rev, slow to coast down
    const val = Math.round(mph);
    needle.style.transform = `rotate(${(-90 + (mph / 140) * 180).toFixed(1)}deg)`;
    if (val !== shown) { shown = val; num.textContent = String(val).padStart(3, '0'); }
  });
});

/* =========================================================
   pointer toys: cursor, magnets, scramble, poster, peek
   ========================================================= */
safe('cursor', () => {
  if (!fine) return;
  const cur = $('.cursor'), label = $('span', cur);
  const x = gsap.quickTo(cur, 'x', { duration: 0.35, ease: 'power3' });
  const y = gsap.quickTo(cur, 'y', { duration: 0.35, ease: 'power3' });
  addEventListener('pointermove', (e) => { x(e.clientX); y(e.clientY); cur.classList.remove('hide'); }, { passive: true });
  document.addEventListener('pointerover', (e) => {
    const tag = e.target.closest('[data-cursor]');
    const link = e.target.closest('a, button, label');
    const useTag = tag && !(link && tag.contains(link) && link !== tag);
    cur.classList.toggle('off', !!e.target.closest('canvas.retina'));   // over the retina, the magnifier is the cursor
    cur.classList.toggle('label', !!useTag);
    cur.classList.toggle('link', !useTag && !!link);
    if (useTag) label.textContent = tag.dataset.cursor;
  });
  document.addEventListener('mouseout', (e) => { if (!e.relatedTarget) cur.classList.add('hide'); });
});

safe('magnets', () => {
  if (!fine || still) return;
  $$('.mag').forEach((el) => {
    const x = gsap.quickTo(el, 'x', { duration: 0.7, ease: 'elastic.out(1, .4)' });
    const y = gsap.quickTo(el, 'y', { duration: 0.7, ease: 'elastic.out(1, .4)' });
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      x((e.clientX - r.left - r.width / 2) * 0.3); y((e.clientY - r.top - r.height / 2) * 0.4);
    });
    el.addEventListener('pointerleave', () => { x(0); y(0); });
  });
});

safe('scramble', () => {
  const glyphs = '!<>-_\\/[]{}—=+*^?#✦';
  $$('[data-scramble]').forEach((el) => {
    const text = el.textContent;
    el.style.minWidth = `${el.getBoundingClientRect().width}px`;
    let raf = 0;
    el.addEventListener('pointerenter', () => {
      if (still) return;
      cancelAnimationFrame(raf);
      const start = performance.now();
      const run = (now) => {
        const p = (now - start) / 450;
        el.textContent = [...text].map((c, i) => (i < p * text.length ? c : glyphs[(Math.random() * glyphs.length) | 0])).join('');
        if (p < 1) raf = requestAnimationFrame(run); else el.textContent = text;
      };
      raf = requestAnimationFrame(run);
    });
  });
});

safe('poster', () => {
  const stage = $('.poster-stage'), poster = $('.poster'), foil = $('.poster-foil');
  if (still) return;
  const layers = $$('[data-depth]', poster).map((el) => ({ d: +el.dataset.depth, x: gsap.quickTo(el, 'x', { duration: 0.9, ease: 'power3' }), y: gsap.quickTo(el, 'y', { duration: 0.9, ease: 'power3' }) }));
  const rx = gsap.quickTo(poster, 'rotationX', { duration: 0.8, ease: 'power3' });
  const ry = gsap.quickTo(poster, 'rotationY', { duration: 0.8, ease: 'power3' });
  stage.addEventListener('pointermove', (e) => {
    const r = poster.getBoundingClientRect();
    const px = clamp((e.clientX - r.left) / r.width, 0, 1) - 0.5, py = clamp((e.clientY - r.top) / r.height, 0, 1) - 0.5;
    layers.forEach((l) => { l.x(px * l.d); l.y(py * l.d); });
    ry(px * 16); rx(-py * 16);
    foil.style.backgroundPosition = `${(50 + px * 120).toFixed(1)}% ${(50 + py * 120).toFixed(1)}%`;
  });
  stage.addEventListener('pointerleave', () => {
    layers.forEach((l) => { l.x(0); l.y(0); });
    gsap.to(poster, { rotationX: 0, rotationY: 0, duration: 1.4, ease: 'elastic.out(1, .45)', overwrite: true });
  });
  gsap.to('.poster-sun', { scale: 1.06, duration: 3, yoyo: true, repeat: -1, ease: 'sine.inOut' });
  gsap.to('.poster-script', { yPercent: -12, duration: 2.4, yoyo: true, repeat: -1, ease: 'sine.inOut' });
});

safe('peek', () => {
  if (!fine) return;
  const img = $('.peek');
  const x = gsap.quickTo(img, 'x', { duration: 0.5, ease: 'power3' });
  const y = gsap.quickTo(img, 'y', { duration: 0.5, ease: 'power3' });
  const rot = gsap.quickTo(img, 'rotate', { duration: 0.6, ease: 'power3' });
  let lastX = 0;
  $$('.rows a').forEach((a) => {
    a.addEventListener('pointerenter', (e) => {
      if (!a.dataset.img) return img.classList.remove('on');
      if (!img.classList.contains('on')) { gsap.set(img, { x: e.clientX + 30, y: e.clientY - 100 }); }
      img.src = a.dataset.img; img.classList.add('on');
    });
    a.addEventListener('pointerleave', () => img.classList.remove('on'));
    a.addEventListener('pointermove', (e) => {
      x(e.clientX + 30); y(e.clientY - 100);
      if (!still) rot(clamp((e.clientX - lastX) * 0.8, -12, 12));
      lastX = e.clientX;
    });
  });
  addEventListener('scroll', () => img.classList.remove('on'), { passive: true });
});

/* =========================================================
   07 contact: the sunrise, the copy toast, the countdown
   ========================================================= */
safe('sunrise', () => {
  if (still) return;   // the CSS rest state is the risen sun
  gsap.from('.dawn-sun', { yPercent: 50, ease: 'none', scrollTrigger: { trigger: '.contact', start: 'top bottom', end: 'bottom bottom', scrub: 0.6 } });
});

safe('copy', () => {
  const toast = $('.toast');
  let timer = 0;
  $$('[data-copy]').forEach((b) => b.addEventListener('click', async () => {
    const label = $('span', b);
    try {
      await navigator.clipboard.writeText(b.dataset.copy);
      toast.classList.add('on');
      clearTimeout(timer);
      timer = setTimeout(() => toast.classList.remove('on'), 2400);
      label.textContent = 'Copied';
      emit('respect', 'copy');
    } catch {
      label.textContent = b.dataset.copy;
    }
    setTimeout(() => { label.textContent = 'Copy address'; }, 2600);
  }));
});

safe('countdown', () => {
  const weeks = Math.ceil((new Date('2027-02-01T00:00:00+11:00') - Date.now()) / (7 * 864e5));
  const there = weeks <= 0;
  const line = there ? 'Now at ANU, Canberra' : `ANU in ~${weeks} week${weeks === 1 ? '' : 's'}`;
  $('.flight-count').textContent = line;
  $('.countdown').textContent = there ? line : `Next stop: Canberra · ${line}`;
});

/* =========================================================
   radio, keyboard
   ========================================================= */
const fm = radio();
const radioBtns = [$('.radio-btn'), $('[data-action="radio"]')].filter(Boolean);
async function toggleRadio() {
  try {
    const playing = await fm.toggle();
    radioBtns.forEach((b) => b.setAttribute('aria-pressed', String(playing)));
    say(playing ? 'Now playing · Night Drive FM 88.6' : 'Radio off');
  } catch (e) { console.error('radio', e); say('Radio is not available in this browser'); }
}
radioBtns.forEach((b) => b.addEventListener('click', toggleRadio));
let lastTick = null;
document.addEventListener('pointerover', (e) => {
  const t = e.target.closest('a, button');
  if (t && t !== lastTick) fm.tick();
  lastTick = t;
});

const keys = $('.keys');
addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.target.closest('input, textarea, select, [contenteditable]') && e.key !== 'Escape') return;
  if (keys.open && e.key !== 'Escape') return;
  const k = e.key.toLowerCase();
  if (k === 'escape') { closeMenu(); vision?.off(); return; }
  if (k === 'v') vision?.toggle();
  else if (k === 'r') toggleRadio();
  else if (k === 'g') lab?.next();
  else if (e.key === '?' || (e.shiftKey && e.code === 'Slash')) { keys.showModal(); lenis?.stop(); }
  else return;
  e.preventDefault();
});
keys.addEventListener('close', () => lenis?.start());

/* ---------- final layout pass ---------- */
ScrollTrigger.sort();
addEventListener('load', () => ScrollTrigger.refresh());
document.fonts?.ready.then(() => ScrollTrigger.refresh());

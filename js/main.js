import { calm } from './util.js';
import { retina } from './retina.js';
import { sphere } from './sphere.js';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const { gsap, ScrollTrigger, Lenis } = window;
const still = calm();
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

// each part stands alone: if one fails, the page still reads
const safe = (name, fn) => { try { return fn(); } catch (e) { console.error(name, e); } };

/* ---------- split text into words and letters ---------- */
function split(el) {
  const text = el.textContent;
  if (!el.hasAttribute('aria-label')) el.setAttribute('aria-label', text.trim());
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

/* ---------- smooth scroll ---------- */
let lenis = null;
safe('lenis', () => {
  if (still || !Lenis) return;
  lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
});
gsap.registerPlugin(ScrollTrigger);

// in-page links go through Lenis so they glide
$$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
  const id = a.getAttribute('href');
  const target = id === '#top' ? 0 : $(id);
  if (target === null) return;
  e.preventDefault();
  closeMenu();
  if (lenis) lenis.scrollTo(target, { duration: 1.6 });
  else (target === 0 ? scrollTo({ top: 0 }) : target.scrollIntoView());
  if (target !== 0) history.replaceState(null, '', id);
}));

/* ---------- mobile menu ---------- */
const menuBtn = $('.menu-btn'), menu = $('#menu');
function closeMenu() {
  if (menu.hidden) return;
  menu.hidden = true; menuBtn.setAttribute('aria-expanded', 'false'); menuBtn.firstChild.textContent = 'Menu';
  lenis?.start();
}
menuBtn.addEventListener('click', () => {
  if (!menu.hidden) return closeMenu();
  menu.hidden = false; menuBtn.setAttribute('aria-expanded', 'true'); menuBtn.firstChild.textContent = 'Close';
  lenis?.stop();
  if (!still) gsap.from($$('#menu a'), { yPercent: 100, opacity: 0, stagger: 0.06, duration: 0.7, ease: 'expo.out' });
});
addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });

/* ---------- 3D: hero first, contact star when it's near ---------- */
const hero = $('.hero');
const heroReady = import('./hero3d.js')
  .then((m) => m.hero3d($('.hero-gl'), hero, { calm }))
  .catch((e) => console.error('hero3d', e));

const starCanvas = $('.star-gl');
new IntersectionObserver(([e], io) => {
  if (!e.isIntersecting) return;
  io.disconnect();
  import('./star3d.js').then((m) => m.star3d(starCanvas, $('.contact'), { calm })).catch((err) => console.error('star3d', err));
}, { rootMargin: '600px' }).observe(starCanvas);

safe('retina', retina);
safe('sphere', () => sphere($('.sphere'), { calm }));

/* ---------- loader, then the hero entrance ---------- */
const heroChars = split($('.hero-title'));
function intro() {
  if (still) return;
  const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
  tl.from(heroChars, { yPercent: 115, rotate: 10, duration: 1.3, stagger: 0.045 }, 0)
    .from('.nav', { yPercent: -160, duration: 1.1 }, 0.1)
    .from('.hero-kicker > *', { y: 24, opacity: 0, duration: 0.9, stagger: 0.06 }, 0.3)
    .from('.hero-lede, .hero-cta', { y: 30, opacity: 0, duration: 1, stagger: 0.1 }, 0.5)
    .from('.sticker', { scale: 0, rotate: -40, duration: 1.2, ease: 'elastic.out(1, .5)', stagger: 0.12 }, 0.8)
    .from('.hero-scroll', { opacity: 0, duration: 1 }, 1);
}
(async () => {
  const num = $('.loader-num b'), bar = $('.loader-bar i');
  if (still) { document.documentElement.classList.add('loaded'); return; }
  const state = { p: 0 };
  const count = gsap.to(state, {
    p: 92, duration: 1.4, ease: 'power2.out',
    onUpdate: () => { num.textContent = Math.round(state.p); bar.style.transform = `scaleX(${state.p / 100})`; },
  });
  await Promise.all([document.fonts.ready, heroReady, new Promise((r) => setTimeout(r, 1400))]);
  count.kill();
  await gsap.to(state, { p: 100, duration: 0.35, ease: 'power1.in', onUpdate: () => { num.textContent = Math.round(state.p); bar.style.transform = `scaleX(${state.p / 100})`; } });
  document.documentElement.classList.add('loaded');
  intro();
  ScrollTrigger.refresh();
})();

/* ---------- missions: the sideways ride (built first, it pins) ---------- */
safe('ride', () => {
  const work = $('.work'), track = $('.track'), missions = $$('.mission');
  const count = $('.work-count b'), meter = $('.work-bar i');
  const mm = gsap.matchMedia();
  mm.add('(min-width: 1000px) and (min-height: 620px)', () => {
    work.classList.add('ride');
    const distance = () => track.scrollWidth - document.documentElement.clientWidth;
    const tween = gsap.to(track, {
      x: () => -distance(), ease: 'none',
      scrollTrigger: {
        trigger: work, start: 'top top', end: () => '+=' + distance(), pin: true, scrub: 0.8, invalidateOnRefresh: true, anticipatePin: 1,
        onUpdate: (st) => {
          const i = Math.min(missions.length - 1, Math.round(st.progress * (missions.length - 1)));
          count.textContent = String(i + 1).padStart(2, '0');
          meter.style.transform = `scaleX(${0.2 + st.progress * 0.8})`;
        },
      },
    });
    // the screenshots drift against the ride
    if (!still) missions.forEach((m) => {
      gsap.fromTo($('.frame.main', m), { xPercent: 6 }, { xPercent: -6, ease: 'none', scrollTrigger: { trigger: m, containerAnimation: tween, start: 'left right', end: 'right left', scrub: true } });
      gsap.fromTo($$('.mission-info > *', m), { x: 60, opacity: 0.2 }, { x: 0, opacity: 1, stagger: 0.04, ease: 'none', scrollTrigger: { trigger: m, containerAnimation: tween, start: 'left 90%', end: 'left 35%', scrub: true } });
    });
    return () => work.classList.remove('ride');
  });
  mm.add('(max-width: 999px), (max-height: 619px)', () => {
    if (still) return;
    missions.forEach((m) => gsap.from(m, { y: 80, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: m, start: 'top 88%', once: true } }));
  });
});

/* ---------- headings roll in, letter by letter ---------- */
safe('headings', () => {
  $$('[data-split]').forEach((h) => {
    const chars = split(h);
    if (still) return;
    gsap.from(chars, { yPercent: 110, rotate: 6, duration: 1.1, ease: 'expo.out', stagger: 0.022, scrollTrigger: { trigger: h, start: 'top 88%', once: true } });
  });
  const reach = $('.reach');
  const rc = split(reach);
  if (!still) gsap.from(rc, { yPercent: 110, duration: 1.2, ease: 'expo.out', stagger: 0.04, scrollTrigger: { trigger: reach, start: 'top 85%', once: true } });
});

/* ---------- small entrances ---------- */
safe('entrances', () => {
  if (still) return;
  gsap.from('.achievements li', { x: 60, opacity: 0, duration: 0.9, ease: 'back.out(1.6)', stagger: 0.1, scrollTrigger: { trigger: '.achievements', start: 'top 88%', once: true } });
  gsap.from('.poster', { clipPath: 'inset(100% 0 0 0 round 28px)', duration: 1.4, ease: 'expo.inOut', scrollTrigger: { trigger: '.poster', start: 'top 85%', once: true } });
  gsap.from('.eye-wrap', { scale: 0.6, rotate: -30, opacity: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.eye-wrap', start: 'top 85%', once: true } });
  gsap.from('.grades button', { y: 20, opacity: 0, stagger: 0.06, duration: 0.7, ease: 'back.out(2)', scrollTrigger: { trigger: '.grades', start: 'top 90%', once: true } });
  gsap.from('.rows li', { y: 40, opacity: 0, stagger: 0.06, duration: 0.8, ease: 'expo.out', scrollTrigger: { trigger: '.rows', start: 'top 88%', once: true } });
  gsap.from('.sphere', { scale: 0.4, opacity: 0, duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: '.sphere', start: 'top 85%', once: true } });
  gsap.from('.contact-text, .actions .btn', { y: 30, opacity: 0, stagger: 0.08, duration: 0.9, ease: 'expo.out', scrollTrigger: { trigger: '.actions', start: 'top 95%', once: true } });
});

/* ---------- the route: the line draws as you scroll ---------- */
safe('route', () => {
  const line = $('.route-line i'), blip = $('.blip'), steps = $$('.step');
  ScrollTrigger.create({
    trigger: '.steps', start: 'top 65%', end: 'bottom 65%', scrub: still ? false : 0.6,
    onUpdate: (st) => {
      line.style.transform = `scaleY(${st.progress})`;
      blip.style.top = `${st.progress * 100}%`;
    },
  });
  steps.forEach((s) => ScrollTrigger.create({ trigger: s, start: 'top 65%', onToggle: (st) => s.classList.toggle('on', st.isActive || st.progress > 0), end: 'max' }));
  if (!still) steps.forEach((s) => gsap.from($('.step-card', s), { y: 60, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: s, start: 'top 85%', once: true } }));
});

/* ---------- marquees that speed up with the scroll ---------- */
safe('marquee', () => {
  const rows = $$('.band-row .band-inner, .foot-band .band-inner').map((el, i) => {
    el.innerHTML = el.innerHTML.repeat(4);
    return { el, x: 0, dir: i === 1 ? 1 : -1 };
  });
  if (still) return;
  let boost = 0;
  lenis?.on('scroll', (l) => { boost = Math.min(30, Math.abs(l.velocity)); });
  gsap.ticker.add(() => {
    boost *= 0.92;
    for (const r of rows) {
      const half = r.el.scrollWidth / 4;
      r.x += r.dir * (0.6 + boost * 0.35);
      if (r.dir < 0 && r.x < -half) r.x += half;
      if (r.dir > 0 && r.x > 0) r.x -= half;
      r.el.style.transform = `translate3d(${r.x}px,0,0)`;
    }
  });
  rows.filter((r) => r.dir > 0).forEach((r) => { r.x = -r.el.scrollWidth / 4; });
});

/* ---------- scroll progress + active nav ---------- */
safe('progress', () => {
  const bar = $('.progress i');
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: (st) => { bar.style.transform = `scaleX(${st.progress})`; } });
  const links = $$('.nav-links a');
  links.forEach((a) => {
    const sec = $(a.getAttribute('href'));
    if (sec) ScrollTrigger.create({ trigger: sec, start: 'top 50%', end: 'bottom 50%', onToggle: (st) => a.classList.toggle('on', st.isActive) });
  });
});

/* ---------- pointer toys: cursor, magnets, scramble, poster depth, peek ---------- */
safe('cursor', () => {
  if (!fine) return;
  const cur = $('.cursor'), label = $('span', cur);
  const x = gsap.quickTo(cur, 'x', { duration: 0.35, ease: 'power3' });
  const y = gsap.quickTo(cur, 'y', { duration: 0.35, ease: 'power3' });
  addEventListener('pointermove', (e) => { x(e.clientX); y(e.clientY); cur.classList.remove('hide'); });
  document.addEventListener('pointerover', (e) => {
    const tag = e.target.closest('[data-cursor]');
    const link = e.target.closest('a, button');
    cur.classList.toggle('label', !!tag);
    cur.classList.toggle('link', !tag && !!link);
    if (tag) label.textContent = tag.dataset.cursor;
  });
  document.addEventListener('pointerleave', () => cur.classList.add('hide'));
  document.addEventListener('pointerenter', () => cur.classList.remove('hide'));
});

safe('magnets', () => {
  if (!fine || still) return;
  $$('.mag').forEach((el) => {
    const x = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'elastic.out(1, .4)' });
    const y = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'elastic.out(1, .4)' });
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
  const poster = $('.poster');
  const layers = $$('[data-depth]', poster).map((el) => ({ el, d: +el.dataset.depth, x: gsap.quickTo(el, 'x', { duration: 0.9, ease: 'power3' }), y: gsap.quickTo(el, 'y', { duration: 0.9, ease: 'power3' }) }));
  if (still) return;
  poster.addEventListener('pointermove', (e) => {
    const r = poster.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
    layers.forEach((l) => { l.x(px * l.d); l.y(py * l.d); });
  });
  poster.addEventListener('pointerleave', () => layers.forEach((l) => { l.x(0); l.y(0); }));
  gsap.to('.poster-sun', { rotate: 0, scale: 1.06, duration: 3, yoyo: true, repeat: -1, ease: 'sine.inOut' });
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
    a.addEventListener('pointerenter', () => {
      if (!a.dataset.img) return img.classList.remove('on');
      img.src = a.dataset.img; img.classList.add('on');
    });
    a.addEventListener('pointerleave', () => img.classList.remove('on'));
    a.addEventListener('pointermove', (e) => {
      x(e.clientX + 30); y(e.clientY - 100);
      if (!still) rot(Math.max(-12, Math.min(12, (e.clientX - lastX) * 0.8)));
      lastX = e.clientX;
    });
  });
});

/* ---------- copy the address: mission passed ---------- */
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
    } catch {
      label.textContent = b.dataset.copy;
    }
    setTimeout(() => { label.textContent = 'Copy address'; }, 2600);
  }));
});

/* ---------- countdown to Canberra ---------- */
safe('countdown', () => {
  const el = $('.countdown');
  const weeks = Math.ceil((new Date('2027-02-01T00:00:00+11:00') - Date.now()) / (7 * 864e5));
  el.textContent = weeks > 0 ? `Next stop: Canberra · ANU in ~${weeks} week${weeks === 1 ? '' : 's'}` : 'Now at ANU, Canberra';
});

addEventListener('load', () => ScrollTrigger.refresh());

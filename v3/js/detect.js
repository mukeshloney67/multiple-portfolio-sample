import { $, $$, emit, calm } from './util.js';

// Vision mode: the cursor becomes an object detector. It snaps a box around whatever it is over
// and labels it with a class and a confidence. Confidences come from this rule table, not chance.

const RULES = [
  ['.poster-me img, .poster', 'photo · person', 0.94],
  ['.frame', 'screenshot', 0.92],
  ['canvas.retina', 'retina · fundus', 0.96],
  ['.star-gl', 'sparkle · chrome', 0.88],
  ['.flight-map', 'map · route', 0.9],
  ['.sphere button', 'tag', 0.93],
  ['.grades button, .tool, .menu-btn, .switch', 'button', 0.97],
  ['.btn', 'button', 0.97],
  ['a', 'link', 0.95],
  ['h1, h2, .reach', 'heading', 0.99],
  ['h3', 'title', 0.98],
  ['.chip, .chips li, .status', 'tag', 0.93],
  ['.ach-icon, .achievements li', 'badge', 0.9],
  ['.step-card', 'card', 0.91],
  ['.stat, .conf-row', 'chart · bar', 0.89],
  ['p, dd', 'text', 0.98],
  ['li', 'list item', 0.9],
];

export function detect({ hero }) {
  const root = document.documentElement;
  const btn = $('.detect-btn');
  const menuBtn = $('[data-action="detect"]');
  const box = $('.det-box'), label = $('.det-label');
  const announce = $('#announce');
  const gsap = window.gsap;
  let on = false, target = null, px = 0, py = 0;

  const classify = (el, x, y) => {
    if (el.closest('.hero-gl, .hero-trail, .hero-shade, .hero')) {
      if (hero?.hitEye(x, y)) return { el: null, name: 'eye', score: 0.99, size: 120 };
      if (!el.closest('a, button, h1, .chip, .hero-lede')) return { el: null, name: 'scene · sunset', score: 0.91, size: 160 };
    }
    for (const [sel, name, score] of RULES) {
      const hit = el.closest(sel);
      if (hit) return { el: hit, name, score };
    }
    return { el: null, name: 'background', score: 0.81, size: 110 };
  };

  const move = (rect, flip) => {
    const pad = 6;
    const v = { x: rect.left - pad, y: rect.top - pad, width: rect.width + pad * 2, height: rect.height + pad * 2 };
    box.classList.toggle('flip', flip);
    if (gsap && !calm()) gsap.to(box, { ...v, duration: 0.32, ease: 'expo.out', overwrite: true });
    else Object.assign(box.style, { transform: `translate(${v.x}px, ${v.y}px)`, width: `${v.width}px`, height: `${v.height}px` });
  };

  const update = () => {
    if (!on) return;
    const el = document.elementFromPoint(px, py);
    if (!el || el.closest('.nav, .det')) {
      if (el?.closest('.nav')) {
        const hit = el.closest('a, button') || el.closest('.respect');
        if (hit) { target = hit; label.textContent = `${hit.matches('a') ? 'link' : hit.matches('button') ? 'button' : 'meter'} ${hit.matches('a') ? '0.95' : '0.97'}`; const r = hit.getBoundingClientRect(); move(r, r.top < 30); box.classList.add('on'); return; }
      }
      box.classList.remove('on'); return;
    }
    const c = classify(el, px, py);
    let rect;
    if (c.el) {
      rect = c.el.getBoundingClientRect();
      if (rect.width > innerWidth * 0.8 && rect.height > innerHeight * 0.6) rect = null;   // too big to be a useful box
    }
    if (!rect) { const s = c.size || 120; rect = { left: px - s / 2, top: py - s / 2, width: s, height: s }; }
    target = c.el;
    label.textContent = `${c.name} ${c.score.toFixed(2)}`;
    move(rect, rect.top < 34);
    box.classList.add('on');
  };

  addEventListener('pointermove', (e) => { px = e.clientX; py = e.clientY; if (on) requestAnimationFrame(update); }, { passive: true });
  addEventListener('pointerdown', (e) => { px = e.clientX; py = e.clientY; if (on) update(); });
  addEventListener('scroll', () => { if (on) requestAnimationFrame(update); }, { passive: true });

  const set = (v) => {
    on = v;
    root.classList.toggle('detect', on);
    btn.setAttribute('aria-pressed', String(on));
    menuBtn?.setAttribute('aria-pressed', String(on));
    announce.textContent = on ? 'Vision mode on. The cursor labels what it is over. Press V or Escape to leave.' : 'Vision mode off.';
    if (on) { emit('respect', 'detect'); box.classList.remove('on'); update(); }
  };
  const toggle = () => set(!on);
  btn.addEventListener('click', toggle);
  menuBtn?.addEventListener('click', toggle);
  return { toggle, off: () => on && set(false), get on() { return on; } };
}

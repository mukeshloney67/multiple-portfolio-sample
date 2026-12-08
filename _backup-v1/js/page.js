import { createEngine, loadImage, KERNELS } from './gl.js';
import { calm, clamp, onScroll } from './util.js';

export function route() {
  const box = document.querySelector('.steps');
  const steps = [...box.querySelectorAll('.step')];
  const ghost = box.querySelector('.ghost'), live = box.querySelector('.live');
  let length = 0, marks = [];

  const layout = () => {
    const b = box.getBoundingClientRect();
    const pts = steps.map((s) => {
      const r = s.querySelector('i').getBoundingClientRect();
      return [r.left - b.left + r.width / 2, r.top - b.top + r.height / 2];
    });
    // drop down from each marker, then ease into the next one
    let d = `M${pts[0]}`;
    marks = [0];
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
      d += ` C${x0},${y0 + (y1 - y0) * 0.95} ${x0 + (x1 - x0) * 0.25},${y1} ${x1},${y1}`;
      live.setAttribute('d', d);
      marks.push(live.getTotalLength());
    }
    ghost.setAttribute('d', d);
    live.setAttribute('d', d);
    length = live.getTotalLength();
    live.style.strokeDasharray = length;
  };

  // <fx route>
  // The line is drawn by the reader: scroll position sets how much of the path exists.
  const draw = () => {
    const r = box.getBoundingClientRect();
    const p = calm() ? 1 : clamp((innerHeight * 0.75 - r.top) / r.height, 0, 1);
    const drawn = p * length;
    live.style.strokeDashoffset = length - drawn;
    steps.forEach((s, i) => s.classList.toggle('lit', drawn >= marks[i] - 2 && p > 0));
  };
  // </fx>

  new ResizeObserver(() => { layout(); draw(); }).observe(box);
  document.fonts.ready.then(() => { layout(); draw(); });
  onScroll(draw);
}

export function peek() {
  const canvas = document.querySelector('.peek');
  const engine = createEngine(document.createElement('canvas'));
  if (!engine || !matchMedia('(hover: hover)').matches) return;
  const ctx = canvas.getContext('2d');
  canvas.width = 540; canvas.height = 338;
  const cache = new Map();
  let current = null, start = 0, raf = 0, x = 0, y = 0;

  // <fx peek>
  // A floating preview that decodes itself each time you land on a new row.
  const draw = (now) => {
    cancelAnimationFrame(raf);
    if (!current) return;
    const reveal = calm() ? 1 : clamp((now - start) / 800, 0, 1);
    engine.draw(current, { width: canvas.width, height: canvas.height, reveal, kernel: KERNELS[0], seed: current.src.length });
    ctx.drawImage(engine.canvas, 0, 0);
    if (reveal < 1) raf = requestAnimationFrame(draw);
  };
  // </fx>

  const place = () => {
    const left = clamp(x + 28, 8, innerWidth - 376), top = clamp(y - 250, 8, innerHeight - 235);
    canvas.style.transform = `translate(${left}px, ${top}px)`;
  };
  const hide = () => { current = null; canvas.classList.remove('on'); };

  document.querySelectorAll('.rows a').forEach((a) => {
    a.addEventListener('pointerenter', async () => {
      const src = a.dataset.img;
      if (!src) return hide();
      if (!cache.has(src)) cache.set(src, loadImage(src));
      const img = await cache.get(src);
      if (!a.matches(':hover')) return;
      current = img; start = performance.now(); canvas.classList.add('on'); draw(start);
    });
    a.addEventListener('pointermove', (e) => { x = e.clientX; y = e.clientY; place(); });
    a.addEventListener('pointerleave', hide);
  });
  addEventListener('scroll', hide, { passive: true });
}

export function reach() {
  const h = document.querySelector('.reach');
  h.innerHTML = [...h.textContent].map((c) => (c === ' ' ? '<span class="gap" aria-hidden="true">&nbsp;</span>' : `<span aria-hidden="true">${c}</span>`)).join('');
  const letters = [...h.querySelectorAll('span:not(.gap)')];
  let mx = -1e4, my = -1e4, raf = 0;

  // <fx type>
  // Each letter's weight and width follow its distance from your cursor (a variable font).
  const draw = () => {
    raf = 0;
    const boxes = letters.map((l) => l.getBoundingClientRect());
    letters.forEach((l, i) => {
      const r = boxes[i];
      const d = Math.hypot(mx - (r.left + r.width / 2), my - (r.top + r.height / 2));
      const near = clamp(1 - d / (innerWidth * 0.32), 0, 1);
      l.style.fontWeight = Math.round(800 - near * 590);
    });
  };
  // </fx>
  const section = h.closest('section');
  section.addEventListener('pointermove', (e) => {
    if (calm()) return;
    mx = e.clientX; my = e.clientY;
    raf ||= requestAnimationFrame(draw);
  });
  section.addEventListener('pointerleave', () => { mx = my = -1e4; raf ||= requestAnimationFrame(draw); });

  document.querySelector('.copy').addEventListener('click', async (e) => {
    const b = e.currentTarget;
    try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = 'Address copied'; }
    catch { b.textContent = b.dataset.copy; }
    setTimeout(() => { b.textContent = 'Copy address'; }, 2600);
  });
}

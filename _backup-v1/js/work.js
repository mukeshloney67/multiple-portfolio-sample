import { createEngine, KERNELS } from './gl.js';
import { calm, clamp, onScroll, onVisible, kick } from './util.js';

export function focusText() {
  const p = document.querySelector('.focus');
  if (calm()) return;
  const words = p.textContent.split(' ');
  p.innerHTML = words.map((w) => `<span>${w}</span>`).join(' ');
  const spans = [...p.children];
  // <fx focus>
  // Reading position = scroll position. Words ahead of it are still out of focus.
  onScroll(() => {
    const r = p.getBoundingClientRect();
    const progress = clamp((innerHeight * 0.92 - r.top) / (r.height + innerHeight * 0.3), 0, 1);
    const head = progress * (spans.length + 8);
    spans.forEach((s, i) => {
      const sharp = clamp((head - i) / 8, 0, 1);
      s.style.filter = sharp === 1 ? 'none' : `blur(${(1 - sharp) * 7}px)`;
      s.style.opacity = 0.25 + sharp * 0.75;
    });
  });
  // </fx>
}

export function decodeShots() {
  const engine = createEngine(document.createElement('canvas'));
  if (!engine) return;

  const shots = [...document.querySelectorAll('.shot')].map((figure, i) => {
    const img = figure.querySelector('img');
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    figure.append(canvas);
    const s = { figure, img, canvas, ctx: canvas.getContext('2d'), lens: null, best: 0, visible: false, last: '', seed: i * 7 + 1 };
    canvas.addEventListener('pointermove', (e) => {
      const r = canvas.getBoundingClientRect();
      s.lens = [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height];
      kick();
    });
    canvas.addEventListener('pointerleave', () => { s.lens = null; kick(); });
    onVisible(figure, (v) => { s.visible = v; kick(); }, '100px');
    img.addEventListener('load', kick);
    return s;
  });

  // <fx decode>
  // Each screenshot decodes with its own distance up the viewport, and stays decoded.
  onScroll(() => {
    for (const s of shots) {
      if (!s.visible || !s.img.complete || !s.img.naturalWidth) continue;
      const r = s.figure.getBoundingClientRect();
      const p = calm() ? 1 : clamp((innerHeight - r.top) / (innerHeight * 0.75), 0, 1);
      s.best = Math.max(s.best, p);
      const dpr = Math.min(devicePixelRatio || 1, 1.6);
      const width = Math.round(r.width * dpr), height = Math.round(r.height * dpr);
      const key = `${s.best.toFixed(3)} ${width} ${s.lens}`;
      if (key === s.last) continue;
      s.last = key;
      engine.draw(s.img, {
        width, height, scale: dpr, reveal: s.best, seed: s.seed, kernel: KERNELS[0],
        lens: s.lens && [s.lens[0] * width, s.lens[1] * height], half: 90 * dpr,
      });
      if (s.canvas.width !== width || s.canvas.height !== height) { s.canvas.width = width; s.canvas.height = height; }
      s.ctx.drawImage(engine.canvas, 0, 0);
      s.figure.dataset.size = `${width}×${height} · decoded ${Math.round(s.best * 100)}%`;
    }
  });
  // </fx>

  // project titles stretch from condensed to full width as they arrive
  const titles = [...document.querySelectorAll('.meta h3')];
  onScroll(() => {
    for (const t of titles) {
      const top = t.getBoundingClientRect().top;
      t.style.setProperty('--w', calm() ? 0.4 : clamp((innerHeight - top) / (innerHeight * 0.6), 0, 1) * 0.6);
    }
  });
}
